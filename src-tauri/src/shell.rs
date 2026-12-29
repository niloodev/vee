//! Windows shell: shortcuts, program icons, known folders and the program picker.

use std::os::windows::ffi::OsStrExt;
use std::path::{Path, PathBuf};

use windows::core::{w, Interface, Result, GUID, HSTRING, PCWSTR, PWSTR};
use windows::Win32::Foundation::{ERROR_CANCELLED, HWND};
use windows::Win32::Graphics::Gdi::{
    DeleteObject, GetDC, GetDIBits, GetObjectW, ReleaseDC, BITMAP, BITMAPINFO, BITMAPINFOHEADER,
    BI_RGB, DIB_RGB_COLORS, HBITMAP,
};
use windows::Win32::Storage::EnhancedStorage::PKEY_AppUserModel_ID;
use windows::Win32::Storage::FileSystem::GetDriveTypeW;
use windows::Win32::System::Com::StructuredStorage::PROPVARIANT;
use windows::Win32::System::Com::{
    CoCreateInstance, CoInitializeEx, CoTaskMemFree, CoUninitialize, IPersistFile,
    CLSCTX_INPROC_SERVER, COINIT_APARTMENTTHREADED, COINIT_DISABLE_OLE1DDE, STGM_READ,
};
use windows::Win32::System::Environment::ExpandEnvironmentStringsW;
use windows::Win32::UI::Shell::Common::COMDLG_FILTERSPEC;
use windows::Win32::UI::Shell::PropertiesSystem::IPropertyStore;
use windows::Win32::UI::Shell::{
    FileOpenDialog, IFileOpenDialog, IShellItem, IShellLinkW, SHChangeNotify, SHGetKnownFolderPath,
    ShellLink, FILEOPENDIALOGOPTIONS, FOS_FILEMUSTEXIST, FOS_FORCEFILESYSTEM,
    FOS_NODEREFERENCELINKS, FOS_PATHMUSTEXIST, FOS_PICKFOLDERS, KF_FLAG_DEFAULT,
    SHCNE_ASSOCCHANGED, SHCNE_UPDATEITEM, SHCNF_IDLIST, SHCNF_PATHW, SIGDN_FILESYSPATH,
    SLGP_RAWPATH,
};
use windows::Win32::UI::WindowsAndMessaging::{
    DestroyIcon, GetIconInfo, PrivateExtractIconsW, HICON, ICONINFO,
};

const ICON_SIZE: i32 = 128;
const MAX_TEXT: usize = 4096;
/// DRIVE_REMOTE of the Windows API.
const NETWORK_DRIVE: u32 = 4;

/// Keeps COM running on this thread while it is alive.
pub struct Com(bool);

impl Com {
    pub fn start() -> Self {
        let mode = COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE;
        Self(unsafe { CoInitializeEx(None, mode) }.is_ok())
    }
}

impl Drop for Com {
    fn drop(&mut self) {
        if self.0 {
            unsafe { CoUninitialize() };
        }
    }
}

pub struct Link {
    pub target: String,
    pub args: String,
}

/// What a new shortcut has.
pub struct NewLink<'a> {
    pub target: &'a Path,
    pub args: &'a str,
    pub description: &'a str,
    pub icon: &'a Path,
    /// How the taskbar tells it from the other shortcuts to the same program.
    pub app_id: &'a str,
}

pub struct Pixels {
    pub width: usize,
    pub height: usize,
    /// RGBA, from the top.
    pub data: Vec<u8>,
}

fn text(buffer: &[u16]) -> String {
    let end = buffer
        .iter()
        .position(|&unit| unit == 0)
        .unwrap_or(buffer.len());
    String::from_utf16_lossy(&buffer[..end])
}

fn take(pointer: PWSTR) -> Option<String> {
    let value = unsafe { pointer.to_string() }.ok();
    unsafe { CoTaskMemFree(Some(pointer.0 as _)) };
    value
}

/// Replaces variables like %ProgramFiles%, which some shortcuts keep in the path.
fn expand(path: &str) -> String {
    let mut expanded = [0u16; MAX_TEXT];
    let size = unsafe { ExpandEnvironmentStringsW(&HSTRING::from(path), Some(&mut expanded)) };
    if size == 0 || size as usize > expanded.len() {
        return path.into();
    }
    text(&expanded)
}

/// A drive letter that points to another computer. Asking does not touch the network.
pub fn is_network_drive(path: &Path) -> bool {
    path.components().next().is_some_and(|drive| {
        let root = format!("{}\\", drive.as_os_str().to_string_lossy());
        unsafe { GetDriveTypeW(&HSTRING::from(root)) == NETWORK_DRIVE }
    })
}

/// Reads where a `.lnk` points to. It never resolves it, which could reach the network.
pub fn read_link(path: &Path) -> Result<Link> {
    unsafe {
        let link: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER)?;
        link.cast::<IPersistFile>()?
            .Load(&HSTRING::from(path), STGM_READ)?;
        let mut target = [0u16; MAX_TEXT];
        link.GetPath(&mut target, std::ptr::null_mut(), SLGP_RAWPATH.0 as u32)?;
        let mut args = [0u16; MAX_TEXT];
        link.GetArguments(&mut args)?;
        Ok(Link {
            target: expand(&text(&target)),
            args: text(&args),
        })
    }
}

/// Only for a `.lnk` that Vee wrote: Windows looks up a description that starts with "@", even on the network.
pub fn read_description(path: &Path) -> Result<String> {
    unsafe {
        let link: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER)?;
        link.cast::<IPersistFile>()?
            .Load(&HSTRING::from(path), STGM_READ)?;
        let mut description = [0u16; MAX_TEXT];
        link.GetDescription(&mut description)?;
        Ok(text(&description))
    }
}

/// Windows reads a name that starts with "@" as the address of a file, which can be on the network.
pub fn plain_text(text: &str) -> &str {
    text.trim_start_matches('@')
}

/// Writes a `.lnk`, over the one that is there.
pub fn write_link(path: &Path, new: &NewLink) -> Result<()> {
    unsafe {
        let link: IShellLinkW = CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER)?;
        link.SetPath(&HSTRING::from(new.target))?;
        link.SetArguments(&HSTRING::from(new.args))?;
        link.SetDescription(&HSTRING::from(plain_text(new.description)))?;
        link.SetIconLocation(&HSTRING::from(new.icon), 0)?;
        if let Some(folder) = new.target.parent() {
            link.SetWorkingDirectory(&HSTRING::from(folder))?;
        }
        let properties: IPropertyStore = link.cast()?;
        properties.SetValue(&PKEY_AppUserModel_ID, &PROPVARIANT::from(new.app_id))?;
        properties.Commit()?;
        link.cast::<IPersistFile>()?
            .Save(&HSTRING::from(path), true)
    }
}

/// Tells Windows to draw a file again. A new icon only shows up after all of them are read again.
pub fn tell_changed(path: &Path, has_new_icon: bool) {
    let path = HSTRING::from(path);
    unsafe {
        SHChangeNotify(
            SHCNE_UPDATEITEM,
            SHCNF_PATHW,
            Some(path.as_ptr() as _),
            None,
        );
        if has_new_icon {
            SHChangeNotify(SHCNE_ASSOCCHANGED, SHCNF_IDLIST, None, None);
        }
    }
}

pub fn known_folder(id: &GUID) -> Option<PathBuf> {
    unsafe { SHGetKnownFolderPath(id, KF_FLAG_DEFAULT, None) }
        .ok()
        .and_then(take)
        .map(PathBuf::from)
}

fn read_bitmap(bitmap: HBITMAP) -> Option<Pixels> {
    unsafe {
        let mut info = BITMAP::default();
        let size = size_of::<BITMAP>() as i32;
        if GetObjectW(bitmap.into(), size, Some(&mut info as *mut _ as _)) == 0 {
            return None;
        }
        let (width, height) = (info.bmWidth, info.bmHeight.abs());
        let mut header = BITMAPINFO {
            bmiHeader: BITMAPINFOHEADER {
                biSize: size_of::<BITMAPINFOHEADER>() as u32,
                biWidth: width,
                biHeight: -height,
                biPlanes: 1,
                biBitCount: 32,
                biCompression: BI_RGB.0,
                ..Default::default()
            },
            ..Default::default()
        };
        let mut data = vec![0u8; width as usize * height as usize * 4];
        let screen = GetDC(None);
        let lines = GetDIBits(
            screen,
            bitmap,
            0,
            height as u32,
            Some(data.as_mut_ptr() as _),
            &mut header,
            DIB_RGB_COLORS,
        );
        ReleaseDC(None, screen);
        (lines == height).then_some(Pixels {
            width: width as usize,
            height: height as usize,
            data,
        })
    }
}

fn has_alpha(data: &[u8]) -> bool {
    data.chunks_exact(4).any(|pixel| pixel[3] != 0)
}

/// Turns BGRA into RGBA. Old icons have no alpha: there, the mask says what is see-through.
fn to_rgba(data: &mut [u8], mask: Option<&[u8]>) {
    let has_alpha = has_alpha(data);
    for (index, pixel) in data.chunks_exact_mut(4).enumerate() {
        pixel.swap(0, 2);
        if !has_alpha {
            let is_hidden = mask
                .and_then(|mask| mask.get(index * 4))
                .is_some_and(|&value| value != 0);
            pixel[3] = if is_hidden { 0 } else { 255 };
        }
    }
}

fn read_icon_pixels(icon: HICON) -> Option<Pixels> {
    unsafe {
        let mut info = ICONINFO::default();
        GetIconInfo(icon, &mut info).ok()?;
        let color = read_bitmap(info.hbmColor);
        let mask = read_bitmap(info.hbmMask);
        let _ = DeleteObject(info.hbmColor.into());
        let _ = DeleteObject(info.hbmMask.into());
        color.map(|mut pixels| {
            to_rgba(&mut pixels.data, mask.map(|mask| mask.data).as_deref());
            pixels
        })
    }
}

/// First icon of a program, from the size closest to the one Vee needs. Nothing when it has no icon.
pub fn read_icon(path: &Path) -> Option<Pixels> {
    let mut name = [0u16; 260];
    let wide: Vec<u16> = path.as_os_str().encode_wide().collect();
    if wide.len() >= name.len() {
        return None;
    }
    name[..wide.len()].copy_from_slice(&wide);
    unsafe {
        let mut icons = [HICON::default()];
        let found = PrivateExtractIconsW(&name, 0, ICON_SIZE, ICON_SIZE, Some(&mut icons), None, 0);
        if found != 1 || icons[0].is_invalid() {
            return None;
        }
        let pixels = read_icon_pixels(icons[0]);
        let _ = DestroyIcon(icons[0]);
        pixels
    }
}

fn pick(
    owner: HWND,
    options: FILEOPENDIALOGOPTIONS,
    patterns: Option<PCWSTR>,
) -> Result<Option<PathBuf>> {
    unsafe {
        let dialog: IFileOpenDialog =
            CoCreateInstance(&FileOpenDialog, None, CLSCTX_INPROC_SERVER)?;
        dialog.SetOptions(dialog.GetOptions()? | FOS_FORCEFILESYSTEM | options)?;
        if let Some(patterns) = patterns {
            dialog.SetFileTypes(&[COMDLG_FILTERSPEC {
                pszName: patterns,
                pszSpec: patterns,
            }])?;
        }
        match dialog.Show(Some(owner)) {
            Err(error) if error.code() == ERROR_CANCELLED.to_hresult() => return Ok(None),
            shown => shown?,
        }
        let item: IShellItem = dialog.GetResult()?;
        Ok(take(item.GetDisplayName(SIGDN_FILESYSPATH)?).map(PathBuf::from))
    }
}

/// Opens the file picker for a program or a shortcut. Returns the shortcut itself, not its target.
pub fn pick_program(owner: HWND) -> Result<Option<PathBuf>> {
    pick(
        owner,
        FOS_NODEREFERENCELINKS | FOS_FILEMUSTEXIST,
        Some(w!("*.exe;*.lnk;*.url")),
    )
}

pub fn pick_folder(owner: HWND) -> Result<Option<PathBuf>> {
    pick(owner, FOS_PICKFOLDERS | FOS_PATHMUSTEXIST, None)
}

pub fn pick_backup(owner: HWND) -> Result<Option<PathBuf>> {
    pick(owner, FOS_FILEMUSTEXIST, Some(w!("*.db")))
}

#[cfg(test)]
mod tests {
    use super::*;
    use windows::core::BSTR;

    #[test]
    fn expands_the_variables_of_a_path() {
        let windows = std::env::var("windir").unwrap();
        assert_eq!(expand(r"%windir%\a.exe"), format!(r"{windows}\a.exe"));
        assert_eq!(expand(r"D:\100%\a.exe"), r"D:\100%\a.exe");
    }

    #[test]
    fn writes_a_shortcut_that_reads_the_same() {
        let _com = Com::start();
        let dir = crate::testing::temp_dir("shell-link");
        let path = dir.join("Portal 2: é.lnk".replace(':', ""));
        let target = std::env::current_exe().unwrap();

        write_link(
            &path,
            &NewLink {
                target: &target,
                args: "--play abc",
                description: "Portal 2: é",
                icon: Path::new(r"C:\Windows\explorer.exe"),
                app_id: "com.vee.app.game.abc",
            },
        )
        .unwrap();

        let link = read_link(&path).unwrap();
        assert_eq!(Path::new(&link.target), target);
        assert_eq!(link.args, "--play abc");
        assert_eq!(read_description(&path).unwrap(), "Portal 2: é");
        unsafe {
            let shell: IShellLinkW =
                CoCreateInstance(&ShellLink, None, CLSCTX_INPROC_SERVER).unwrap();
            shell
                .cast::<IPersistFile>()
                .unwrap()
                .Load(&HSTRING::from(path.as_path()), STGM_READ)
                .unwrap();
            let store: IPropertyStore = shell.cast().unwrap();
            let id = store.GetValue(&PKEY_AppUserModel_ID).unwrap();
            assert_eq!(
                BSTR::try_from(&id).unwrap().to_string(),
                "com.vee.app.game.abc"
            );
            let mut icon = [0u16; MAX_TEXT];
            shell.GetIconLocation(&mut icon, &mut 0).unwrap();
            assert_eq!(text(&icon), r"C:\Windows\explorer.exe");
        }
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn knows_the_drive_of_windows_is_local() {
        assert!(!is_network_drive(Path::new(r"C:\Windows")));
    }

    #[test]
    fn keeps_the_alpha_of_an_icon() {
        let mut data = vec![10, 20, 30, 128, 0, 0, 0, 0];
        to_rgba(&mut data, Some(&[255; 8]));
        assert_eq!(data, [30, 20, 10, 128, 0, 0, 0, 0]);
    }

    #[test]
    fn uses_the_mask_of_icons_without_alpha() {
        let mut data = vec![1, 2, 3, 0, 4, 5, 6, 0];
        to_rgba(&mut data, Some(&[0, 0, 0, 0, 255, 255, 255, 0]));
        assert_eq!(data, [3, 2, 1, 255, 6, 5, 4, 0]);
    }

    #[test]
    fn reads_the_icon_of_a_program() {
        let icon = read_icon(Path::new(r"C:\Windows\explorer.exe")).expect("an icon");
        assert!(icon.width > 0 && icon.data.len() == icon.width * icon.height * 4);
        assert!(icon.data.chunks_exact(4).any(|pixel| pixel[3] > 0));
    }
}

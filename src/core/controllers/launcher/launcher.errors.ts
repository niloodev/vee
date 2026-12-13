import { message } from "@/shared/i18n";

export const launcherErrors = {
  notSupported: message(
    "Vee opens only .exe files on this computer and steam:// links. Check the launcher in Edit",
    "O Vee só abre arquivos .exe deste computador e links steam://. Confira o launcher em Editar",
  ),
  programNotFound: message(
    "The program was not found. Check its path in Edit",
    "O programa não foi encontrado. Confira o caminho em Editar",
  ),
  romNotFound: message(
    "The ROM was not found. Check its path in Edit",
    "A ROM não foi encontrada. Confira o caminho em Editar",
  ),
  needsAdmin: message(
    "Windows only opens this program as administrator. Open it once by hand, or turn that option off in its properties",
    "O Windows só abre este programa como administrador. Abra à mão ou desligue a opção nas propriedades dele",
  ),
  failed: message(
    "Windows could not open this program",
    "O Windows não conseguiu abrir este programa",
  ),
  pickerNotOpened: message(
    "Could not open the file picker",
    "Não foi possível abrir o seletor de arquivos",
  ),
};

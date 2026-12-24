import {
  AccountGate,
  AccountModal,
} from "@/modules/account/components/organisms";
import { Titlebar } from "@/modules/shell/components/molecules";
import {
  BootGate,
  DomainScope,
  NativeMenuGuard,
  Notices,
} from "@/modules/shell/components/organisms";
import { UpdateDialog } from "@/modules/updates/components/organisms";

export default function ShellLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <NativeMenuGuard>
      <BootGate>
        <DomainScope>
          <AccountGate>
            <Titlebar />
            <div className="flex flex-1 flex-col overflow-auto">{children}</div>
            <AccountModal />
            <UpdateDialog />
            <Notices />
          </AccountGate>
        </DomainScope>
      </BootGate>
    </NativeMenuGuard>
  );
}

import { useMemo, useSyncExternalStore, type ReactNode } from "react";
import { getInstallStatus, promptInstall, subscribeToInstallStatus } from "./installPrompt";
import { PwaInstallContext } from "./usePwaInstall";

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const status = useSyncExternalStore(subscribeToInstallStatus, getInstallStatus);

  const contextValue = useMemo(
    () => ({
      canPrompt: status === "ready",
      installed: status === "installed" || status === "standalone",
      standalone: status === "standalone",
      promptInstall,
    }),
    [status],
  );

  return <PwaInstallContext.Provider value={contextValue}>{children}</PwaInstallContext.Provider>;
}

import { useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { getInstallStatus, promptInstall, subscribeToInstallStatus } from "./installPrompt";
import { clearInstallPromo } from "./promoStorage";
import { PwaInstallContext } from "./usePwaInstall";

export function PwaInstallProvider({ children }: { children: ReactNode }) {
  const status = useSyncExternalStore(subscribeToInstallStatus, getInstallStatus);

  useEffect(() => {
    if (status === "installed" && window.loorInstallSignals?.appInstalled) {
      try {
        clearInstallPromo(window.localStorage, window.location.hostname);
      } catch {
        // A restricted browsing context can deny access to localStorage itself.
      }
    }
  }, [status]);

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

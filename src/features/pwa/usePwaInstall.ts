import { createContext, useContext } from "react";

import type { InstallChoice } from "./installPrompt";

export type PwaInstallContextValue = {
  canPrompt: boolean;
  installed: boolean;
  standalone: boolean;
  promptInstall: () => Promise<InstallChoice>;
};

export const PwaInstallContext = createContext<PwaInstallContextValue | null>(null);

export function usePwaInstall(): PwaInstallContextValue {
  const value = useContext(PwaInstallContext);
  if (!value) {
    throw new Error("usePwaInstall must be used inside PwaInstallProvider");
  }
  return value;
}

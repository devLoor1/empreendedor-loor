import { detectInstallPlatform, isStandaloneDisplayMode } from "./installEnvironment.ts";

type NativeChoice = { outcome: "accepted" | "dismissed" };
type InstallEvent = Event & {
  prompt(): Promise<NativeChoice | void>;
  userChoice: Promise<NativeChoice>;
};

declare global {
  interface Window {
    /** Populated by the document head before the tenant bootstrap starts. */
    loorInstallSignals?: {
      pending: InstallEvent | null;
      appInstalled: boolean;
      prompting?: boolean;
    };
  }
}

export type InstallChoice = NativeChoice["outcome"] | "unavailable" | "error";

export function getInstallStatus(host: Window = window) {
  const signals = host.loorInstallSignals;
  if (isStandaloneDisplayMode(host, host.navigator)) return "standalone";
  if (signals?.appInstalled) return "installed";
  if (signals?.pending && !signals.prompting && detectInstallPlatform(host.navigator) !== "apple")
    return "ready";
  return "manual";
}

export function subscribeToInstallStatus(notify: () => void, host: Window = window) {
  const media = host.matchMedia("(display-mode: standalone)");
  host.addEventListener("loor:install-change", notify);
  host.addEventListener("pageshow", notify);
  if (media.addEventListener) media.addEventListener("change", notify);
  else media.addListener(notify);
  return () => {
    host.removeEventListener("loor:install-change", notify);
    host.removeEventListener("pageshow", notify);
    if (media.removeEventListener) media.removeEventListener("change", notify);
    else media.removeListener(notify);
  };
}

export async function promptInstall(host: Window = window): Promise<InstallChoice> {
  const signals = host.loorInstallSignals;
  const event = signals?.pending;
  if (!signals || !event || getInstallStatus(host) !== "ready") return "unavailable";

  // Detach before calling the browser: a second click must not reuse the event.
  signals.pending = null;
  signals.prompting = true;
  try {
    const response = event.prompt();
    host.dispatchEvent(new Event("loor:install-change"));
    const choice = (await response) ?? (await event.userChoice);
    return choice.outcome;
  } catch {
    return "error";
  } finally {
    signals.prompting = false;
    host.dispatchEvent(new Event("loor:install-change"));
  }
}

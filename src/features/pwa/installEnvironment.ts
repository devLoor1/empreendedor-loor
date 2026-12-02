export type InstallPlatform = "android" | "apple" | "unknown";

type NavigatorWithInstallSignals = Navigator & {
  standalone?: boolean;
  userAgentData?: {
    mobile?: boolean;
    platform?: string;
  };
};

export function detectInstallPlatform(
  navigatorValue: NavigatorWithInstallSignals = navigator as NavigatorWithInstallSignals,
): InstallPlatform {
  const userAgent = navigatorValue.userAgent ?? "";
  const platform = navigatorValue.platform ?? "";
  const clientPlatform = navigatorValue.userAgentData?.platform ?? "";
  const appleMobile = /iPad|iPhone|iPod/i.test(userAgent);
  const ipadDesktopMode =
    (platform === "MacIntel" || /Macintosh/i.test(userAgent)) &&
    navigatorValue.maxTouchPoints > 1 &&
    /Safari\//i.test(userAgent) &&
    !/(?:Chrome|Chromium|Firefox|Edg|OPR)\//i.test(userAgent);

  if (appleMobile || ipadDesktopMode) return "apple";
  if (/Android/i.test(userAgent) || /Android/i.test(clientPlatform || platform)) return "android";
  return "unknown";
}

export function isStandaloneDisplayMode(
  windowValue: Window = window,
  navigatorValue: NavigatorWithInstallSignals = navigator as NavigatorWithInstallSignals,
): boolean {
  return (
    windowValue.matchMedia("(display-mode: standalone)").matches ||
    navigatorValue.standalone === true
  );
}

export function isAppleSafariContext(
  navigatorValue: NavigatorWithInstallSignals = navigator as NavigatorWithInstallSignals,
): boolean {
  if (detectInstallPlatform(navigatorValue) !== "apple") return false;
  const userAgent = navigatorValue.userAgent ?? "";
  return (
    /Version\/[^ ]+.*Safari\//i.test(userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|FBAN|FBAV|Instagram|GSA\/|Line\//i.test(userAgent)
  );
}

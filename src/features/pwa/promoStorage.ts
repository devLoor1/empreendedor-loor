// The first release stored an absolute expiry under this host-specific key.
export function installPromoStorageKey(hostname: string): string {
  return `PWA_INSTALL_PROMO:v1:${hostname.toLowerCase()}`;
}

const NEVER_KEY = "pwa:entrepreneur:install-promo:never";
const VISIT_KEY = "pwa:entrepreneur:install-promo:seen";
type StorageLike = Pick<Storage, "getItem" | "setItem">;

export function isInstallPromoDismissed(
  storage: StorageLike,
  hostname: string,
  now = Date.now(),
): boolean {
  const legacyExpiry = Number(storage.getItem(installPromoStorageKey(hostname)));
  return (
    storage.getItem(NEVER_KEY) === "1" || (Number.isFinite(legacyExpiry) && legacyExpiry > now)
  );
}

export function dismissInstallPromo(storage: StorageLike): void {
  storage.setItem(NEVER_KEY, "1");
}

let seenInDocument = false;

export function shouldOfferInstallPromo(): boolean {
  if (seenInDocument) return false;
  try {
    if (isInstallPromoDismissed(window.localStorage, window.location.hostname)) return false;
  } catch {
    // Some browser modes restrict local storage.
  }
  try {
    return window.sessionStorage.getItem(VISIT_KEY) !== "1";
  } catch {
    return true;
  }
}

export function rememberInstallPromoVisit(): void {
  seenInDocument = true;
  try {
    window.sessionStorage.setItem(VISIT_KEY, "1");
  } catch {
    // Keep the in-memory preference throughout SPA navigation.
  }
}

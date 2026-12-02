import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { detectInstallPlatform } from "./installEnvironment";
import {
  dismissInstallPromo,
  isInstallPromoDismissed,
  rememberInstallPromoVisit,
  shouldOfferInstallPromo,
} from "./promoStorage";
import { usePwaInstall } from "./usePwaInstall";

export function InstallGuideLink() {
  const { installed } = usePwaInstall();
  if (installed || detectInstallPlatform() === "unknown") return null;
  return (
    <Link
      to="/instalar"
      onClick={rememberInstallPromoVisit}
      className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-md text-sm font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground focus-visible:outline-2"
    >
      <Download size={15} aria-hidden="true" /> Ver como instalar
    </Link>
  );
}

export function InstallPromotionBanner() {
  const { pathname } = useLocation();
  const { installed } = usePwaInstall();
  const login = /^\/auth\/?$/.test(pathname);
  const dashboard = /^\/app(?:\/|$)/.test(pathname);
  if (installed || detectInstallPlatform() === "unknown" || (!login && !dashboard)) return null;
  // A change of screen ends the visible invitation. Its visit survives a remount or reload.
  return <FloatingInvitation key={pathname} dashboard={dashboard} />;
}

function FloatingInvitation({ dashboard }: { dashboard: boolean }) {
  const [visible, setVisible] = useState(shouldOfferInstallPromo);

  useEffect(() => {
    if (!visible) return;
    rememberInstallPromoVisit();
    function syncPreference() {
      try {
        if (isInstallPromoDismissed(window.localStorage, window.location.hostname))
          setVisible(false);
      } catch {
        // Storage can be restricted; the action still works in this tab.
      }
    }
    window.addEventListener("storage", syncPreference);
    window.addEventListener("pageshow", syncPreference);
    return () => {
      window.removeEventListener("storage", syncPreference);
      window.removeEventListener("pageshow", syncPreference);
    };
  }, [visible]);

  if (!visible) return null;
  function dismiss() {
    try {
      dismissInstallPromo(window.localStorage);
    } catch {
      // The visit flag remains effective if persistent storage is unavailable.
    }
    setVisible(false);
  }

  return (
    <aside
      aria-label="Convite de instalação"
      style={{
        top: dashboard
          ? "calc(env(safe-area-inset-top, 0px) + 7.25rem)"
          : "calc(env(safe-area-inset-top, 0px) + .5rem)",
        left: "max(.5rem, env(safe-area-inset-left, 0px))",
        right: "max(.5rem, env(safe-area-inset-right, 0px))",
      }}
      className="pointer-events-none fixed z-30 mx-auto flex max-w-sm items-start gap-2 rounded-2xl border border-border bg-background px-3 pt-2.5 pb-1 text-foreground shadow-lg"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"
      >
        <Download size={17} />
      </span>
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-snug">
          Quer adicionar este aplicativo à tela inicial?
        </p>
        <div className="flex flex-wrap items-center gap-x-3">
          <Link
            to="/instalar"
            className="pointer-events-auto inline-flex min-h-10 items-center rounded text-xs font-semibold text-primary underline underline-offset-4 focus-visible:outline-2"
          >
            Ver como instalar
          </Link>
          <button
            type="button"
            onClick={dismiss}
            className="pointer-events-auto inline-flex min-h-10 items-center rounded text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-2"
          >
            Não exibir novamente
          </button>
        </div>
      </div>
    </aside>
  );
}

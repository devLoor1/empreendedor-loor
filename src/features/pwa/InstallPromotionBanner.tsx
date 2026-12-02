import { Download, X } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import { InstallAction } from "./InstallAction";
import { detectInstallPlatform } from "./installEnvironment";
import { dismissInstallPromo, isInstallPromoDismissed } from "./promoStorage";
import { usePwaInstall } from "./usePwaInstall";

export function InstallPromotionBanner() {
  const { installed, canPrompt } = usePwaInstall();
  const [dismissed, setDismissed] = useState(() => {
    try {
      return isInstallPromoDismissed(window.localStorage, window.location.hostname);
    } catch {
      return false;
    }
  });
  if (installed || dismissed || (detectInstallPlatform() === "unknown" && !canPrompt)) {
    return (
      <Link
        to="/instalar"
        className="my-2 inline-flex min-h-11 items-center gap-2 text-sm underline underline-offset-4"
      >
        <Download size={16} aria-hidden="true" /> Ver como instalar
      </Link>
    );
  }
  function close() {
    try {
      dismissInstallPromo(window.localStorage, window.location.hostname);
    } catch {
      // Storage access can be blocked before a Storage object is returned.
    }
    setDismissed(true);
  }
  return (
    <aside
      aria-label="Convite de instalação"
      className="relative my-3 max-w-md rounded-xl border border-border bg-muted/40 px-4 py-3"
    >
      <p className="pr-9 text-sm font-semibold">Adicione o Empreendedor à tela inicial</p>
      <button
        type="button"
        onClick={close}
        aria-label="Fechar convite de instalação"
        className="absolute right-1 top-1 inline-flex size-10 items-center justify-center rounded-full hover:bg-muted focus-visible:outline"
      >
        <X size={17} aria-hidden="true" />
      </button>
      <InstallAction />
    </aside>
  );
}

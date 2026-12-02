import { Download } from "lucide-react";
import { useState } from "react";
import { usePwaInstall } from "./usePwaInstall";

export function InstallAction() {
  const { canPrompt, installed, promptInstall } = usePwaInstall();
  const [feedback, setFeedback] = useState("");
  if (installed) return null;

  async function handleInstall() {
    setFeedback("");
    const outcome = await promptInstall();
    setFeedback(
      {
        accepted: "Pedido de instalação aceito pelo navegador.",
        dismissed: "Instalação cancelada. Você pode usar o menu do navegador quando quiser.",
        unavailable: "A instalação automática está indisponível. Consulte os passos manuais.",
        error: "O navegador não abriu a instalação. Consulte os passos manuais.",
      }[outcome],
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
      {canPrompt && (
        <button
          type="button"
          onClick={handleInstall}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary px-4 font-semibold text-primary-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          <Download size={17} aria-hidden="true" /> Instalar
        </button>
      )}
      {!canPrompt && <p>Para instalar pelo menu do navegador, siga os passos abaixo.</p>}
      {feedback && !canPrompt && (
        <p role="status" className="basis-full text-sm text-muted-foreground">
          {feedback}
        </p>
      )}
    </div>
  );
}

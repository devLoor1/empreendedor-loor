import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { runtimePwaConfig } from "./runtimePwaConfig";
import { InstallAction } from "./InstallAction";
import { detectInstallPlatform, isAppleSafariContext } from "./installEnvironment";
import { androidTutorialPath, installTutorials, type TutorialPlatform } from "./installTutorials";
import { usePwaInstall } from "./usePwaInstall";

const paths = { android: "/app-android", apple: "/app-apple" };

function TutorialPlayer({ platform }: { platform: TutorialPlatform }) {
  const { title, file, chapters } = installTutorials[platform];
  const videoRef = useRef<HTMLVideoElement>(null);
  const pendingStart = useRef<number | null>(null);
  const [playbackMessage, setPlaybackMessage] = useState("");
  const source = import.meta.env.BASE_URL + "pwa/tutorials/" + file;

  function playChapter(start: number) {
    const video = videoRef.current;
    if (!video) return;
    setPlaybackMessage("");
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) {
      pendingStart.current = null;
      video.currentTime = start;
    } else {
      pendingStart.current = start;
    }
    void video.play().catch((error: Error) => {
      if (error.name !== "AbortError")
        setPlaybackMessage("Use o controle de reprodução do vídeo ou consulte os passos em texto.");
    });
  }

  return (
    <figure className="mx-auto w-full max-w-sm">
      <video
        ref={videoRef}
        controls
        playsInline
        preload="none"
        poster={source + ".jpg"}
        aria-label={"Vídeo de instalação no " + title}
        className="aspect-[9/16] w-full rounded-lg bg-slate-950"
        onLoadedMetadata={({ currentTarget }) => {
          if (pendingStart.current !== null) {
            currentTarget.currentTime = pendingStart.current;
            pendingStart.current = null;
          }
        }}
      >
        <source src={source + ".mp4"} type="video/mp4" />
      </video>
      <figcaption className="mt-3 font-semibold">Capítulos do vídeo</figcaption>
      <ul className="mt-1">
        {chapters.map(({ start, label }) => (
          <li key={start}>
            <button
              type="button"
              onClick={() => playChapter(start)}
              className="flex min-h-11 w-full items-center gap-3 rounded-md px-2 text-left text-sm hover:bg-muted focus-visible:outline focus-visible:outline-2"
            >
              <span className="font-mono tabular-nums text-muted-foreground">
                {Math.floor(start / 60)}:{String(start % 60).padStart(2, "0")}
              </span>
              {label}
            </button>
          </li>
        ))}
      </ul>
      {playbackMessage && (
        <p role="status" className="mt-2 text-sm">
          {playbackMessage}
        </p>
      )}
    </figure>
  );
}

function IllustratedSteps({ platform }: { platform: TutorialPlatform }) {
  const { canPrompt } = usePwaInstall();
  const [selectedPath, setSelectedPath] = useState(() =>
    androidTutorialPath(navigator.userAgent, canPrompt),
  );
  const tutorial = installTutorials[platform];
  const steps =
    platform === "apple"
      ? tutorial.chapters.flatMap((chapter) => chapter.steps)
      : tutorial.chapters[selectedPath].steps;

  return (
    <section aria-label="Passo a passo" className="min-w-0">
      {platform === "android" ? (
        <label className="block space-y-2">
          <span className="text-base font-semibold">Como deseja instalar?</span>
          <select
            value={selectedPath}
            onChange={(e) => setSelectedPath(Number(e.target.value))}
            className="block min-h-11 w-full rounded-lg border border-input bg-background px-3 text-sm"
          >
            {tutorial.chapters.map((chapter, index) => (
              <option key={chapter.start} value={index}>
                {chapter.label}
              </option>
            ))}
          </select>
        </label>
      ) : (
        <h2 className="text-lg font-semibold">Pelo Safari</h2>
      )}
      <ol className="mt-4 space-y-3">
        {steps.map((step, index) => (
          <li key={step.image} className="rounded-xl border border-border bg-card p-3">
            <div className="flex items-start gap-2.5">
              <span
                aria-hidden="true"
                className="inline-grid size-6 shrink-0 place-items-center rounded-full bg-muted text-xs font-bold"
              >
                {index + 1}
              </span>
              <p className="min-w-0 text-sm leading-relaxed">{step.instruction}</p>
            </div>
            <img
              className="mt-2.5 block h-auto max-h-40 w-full max-w-md rounded-md object-contain object-left"
              width={480}
              height={180}
              src={import.meta.env.BASE_URL + "pwa/tutorials/steps/" + step.image + ".webp"}
              alt={step.alt}
            />
          </li>
        ))}
      </ol>
    </section>
  );
}

export function InstallGuidePage({ platform }: { platform?: TutorialPlatform }) {
  const detected = detectInstallPlatform();
  const selected = platform ?? (detected === "unknown" ? undefined : detected);
  const { installed, standalone, canPrompt } = usePwaInstall();
  const tutorial = selected && installTutorials[selected];
  const title = tutorial ? "Instalação no " + tutorial.title : "Escolha seu dispositivo";
  useEffect(() => {
    const previous = document.title;
    document.title = title + " — Empreendedor";
    return () => {
      document.title = previous;
    };
  }, [title]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl px-4 py-5 sm:px-8 sm:py-10">
        <Link
          to={runtimePwaConfig.startUrl}
          className="inline-flex min-h-11 items-center gap-2 rounded text-sm hover:underline"
        >
          <ArrowLeft size={16} aria-hidden="true" /> Voltar ao Empreendedor
        </Link>
        <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
        {installed ? (
          <p role="status" className="mt-3">
            {standalone
              ? "Você já está usando o aplicativo em uma janela própria."
              : "O navegador confirmou a instalação. Abra o aplicativo pelo ícone na tela inicial."}
          </p>
        ) : (
          <>
            <p className="my-3 leading-relaxed text-muted-foreground">
              {selected
                ? "Aprenda a abrir o aplicativo pela tela inicial."
                : "Escolha o tutorial de instalação para seu celular ou tablet."}
            </p>
            {detected !== "apple" && (canPrompt || selected === "android") && (
              <InstallAction inGuide />
            )}
            {selected === "apple" && (
              <p className="text-sm font-medium">
                No Safari, use Compartilhar → Adicionar à Tela de Início.
              </p>
            )}
          </>
        )}
        <nav aria-label="Escolher tutorial" className="my-5 flex flex-wrap gap-2">
          {(["android", "apple"] as const).map((key) => (
            <Link
              key={key}
              to={paths[key]}
              aria-current={selected === key ? "page" : undefined}
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold hover:bg-muted aria-[current=page]:bg-muted"
            >
              {installTutorials[key].title}
            </Link>
          ))}
        </nav>
        {selected === "apple" && detected === "apple" && !isAppleSafariContext() && (
          <p className="my-4 rounded-lg bg-muted p-4 text-sm">
            Abriu a página dentro de outro aplicativo? Use o menu dele e escolha “Abrir no Safari”.
            Se essa opção faltar, copie o endereço e cole no Safari.
          </p>
        )}
        {tutorial && selected && (
          <div className="mt-6 grid min-w-0 items-start gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:gap-10">
            <IllustratedSteps key={selected + "-steps"} platform={selected} />
            <TutorialPlayer key={selected} platform={selected} />
          </div>
        )}
      </div>
    </main>
  );
}

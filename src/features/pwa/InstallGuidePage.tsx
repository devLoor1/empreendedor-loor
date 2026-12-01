import { ArrowLeft } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { runtimePwaConfig } from "./runtimePwaConfig";
import { InstallAction } from "./InstallAction";
import { detectInstallPlatform, isAppleSafariContext } from "./installEnvironment";
import { installTutorials, type TutorialPlatform } from "./installTutorials";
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

export function InstallGuidePage({ platform }: { platform?: TutorialPlatform }) {
  const detected = detectInstallPlatform();
  const selected = platform ?? (detected === "unknown" ? undefined : detected);
  const { installed } = usePwaInstall();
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
            O aplicativo já está instalado ou aberto em uma janela própria.
          </p>
        ) : (
          <>
            <p className="my-3 leading-relaxed text-muted-foreground">
              {selected
                ? "Aprenda a abrir o aplicativo pela tela inicial."
                : "Escolha o tutorial de instalação para seu celular ou tablet."}
            </p>
            {detected !== "apple" && selected !== "apple" && <InstallAction inGuide />}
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
          <div className="mt-6 grid items-start gap-7 md:grid-cols-[minmax(0,22rem)_1fr] md:gap-10">
            <TutorialPlayer key={selected} platform={selected} />
            <section aria-label="Passo a passo" className="space-y-6">
              {tutorial.chapters.map(({ label, steps }) => (
                <section key={label}>
                  <h2 className="text-xl font-semibold">{label}</h2>
                  <ol className="mt-2 list-decimal space-y-2 pl-5 leading-relaxed">
                    {steps.map((step) => (
                      <li key={step} className="pl-1">
                        {step}
                      </li>
                    ))}
                  </ol>
                </section>
              ))}
            </section>
          </div>
        )}
      </div>
    </main>
  );
}

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { androidTutorialPath } from "../src/features/pwa/installTutorials.ts";
import {
  dismissInstallPromo,
  installPromoStorageKey,
  isInstallPromoDismissed,
} from "../src/features/pwa/promoStorage.ts";
import {
  getInstallStatus,
  promptInstall,
  subscribeToInstallStatus,
} from "../src/features/pwa/installPrompt.ts";
import {
  detectInstallPlatform,
  isAppleSafariContext,
} from "../src/features/pwa/installEnvironment.ts";

const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");

test("desktop touchscreens remain desktop even when Chrome offers installation", () => {
  for (const platform of ["MacIntel", "Win32"]) {
    const ua = platform === "MacIntel" ? "Macintosh" : "Windows NT";
    const nav = {
      userAgent: `Mozilla/5.0 (${ua}) AppleWebKit/537.36 Chrome/140.0 Safari/537.36`,
      platform,
      maxTouchPoints: 10,
    };
    const host = browser(nav);
    offer(host, async () => {});
    assert.equal(getInstallStatus(host), "ready");
    assert.equal(detectInstallPlatform(nav), "unknown");
  }
});

test("a legacy expiry is read without extension; only explicit dismissal persists indefinitely", () => {
  const values = new Map();
  const storage = { getItem: (k) => values.get(k) ?? null, setItem: (k, v) => values.set(k, v) };
  const host = "homolog.empresa.loor.vc";
  const oldKey = installPromoStorageKey(host);
  storage.setItem(oldKey, "500");
  assert.equal(isInstallPromoDismissed(storage, host, 499), true);
  assert.equal(isInstallPromoDismissed(storage, host, 500), false);
  assert.deepEqual([...values], [[oldKey, "500"]]);
  dismissInstallPromo(storage);
  assert.equal(isInstallPromoDismissed(storage, host, 9999999999999), true);
  assert.equal(values.get(oldKey), "500");
});

test("manual Android defaults to its browser and an actionable offer starts at the site button", () => {
  assert.equal(androidTutorialPath("Android Chrome/132", true), 0);
  assert.equal(androidTutorialPath("Android Chrome/132", false), 1);
  assert.equal(androidTutorialPath("Android Firefox/140", false), 2);
  assert.equal(androidTutorialPath("Android; wv) Chrome/132", false), 3);
});
const captureScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([, code]) =>
  code.includes("beforeinstallprompt"),
)?.[1];

function browser(navigator = { userAgent: "Android", platform: "Linux" }) {
  const host = new EventTarget();
  const media = Object.assign(new EventTarget(), { matches: false });
  host.navigator = navigator;
  host.matchMedia = () => media;
  runInNewContext(captureScript, { window: host, Event });
  return host;
}

function offer(host, prompt, userChoice = Promise.resolve({ outcome: "accepted" })) {
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt,
    userChoice,
  });
  host.dispatchEvent(event);
  return event;
}

test("an install offer before React mounts survives unmounting and navigation", () => {
  assert.ok(html.indexOf(captureScript) < html.indexOf("</head>"));
  const host = browser();
  assert.equal(getInstallStatus(host), "manual");
  assert.equal(offer(host, async () => {}).defaultPrevented, true);
  let changes = 0;
  const unsubscribe = subscribeToInstallStatus(() => changes++, host);
  assert.equal(getInstallStatus(host), "ready");
  host.dispatchEvent(new Event("popstate"));
  unsubscribe();
  host.dispatchEvent(new Event("pageshow"));
  assert.equal(changes, 0);
  assert.equal(getInstallStatus(host), "ready");
});

test("a click invokes prompt synchronously once, dismissal keeps manual help available", async () => {
  const host = browser();
  let calls = 0;
  const choice = Promise.withResolvers();
  offer(
    host,
    async () => {
      calls++;
    },
    choice.promise,
  );
  const result = promptInstall(host);
  assert.equal(calls, 1);
  assert.equal(await promptInstall(host), "unavailable");
  choice.resolve({ outcome: "dismissed" });
  assert.equal(await result, "dismissed");
  assert.equal(getInstallStatus(host), "manual");
  assert.equal(calls, 1);
});

test("exceptions and rejections consume the event; a fresh offer may be used", async () => {
  const host = browser();
  offer(host, () => {
    throw new Error("unavailable");
  });
  assert.equal(await promptInstall(host), "error");
  assert.equal(await promptInstall(host), "unavailable");
  const choice = Promise.withResolvers();
  offer(host, async () => {}, choice.promise);
  const result = promptInstall(host);
  let laterCalls = 0;
  offer(host, async () => {
    laterCalls++;
    return { outcome: "accepted" };
  });
  assert.equal(await promptInstall(host), "unavailable");
  choice.reject(new Error("closed"));
  assert.equal(await result, "error");
  assert.equal(getInstallStatus(host), "ready");
  assert.equal(laterCalls, 0);
  assert.equal(await promptInstall(host), "accepted");
  assert.equal(laterCalls, 1);
  assert.equal(getInstallStatus(host), "manual");
});

test("appinstalled clears the event and standalone suppresses installation on entry or return", async () => {
  const host = browser();
  let changes = 0;
  const unsubscribe = subscribeToInstallStatus(() => changes++, host);
  offer(host, async () => {});
  const media = host.matchMedia();
  media.matches = true;
  media.dispatchEvent(new Event("change"));
  host.dispatchEvent(new Event("pageshow"));
  assert.equal(getInstallStatus(host), "standalone");
  assert.equal(await promptInstall(host), "unavailable");
  host.dispatchEvent(new Event("appinstalled"));
  media.matches = false;
  assert.equal(getInstallStatus(host), "installed");
  assert.equal(host.loorInstallSignals.pending, null);
  assert.equal(changes, 4);
  unsubscribe();
});

test("iPhone, desktop-mode iPad and standalone iOS cannot invoke a native prompt", async () => {
  for (const nav of [
    { userAgent: "iPhone Version/18.0 Mobile Safari/604.1", platform: "iPhone" },
    {
      userAgent: "Macintosh Version/18.0 Safari/605.1",
      platform: "MacIntel",
      userAgentData: { platform: "macOS" },
      maxTouchPoints: 5,
    },
  ]) {
    const host = browser(nav);
    assert.equal(detectInstallPlatform(nav), "apple");
    assert.equal(isAppleSafariContext(nav), true);
    let calls = 0;
    offer(host, async () => {
      calls++;
    });
    assert.equal(await promptInstall(host), "unavailable");
    assert.equal(calls, 0);
    nav.standalone = true;
    assert.equal(getInstallStatus(host), "standalone");
  }
  assert.equal(
    isAppleSafariContext({ userAgent: "iPhone Version/18.0 Safari/605.1 Instagram" }),
    false,
  );
  assert.equal(
    detectInstallPlatform({ userAgent: "Macintosh", platform: "MacIntel", maxTouchPoints: 0 }),
    "unknown",
  );
});

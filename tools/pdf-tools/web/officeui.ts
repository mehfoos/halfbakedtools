// Office files to PDF: the page. Converts Word, Excel, PowerPoint and OpenDocument files to PDF with LibreOffice,
// compiled to run inside the browser (WebAssembly, npm @matbee/libreoffice-converter). The engine is large, so it is
// only downloaded when the visitor asks for it, and then kept in this browser's storage for this site.
//
// This is the one file in the tool allowed to set up a service worker (public/sw.js); privacy.test.ts checks that.
// The engine needs "cross-origin isolation" (two headers GitHub Pages can't send), and its background workers are
// started from web addresses, which a policy written in the page does not bind; the service worker adds the headers
// and the policy to those files instead. So the engine is never started unless the service worker is in control and
// the page is isolated (see `ready` below).
import { attemptSeconds, extensionOf, INIT_SECONDS, isOfficeFile, MAX_ATTEMPTS, pdfName, SETTLE_SECONDS, uniqueName } from "./officeconv.ts";
import { safeName } from "./session.ts";
import { CSP } from "./csp.ts";

/** Where the service worker works: this page, and the engine's files (both scopes are paths under the site's base). */
const SCOPES = ["tools/pdf-tools/office-to-pdf/", "tools/pdf-tools/vendor/lo"];

type Converter = {
  initialize(): Promise<void>;
  convert(input: Uint8Array, options: { outputFormat: "pdf" }, filename?: string): Promise<{ data: Uint8Array }>;
};

export function startOffice(root: HTMLElement, base: string, version: string) {
  const $ = <T extends HTMLElement = HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!;
  const status = $("oStatus");
  const say = (text: string, kind: "info" | "bad" | "good" = "info") => { status.hidden = !text; status.textContent = text; status.className = `notice ${kind} small`; };
  const sw = navigator.serviceWorker;
  const ready = () => !!sw?.controller && self.crossOriginIsolated === true;
  const results = $("oResults"), picker = $<HTMLInputElement>("oPicker");
  let converter: Converter | null = null;
  let busy = false;
  const names = new Set<string>();   // the PDFs' names so far on this page, so two never share one

  // SharedArrayBuffer only exists once the page is isolated, so it can only be checked after setting up.
  const canRun = !!sw && typeof DecompressionStream !== "undefined" && (!ready() || typeof SharedArrayBuffer !== "undefined");
  $("oSetup").hidden = ready(); $("oConvert").hidden = !ready(); $("oRemoveRow").hidden = !ready();
  if (!canRun) {
    $<HTMLButtonElement>("oEnable").disabled = true;
    say("This browser can't run the converter. Try a current version of Chrome, Edge, Firefox or Safari on a computer.", "bad");
  }

  $("oEnable").addEventListener("click", async () => {
    if (busy || !sw) return;
    busy = true; say("Setting up…");
    try {
      // Two scopes, one script: this page, and the engine's own files. Chrome matches a worker started from a web
      // address by that address, not by the page that starts it (measured 13 Dec 2026: with this page's scope alone,
      // the engine's worker loaded without the headers and failed), so the engine's workers need a scope of their own.
      for (const s of SCOPES) {
        const reg = await sw.register(`${base}tools/pdf-tools/sw.js?v=${encodeURIComponent(version)}&csp=${encodeURIComponent(CSP)}`, { scope: `${base}${s}` });
        await new Promise<void>((done) => {
          const check = () => { if (reg.active) done(); };
          check(); (reg.installing ?? reg.waiting)?.addEventListener("statechange", check);
          setTimeout(done, 8000);
        });
      }
      location.reload();          // the page must be loaded again, through the service worker, to become isolated
    } catch (e) { console.error(e); busy = false; say("The converter couldn't be set up in this browser (private browsing windows often block it).", "bad"); }
  });

  $("oRemove").addEventListener("click", async () => {
    if (busy) return;
    stop();
    for (const name of await caches.keys()) if (name.startsWith("pdf-tools-office-engine-")) await caches.delete(name);
    for (const reg of await sw.getRegistrations()) if (SCOPES.some((x) => reg.scope.endsWith(`/${x}`))) await reg.unregister();
    location.reload();
  });

  /** Stops the converter at once, whatever it is doing (its own "destroy" waits for an answer a stuck converter never gives). */
  function stop() {
    (converter as unknown as { worker?: Worker | null } | null)?.worker?.terminate();
    converter = null;
  }

  /** The converter, started if need be. Starting can get stuck too, once the engine is downloaded and is setting
   *  itself up (measured: "Initializing LibreOfficeKit"); that step normally takes a second or two, so it gets
   *  INIT_SECONDS, then the converter is stopped and started again. The download before it has no limit. */
  async function engine(): Promise<Converter> {
    if (!ready()) throw new Error("The converter isn't set up.");
    for (let attempt = 1; !converter; attempt++) {
      if (attempt > MAX_ATTEMPTS) throw new Error("stuck while starting");
      const { WorkerBrowserConverter, createWasmPaths } = await import("@matbee/libreoffice-converter/browser");
      const vendor = new URL(`${base}tools/pdf-tools/vendor/`, location.href).href;
      let settingUp = 0;
      const c = new WorkerBrowserConverter({
        ...createWasmPaths(`${vendor}lo/`), browserWorkerJs: `${vendor}lo-worker/browser.worker.global.js`,
        onProgress: (p: { message?: string }) => { if (!settingUp && /filesystem|LibreOfficeKit/i.test(p.message ?? "")) settingUp = Date.now(); },
      }) as unknown as Converter;
      converter = c;
      let timer = 0;
      const stuck = new Promise<false>((r) => { timer = window.setInterval(() => { if (settingUp && Date.now() - settingUp > INIT_SECONDS * 1000) r(false); }, 1000); });
      let ok: boolean;
      try { ok = await Promise.race([c.initialize().then(() => true), stuck]); }
      catch (e) { stop(); throw e; }
      finally { clearInterval(timer); }
      if (!ok) { stop(); say("The converter got stuck while starting, so it was restarted…"); }
      else await new Promise((r) => setTimeout(r, SETTLE_SECONDS * 1000));
    }
    return converter;
  }

  /** One file: up to MAX_ATTEMPTS tries, each with its own time limit; a stuck converter is stopped and started again. */
  async function convertOne(f: File, n: number, of: number): Promise<Uint8Array> {
    const bytes = new Uint8Array(await f.arrayBuffer()), ext = extensionOf(f.name);
    const which = of > 1 ? ` (${n} of ${of})` : "";
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      say(attempt === 1 ? `Converting ${f.name}${which}…` : `The converter got stuck, so it was restarted. Trying ${f.name} again (attempt ${attempt} of ${MAX_ATTEMPTS})…`);
      const c = await engine();
      let timer = 0;
      const limit = new Promise<null>((r) => { timer = window.setTimeout(() => r(null), attemptSeconds(bytes.length, attempt) * 1000); });
      const out = await Promise.race([c.convert(bytes.slice(), { outputFormat: "pdf" }, `document.${ext}`), limit]);
      clearTimeout(timer);
      if (out) return out.data;
      stop();
    }
    throw new Error("stuck");
  }

  async function run(files: File[]) {
    if (!files.length || busy || !ready()) return;
    busy = true; picker.disabled = true;
    try {
      if (!converter) say("Starting the converter… The first time on this device, this downloads it, which can take a few minutes.");
      await engine();
      for (const [i, f] of files.entries()) {
        const row = document.createElement("li");
        if (!isOfficeFile(f.name)) { row.textContent = `${f.name}: not a kind of file this page converts.`; results.append(row); continue; }
        try {
          const pdf = await convertOne(f, i + 1, files.length);
          const name = uniqueName(safeName(pdfName(f.name)), names);
          const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([pdf as BlobPart], { type: "application/pdf" })), download: name, textContent: `Download ${name}`, className: "button" });
          row.append(a, ` ${Math.max(1, Math.round(pdf.length / 1000))} kB, from ${f.name}`);
        } catch (e) {
          console.error(e);
          row.textContent = String(e).includes("stuck")
            ? `${f.name}: the converter got stuck ${MAX_ATTEMPTS} times and was stopped. Closing other tabs and trying again may help.`
            : `${f.name}: couldn't be converted. It may be damaged, password-protected, or use something the converter doesn't support.`;
        }
        results.append(row);
      }
      say("Done. Check each PDF against the original before relying on it.", "good");
    } catch (e) { console.error(e); stop(); say("The converter couldn't start. It needs a lot of memory; closing other tabs may help. Phones and tablets often can't run it.", "bad"); }
    finally { busy = false; picker.disabled = false; }
  }

  picker.addEventListener("change", () => { const files = [...(picker.files ?? [])]; picker.value = ""; void run(files); });
  const drop = $("oDrop");
  drop.addEventListener("dragover", (e) => { if (ready()) { e.preventDefault(); drop.classList.add("over"); } });
  drop.addEventListener("dragleave", () => drop.classList.remove("over"));
  drop.addEventListener("drop", (e) => { e.preventDefault(); drop.classList.remove("over"); void run([...(e.dataTransfer?.files ?? [])]); });
}

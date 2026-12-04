// Does the saving. It runs here, not in the popup, so a save finishes even if the popup closes.
importScripts("convert.js");

const DEFAULT_TITLE = "Save this page to the Coppermind";

// The vault is a folder inside Chrome's Downloads folder, so a download named "The Coppermind/Ingestion/Raw/<file>"
// lands straight in the vault. If the vault ever moves, change VAULT_FOLDER (a path inside Downloads).
const VAULT_FOLDER = "The Coppermind";
const RAW_PATH = VAULT_FOLDER + "/Ingestion/Raw";
const IMAGE_PATH = VAULT_FOLDER + "/_attachments/Web";

function waitForDownload(id, ms) {
  return new Promise((resolve) => {
    let done = false;
    const finish = (item) => {
      if (done) return;
      done = true;
      chrome.downloads.onChanged.removeListener(onChange);
      clearTimeout(timer);
      clearInterval(poll);
      resolve(item);
    };
    const check = async () => {
      const [item] = await chrome.downloads.search({ id });
      if (item && item.state !== "in_progress") finish(item);
    };
    const onChange = (delta) => { if (delta.id === id && delta.state) check(); };
    const timer = setTimeout(() => finish(null), ms);
    // Asking Chrome every few seconds keeps this worker awake through a long download.
    const poll = setInterval(check, 5000);
    chrome.downloads.onChanged.addListener(onChange);
    check();
  });
}

// Downloads one file into the vault. wrongType(mime) says whether what arrived is not what was asked for.
// Returns { ok, path, name } or { ok: false, why }.
async function download(url, filename, ms, wrongType) {
  let id;
  try {
    id = await chrome.downloads.download({ url, filename, conflictAction: "uniquify", saveAs: false });
  } catch (e) {
    return { ok: false, why: (e && e.message) || "Chrome refused the download" };
  }
  const item = await waitForDownload(id, ms);
  if (!item) {
    await chrome.downloads.cancel(id).catch(() => {});
    return { ok: false, why: "it didn't finish in time" };
  }
  if (item.state !== "complete") return { ok: false, why: item.error || "download failed" };
  if (wrongType && wrongType(String(item.mime || "").toLowerCase())) {
    // The server sent something else (an error or sign-in page): remove the file this call just made.
    await chrome.downloads.removeFile(id).catch(() => {});
    return { ok: false, why: "the server sent " + item.mime + " instead" };
  }
  const path = item.filename.replace(/\\/g, "/");
  return { ok: true, path, name: path.split("/").pop() };
}

const notImage = (mime) => !!mime && !mime.startsWith("image/") && mime !== "application/octet-stream";
const notPdf = (mime) => !!mime && !/pdf|octet-stream|binary|x-download|force-download/.test(mime);

const dataUrl = (markdown) => "data:text/markdown;charset=utf-8," + encodeURIComponent(markdown);
const TOO_BIG = 1.9e6;

async function savePage({ page, details, chosen }) {
  const stem = PM.imageStem(details.title, page.url);
  const wanted = page.images.filter((i) => chosen.includes(i.id));
  const results = {};

  // Check the size before saving any image, so a page that is too large leaves nothing behind.
  const trial = {};
  wanted.forEach((i) => { trial[i.id] = { file: `${stem} 000.${i.ext}` }; });
  const size = dataUrl(PM.assemble(page, details, trial, stem)).length;
  if (size > TOO_BIG) return { ok: false, message: "Too large to save in one file (" + Math.round(size / 1000) + " KB)" };

  let misplaced = "";
  const queue = wanted.map((img, n) => ({ img, n: n + 1 }));
  const worker = async () => {
    for (let job = queue.shift(); job; job = queue.shift()) {
      const { img, n } = job;
      const got = await download(img.url, `${IMAGE_PATH}/${stem}/${stem} ${n}.${img.ext || "jpg"}`, 30000, notImage);
      results[img.id] = got.ok ? { file: got.name } : { failed: got.why };
      if (got.ok && !got.path.includes("/_attachments/Web/")) misplaced = got.path;
    }
  };
  await Promise.all([worker(), worker(), worker()]);

  const markdown = PM.assemble(page, details, results, stem);
  const saved = Object.values(results).filter((r) => r.file).length;
  const failed = wanted.length - saved;
  const url = dataUrl(markdown);
  const md = url.length > TOO_BIG
    ? { ok: false, why: "it is too large for one file" }
    : await download(url, `${RAW_PATH}/${PM.fileName(details.site, details.title)}`, 15000);
  if (!md.ok) {
    return { ok: false, message: "The page was not saved: " + md.why + (saved ? `. ${saved} image(s) are in _attachments/Web/${stem}/` : "") };
  }
  if (!/\/Ingestion\/Raw\/[^/]+$/.test(md.path) || misplaced) {
    return { ok: false, message: "Saved outside the vault (check Chrome's download location): " + (misplaced || md.path) };
  }
  const images = wanted.length ? `, ${saved} of ${wanted.length} image(s) saved` : "";
  return { ok: true, partial: failed > 0, message: `Saved to Ingestion/Raw: ${md.name}${images}` };
}

async function savePdf({ url, site, title }) {
  if (!/^https?:\/\//i.test(url)) return { ok: false, message: "Only a PDF on the web can be saved this way" };
  const got = await download(url, `${RAW_PATH}/${PM.fileName(site, title, "pdf")}`, 120000, notPdf);
  if (!got.ok) return { ok: false, message: "The PDF was not saved: " + got.why };
  return /\/Ingestion\/Raw\/[^/]+$/.test(got.path)
    ? { ok: true, message: "Saved the PDF to Ingestion/Raw: " + got.name }
    : { ok: false, message: "Saved outside the vault (check Chrome's download location): " + got.path };
}

async function flash(tabId, result) {
  const text = result.ok && !result.partial ? "✓" : "!";
  const color = result.ok ? (result.partial ? "#b87333" : "#2e8b57") : "#c0392b";
  await chrome.action.setBadgeBackgroundColor({ tabId, color });
  await chrome.action.setBadgeText({ tabId, text });
  await chrome.action.setTitle({ tabId, title: result.message });
  setTimeout(() => {
    chrome.action.setBadgeText({ tabId, text: "" }).catch(() => {});
    chrome.action.setTitle({ tabId, title: DEFAULT_TITLE }).catch(() => {});
  }, 8000);
}

chrome.runtime.onMessage.addListener((message, sender, respond) => {
  // Only this extension's own pages (the popup) may ask for a save.
  if (sender.id !== chrome.runtime.id) return false;
  const job = message.type === "save-page" ? savePage : message.type === "save-pdf" ? savePdf : null;
  if (!job) return false;
  (async () => {
    let result;
    try {
      result = await job(message);
    } catch (e) {
      result = { ok: false, message: "Error: " + ((e && e.message) || e) };
    }
    if (message.tabId) await flash(message.tabId, result).catch(() => {});
    respond(result);
  })();
  return true; // the answer comes later
});

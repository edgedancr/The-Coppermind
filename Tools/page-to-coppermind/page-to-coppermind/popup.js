// The check-before-saving window. Everything from the page is written as text or a field value, never as HTML.
const $ = (id) => document.getElementById(id);
let tabId = null;
let page = null;
let busy = false;

const status = (text) => { $("status").textContent = text; };

function el(tag, props, ...children) {
  const node = Object.assign(document.createElement(tag), props || {});
  node.append(...children);
  return node;
}

async function send(message) {
  if (busy) return;
  busy = true;
  document.querySelectorAll("button.go").forEach((b) => { b.disabled = true; });
  status("Saving… you can close this window.");
  try {
    const result = await chrome.runtime.sendMessage({ ...message, tabId });
    status(result ? result.message : "No answer from the extension; check chrome://downloads");
  } catch (e) {
    status("Error: " + ((e && e.message) || e));
  }
  busy = false;
  document.querySelectorAll("button.go").forEach((b) => { b.disabled = false; });
}

const savePdf = (url) => send({
  type: "save-pdf",
  url,
  site: $("site").value || (page && page.site) || "Web",
  title: $("title").value || (page && page.title) || "Untitled",
});

function showPdfs(pdfs) {
  const likely = pdfs.find((p) => p.likely);
  if (likely) {
    $("pdf").hidden = false;
    $("pdf-label").textContent = `Link: “${likely.label}”`;
    $("pdf-label").title = likely.url;
    $("pdf-save").onclick = () => savePdf(likely.url);
  }
  const rest = pdfs.filter((p) => p !== likely);
  if (!rest.length) return;
  $("more-pdfs").hidden = false;
  rest.forEach((p) => {
    const button = el("button", { className: "go second", type: "button", textContent: "Save" });
    button.onclick = () => savePdf(p.url);
    $("more-list").append(el("div", { title: p.url, style: "margin-top:4px" }, button, " " + p.label));
  });
}

function count() {
  const boxes = [...document.querySelectorAll("#images input")];
  const chosen = boxes.filter((b) => b.checked).length;
  $("images-label").textContent = boxes.length ? `Images: ${chosen} of ${boxes.length} will be saved` : "Images: none found";
  $("save").textContent = chosen ? "Save page and images" : "Save page";
}

function showForm() {
  $("form").hidden = false;
  $("title").value = page.title;
  $("site").value = page.site;
  $("published").value = page.published;
  $("original").value = page.originalPublication;

  const useAuthor = (a) => {
    $("author").value = a ? a.name : "";
    $("author-from").textContent = a ? "Found in: " + a.from : "No author found";
  };
  useAuthor(page.authors[0]);
  page.authors.slice(1).forEach((a) => {
    const chip = el("button", { className: "chip", type: "button", textContent: a.name, title: "Found in: " + a.from });
    chip.onclick = () => useAuthor(a);
    $("author-others").append(chip);
  });

  page.images.forEach((img) => {
    const box = el("input", { type: "checkbox", checked: !img.tiny && !img.extra, value: String(img.id) });
    box.onchange = count;
    const size = img.width && img.height ? `${img.width}×${img.height}` : "size not known";
    const note = img.extra ? "not in the text" : img.tiny ? "tiny" : size;
    const thumb = el("img", { src: img.url, alt: "" });
    const name = img.alt || decodeURIComponent(img.url.split("?")[0].split("/").pop().replace(/%(?![0-9a-f]{2})/gi, "%25"));
    $("images").append(el("label", { className: "thumb", title: img.url.slice(0, 300) }, thumb, box, " " + note, el("span", { textContent: name.slice(0, 80) })));
  });
  count();

  const lost = page.unsavable;
  if (lost.drawings || lost.frames) {
    $("unsavable").hidden = false;
    $("unsavable").textContent = `Can't be saved: ${lost.drawings} drawing(s) made in the page and ${lost.frames} embedded frame(s) or video(s). Check the page for figures among them.`;
  }

  $("form").onsubmit = (e) => {
    e.preventDefault();
    send({
      type: "save-page",
      page,
      details: {
        title: $("title").value,
        site: $("site").value,
        author: $("author").value,
        published: $("published").value,
        originalPublication: $("original").value,
      },
      chosen: [...document.querySelectorAll("#images input:checked")].map((b) => Number(b.value)),
    });
  };
}

// A PDF open in the tab: there is nothing to read, so offer to save the file.
function openPdf(url) {
  const name = decodeURIComponent(url.split("?")[0].split("/").pop().replace(/%(?![0-9a-f]{2})/gi, "%25")).replace(/\.pdf$/i, "");
  page = { site: new URL(url).hostname.replace(/^www\./, ""), title: name || "Untitled" };
  $("pdf").hidden = false;
  $("pdf").querySelector("strong").textContent = "This tab is a PDF.";
  $("pdf-save").textContent = "Save the PDF";
  $("pdf-save").onclick = () => savePdf(url);
  status("");
}

(async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab || !/^https?:\/\//.test(tab.url || "")) return status("Chrome doesn't allow extensions on this kind of page.");
  tabId = tab.id;
  const looksPdf = /\.pdf$/i.test(new URL(tab.url).pathname);
  try {
    await chrome.scripting.executeScript({
      target: { tabId },
      files: ["lib/Readability.js", "lib/turndown.js", "lib/turndown-plugin-gfm.js", "convert.js", "content.js"],
    });
    const [res] = await chrome.scripting.executeScript({ target: { tabId }, func: () => window.PMPreview() });
    const found = res && res.result;
    if (!found) throw new Error("No response from the page");
    if (found.isPdf) return openPdf(tab.url);
    page = found;
  } catch (e) {
    if (looksPdf) return openPdf(tab.url);
    return status("Error: " + ((e && e.message) || e));
  }
  showPdfs(page.pdfs || []);
  if (!page.ok) {
    $("site").value = page.site || "";
    $("title").value = page.title || "";
    return status(page.message);
  }
  showForm();
  status("");
})();

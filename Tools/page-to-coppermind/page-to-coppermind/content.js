// Injected on demand by popup.js. Defines window.PMPreview(), which reads the page and returns what the popup shows.
// Nothing is saved here; background.js does the saving after you press a button.
(function () {
  // For image addresses with no file ending, ask the server what kind of file it is.
  async function typeOf(url) {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 4000);
    try {
      const r = await fetch(url, { method: "HEAD", signal: stop.signal });
      return PM.extFromType(r.headers.get("content-type"));
    } catch (e) {
      return "";
    } finally {
      clearTimeout(timer);
    }
  }

  window.PMPreview = async function () {
    try {
      if (document.contentType === "application/pdf") return { ok: false, isPdf: true, url: location.href, title: document.title, pdfs: [] };
      if (document.contentType && document.contentType !== "text/html") {
        return { ok: false, message: "Not a web page: save the file itself instead", pdfs: [] };
      }
      const page = PM.extract(document, location.href.split("#")[0], new Date().toISOString());
      if (page.ok) {
        await Promise.all(page.images.filter((i) => !i.ext).map(async (i) => { i.ext = (await typeOf(i.url)) || "jpg"; }));
      }
      return page;
    } catch (e) {
      return { ok: false, message: (e && e.message) || "Something went wrong", pdfs: [] };
    }
  };
})();

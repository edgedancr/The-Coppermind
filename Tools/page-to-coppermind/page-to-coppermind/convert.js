// Turns a web page into Coppermind-style Markdown.
// extract() reads the page (needs a DOM and the globals Readability, TurndownService and turndownPluginGfm).
// assemble() and the name helpers are plain string work, so background.js can use them too.
// Kept free of Chrome APIs so it can be tested in Node.
(function (root) {
  const PM = {};

  // Stands for one image in the Markdown until the file names are known.
  PM.token = (id) => `\uE000IMG${id}\uE000`;

  const IMAGE_EXTS = ["jpg", "jpeg", "png", "gif", "webp", "svg", "avif", "bmp"];

  // ---------- names ----------

  PM.sanitize = function (s, max) {
    // [ ] # ^ would break an Obsidian link; the rest are characters Windows or Chrome refuse.
    let out = String(s || "")
      .replace(/[\u0000-\u001f\u007f-\u009f\u200B-\u200F\u2028-\u202E\u2060-\u2069\uFEFF\uE000-\uF8FF<>:"\/\\|?*\[\]#^%~]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[. ]+/, "")
      .replace(/[. ]+$/, "");
    if (max && out.length > max) out = out.slice(0, max).replace(/[\ud800-\udbff]$/, "").replace(/[. ]+$/, "");
    return out;
  };

  PM.fileName = function (site, title, ext) {
    const s = PM.sanitize(site, 40) || "Web";
    const t = PM.sanitize(title, 90) || "Untitled Page";
    return `${s} - ${t}.${ext || "md"}`;
  };

  function hash(s) {
    let h = 5381;
    for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
    return h.toString(36).padStart(6, "0").slice(-6);
  }

  // Folder and file stem for a page's images. The short code from the URL keeps names unique across the vault.
  PM.imageStem = (title, url) => `${PM.sanitize(title, 50) || "Web page"} ${hash(String(url))}`;

  PM.extFromUrl = function (url) {
    const data = String(url).match(/^data:image\/([a-z0-9.+-]+)/i);
    if (data) return PM.extFromType("image/" + data[1]);
    try {
      const u = new URL(url);
      const m = u.pathname.match(/\.([a-z0-9]{3,4})$/i);
      const e = ((m && m[1]) || u.searchParams.get("format") || u.searchParams.get("fm") || "").toLowerCase();
      return IMAGE_EXTS.includes(e) ? e : "";
    } catch (err) {
      return "";
    }
  };

  PM.extFromType = function (type) {
    const m = String(type || "").toLowerCase().match(/^image\/([a-z0-9.+-]+)/);
    if (!m) return "";
    const e = { jpeg: "jpg", "svg+xml": "svg", "x-ms-bmp": "bmp" }[m[1]] || m[1];
    return IMAGE_EXTS.includes(e) ? e : "";
  };

  PM.isoDate = function (value) {
    if (!value) return "";
    const m = String(value).match(/^(\d{4}-\d{2}-\d{2})/);
    if (m) return m[1];
    const d = new Date(value);
    return isNaN(d) ? "" : d.toISOString().slice(0, 10);
  };

  // ---------- page details ----------

  function meta(doc, ...names) {
    for (const n of names) {
      const el = doc.querySelector(`meta[property="${n}"], meta[name="${n}"], meta[itemprop="${n}"]`);
      if (el && el.getAttribute("content")) return el.getAttribute("content").trim();
    }
    return "";
  }

  function jsonLd(doc) {
    const out = { authors: [] };
    doc.querySelectorAll('script[type="application/ld+json"]').forEach((s) => {
      try {
        const data = JSON.parse(s.textContent);
        const list = Array.isArray(data) ? data : data["@graph"] || [data];
        for (const o of list) {
          if (!o || typeof o !== "object") continue;
          if (o.datePublished && !out.published) out.published = o.datePublished;
          for (const a of [].concat(o.author || [])) {
            let n = typeof a === "string" ? a : a && a.name;
            if (!n && a && a["@id"]) n = (list.find((x) => x && x["@id"] === a["@id"] && x.name) || {}).name;
            if (n) out.authors.push(n);
          }
        }
      } catch (e) {}
    });
    return out;
  }

  const mainArea = (doc) => doc.querySelector("article") || doc.querySelector("main, [role=main]") || doc.body;
  const oneLine = (s) => String(s || "").replace(/\s+/g, " ").trim();

  // A visible "By Jane Doe" line near the article.
  function visibleByline(doc) {
    const area = mainArea(doc);
    if (!area) return "";
    const name = /^\p{Lu}[\p{L}'’.-]*(?:,? (?:\p{Lu}[\p{L}'’.-]*|de|da|del|van|von|der|den|le|la|and|&)){0,7}$/u;
    for (const el of area.querySelectorAll("p, div, span, h2, h3, h4, h5, h6, address, [rel=author]")) {
      const t = oneLine(el.textContent);
      if (t.length > 80) continue;
      const m = t.match(/^(?:[Ww]ritten [Bb]y|[Bb][Yy]):? (.+)$/);
      if (m && name.test(m[1])) return m[1];
    }
    return "";
  }

  // Every likely author, best first, each with where it was found.
  PM.authors = function (doc, ld, byline) {
    const found = [
      [visibleByline(doc), "byline on the page"],
      ...ld.authors.map((a) => [a, "page data"]),
      [meta(doc, "citation_author"), "citation tag"],
      [meta(doc, "author", "article:author", "twitter:creator"), "author tag"],
      [byline, "article text"],
    ];
    const out = [];
    for (const [raw, from] of found) {
      const a = oneLine(raw).replace(/^by\s+/i, "");
      if (!a || a.length > 80 || /^(https?:|@)/i.test(a) || /min read|\d{4}/i.test(a)) continue;
      if (!out.some((x) => x.name.toLowerCase() === a.toLowerCase())) out.push({ name: a, from });
    }
    return out;
  };

  // A sentence such as "X was originally published in the APTI Bulletin Winter 2005".
  PM.originalPublication = function (doc) {
    const area = mainArea(doc);
    if (!area) return "";
    const re = /\b(originally (?:published|appeared|printed|posted)|first (?:published|appeared)|reprinted (?:from|with))\b/i;
    for (const el of area.querySelectorAll("p, li, div, em, span, small")) {
      if (el.querySelector("p, li, div")) continue;
      const t = oneLine(el.textContent);
      if (re.test(t) && t.length <= 300) return t;
    }
    return "";
  };

  // "About Us - Arena.ai" on site "Arena AI" -> "About Us"
  PM.stripSite = function (title, site, host) {
    const norm = (x) => String(x || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    const stem = norm(String(host || "").replace(/\.[a-z]{2,}$/i, ""));
    const sites = [norm(site), stem, norm(host)].filter((x) => x.length >= 3);
    const parts = title.split(/\s+[|\-–—·•:]\s+/);
    if (parts.length < 2) return title;
    const last = norm(parts[parts.length - 1]);
    if (last.length >= 3 && sites.some((x) => x.includes(last) || last.includes(x))) {
      return parts.slice(0, -1).join(" - ").trim() || title;
    }
    return title;
  };

  // ---------- PDF links ----------

  function absolute(value, base) {
    try {
      const u = new URL(String(value).trim(), base);
      return /^(https?:|data:image\/)/i.test(u.href) ? u.href : "";
    } catch (e) {
      return "";
    }
  }

  // PDF links on the page. "likely" marks one that looks like a PDF of this article.
  PM.findPdfs = function (doc, url, title) {
    const base = doc.baseURI && /^https?:/.test(doc.baseURI) ? doc.baseURI : url;
    const words = (s) => String(s).toLowerCase().match(/[a-z]{4,}/g) || [];
    const titleWords = [...new Set(words(title))];
    const out = [];
    const add = (href, label, likely) => {
      const full = absolute(href, base);
      if (!full || !/^https?:/.test(full)) return;
      const same = out.find((x) => x.url === full);
      if (same) { same.likely = same.likely || likely; return; }
      out.push({ url: full, label: oneLine(label).slice(0, 100) || decodeURI(full.split("/").pop()).slice(0, 100), likely });
    };
    const cite = meta(doc, "citation_pdf_url");
    if (cite) add(cite, "PDF named in the page's citation tags", true);
    doc.querySelectorAll('link[rel~="alternate"][type="application/pdf"]').forEach((l) => add(l.getAttribute("href"), "PDF version", true));
    doc.querySelectorAll("a[href]").forEach((a) => {
      const full = absolute(a.getAttribute("href"), base);
      if (!full) return;
      let path = "";
      try { path = new URL(full).pathname; } catch (e) { return; }
      if (!/\.pdf$/i.test(path)) return;
      const label = oneLine(a.textContent || a.getAttribute("title") || a.getAttribute("aria-label"));
      const file = words(path.split("/").pop());
      const shared = titleWords.filter((w) => file.includes(w)).length;
      const asks = /(download|view|get|read|save|print|full[- ]?text).{0,20}pdf|^pdf$|pdf version|download (the )?(article|paper|report)/i.test(label);
      add(full, label, asks || (titleWords.length > 1 && shared >= Math.min(3, titleWords.length)));
    });
    return out.sort((a, b) => b.likely - a.likely).slice(0, 8);
  };

  // ---------- images ----------

  // The candidates in a srcset, read the way a browser does (URLs may contain commas).
  PM.parseSrcset = function (value) {
    const out = [];
    const s = String(value || "");
    let i = 0;
    while (i < s.length) {
      while (i < s.length && /[\s,]/.test(s[i])) i++;
      let j = i;
      while (j < s.length && !/\s/.test(s[j])) j++;
      let url = s.slice(i, j);
      if (!url) break;
      i = j;
      let desc = "";
      if (/,$/.test(url)) url = url.replace(/,+$/, "");
      else {
        while (j < s.length && s[j] !== ",") j++;
        desc = s.slice(i, j).trim();
        i = j;
      }
      const m = desc.match(/^([\d.]+)([wx])$/i);
      out.push({ url, size: m ? parseFloat(m[1]) : 1, unit: m ? m[2].toLowerCase() : "x" });
    }
    return out;
  };

  // The largest version of an image that the page names.
  PM.bestImageUrl = function (img, base) {
    // 1. A link around the image that points straight at an image file is the full-size copy.
    const a = img.closest && img.closest("a[href]");
    if (a) {
      const full = absolute(a.getAttribute("href"), base);
      if (full && /^https?:/.test(full) && /\.(jpe?g|png|gif|webp|avif)$/i.test(new URL(full).pathname)) return full;
    }
    // 2. The biggest entry of its srcset, including a <picture>'s sources.
    const sets = [img.getAttribute("srcset"), img.getAttribute("data-srcset"), img.getAttribute("data-lazy-srcset")];
    const picture = img.parentElement && img.parentElement.tagName === "PICTURE" ? img.parentElement : null;
    if (picture) picture.querySelectorAll("source").forEach((s) => sets.push(s.getAttribute("srcset") || s.getAttribute("data-srcset")));
    const all = sets.flatMap((s) => PM.parseSrcset(s)).filter((c) => absolute(c.url, base));
    const byWidth = all.filter((c) => c.unit === "w");
    const pool = byWidth.length ? byWidth : all.filter((c) => c.size > 1);
    if (pool.length) return absolute(pool.sort((x, y) => y.size - x.size)[0].url, base);
    // 3. A lazy-loading attribute, then what the page has loaded, then src.
    for (const v of [img.getAttribute("data-orig-file"), img.getAttribute("data-src"), img.getAttribute("data-lazy-src"),
      img.getAttribute("data-original"), img.currentSrc, img.getAttribute("src"), all[0] && all[0].url]) {
      if (!v) continue;
      const full = absolute(v, base);
      // Skip the tiny inline placeholders that lazy loaders put in src.
      if (full && !(full.startsWith("data:") && full.length < 600)) return full;
    }
    return "";
  };

  // Size as far as it is known. An image that hasn't loaded has no size, and that must not count against it.
  function knownSize(img, best) {
    let w = parseInt(img.getAttribute("width"), 10) || 0;
    let h = parseInt(img.getAttribute("height"), 10) || 0;
    if (img.naturalWidth > 0 && img.currentSrc === best) { w = img.naturalWidth; h = img.naturalHeight; }
    return { w, h };
  }
  const isTiny = (w, h) => (w > 0 && w <= 48) || (h > 0 && h <= 24) || (w > 0 && h > 0 && w <= 64 && h <= 64);

  // Writes what is known about each live image onto its twin in the copy that Readability will take apart.
  function markImages(doc, clone, url) {
    const base = doc.baseURI && /^https?:/.test(doc.baseURI) ? doc.baseURI : url;
    const live = doc.querySelectorAll("img");
    const copy = clone.querySelectorAll("img");
    const info = [];
    live.forEach((img, i) => {
      const best = PM.bestImageUrl(img, base);
      if (!best || !copy[i]) return;
      const { w, h } = knownSize(img, best);
      info.push({ el: img, url: best, alt: oneLine(img.getAttribute("alt")).replace(/[\[\]\uE000]/g, ""), width: w, height: h });
      copy[i].setAttribute("data-pm-url", best);
      copy[i].setAttribute("src", best);
      copy[i].removeAttribute("srcset");
    });
    return info;
  }

  // Things that look like figures but can't be saved as image files.
  function countUnsavable(doc) {
    const area = mainArea(doc);
    const out = { drawings: 0, frames: 0 };
    if (!area) return out;
    const big = (el) => {
      const r = el.getBoundingClientRect ? el.getBoundingClientRect() : { width: 0, height: 0 };
      const w = r.width || parseInt(el.getAttribute("width"), 10) || 0;
      const h = r.height || parseInt(el.getAttribute("height"), 10) || 0;
      return w >= 150 && h >= 100;
    };
    area.querySelectorAll("svg, canvas").forEach((el) => { if (big(el)) out.drawings++; });
    area.querySelectorAll("iframe, video, object, embed").forEach((el) => { if (big(el)) out.frames++; });
    return out;
  }

  // ---------- Markdown ----------

  PM.makeTurndown = function (useImage) {
    const td = new TurndownService({
      headingStyle: "atx",
      bulletListMarker: "-",
      codeBlockStyle: "fenced",
      emDelimiter: "*",
      linkStyle: "inlined",
    });
    td.use(turndownPluginGfm.gfm);
    td.addRule("images", {
      filter: "img",
      replacement: (c, node) => {
        const id = useImage(node.getAttribute("data-pm-url") || node.getAttribute("src"));
        const alt = oneLine(node.getAttribute("alt")).replace(/[\[\]\uE000]/g, "");
        if (id === null) return alt ? `[Image: ${alt}]` : "";
        return PM.token(id);
      },
    });
    // A link that only wraps an image would hide the embed inside link brackets: keep just the image.
    td.addRule("imageLinks", {
      filter: (node) => node.nodeName === "A" && !!node.querySelector("img") && !node.textContent.trim(),
      replacement: (content) => content,
    });
    // Drop things that only add noise.
    td.remove(["script", "style", "noscript", "iframe", "svg", "button", "form"]);
    return td;
  };

  // Readability throws out any element whose class or id looks like page chrome ("header", "footer", "sidebar", "menu"...).
  // Some sites hang the whole article inside such a wrapper (the Constitution Center's full text sits in a
  // "header-block__sibling" section), so only the sidebars survive. A wrapper holding at least 40% of the page's text
  // is not chrome: take its class and id off the copy Readability reads, so it is judged by its content.
  const CHROME_NAMES = /banner|breadcrumbs|combx|comment|community|cover-wrap|disqus|extra|footer|gdpr|header|legends|menu|related|remark|replies|rss|shoutbox|sidebar|skyscraper|social|sponsor|supplemental|ad-break|agegate|pagination|pager|popup|yom-remote/i;
  function keepBigWrappers(clone) {
    if (!clone.body) return;
    const total = (clone.body.textContent || "").length;
    clone.body.querySelectorAll("[class],[id]").forEach((el) => {
      if (!CHROME_NAMES.test((el.getAttribute("class") || "") + " " + (el.id || ""))) return;
      if ((el.textContent || "").length >= total * 0.4) { el.removeAttribute("class"); el.removeAttribute("id"); }
    });
  }

  // doc: the live document. Returns everything the popup shows and assemble() needs.
  // ok is false when there is no article; the PDF links are still returned.
  PM.extract = function (doc, url, now) {
    const host = new URL(url).hostname.replace(/^www\./, "");
    const clone = doc.cloneNode(true);
    keepBigWrappers(clone);
    const info = markImages(doc, clone, url);
    const article = new Readability(clone, { keepClasses: false }).parse();
    const ld = jsonLd(doc);
    const site = oneLine((article && article.siteName) || meta(doc, "og:site_name", "application-name") || host);
    const title = PM.stripSite(oneLine((article && article.title) || doc.title), site, host);
    const pdfs = PM.findPdfs(doc, url, title);
    const base = { url, site, title, pdfs };
    if (!article || !article.content || (article.textContent || "").trim().length < 200) {
      return { ...base, ok: false, message: "Couldn't find an article on this page" };
    }

    const images = [];
    const useImage = (u) => {
      if (!u) return null;
      let found = images.find((x) => x.url === u);
      if (!found) {
        // The article parser can swap in an image of its own (from a <noscript> copy): keep that one too.
        const i = info.find((x) => x.url === u) || (/^https?:/i.test(u) ? { alt: "", width: 0, height: 0 } : null);
        if (!i) return null;
        found = { id: images.length, url: u, alt: i.alt, width: i.width, height: i.height, ext: PM.extFromUrl(u), tiny: isTiny(i.width, i.height), extra: false };
        images.push(found);
      }
      return found.id;
    };
    const body = PM.makeTurndown(useImage).turndown(article.content).replace(/\n{3,}/g, "\n\n").trim();

    // Images in the article area that the text extraction left out: offered, but not chosen by default.
    const area = doc.querySelector("article, main, [role=main]");
    if (area) {
      info.forEach((i) => {
        if (!area.contains(i.el) || isTiny(i.width, i.height) || images.some((x) => x.url === i.url)) return;
        images.push({ id: images.length, url: i.url, alt: i.alt, width: i.width, height: i.height, ext: PM.extFromUrl(i.url), tiny: false, extra: true });
      });
    }

    const published = PM.isoDate(
      article.publishedTime || meta(doc, "article:published_time", "datePublished", "date", "pubdate") || ld.published ||
        ((doc.querySelector("time[datetime]") || {}).getAttribute && doc.querySelector("time[datetime]").getAttribute("datetime"))
    );
    return {
      ...base,
      ok: true,
      authors: PM.authors(doc, ld, article.byline),
      published,
      originalPublication: PM.originalPublication(doc),
      accessed: PM.isoDate(now || new Date().toISOString()),
      body,
      images,
      unsavable: countUnsavable(doc),
    };
  };

  // page: extract()'s result. details: what the popup's fields say. results: by image id,
  // { file } when saved, { failed: "why" } when it couldn't be, nothing when it wasn't chosen.
  PM.assemble = function (page, details, results, folder) {
    const title = oneLine(details.title) || "Untitled Page";
    const site = oneLine(details.site) || "Web";
    const show = (img) => {
      const r = results[img.id];
      const alt = img.alt ? ` [Image: ${img.alt}]` : "";
      if (r && r.file) return `![[${r.file}]]${alt}`;
      if (r && r.failed) return `[Image not saved: ${img.alt || "no description"}${/^data:/.test(img.url) ? "" : ", " + img.url}]`;
      return img.alt ? `[Image: ${img.alt}]` : "";
    };
    let body = page.body.replace(/\uE000IMG(\d+)\uE000/g, (m, id) => show(page.images[+id]));
    const extras = page.images.filter((i) => i.extra && results[i.id]);
    if (extras.length) body += "\n\n## Other images from the page\n\n" + extras.map(show).join("\n\n");
    body = body.replace(/\n{3,}/g, "\n\n").trim();

    const saved = page.images.filter((i) => results[i.id] && results[i.id].file).length;
    const failed = page.images.filter((i) => results[i.id] && results[i.id].failed).length;
    const left = page.images.length - saved - failed;

    const head = [`${title} - ${site}`, "", page.url, ""];
    if (oneLine(details.author)) head.push(`Author: ${oneLine(details.author)}`);
    if (oneLine(details.published)) head.push(`Published: ${oneLine(details.published)}`);
    if (oneLine(details.originalPublication)) head.push(`Originally published: ${oneLine(details.originalPublication)}`);
    head.push(`Accessed: ${page.accessed}`);
    if (page.images.length) {
      head.push(`Images: ${saved} saved${saved ? ` in _attachments/Web/${folder}/` : ""}, ${failed} failed, ${left} not chosen`);
    }
    const lost = page.unsavable || {};
    if (lost.drawings || lost.frames) {
      head.push(`Not captured: ${lost.drawings || 0} drawing(s) made in the page, ${lost.frames || 0} embedded frame(s) or video(s)`);
    }
    head.push("", "Text:", "");
    return head.join("\n") + body + "\n";
  };

  root.PM = PM;
  if (typeof module !== "undefined" && module.exports) module.exports = PM;
})(typeof window !== "undefined" ? window : globalThis);

/* ==========================================================================
   Shared site behaviour: layout, theme, command palette, publications, posts
   ========================================================================== */
(function () {
  "use strict";

  const S = window.SITE;
  const page = document.body.dataset.page || "";

  /* ---------- utils ---------- */
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, root = document) => root.querySelector(sel);
  const fullName = `${S.firstName} ${S.lastName}`;

  /* ---------- theme ---------- */
  const THEME_KEY = "theme";
  const getStoredTheme = () => { try { return localStorage.getItem(THEME_KEY); } catch (e) { return null; } };
  const systemDark = () => window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
  function applyTheme(t) {
    document.documentElement.dataset.theme = t;
    const btn = $("#theme-toggle i");
    if (btn) btn.className = t === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon";
    document.dispatchEvent(new CustomEvent("themechange", { detail: t }));
  }
  function toggleTheme() {
    const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
    applyTheme(next);
  }
  if (window.matchMedia) {
    window.matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change", (e) => {
      if (!getStoredTheme()) applyTheme(e.matches ? "dark" : "light");
    });
  }

  /* ---------- header & footer ---------- */
  const NAV = [
    { id: "about", label: "about", href: "index.html" },
    { id: "blog", label: "blog", href: "blog.html" },
    { id: "publications", label: "publications", href: "publications.html" },
    { id: "cv", label: "cv", href: "cv.html" },
  ];

  function renderHeader() {
    const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    const header = document.createElement("header");
    header.className = "navbar";
    header.innerHTML = `
      <div class="container">
        <a class="navbar-brand ${page === "about" ? "hidden" : ""}" href="index.html"><b>${esc(S.firstName)}</b> ${esc(S.lastName)}</a>
        <div style="display:flex;align-items:center">
          <ul class="nav-links" id="nav-links">
            ${NAV.map((n) => `<li><a href="${n.href}" class="${n.id === page ? "active" : ""}" ${n.id === page ? 'aria-current="page"' : ""}>${n.label}</a></li>`).join("")}
            <li><button class="nav-btn" id="search-toggle" title="Search (${isMac ? "⌘" : "Ctrl"}+K)" aria-label="Search">
              <span class="kbd-hint">${isMac ? "⌘ k" : "ctrl k"}</span><i class="fa-solid fa-magnifying-glass"></i></button></li>
            <li><button class="nav-btn" id="theme-toggle" title="Toggle light/dark mode" aria-label="Toggle theme"><i class="fa-solid fa-moon"></i></button></li>
          </ul>
          <button class="nav-btn nav-toggle" id="nav-toggle" aria-label="Toggle navigation" aria-expanded="false"><i class="fa-solid fa-bars"></i></button>
        </div>
      </div>`;
    document.body.prepend(header);
    $("#theme-toggle").addEventListener("click", toggleTheme);
    $("#search-toggle").addEventListener("click", openPalette);
    $("#nav-toggle").addEventListener("click", (e) => {
      const open = $("#nav-links").classList.toggle("open");
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });
  }

  function renderFooter() {
    const f = document.createElement("footer");
    f.className = "site-footer";
    f.innerHTML = `© Copyright ${new Date().getFullYear()} ${esc(fullName)}. Inspired by the <a href="https://github.com/alshedivat/al-folio" target="_blank" rel="noopener">al-folio</a> theme. Hosted by <a href="https://pages.github.com/" target="_blank" rel="noopener">GitHub Pages</a>. Last updated: ${esc(S.lastUpdated)}.`;
    document.body.appendChild(f);
  }

  function socialLinks() {
    return [
      S.email && { href: `mailto:${S.email}`, icon: "fa-solid fa-envelope", title: "Email" },
      S.scholar && { href: S.scholar, icon: "ai ai-google-scholar", title: "Google Scholar" },
      S.github && { href: S.github, icon: "fa-brands fa-github", title: "GitHub" },
      S.linkedin && { href: S.linkedin, icon: "fa-brands fa-linkedin", title: "LinkedIn" },
      S.twitter && { href: S.twitter, icon: "fa-brands fa-x-twitter", title: "X / Twitter" },
      S.cvPdf && { href: S.cvPdf, icon: "ai ai-cv", title: "CV (PDF)" },
    ].filter(Boolean);
  }

  /* ---------- publications ---------- */
  const venueColor = (v) => (window.VENUE_COLORS || {})[v] || "var(--theme)";

  // Lists longer than this are elided; see formatAuthors.
  const AUTHORS_SHOWN_IN_FULL = 8;
  const LEAD_AUTHORS = 3;
  const isMe = (a) => a.includes(S.lastName);
  const mark = (a) => (isMe(a) ? `<span class="me">${esc(a)}</span>` : esc(a));

  function formatAuthors(authors) {
    if (authors.length <= AUTHORS_SHOWN_IN_FULL) {
      return authors
        .map(mark)
        .join(", ")
        .replace(/, ([^,]*)$/, authors.length > 2 ? ", and $1" : " and $1");
    }

    // Long list: keep the lead authors and my own name, mark each omission with an
    // ellipsis so every name keeps its true position, and close with "et al." when
    // authors still follow. The count makes the elision explicit.
    const keep = new Set();
    for (let i = 0; i < LEAD_AUTHORS; i++) keep.add(i);
    const me = authors.findIndex(isMe);
    if (me >= 0) keep.add(me);

    const idx = [...keep].sort((a, b) => a - b);
    const parts = [];
    idx.forEach((i, k) => {
      if (k > 0 && i !== idx[k - 1] + 1) parts.push("&hellip;");
      parts.push(mark(authors[i]));
    });
    const more = idx[idx.length - 1] < authors.length - 1;
    return `${parts.join(", ")}${more ? ", et al." : ""} <span class="etal">(${authors.length} authors)</span>`;
  }

  function bibtex(p) {
    const authors = p.authors
      .map((a) => {
        // Names are written "F. M. Surname"; everything after the leading
        // initials is the surname, so "A. Van Den Hengel" -> "Van Den Hengel, A."
        const parts = a.trim().split(/\s+/);
        let i = 0;
        while (i < parts.length - 1 && /^[A-Z]\.?$/.test(parts[i])) i++;
        const given = parts.slice(0, i).join(" ");
        const surname = parts.slice(i).join(" ");
        return given ? `${surname}, ${given}` : surname;
      })
      .join(" and ");
    const isJournal = ["TMLR", "JMLR", "SSRN"].includes(p.venue);
    const isUnpublished = p.venue === "Review";
    const kind = isUnpublished ? "unpublished" : isJournal ? "article" : "inproceedings";
    const lines = [
      `@${kind}{${p.id},`,
      `  title     = {${p.title}},`,
      `  author    = {${authors}},`,
    ];
    if (isUnpublished) lines.push(`  note      = {${p.venueFull}},`);
    else lines.push(`  ${isJournal ? "journal  " : "booktitle"} = {${p.venueFull}},`);
    lines.push(`  year      = {${p.year}},`);
    if (p.status) lines.push(`  note      = {${p.status}},`);
    if (p.arxiv) lines.push(`  eprint    = {${p.arxiv}},`, `  archivePrefix = {arXiv},`);
    if (p.website) lines.push(`  url       = {${p.website}},`);
    lines[lines.length - 1] = lines[lines.length - 1].replace(/,$/, "");
    lines.push("}");
    return lines.join("\n");
  }

  function renderPub(p) {
    const uid = `pub-${p.id}`;
    const btns = [];
    if (p.abstract) btns.push(`<button class="btn-pill" data-toggle="${uid}-abs" aria-expanded="false">Abs</button>`);
    btns.push(`<button class="btn-pill" data-toggle="${uid}-bib" aria-expanded="false">Bib</button>`);
    if (p.arxiv) btns.push(`<a class="btn-pill" href="https://arxiv.org/abs/${esc(p.arxiv)}" target="_blank" rel="noopener">arXiv</a>`);
    if (p.pdf) btns.push(`<a class="btn-pill" href="${esc(p.pdf)}" target="_blank" rel="noopener">PDF</a>`);
    if (p.code) btns.push(`<a class="btn-pill" href="${esc(p.code)}" target="_blank" rel="noopener">Code</a>`);
    if (p.website) btns.push(`<a class="btn-pill" href="${esc(p.website)}" target="_blank" rel="noopener">Website</a>`);

    return `
      <div class="pub" id="${uid}">
        <div class="abbr"><span class="badge" style="background:${venueColor(p.venue)}">${esc(p.venue)}</span></div>
        <div>
          <div class="title">${esc(p.title)}</div>
          <div class="author">${formatAuthors(p.authors)}</div>
          <div class="periodical"><em>${["TMLR", "JMLR", "SSRN", "Review"].includes(p.venue) ? "" : "In "}${esc(p.venueFull)}</em>, ${p.year}${p.status ? `<span class="status">${esc(p.status)}</span>` : ""}</div>
          ${p.award ? `<div class="award"><i class="fa-solid fa-trophy"></i> ${esc(p.award)}</div>` : ""}
          <div class="links">${btns.join("")}</div>
          ${p.abstract ? `<div class="collapsible" id="${uid}-abs"><div><p class="box">${esc(p.abstract)}</p></div></div>` : ""}
          <div class="collapsible" id="${uid}-bib"><div><pre class="box"><button class="copy-btn" type="button">Copy</button><code>${esc(bibtex(p))}</code></pre></div></div>
        </div>
      </div>`;
  }

  function renderPubList(list) {
    return `<ol class="bibliography">${list.map((p) => `<li>${renderPub(p)}</li>`).join("")}</ol>`;
  }

  // Abs/Bib toggles (only one panel open per entry, like al-folio)
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-toggle]");
    if (t) {
      const target = document.getElementById(t.dataset.toggle);
      if (!target) return;
      const pub = t.closest(".pub");
      const willOpen = !target.classList.contains("open");
      pub.querySelectorAll(".collapsible.open").forEach((c) => c.classList.remove("open"));
      pub.querySelectorAll("[data-toggle]").forEach((b) => b.setAttribute("aria-expanded", "false"));
      if (willOpen) { target.classList.add("open"); t.setAttribute("aria-expanded", "true"); }
      return;
    }
    const c = e.target.closest(".copy-btn");
    if (c) {
      const code = c.parentElement.querySelector("code");
      copyText(code ? code.innerText : "", c);
    }
  });

  function copyText(text, btn) {
    const done = () => { const o = btn.textContent; btn.textContent = "Copied!"; setTimeout(() => (btn.textContent = o), 1400); };
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, () => {});
    else {
      const ta = document.createElement("textarea"); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); done(); } catch (err) { /* ignore */ }
      ta.remove();
    }
  }

  /* ---------- posts (Markdown with front matter) ---------- */
  function parseFrontMatter(md) {
    const m = md.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
    const meta = {};
    let body = md;
    if (m) {
      body = md.slice(m[0].length);
      m[1].split("\n").forEach((line) => {
        const kv = line.match(/^(\w+)\s*:\s*(.*)$/);
        if (!kv) return;
        let v = kv[2].trim();
        if (v.startsWith("[")) {
          v = v.replace(/^\[|\]$/g, "").split(",").map((x) => x.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
        } else v = v.replace(/^["']|["']$/g, "");
        meta[kv[1]] = v;
      });
    }
    const words = body.replace(/```[\s\S]*?```/g, " ").split(/\s+/).filter(Boolean).length;
    meta.readingTime = Math.max(1, Math.round(words / 200));
    meta.tags = Array.isArray(meta.tags) ? meta.tags : meta.tags ? [meta.tags] : [];
    return { meta, body };
  }

  let postsPromise = null;
  function loadPosts() {
    if (!postsPromise) {
      postsPromise = Promise.all(
        (window.POSTS || []).map((file) =>
          fetch(`posts/${file}`)
            .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
            .then((txt) => ({ file, slug: file.replace(/\.md$/, ""), ...parseFrontMatter(txt).meta }))
            .catch(() => null)
        )
      ).then((list) => list.filter(Boolean).sort((a, b) => String(b.date).localeCompare(String(a.date))));
    }
    return postsPromise;
  }
  const postUrl = (p) => `post.html?post=${encodeURIComponent(p.slug)}`;
  const fmtDate = (d, opts = { year: "numeric", month: "short", day: "numeric" }) => {
    const dt = new Date(`${d}T00:00:00`);
    return isNaN(dt) ? d : dt.toLocaleDateString("en-US", opts);
  };

  /* ---------- command palette ---------- */
  let paletteItems = [];
  let filtered = [];
  let activeIdx = 0;

  function buildPalette() {
    const bd = document.createElement("div");
    bd.className = "palette-backdrop";
    bd.id = "palette";
    bd.innerHTML = `
      <div class="palette" role="dialog" aria-modal="true" aria-label="Search">
        <input type="text" id="palette-input" placeholder="Search pages, posts, publications, links…" autocomplete="off" spellcheck="false">
        <ul id="palette-list" role="listbox"></ul>
        <div class="foot"><span><kbd>↑</kbd> <kbd>↓</kbd> navigate</span><span><kbd>↵</kbd> open</span><span><kbd>esc</kbd> close</span></div>
      </div>`;
    document.body.appendChild(bd);
    bd.addEventListener("click", (e) => { if (e.target === bd) closePalette(); });
    $("#palette-input").addEventListener("input", (e) => filterPalette(e.target.value));
    $("#palette-input").addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(activeIdx + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(activeIdx - 1); }
      else if (e.key === "Enter") { e.preventDefault(); if (filtered[activeIdx]) go(filtered[activeIdx]); }
    });

    paletteItems = [
      ...NAV.map((n) => ({ group: "Pages", title: n.label[0].toUpperCase() + n.label.slice(1), href: n.href, icon: "fa-solid fa-file-lines" })),
      ...(window.PUBLICATIONS || []).map((p) => ({ group: "Publications", title: p.title, sub: `${p.venue} ${p.year}`, href: `publications.html#pub-${p.id}`, icon: "fa-solid fa-book" })),
      ...socialLinks().map((s) => ({ group: "Links", title: s.title, href: s.href, icon: s.icon })),
      { group: "Actions", title: "Toggle light / dark theme", icon: "fa-solid fa-circle-half-stroke", action: () => toggleTheme() },
    ];
    loadPosts().then((posts) => {
      const items = posts.map((p) => ({ group: "Blog posts", title: p.title, sub: fmtDate(p.date), href: postUrl(p), icon: "fa-solid fa-pen-nib" }));
      const idx = paletteItems.findIndex((i) => i.group === "Publications");
      paletteItems.splice(idx, 0, ...items);
      if (bd.classList.contains("open")) filterPalette($("#palette-input").value);
    });
  }

  function filterPalette(q) {
    const terms = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    filtered = paletteItems.filter((i) => terms.every((t) => `${i.title} ${i.sub || ""} ${i.group}`.toLowerCase().includes(t)));
    const list = $("#palette-list");
    let lastGroup = "";
    list.innerHTML = filtered.length
      ? filtered
          .map((i, n) => {
            const g = i.group !== lastGroup ? `<li class="group">${esc(i.group)}</li>` : "";
            lastGroup = i.group;
            return `${g}<li class="item" role="option" data-i="${n}"><i class="${i.icon}"></i><span>${esc(i.title)}</span>${i.sub ? `<span class="sub">${esc(i.sub)}</span>` : ""}</li>`;
          })
          .join("")
      : `<li class="group">No results</li>`;
    list.querySelectorAll(".item").forEach((el) => {
      el.addEventListener("click", () => go(filtered[+el.dataset.i]));
      el.addEventListener("mousemove", () => setActive(+el.dataset.i, false));
    });
    setActive(0);
  }

  function setActive(i, scroll = true) {
    if (!filtered.length) return;
    activeIdx = (i + filtered.length) % filtered.length;
    document.querySelectorAll("#palette-list .item").forEach((el) => el.classList.toggle("active", +el.dataset.i === activeIdx));
    if (scroll) document.querySelector(`#palette-list .item[data-i="${activeIdx}"]`)?.scrollIntoView({ block: "nearest" });
  }

  function go(item) {
    closePalette();
    if (item.action) return item.action();
    if (/^(https?:|mailto:)/.test(item.href)) window.open(item.href, item.href.startsWith("mailto:") ? "_self" : "_blank", "noopener");
    else window.location.href = item.href;
  }

  function openPalette() {
    const bd = $("#palette");
    bd.classList.add("open");
    const input = $("#palette-input");
    input.value = "";
    filterPalette("");
    setTimeout(() => input.focus(), 10);
  }
  function closePalette() { $("#palette")?.classList.remove("open"); }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      $("#palette").classList.contains("open") ? closePalette() : openPalette();
    } else if (e.key === "Escape") closePalette();
  });

  /* ---------- page renderers ---------- */
  function renderAbout() {
    // Profile photo with monogram fallback
    const prof = $("#profile");
    if (prof) {
      const initials = `${S.firstName[0]}${S.lastName[0]}`;
      prof.innerHTML = `
        <img src="${esc(S.photo)}" alt="Portrait of ${esc(fullName)}" onerror="this.outerHTML='<div class=&quot;monogram&quot; aria-label=&quot;${esc(fullName)}&quot;>${initials}</div>'">
        <div class="more-info">${S.affiliation.map(esc).join("<br>")}</div>`;
    }

    const wip = $("#wip");
    if (wip && window.WORK_IN_PROGRESS) {
      wip.innerHTML = `<ul class="wip-list">${window.WORK_IN_PROGRESS.map((w) => `
        <li class="wip-item">
          <a class="wip-thumb" href="${esc(w.href)}" aria-hidden="true" tabindex="-1"><img src="${esc(w.thumb)}" alt=""></a>
          <div class="wip-body">
            <h3><a href="${esc(w.href)}">${esc(w.title)}</a></h3>
            <div class="wip-meta"><span class="wip-status">${esc(w.status)}</span>${w.venue ? `<span class="wip-venue">${esc(w.venue)}</span>` : ""}${w.date ? `<span class="wip-date">${esc(w.date)}</span>` : ""}</div>
            <p>${esc(w.text)}</p>
          </div>
        </li>`).join("")}</ul>`;
    }

    const news = $("#news");
    if (news) {
      news.innerHTML = `<div class="news-scroll"><table class="news-table"><tbody>${window.NEWS.map(
        (n) => `<tr><th scope="row">${esc(n.date)}</th><td>${n.text}</td></tr>`
      ).join("")}</tbody></table></div>`;
    }

    const sel = $("#selected-pubs");
    if (sel) sel.innerHTML = renderPubList(window.PUBLICATIONS.filter((p) => p.selected));

    const lp = $("#latest-posts");
    if (lp) {
      loadPosts().then((posts) => {
        lp.innerHTML = posts.length
          ? `<table class="latest-posts"><tbody>${posts.slice(0, 3).map(
              (p) => `<tr><th scope="row">${esc(fmtDate(p.date))}</th><td><a href="${postUrl(p)}">${esc(p.title)}</a></td><td class="rt">${p.readingTime} min read</td></tr>`
            ).join("")}</tbody></table><a class="more-link" href="blog.html">View all posts →</a>`
          : `<p class="empty">Posts load when the site is served over HTTP (see README).</p>`;
      });
    }

    const soc = $("#social");
    if (soc) {
      soc.innerHTML = `<div class="icons">${socialLinks().map(
        (s) => `<a href="${esc(s.href)}" title="${esc(s.title)}" aria-label="${esc(s.title)}" ${s.href.startsWith("mailto:") ? "" : 'target="_blank" rel="noopener"'}><i class="${s.icon}"></i></a>`
      ).join("")}</div><div class="contact-note">Email is the best way to reach me.</div>`;
    }
  }

  function renderPublicationsPage() {
    const root = $("#pub-root");
    const pubs = window.PUBLICATIONS;
    const tags = ["All", ...new Set(pubs.flatMap((p) => p.tags || []))];
    let activeTag = "All";
    let query = "";

    $("#pub-tags").innerHTML = tags.map((t) => `<button class="pill ${t === "All" ? "active" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`).join("");
    $("#pub-tags").addEventListener("click", (e) => {
      const b = e.target.closest(".pill");
      if (!b) return;
      activeTag = b.dataset.tag;
      document.querySelectorAll("#pub-tags .pill").forEach((x) => x.classList.toggle("active", x === b));
      draw();
    });
    $("#pub-search").addEventListener("input", (e) => { query = e.target.value.toLowerCase().trim(); draw(); });

    function draw() {
      const list = pubs.filter((p) => {
        if (activeTag !== "All" && !(p.tags || []).includes(activeTag)) return false;
        if (!query) return true;
        return `${p.title} ${p.authors.join(" ")} ${p.venue} ${p.venueFull} ${p.year} ${(p.tags || []).join(" ")}`.toLowerCase().includes(query);
      });
      const years = [...new Set(list.map((p) => p.year))].sort((a, b) => b - a);
      root.innerHTML = list.length
        ? years.map((y) => `<h2 class="year">${y}</h2>${renderPubList(list.filter((p) => p.year === y))}`).join("")
        : `<p class="empty">No publications match your search.</p>`;
    }
    draw();

    // Deep links from the command palette: open + highlight
    if (location.hash) {
      const el = document.getElementById(location.hash.slice(1));
      if (el) setTimeout(() => el.scrollIntoView({ block: "center" }), 50);
    }
  }

  function renderBlogIndex() {
    const listEl = $("#post-list");
    const pillsEl = $("#blog-tags");
    loadPosts().then((posts) => {
      if (!posts.length) {
        listEl.innerHTML = `<p class="empty">No posts found. Serve the folder over HTTP (e.g. <code>python3 -m http.server</code>) so Markdown files can be loaded.</p>`;
        return;
      }
      const preferred = ["Research", "Tutorials", "Results", "Under review", "In progress"];
      const all = [...new Set([...preferred, ...posts.flatMap((p) => p.tags)])];
      let active = "All";
      pillsEl.innerHTML = ["All", ...all].map((t) => `<button class="pill ${t === "All" ? "active" : ""}" data-tag="${esc(t)}">${esc(t)}</button>`).join("");
      pillsEl.addEventListener("click", (e) => {
        const b = e.target.closest(".pill");
        if (!b) return;
        active = b.dataset.tag;
        pillsEl.querySelectorAll(".pill").forEach((x) => x.classList.toggle("active", x === b));
        draw();
      });
      function draw() {
        const list = posts.filter((p) => active === "All" || p.tags.includes(active));
        listEl.innerHTML = list.length
          ? `<ul class="post-list">${list.map((p) => `
              <li>
                <h3><a href="${postUrl(p)}">${esc(p.title)}</a></h3>
                <div class="post-meta">${p.readingTime} min read · ${esc(fmtDate(p.date, { year: "numeric", month: "long", day: "numeric" }))}</div>
                <p>${esc(p.summary || "")}</p>
                <div class="post-meta"><i class="fa-solid fa-hashtag"></i> ${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
              </li>`).join("")}</ul>`
          : `<p class="empty">No posts in “${esc(active)}” yet.</p>`;
      }
      draw();
    });
  }

  /* ---------- expose helpers for post.js ---------- */
  window.Site = { esc, parseFrontMatter, loadPosts, fmtDate, copyText, postUrl };

  /* ---------- boot ---------- */
  renderHeader();
  renderFooter();
  buildPalette();
  applyTheme(getStoredTheme() || (systemDark() ? "dark" : "light"));
  if (page === "about") renderAbout();
  if (page === "publications") renderPublicationsPage();
  if (page === "blog") renderBlogIndex();
})();

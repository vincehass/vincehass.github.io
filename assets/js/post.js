/* ==========================================================================
   Post reader: Markdown + KaTeX + highlight.js + sticky ToC with scroll-spy
   URL format: post.html?post=<slug>   (loads posts/<slug>.md)
   ========================================================================== */
(function () {
  "use strict";
  const { esc, parseFrontMatter, fmtDate } = window.Site;
  const S = window.SITE;
  const $ = (s) => document.querySelector(s);

  // Code highlighting theme follows the site theme
  function syncHljs() {
    const dark = document.documentElement.dataset.theme === "dark";
    $("#hljs-light").disabled = dark;
    $("#hljs-dark").disabled = !dark;
  }
  syncHljs();
  document.addEventListener("themechange", syncHljs);

  const params = new URLSearchParams(location.search);
  let slug = (params.get("post") || "").replace(/^posts\//, "").replace(/\.md$/, "");
  if (!slug && window.POSTS && window.POSTS.length) slug = window.POSTS[0].replace(/\.md$/, "");

  function fail(msg) {
    $("#article-header").innerHTML = `<h1>Post not found</h1>`;
    $("#article").innerHTML = `<p class="empty">${msg}</p>`;
    document.querySelector(".toc-sidebar").hidden = true;
    $("#toc-mobile-wrap").hidden = true;
  }

  if (!/^[\w-]+$/.test(slug)) return fail("Invalid post name.");

  fetch(`posts/${slug}.md`)
    .then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
    .then(render)
    .catch(() =>
      fail(`Could not load <code>posts/${esc(slug)}.md</code>. If you opened this file directly from disk, serve the folder over HTTP instead (e.g. <code>python3 -m http.server</code>).`)
    );

  /* ---------- math protection: render KaTeX outside code spans ---------- */
  function renderMath(md) {
    const store = [];
    const put = (tex, display) => {
      let html;
      try { html = katex.renderToString(tex.trim(), { displayMode: display, throwOnError: false }); }
      catch (e) { html = `<code>${esc(tex)}</code>`; }
      store.push(html);
      return `MATHPLACEHOLDER${store.length - 1}END`;
    };
    const parts = md.split(/(```[\s\S]*?```|`[^`\n]+`)/g);
    const out = parts
      .map((part, i) => {
        if (i % 2 === 1) return part; // code: untouched
        return part
          .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => `\n\n${put(t, true)}\n\n`)
          .replace(/\\\[([\s\S]+?)\\\]/g, (_, t) => `\n\n${put(t, true)}\n\n`)
          .replace(/(^|[^\\$])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g, (_, pre, t) => pre + put(t, false))
          .replace(/\\\((.+?)\\\)/g, (_, t) => put(t, false));
      })
      .join("");
    return { md: out, restore: (html) => html.replace(/MATHPLACEHOLDER(\d+)END/g, (_, n) => store[+n]) };
  }

  const slugify = (s) =>
    s.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-") || "section";

  function render(raw) {
    const { meta, body } = parseFrontMatter(raw);
    const title = meta.title || slug;
    document.title = `${title} | ${S.firstName} ${S.lastName}`;
    document.querySelector('meta[name="description"]').setAttribute("content", meta.summary || title);

    // Header
    $("#article-header").innerHTML = `
      <h1>${esc(title)}</h1>
      <div class="post-meta">${esc(fmtDate(meta.date, { year: "numeric", month: "long", day: "numeric" }))} · ${meta.readingTime} min read
        ${meta.tags.length ? ` · <i class="fa-solid fa-hashtag"></i> ${meta.tags.map((t) => `<a class="tag" href="blog.html">${esc(t)}</a>`).join(" ")}` : ""}</div>`;

    // Body: drop a leading "# Title" if it duplicates the front matter
    const cleaned = body.replace(/^\s*#\s+.+\n/, "");
    const math = renderMath(cleaned);
    const html = math.restore(marked.parse(math.md, { gfm: true }));
    const article = $("#article");
    article.innerHTML = html;

    // Code: highlight + copy buttons
    article.querySelectorAll("pre code").forEach((el) => {
      hljs.highlightElement(el);
      const btn = document.createElement("button");
      btn.className = "copy-btn";
      btn.type = "button";
      btn.textContent = "Copy";
      el.parentElement.appendChild(btn);
    });

    // Links in posts open external sites in a new tab
    article.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = "_blank"; a.rel = "noopener"; });

    buildToc(article);
    buildCite(meta, title);
  }

  /* ---------- table of contents ---------- */
  function buildToc(article) {
    const heads = [...article.querySelectorAll("h2, h3")];
    if (!heads.length) {
      document.querySelector(".toc-sidebar").hidden = true;
      $("#toc-mobile-wrap").hidden = true;
      return;
    }
    const used = {};
    heads.forEach((h) => {
      let id = slugify(h.textContent);
      if (used[id]) id += `-${used[id]++}`; else used[id] = 1;
      h.id = id;
    });

    let html = "<ul>";
    let inSub = false;
    heads.forEach((h, i) => {
      const link = `<a href="#${h.id}" data-target="${h.id}">${esc(h.textContent)}</a>`;
      if (h.tagName === "H2") {
        if (inSub) { html += "</ul></li>"; inSub = false; } else if (i > 0) html += "</li>";
        html += `<li>${link}`;
      } else {
        if (!inSub) { html += i === 0 ? "<li><ul>" : "<ul>"; inSub = true; }
        html += `<li>${link}</li>`;
      }
    });
    html += inSub ? "</ul></li></ul>" : "</li></ul>";
    $("#toc").innerHTML = html;
    $("#toc-mobile").innerHTML = html;

    const links = [...document.querySelectorAll(".toc a")];
    links.forEach((a) =>
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(a.dataset.target);
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", `#${a.dataset.target}`);
        if (a.closest("#toc-mobile")) $("#toc-mobile-wrap").open = false;
      })
    );

    // Scroll-spy
    const navH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--nav-h")) || 56;
    let ticking = false;
    function spy() {
      ticking = false;
      let current = heads[0];
      for (const h of heads) {
        if (h.getBoundingClientRect().top <= navH + 80) current = h; else break;
      }
      // At the bottom of the page, highlight the last section
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = heads[heads.length - 1];
      links.forEach((a) => a.classList.toggle("active", a.dataset.target === current.id));
    }
    window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(spy); } }, { passive: true });
    spy();

    if (location.hash) {
      const el = document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el) setTimeout(() => el.scrollIntoView(), 50);
    }
  }

  /* ---------- cite this post ---------- */
  function buildCite(meta, title) {
    const year = String(meta.date || "").slice(0, 4) || new Date().getFullYear();
    const url = location.href.split("#")[0];
    const author = `${S.lastName}, ${S.firstName}`;
    const key = `${S.lastName.toLowerCase()}${year}${slug.split("-")[0]}`;
    const bib = `@misc{${key},\n  author       = {${author}},\n  title        = {${title}},\n  year         = {${year}},\n  howpublished = {\\url{${url}}},\n  note         = {Blog post}\n}`;
    const box = $("#cite-box");
    box.innerHTML = `
      <h2>Cite this post</h2>
      <p>${esc(S.firstName[0])}. ${esc(S.lastName)} (${esc(year)}). “${esc(title)}.” <em>Blog post</em>. <a href="${esc(url)}">${esc(url)}</a></p>
      <pre><button class="copy-btn" type="button">Copy</button><code>${esc(bib)}</code></pre>`;
    box.hidden = false;
  }
})();

# Nadhir Hassen — Academic Website

Personal academic website and research blog, styled after the [al-folio](https://github.com/alshedivat/al-folio) Jekyll theme. It is plain HTML, CSS and vanilla JavaScript, so there is **no build step**: GitHub Pages serves the files as they are.

## Project structure

```
.
├── index.html            About: bio, research focus, news, latest posts, selected publications
├── publications.html     All publications grouped by year, with search and topic filters
├── cv.html               Web CV with a "Download PDF" button
├── blog.html             Blog index with tag filters
├── post.html             Markdown post reader (ToC sidebar, scroll-spy, KaTeX, code highlighting)
├── posts/                Blog posts as Markdown files (one per project, plus tutorials)
├── assets/
│   ├── css/style.css     Theme (light/dark), layout and components
│   ├── js/site-data.js   ← YOUR CONTENT: profile links, news, publications, projects, post list
│   ├── js/main.js        Navbar, footer, theme toggle, Ctrl+K palette, page rendering
│   ├── js/post.js        Post rendering, table of contents, "Cite this post"
│   ├── img/profile.jpg   Your photo (an "NH" monogram shows if it is missing)
│   ├── img/thumbs/       Work-in-progress preview images (one SVG per project)
│   ├── img/posts/        Figures used inside blog posts
│   └── pdf/              CV_Postdoc.pdf (git-ignored; see note below)
└── README.md
```

## Editing content

Almost everything lives in **`assets/js/site-data.js`**:

- `SITE`: name, email, Google Scholar, GitHub, LinkedIn, CV path and photo path. Social icons with an empty value are hidden.
- `NEWS`: one `{ date, text }` per row, newest first. `text` may contain HTML.
- `PUBLICATIONS`: one object per paper. Set `selected: true` to show it on the home page. Optional fields `abstract`, `arxiv` (ID only), `pdf`, `code`, `website` and `award` add the matching buttons. BibTeX is generated automatically — venue `Review` produces `@unpublished`, `TMLR`/`JMLR`/`SSRN` produce `@article`, everything else `@inproceedings`.
- `WORK_IN_PROGRESS`: the "work in progress" list on the home page. One object per project with `title`, `status`, `venue`, `date`, `thumb` (an SVG in `assets/img/thumbs/`), `href` and a paragraph of `text`.
- `VENUE_COLORS`: badge colour per venue.
- `POSTS`: the list of Markdown files in `posts/`, newest first.

The bio and research-focus text are written directly in `index.html`. The CV is written in `cv.html`, and its "Projects and Works in Progress" section mirrors `WORK_IN_PROGRESS` with longer descriptions.

**PDFs are deliberately git-ignored** (see `.gitignore`), so `assets/pdf/CV_Postdoc.pdf` and the SpecWM-GFN report stay on this machine and are never pushed.

The SpecWM-GFN report links have been removed from the posts and the news item. The **CV** links remain as placeholders — the "Download PDF" button on `cv.html`, the `CV: PDF` link on `index.html`, and the footer icon from `SITE.cvPdf` — so they 404 until `CV_Postdoc.pdf` is uploaded to `assets/pdf/` on the live site. To publish it for one deploy without un-ignoring it permanently: `git add -f assets/pdf/CV_Postdoc.pdf`.

## Preview locally

Posts are fetched with JavaScript, so open the site over HTTP, not by double-clicking the file:

```bash
cd My-CV
python3 -m http.server 8000
# then open http://localhost:8000
```

## Writing a blog post

1. Create `posts/my-new-post.md`:

   ~~~markdown
   ---
   title: "My New Post"
   date: "2026-12-01"
   tags: ["Research", "Notes"]
   summary: "One or two sentences shown on the blog index."
   ---

   ## First section

   Text with inline math $p(x) \propto R(x)$ and display math:

   $$
   \log Z + \sum_t \log P_F(s_{t+1} \mid s_t) = \log R(x) + \sum_t \log P_B(s_t \mid s_{t+1})
   $$

   ### A subsection

   ```python
   print("code blocks are highlighted and get a Copy button")
   ```
   ~~~

2. Add `"my-new-post.md"` to the `POSTS` list in `assets/js/site-data.js`.
3. The post appears on the blog, the home page ("latest posts") and in the Ctrl+K search. Its URL is `post.html?post=my-new-post`.

`##` and `###` headings form the table of contents automatically. Put images in `assets/img/posts/` and reference them as `![caption](assets/img/posts/file.png)`.

## Deploying to GitHub Pages

The GitHub remote is `vincehass/My-CV`.

**Choosing the URL**

- To serve at **`https://vincehass.github.io`**, rename the repository to `vincehass.github.io` (Settings → General → Repository name), then update the remote: `git remote set-url origin https://github.com/vincehass/vincehass.github.io.git`.
- If you keep the name `My-CV`, the site is served at `https://vincehass.github.io/My-CV/`. All links are relative, so both options work.

**Publishing**

```bash
git add .
git commit -m "Build academic website"
git push origin main
```

Then go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, and save. The site is live after a minute or two.

**Private repository:** GitHub Pages from a *private* repository requires GitHub Pro, Team or Enterprise. Students and academics can get Pro free through the [GitHub Student Developer Pack](https://education.github.com/pack) or [GitHub Education for teachers/researchers](https://education.github.com/). The published site is still **public**. Only the source code stays private.

## Credits

Design inspired by [al-folio](https://github.com/alshedivat/al-folio) (MIT). Uses [marked](https://marked.js.org/), [highlight.js](https://highlightjs.org/), [KaTeX](https://katex.org/), [Font Awesome](https://fontawesome.com/) and [Academicons](https://jpswalsh.github.io/academicons/) from public CDNs.

# Nadhir Hassen — Academic Portfolio & Blog

A clean, minimalist personal academic website and research blog inspired by the [al-folio](https://github.com/alshedivat/al-folio) theme. Built with semantic HTML, modern CSS, and vanilla JavaScript for **zero-build deployment** on GitHub Pages.

🔗 **Live Site:** [https://[username].github.io](https://[username].github.io)

---

## ✨ Features

* **Minimalist Academic Layout:** Centered single-column design (`max-width: 800px`) with clean typography, generous whitespace, and responsive mobile support.
* **Light & Dark Mode:** Automatic system theme detection with a manual toggle persisted in `localStorage`.
* **Command Palette (`Ctrl+K` / `Cmd+K`):** Quick keyboard navigation to jump across pages, blog posts, publications, and external profiles.
* **Interactive Publications List:** Venue badges, full author lists, and expandable **Abstract** and copyable **BibTeX** drawers without leaving the page.
* **Markdown-Powered Blog:** Write posts in standard `.md` files with support for syntax-highlighted code blocks and LaTeX math equations (`KaTeX` / `MathJax`).
* **Zero Build Step:** Pure static files—no Ruby, Jekyll, Node.js, or bundler required to run or deploy.

---

## 📁 Project Structure

```text
├── index.html          # Main landing page (Bio, Research Focus, News, Latest Posts, Selected Publications)
├── blog.html           # Full blog archive with tag/category filtering
├── post.html           # Dynamic Markdown post reader
├── publications.html   # Complete publication list grouped by year
├── cv.html             # Web-based Curriculum Vitae with PDF download link
├── posts/              # Markdown (.md) blog posts and post index manifest
│   └── sample-post.md
├── assets/
│   ├── css/            # Stylesheets and theme variables
│   ├── js/             # Command palette, theme switcher, Markdown renderer, BibTeX toggles
│   ├── img/            # Profile picture and blog figures
│   └── pdf/            # Downloadable CV PDF
└── README.md
```

---

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/[username]/[username].github.io.git
cd [username].github.io
```

### 2. Run Locally
Because the blog fetches `.md` files dynamically via `fetch()`, serve the folder using a lightweight local HTTP server rather than opening `index.html` directly via `file://`:

```bash
# Using Python 3
python3 -m http.server 8000
```
Then open `http://localhost:8000` in your browser.

---

## ✍️ Updating Content

### Adding a New Blog Post
1. Create a new Markdown file inside the `posts/` directory (e.g., `posts/my-new-post.md`) with frontmatter metadata:
   ```markdown
   ---
   title: "Your Post Title"
   date: "2026-11-29"
   tags: ["Research", "Notes"]
   summary: "A short two-sentence overview displayed on the blog index."
   ---

   Write your post content here using standard Markdown, code blocks, and $LaTeX$ math.
   ```
2. Register the post entry in your posts manifest/index file so it appears on `blog.html`, `index.html`, and the `Ctrl+K` search palette.

### Updating Publications & CV
* **Publications:** Add new entries to `index.html` (under Selected Publications) and `publications.html` following the existing card structure with `Abs` and `Bib` containers.
* **CV:** Replace `assets/pdf/cv.pdf` with your latest PDF and update the sections in `cv.html`.

---

## 🌐 Deploying to GitHub Pages

1. Push your changes to the `main` branch of your `<username>.github.io` repository.
2. Go to your repository's **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, and click **Save**.
4. Your site will go live at `https://<username>.github.io` within a minute.

---

## 📄 License

Design inspired by [al-folio](https://github.com/alshedivat/al-folio). Feel free to fork and adapt the template for your own academic website—please replace all personal biographical content, photos, and publications with your own.

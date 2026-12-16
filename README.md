# Personal Portfolio — Vasanti S

A static, multi-page personal portfolio built with plain HTML5, CSS, and minimal vanilla JavaScript. No frameworks, no build tools, and no npm dependencies.

## Project structure

```text
portfolio/
├── index.html          # Home page (hero, currently box, featured projects, JSON-LD)
├── about.html          # Bio, education, grouped skills, languages, and interests
├── projects.html       # Full project cards for Horizon: SRE AI, RainRoute, and Rivora
├── contact.html        # Accessible contact form and direct contact info
├── 404.html            # Custom not-found page with noindex
├── css/
│   └── styles.css      # Custom properties, responsive grid, WCAG AA contrast
├── js/
│   └── main.js         # Mobile menu toggle, Escape-to-close, contact form validation
├── images/
│   ├── avatar-placeholder.svg
│   ├── horizon.svg
│   ├── rainroute.svg
│   └── rivora.svg
├── robots.txt
├── sitemap.xml
└── README.md
```

## How to run locally

1. **Open directly in a browser:** Double-click `index.html` or open it via your browser's `File > Open File...` menu.
2. **Or serve over HTTP (recommended for testing Lighthouse and relative links):**
   ```bash
   cd portfolio
   python -m http.server 8000
   ```
   Then visit `http://localhost:8000/index.html`.

## How to deploy

Because the site uses static files only, you can upload the contents of `portfolio/` to any static host:

- **GitHub Pages:** Push the `portfolio/` contents to a repository and enable Pages in repository settings.
- **Netlify / Cloudflare Pages / Vercel:** Drag and drop the `portfolio/` folder or connect your repository with no build command and publish directory set to `.` (or `portfolio`).
- **Any web server (Nginx, Apache, S3):** Copy the folder as-is to your web root and configure `404.html` as the custom 404 error document.

## How to replace placeholders

Search for the comments in the HTML, XML, TXT, and JS files and update:

- **Domain (`https://example.com`):** Replace `https://example.com` in `<link rel="canonical">`, `og:url`, `og:image`, `twitter:image`, JSON-LD (`index.html`), `robots.txt`, and `sitemap.xml` with your actual URL.
- **Owner details (if needed):** Update your name, role, tagline, or location across the HTML files and JSON-LD in `index.html`.
- **Email:** Update `vasantipawar.63@gmail.com` in `contact.html` and `js/main.js` if your email changes.
- **Social links:** LinkedIn (`https://www.linkedin.com/in/vasanti-s-02694637b`) and GitHub (`https://github.com/codebyvasanti`) are configured in `index.html` (JSON-LD and footer), `about.html`, `projects.html`, `contact.html`, and `404.html`. Update those URLs if your profile handles change.
- **Project links:** In `projects.html`, replace `href="#"` on the three `View project` links with real repository or live demo URLs, and remove the `"Project details and links will be updated soon."` notice once all links are added.
- **Avatar image:** Replace `images/avatar-placeholder.svg` with your portrait photo (keeping `width`, `height`, and descriptive `alt` text on the `<img>` tags in `index.html` and `about.html`).
- **Education years:** Update the `<time>` elements and years in `about.html`.
- **Contact form backend:** See the `TODO` comment in `js/main.js` to wire the form to Formspree, Netlify Forms, or another endpoint.

## How to add a resume later

1. Place your PDF file in a new `assets/` folder (for example, `portfolio/assets/vasanti-s-resume.pdf`).
2. Uncomment the resume download link block in `index.html` (under the hero buttons) and/or `about.html` (under the bio) and update the `href` path to match your file name.

## How to run Lighthouse (Accessibility & SEO) and HTML validation

### Lighthouse in Chrome DevTools

1. Serve the site locally (e.g., `python -m http.server 8000`) or open your deployed URL in Google Chrome.
2. Open Chrome DevTools (`F12` or `Ctrl+Shift+I` / `Cmd+Option+I`) and select the **Lighthouse** tab.
3. Choose **Mobile** or **Desktop**, check **Accessibility** and **SEO** under Categories, and click **Analyze page load**.
4. Repeat for `index.html`, `about.html`, `projects.html`, and `contact.html`.

### HTML and CSS validation

- **W3C Nu Html Checker:** Open <https://validator.nu/> or <https://validator.w3.org/nu/>, switch to **Text Input** or **File Upload**, and validate each `.html` file.
- **W3C CSS Validator:** Open <https://jigsaw.w3.org/css-validator/> and validate `css/styles.css`.

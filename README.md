# Shaza Hammoud — Geometric Systems Architecture Portfolio

An architectural, dark-obsidian (with crisp light blueprint toggle) personal engineering portfolio built with semantic **HTML5**, modern **CSS3**, and **Vanilla JavaScript** — zero frameworks or build tools required. Ready for free hosting on **GitHub Pages**.

## Interactive Engineering Features

- **Geometric Node-Mesh Canvas & Blueprint Grid:** Subtle interactive constellation mesh with cursor-responsive radial spotlight borders across Bento cards.
- **Live Architecture Inspector (Hero):** Switchable **SVG System Topology** (clickable engineering layers), interactive **Profile Console** (`whoami`, `stack`, `systems`, `contact`, `theme`), and syntax-highlighted `Spec` view.
- **System Blueprint Modals:** Click **Inspect Blueprint** on any of the 6 projects to view its internal architecture diagram and key engineering decisions.
- **Command Palette (`Ctrl+K` / `⌘K`):** Fast keyboard navigation to jump to sections, inspect project blueprints, toggle themes, or copy contact details.

## Quick Deployment to GitHub Pages

1. Set your exact GitHub handle in `js/config.js`:
   ```js
   window.PORTFOLIO_CONFIG = {
     fullName: "Shaza Hammoud",
     githubUsername: "shaza-hammoud",
     emailUser: "shazahammoud01",
     emailDomain: "gmail.com"
   };
   ```
2. Push this repository to `shaza-hammoud.github.io` on GitHub (`main` branch).
3. In GitHub repository **Settings → Pages**, select **Deploy from a branch** → `main` / `/ (root)`.
4. Your portfolio goes live at `https://shaza-hammoud.github.io/`.

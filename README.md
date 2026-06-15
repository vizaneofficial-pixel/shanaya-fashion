# ✦ Shanaya Fashion — Ultra-Premium Indo-Western Fashion

A cinematic, Awwwards-level luxury fashion website for contemporary women's indo-western wear and handcrafted kurtis.  
Built with pure HTML, CSS, and JavaScript. Zero frameworks. Vercel-ready.

---

## 🚀 Quick Deploy to Vercel

### Step 1 — Deploy to Vercel

**Option A — Vercel Dashboard (drag & drop - easiest!)**
1. Go to [vercel.com](https://vercel.com) and log in.
2. Click **Add New Project → Import Git Repository**
   OR click **Deploy → Browse** and drag the entire `shanaya-fashion` folder.
3. Leave all settings as default (Framework: Other, Output directory: `.`).
4. Click **Deploy**.

**Option B — Vercel CLI**
```bash
npm install -g vercel
cd shanaya-fashion
vercel
```
Follow the prompts. Your site will be live in under 60 seconds.

**Option C — GitHub → Vercel (for future updates)**
1. Push this folder to a GitHub repository.
2. Connect the repo in the Vercel dashboard.
3. Every `git push` auto-deploys.

---

## 💻 Local Development

```bash
# Preview locally using npx serve (no install needed)
npx serve . -p 3000
# Then open http://localhost:3000
```

---

## 📁 Project Structure

```
shanaya-fashion/
├── index.html           # Main page (all sections)
├── css/
│   ├── styles.css       # Design system + all component styles
│   └── devmode.css      # Developer mode styling
├── js/
│   ├── app.js           # Animations, cursor, cart, modal
│   └── devmode.js       # Inline editor, Vercel API deploy, and PIN logic
├── images/              # Image assets folder
├── vercel.json          # Vercel static site config
└── package.json         # npm scripts
```

---

## 🛠️ Developer Mode & Inline Editing
Open the live site or your local site and click the logo **SHANAYA** 5 times quickly (or press `Ctrl + Shift + D`).
1. Enter secret PIN: `123654`
2. Edit any text on the screen, change prices, and swap images.
3. Save changes locally or click **Deploy to Vercel** to publish updates live to your Vercel URL without coding!

---

## 🎨 Colour Palette

| Name | Hex | Usage |
|---|---|---|
| Teal | `#2a7c6f` | Primary brand, nav, CTAs |
| Teal Light | `#4aa897` | Hover states |
| Gold | `#c9a96e` | Accents, eyebrows, decorative |
| Rust | `#b5431a` | Badge, campaign warmth |
| Dusty Rose | `#c07d72` | Card accents |
| Marigold | `#d4890a` | Editor's pick badge |
| Ivory | `#faf8f4` | Page background |
| Charcoal | `#1a1a1a` | Text, footer |

---

## 📜 License

© 2025 Shanaya Fashion. All rights reserved.

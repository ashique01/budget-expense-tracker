---
description: How to deploy the Ashmur Budget application
---

To deploy Ashmur Budget to a static hosting provider (e.g., Netlify, Vercel, or GitHub Pages), follow these steps:

### 1. Build the Application
Run the production build command to generate the optimized static files.
// turbo
```powershell
npm run build
```

### 2. Preview the Build (Optional)
Verify that the production build works correctly on your local machine.
// turbo
```powershell
npm run preview
```

### 3. Choose a Hosting Provider

#### Option A: Netlify (Recommended)
1. Install Netlify CLI: `npm install -g netlify-cli`
2. Run `netlify deploy --dir=dist --prod`
3. Follow the prompts to create a new site.

#### Option B: Vercel
1. Install Vercel CLI: `npm install -g vercel`
2. Run `vercel --prod`
3. Follow the prompts.

#### Option C: GitHub Pages
1. Install `gh-pages` package: `npm install gh-pages --save-dev`
2. Add the following to `package.json`:
   - `"homepage": "https://<username>.github.io/budget-tracker/"`
   - In `"scripts"`: `"predeploy": "npm run build", "deploy": "gh-pages -d dist"`
3. Run `npm run deploy`.

### 4. PWA Readiness
- Ensure `vite-plugin-pwa` is configured for production.
- Verify that the `manifest.json` and service worker are correctly generated in the `dist` folder.

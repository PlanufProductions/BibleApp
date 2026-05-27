# Planuf Productions — GitHub Pages Upload

This folder is the **static GitHub Pages version** of the app.

Upload the **contents of this folder** to your GitHub repository root, not the folder itself.

Your repository should end up looking like this:

- `index.html`
- `404.html`
- `.nojekyll`
- `manifest.webmanifest`
- `microphone-pro.webp`
- `assets/`

Do **not** upload the old source folder as the live GitHub Pages site unless you are using a build workflow. The source version contains `src/main.tsx`, which GitHub Pages cannot run directly.

This build uses relative asset paths and hash routing, so it should work from either:

- `https://yourname.github.io/`
- `https://yourname.github.io/repository-name/`

Navigation will use URLs like:

- `#/ideas`
- `#/budget`
- `#/marketing`
- `#/messages`

That is intentional. It prevents GitHub Pages from showing blank pages or 404 errors when the app is hosted inside a repository subfolder.

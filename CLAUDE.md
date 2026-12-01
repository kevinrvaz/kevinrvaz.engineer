# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server with hot reload
npm run build    # Build for production (outputs to dist/)
npm run preview  # Preview production build locally
npm run deploy   # Build and deploy to GitHub Pages
```

## Architecture

This is a Svelte 4 portfolio website built with Vite, deployed to GitHub Pages.
`npm run build` prerenders the same app into `dist/index.html` via `scripts/prerender.mjs`.
The browser hydrates that HTML; development uses client rendering. Keep all portfolio content
readable without JavaScript and browser-only code inside lifecycle hooks. The circuit intro
is hidden until its inline bootstrap runs and waits for the workbench, hero images, and fonts.
Keep the app HTML visible and accessible underneath it; never add `inert` or hide the app.
The intro must remain skippable, dismiss on asset readiness, and expire after five seconds
even if the app bundle fails. Use `npm run preview` to verify the built HTML.

### Component Structure
- `src/App.svelte` - Main app shell, mounts the page sections and background starfield
- `src/components/` - Page sections (Hero, About, Experience, Projects, Skills, Contact, Nav) and visual components (RobotWorkbench, OwlChatButton)

### Visual Effects System
- **Starfield** (`src/lib/starfield.js`) - Sparse stars, cached blue-violet nebula wisps, gentle pointer parallax, and reduced-motion support. App mounts it and calls its returned cleanup function on unmount.
- **Robotics Workbench** (`src/lib/robotWorkbench.js`) - Interactive Three.js scene managed by RobotWorkbench, with local URDF assets. Exposes select, pause, reset, setView, inspectArm, getArmJoints, setArmJoint, and dispose methods. Joint controls pause animation and use the model's actual URDF limits; values are simulated, with no hardware connection.
- Project notes live in `src/lib/projects.js`; verified merged PRs live in `src/lib/contributions.js`. Keep facts and source links in the prerendered HTML, including collapsed details. Asset provenance is recorded in `docs/project-media.md`.
- The page uses restrained charcoal surfaces and cyan accents. The full-screen circuit asset loader remains in `index.html`.

### AI Chatbot (Minerva)
- **Component**: `src/components/OwlChatButton.svelte` - Animated owl character with chat interface, speech recognition, and text-to-speech
- **Worker**: `src/lib/minervaWorker.js` - Web Worker running LiquidAI's LFM2.5-1.2B-Thinking model via ONNX runtime
- Chrome uses the built-in Prompt API through `src/lib/minervaChrome.js`; other supported desktop browsers download the q8 model, using WebGPU or WASM/CPU. Safari/iOS are excluded from model downloads.
- Shared portfolio context lives in `src/lib/minervaContext.js`; assistant replies use sanitized Markdown.
- Model weights are cached in browser's Cache API after first download

### Vite Configuration
- `onnxruntime-web` excluded from optimizeDeps due to WASM loading
- COOP/COEP headers enabled for SharedArrayBuffer (required by ONNX runtime)
- WASM and ONNX files included as assets

<script>
  import { onMount, tick } from 'svelte';
  import Hero from './components/Hero.svelte';
  import About from './components/About.svelte';
  import Experience from './components/Experience.svelte';
  import Projects from './components/Projects.svelte';
  import OpenSource from './components/OpenSource.svelte';
  import Talks from './components/Talks.svelte';
  import Wins from './components/Wins.svelte';
  import Skills from './components/Skills.svelte';
  import Contact from './components/Contact.svelte';
  import Nav from './components/Nav.svelte';
  import OwlChatButton from './components/OwlChatButton.svelte';
  import { createStarfield } from './lib/starfield.js';

  let backgroundCanvas;
  let mounted = false;
  async function finishLoadingAssets() {
    await tick();
    const images = [...document.querySelectorAll('#hero img')];
    await Promise.allSettled([document.fonts?.ready, ...images.map(image => image.decode())]);
    if (mounted) document.dispatchEvent(new Event('portfolio:assets-ready'));
  }
  onMount(() => {
    mounted = true;
    const dispose = createStarfield(backgroundCanvas);
    return () => { mounted = false; dispose(); };
  });
</script>

<Nav />

<canvas bind:this={backgroundCanvas} class="starfield" aria-hidden="true"></canvas>

<main>
  <Hero onWorkbenchReady={finishLoadingAssets} />
  <Projects />
  <Wins />
  <Talks />
  <OpenSource />
  <About />
  <Experience />
  <Skills />
  <Contact />
</main>

<!-- Owl Chat Button -->
<OwlChatButton />

<style>
  :global(:root) {
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-mono: 'Fira Code', monospace;
    --text-primary: #e9eded;
    --text-secondary: #b0babc;
    --text-muted: #929fa3;
    --text-on-accent: #092126;
    --accent: #86d9df;
    --accent-secondary: #b3c7ce;
    --accent-blue: #a3c9df;
    --surface: #101618;
    --surface-raised: #192125;
    --border-muted: #303b3f;
    --text-body-size: 1rem;
    --text-small-size: 0.875rem;
    --text-card-title-size: 1.25rem;
    --text-subheading-size: 1.5rem;
    --body-leading: 1.7;
  }
  :global(*) { margin: 0; padding: 0; box-sizing: border-box; }
  :global(html) { scroll-behavior: smooth; scroll-padding-top: 6rem; }
  :global(body) { font-family: var(--font-sans); background: #0b1012; color: var(--text-primary); font-size: var(--text-body-size); line-height: var(--body-leading); min-height: 100vh; overflow-x: hidden; }
  :global(button), :global(input), :global(textarea), :global(select) { font-family: var(--font-sans); }
  :global(a) { color: var(--accent); text-decoration: none; transition: color 0.18s ease, border-color 0.18s ease, background 0.18s ease; }
  :global(a:hover) { color: var(--text-primary); }
  :global(section) { padding: 4.5rem 2.5rem; max-width: 1280px; margin: 0 auto; }
  :global(h2) { font-family: var(--font-sans); font-size: clamp(1.875rem, 3.3vw, 2.75rem); line-height: 1.2; margin-bottom: 1rem; color: var(--text-primary); font-weight: 550; letter-spacing: -0.035em; }
  :global(.section-kicker) { color: var(--accent); font: 0.8125rem/1.5 var(--font-mono); margin-bottom: 0.85rem; }
  :global(.section-intro) { max-width: 42rem; color: var(--text-secondary); margin-bottom: 2.25rem; }
  :global(:focus-visible) { outline: 2px solid var(--accent); outline-offset: 4px; }
  :global(summary) { cursor: pointer; }
  :global(::selection) { background: #315d65; color: #fff; }
  .starfield { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 0; opacity: 0.18; }
  main { position: relative; z-index: 1; }
  @media (max-width: 640px) { :global(section) { padding: 3rem 1.25rem; } }
  @media (prefers-reduced-motion: reduce) { :global(html) { scroll-behavior: auto; } }
</style>

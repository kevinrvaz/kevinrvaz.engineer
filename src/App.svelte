<script>
  import { onMount, tick } from 'svelte';
  import Hero from './components/Hero.svelte';
  import About from './components/About.svelte';
  import Experience from './components/Experience.svelte';
  import Projects from './components/Projects.svelte';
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
  <About />
  <Experience />
  <Projects />
  <Wins />
  <Talks />
  <Skills />
  <Contact />
</main>

<!-- Owl Chat Button -->
<OwlChatButton />

<style>
  :global(:root) {
    --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
    --font-mono: 'Fira Code', monospace;
    --text-primary: #e6eef5;
    --text-secondary: #acbdce;
    --text-muted: #8fa6b8;
    --text-on-accent: #09202a;
    --accent: #78e4f4;
    --accent-secondary: #d4b0ff;
    --accent-blue: #91bfff;
    --surface-raised: #152432;
    --border-muted: #385367;
    --text-body-size: 1rem;
    --text-small-size: 0.8125rem;
    --text-card-title-size: 1.25rem;
    --text-subheading-size: 1.5rem;
    --body-leading: 1.75;
  }
  :global(button), :global(input), :global(textarea), :global(select) {
    font-family: var(--font-sans);
  }

  .starfield {
    position: fixed;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    z-index: 0;
  }

  :global(*) {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  :global(html) {
    scroll-behavior: smooth;
  }

  :global(body) {
    font-family: var(--font-sans);
    background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%);
    color: var(--text-primary);
    font-size: var(--text-body-size);
    line-height: var(--body-leading);
    min-height: 100vh;
    overflow-x: hidden;
  }

  :global(a) {
    color: var(--accent);
    text-decoration: none;
    transition: all 0.3s ease;
    position: relative;
  }

  :global(a:hover) {
    color: var(--text-primary);
    text-shadow: none;
  }

  :global(section) {
    padding: 5rem 2rem;
    max-width: 1200px;
    margin: 0 auto;
    perspective: 1000px;
  }

  :global(h2) {
    font-family: var(--font-sans);
    font-size: clamp(1.75rem, 3vw, 2.25rem);
    line-height: 1.2;
    margin-bottom: 2rem;
    padding-bottom: 1rem;
    color: var(--text-primary);
    font-weight: 700;
    letter-spacing: -0.035em;
    animation: none;
    position: relative;
  }

  :global(h2::after) {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    width: 64px;
    height: 3px;
    border-radius: 2px;
    background: linear-gradient(90deg, var(--accent), var(--accent-secondary));
  }

  main {
    position: relative;
    z-index: 1;
  }
</style>

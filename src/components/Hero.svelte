<script>
  import RobotWorkbench from './RobotWorkbench.svelte';
  export let onWorkbenchReady = () => {};
</script>

<section id="hero">
  <div class="hero-left">
    <p class="eyebrow">SOFTWARE ENGINEER / BENGALURU</p>
    <p class="name">Kevin Rohan Vaz</p>
    <h1><span class="glitch-main">Software.<br />Intelligence.<br /><span class="robot-word">Physical things.</span></span></h1>
    <p class="description">I build across the stack, from APIs and AI agents to robots that move, speak, and sketch. Currently a Senior Software Engineer at <a href="https://smartbear.com" target="_blank" rel="noopener noreferrer">SmartBear</a>.</p>
    <div class="cta-buttons">
      <a href="#projects" class="btn primary">Explore my builds</a>
      <a href="#contact" class="btn secondary">Get in touch</a>
    </div>
    <div class="hero-meta"><span>6+ years building software</span><span>Open source contributor</span></div>
  </div>
  <div class="hero-decoration"><RobotWorkbench onReady={onWorkbenchReady} /></div>
</section>

<style>
  section { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: clamp(2rem, 4vw, 4rem); align-items: center; max-width: 1440px; padding: 8.5rem 2.5rem 4rem; }
  .hero-left, .hero-decoration { min-width: 0; }
  .eyebrow { font: 0.8125rem/1.6 var(--font-mono); color: var(--text-muted); letter-spacing: 0.04em; margin-bottom: 1.75rem; }
  .name { color: var(--text-secondary); font-size: 1.25rem; margin-bottom: 1rem; }
  h1 { font-size: clamp(2.875rem, 4.7vw, 4.25rem); font-weight: 500; line-height: 1.09; letter-spacing: -0.055em; margin-bottom: 1.75rem; }
  .robot-word { color: var(--accent); }
  .description { color: var(--text-secondary); max-width: 29rem; }
  .description a { color: var(--text-primary); text-decoration: underline; text-decoration-color: var(--border-muted); text-underline-offset: 0.25em; }
  .cta-buttons { display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 2rem; }
  .btn { padding: 0.8rem 1.25rem; border-radius: 4px; border: 1px solid var(--border-muted); font-size: 0.9375rem; font-weight: 550; }
  .primary { color: var(--text-on-accent); background: var(--accent); border-color: var(--accent); }
  .primary:hover { background: #a4e5e9; color: var(--text-on-accent); }
  .secondary { color: var(--text-primary); }
  .secondary:hover { background: var(--surface-raised); border-color: var(--text-muted); }
  .hero-meta { display: flex; flex-wrap: wrap; gap: 0.5rem 1.25rem; margin-top: 2rem; color: var(--text-muted); font: 0.8125rem/1.7 var(--font-mono); }
  @media (max-width: 1050px) { section { grid-template-columns: 1fr; max-width: 800px; padding-top: 7rem; gap: 2.5rem; } h1 { font-size: clamp(3rem, 8vw, 4.5rem); } .description { max-width: 36rem; } }
  @media (max-width: 640px) { section { padding: 6.5rem 1.25rem 2rem; } .eyebrow { margin-bottom: 1.25rem; } .hero-meta { gap: 0.25rem; flex-direction: column; } }
</style>

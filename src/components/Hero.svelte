<script>
  import RobotWorkbench from './RobotWorkbench.svelte';
  export let onWorkbenchReady = () => {};

  function handleNavClick(event, href) {
    event.preventDefault();
    const element = document.getElementById(href.slice(1));
    if (element) {
      element.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
      history.pushState(null, '', href);
    }
  }
</script>

<section id="hero">
  <div class="hero-left">
    <p class="eyebrow"><span></span> SOFTWARE ENGINEER · HANDS-ON BUILDER</p>
    <p class="name">Kevin Rohan Vaz<span class="name-period">.</span></p>
    <img class="hero-portrait" src="./githubprofile.png" alt="Kevin Rohan Vaz" width="144" height="144" decoding="async" />
    <h1>
      <span class="glitch-main">I build <span class="software-word">software,</span><br /><span class="ai-word">AI,</span> and <span class="robot-word">robots.</span></span>
      {#each ['r', 'b'] as channel}
        <span class="glitch-layer glitch-{channel}" aria-hidden="true">I build software,<br />AI, and robots.</span>
      {/each}
    </h1>
    <p class="description">
      Senior Software Engineer at <a href="https://smartbear.com" target="_blank" rel="noopener noreferrer">SmartBear</a>.
      From web applications and generative AI to robot arms and electronics, I love bringing ideas into the physical world.
    </p>
    <p class="location"><span>↳</span> Bengaluru, India</p>
    <div class="cta-buttons">
      <a href="#projects" class="btn primary" on:click={(event) => handleNavClick(event, '#projects')}>View my work <span>↗</span></a>
      <a href="#contact" class="btn secondary" on:click={(event) => handleNavClick(event, '#contact')}>Get in touch <span>→</span></a>
    </div>
    <div class="bench-teaser"><span class="teaser-line"></span><p>Currently on my bench<br /><strong>SO-101 · Reachy Mini · Electronics</strong></p></div>
  </div>
  <div class="hero-decoration"><RobotWorkbench onReady={onWorkbenchReady} /></div>
</section>

<style>
  section { min-height: min(900px, 100svh); max-width: 1440px; display: grid; grid-template-columns: 0.9fr 1.1fr; align-items: center; gap: clamp(24px, 4vw, 65px); padding: 130px 48px 65px; position: relative; }
  .hero-left { min-width: 0; }
  .eyebrow { display: flex; align-items: center; gap: 9px; color: #9cb3c5; font: 9px var(--font-mono); letter-spacing: 1.5px; margin-bottom: 28px; }
  .eyebrow span { width: 6px; height: 6px; background: #68dcf3; border-radius: 50%; }
  .name { font-size: clamp(21px, 2.4vw, 30px); font-weight: 700; color: var(--text-primary); letter-spacing: -0.8px; margin-bottom: 16px; }
  .hero-portrait { display: block; width: clamp(104px, 10vw, 144px); height: auto; aspect-ratio: 1; object-fit: cover; margin-bottom: 24px; border: 2px solid var(--accent); border-radius: 16px; }
  .name-period { color: #6de3fb; }
  h1 { position: relative; font-size: clamp(42px, 4.9vw, 70px); line-height: 1.07; font-weight: 800; letter-spacing: -3px; color: var(--text-primary); margin-bottom: 24px; }
  /* Clear colored text between short, pronounced chromatic glitch bursts. */
  .glitch-main { display: block; position: relative; z-index: 2; color: var(--text-primary); animation: glitch-jolt 5s steps(1, end) -1s infinite; }
  .software-word { color: var(--accent-blue); }
  .ai-word { color: var(--accent-secondary); }
  .robot-word { color: var(--accent); }
  .glitch-layer { position: absolute; inset: 0; z-index: 3; opacity: 0; pointer-events: none; animation: glitch-slice 5s steps(1, end) -1s infinite; }
  .glitch-r { color: #f077e0; --shift: -6px; }
  .glitch-b { color: #6feaff; --shift: 6px; }
  @keyframes glitch-slice {
    0%, 81%, 86%, 90%, 96%, 100% { opacity: 0; transform: none; clip-path: inset(0 0 100% 0); }
    82% { opacity: 0.9; transform: translateX(var(--shift)); clip-path: inset(16% 0 64% 0); }
    84% { opacity: 0.85; transform: translateX(calc(var(--shift) * -1)); clip-path: inset(55% 0 18% 0); }
    88% { opacity: 0.95; transform: translateX(var(--shift)); clip-path: inset(35% 0 42% 0); }
    92% { opacity: 0.9; transform: translateX(calc(var(--shift) * -1)); clip-path: inset(8% 0 75% 0); }
    94% { opacity: 0.75; transform: translateX(var(--shift)); clip-path: inset(72% 0 8% 0); }
  }
  @keyframes glitch-jolt {
    0%, 81%, 86%, 90%, 96%, 100% { transform: none; text-shadow: none; }
    82%, 92% { transform: translateX(-2px) skewX(-1deg); text-shadow: 2px 0 #6feaff, -2px 0 #f077e0; }
    84%, 94% { transform: translateX(2px) skewX(1deg); text-shadow: -2px 0 #6feaff, 2px 0 #f077e0; }
    88% { transform: translateY(-1px); text-shadow: 3px 0 #6feaff, -3px 0 #f077e0; }
  }
  .description { font-size: var(--text-body-size); line-height: var(--body-leading); color: var(--text-secondary); max-width: 445px; }
  .description a { color: #dce6ee; border-bottom: 1px solid #617583; }
  .location { font: 11px var(--font-mono); margin-top: 16px; color: #869db0; }
  .location span { color: #6ddcf2; margin-right: 5px; }
  .cta-buttons { display: flex; gap: 12px; flex-wrap: wrap; margin-top: 29px; }
  .btn { padding: 13px 21px; font-size: var(--text-small-size); font-weight: 600; border-radius: 6px; display: flex; align-items: center; gap: 24px; }
  .primary { color: #09202a; background: var(--accent); border: 1px solid var(--accent); }
  .secondary { color: #d3e3ef; background: #111d2a; border: 1px solid #385367; }
  .btn:hover { transform: translateY(-2px); text-shadow: none; box-shadow: 0 8px 28px #0003; }
  .btn:focus-visible { outline: 2px solid white; outline-offset: 4px; }
  .bench-teaser { display: flex; gap: 13px; align-items: center; margin-top: 33px; }
  .teaser-line { width: 2px; height: 34px; background: linear-gradient(#6de3fb, #bd86ef); }
  .bench-teaser p { font: 10px/1.9 var(--font-mono); color: #849aac; }
  .bench-teaser strong { color: #b9cbd8; font-weight: 400; }
  .hero-decoration { width: 100%; min-width: 0; }
  @media (max-width: 1000px) {
    section { grid-template-columns: 1fr; max-width: 760px; gap: 38px; padding: 120px 28px 55px; }
    h1 { font-size: clamp(42px, 7vw, 62px); }
    .hero-left { max-width: 580px; }
    .description { max-width: 520px; }
  }
  @media (max-width: 480px) {
    section { padding: 110px 18px 40px; }
    .eyebrow { font-size: 8px; letter-spacing: 0.8px; margin-bottom: 24px; }
    h1 { font-size: 43px; letter-spacing: -2px; }
    .description { font-size: 14px; }
    .btn { padding: 12px 16px; gap: 16px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .btn { transition: none; }
    .glitch-main { animation: none; text-shadow: none; }
    .glitch-layer { animation: none; display: none; }
  }
</style>

<script>
  import { onMount } from 'svelte';
  import { createBackgroundMusic } from '../lib/backgroundMusic.js';

  let isMenuOpen = false;
  let isMusicPlaying = false;
  let music;

  const navItems = [
    { href: '#projects', label: 'Projects' },
    { href: '#wins', label: 'Wins' },
    { href: '#talks', label: 'Talks' },
    { href: '#open-source', label: 'Open source' },
    { href: '#about', label: 'About' },
    { href: '#experience', label: 'Experience' },
    { href: '#contact', label: 'Contact' }
  ];

  function toggleMenu() {
    isMenuOpen = !isMenuOpen;
  }

  function closeMenu() {
    isMenuOpen = false;
  }

  function toggleMusic() {
    music?.toggle();
  }

  onMount(() => {
    const player = createBackgroundMusic(`${import.meta.env.BASE_URL}bgmusic.mp3`, playing => {
      isMusicPlaying = playing;
    });
    music = player;
    return () => player.dispose();
  });
</script>

<nav aria-label="Main navigation">
  <div class="nav-container">
    <a href="#hero" class="logo" aria-label="Kevin Rohan Vaz, home">krv<span>.engineer</span></a>

    <button class="menu-toggle" on:click={toggleMenu} aria-label="Toggle menu" aria-expanded={isMenuOpen} aria-controls="nav-links">
      <span class:open={isMenuOpen}></span>
    </button>

    <ul id="nav-links" class:open={isMenuOpen}>
      {#each navItems as item}
        <li>
          <a href={item.href} on:click={closeMenu}>{item.label}</a>
        </li>
      {/each}
      <li>
        <a href="https://github.com/kevinrvaz" target="_blank" rel="noopener noreferrer" class="github-link">
          GitHub
        </a>
      </li>
      <li>
        <button class="music-toggle" data-music-toggle on:click={toggleMusic} aria-label={isMusicPlaying ? 'Mute music' : 'Play music'} aria-pressed={isMusicPlaying}>
          {#if isMusicPlaying}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
          {:else}
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon>
              <line x1="23" y1="9" x2="17" y2="15"></line>
              <line x1="17" y1="9" x2="23" y2="15"></line>
            </svg>
          {/if}
        </button>
      </li>
    </ul>
  </div>
</nav>

<style>
  nav { position: fixed; top: 0; left: 0; right: 0; z-index: 1001; background: #0b1012ed; backdrop-filter: blur(14px); border-bottom: 1px solid var(--border-muted); }
  .nav-container { max-width: 1440px; margin: 0 auto; padding: 0.75rem 2.5rem; display: flex; justify-content: space-between; align-items: center; gap: 1rem; }
  .logo { font: 1.125rem/1.5 var(--font-mono); color: var(--text-primary); white-space: nowrap; }
  .logo span { color: var(--text-muted); }
  ul { display: flex; align-items: center; gap: 0.25rem; list-style: none; }
  li a { display: inline-flex; align-items: center; min-height: 44px; padding: 0.5rem 0.65rem; color: var(--text-secondary); font-size: 0.875rem; }
  li a:hover { color: var(--accent); }
  .github-link { border: 1px solid var(--border-muted); border-radius: 4px; margin-left: 0.5rem; }
  .music-toggle, .menu-toggle { display: grid; place-items: center; width: 44px; height: 44px; border: 1px solid transparent; border-radius: 4px; background: transparent; color: var(--text-muted); cursor: pointer; }
  .music-toggle:hover, .menu-toggle:hover { background: var(--surface-raised); color: var(--accent); }
  .menu-toggle { display: none; border-color: var(--border-muted); }
  .menu-toggle span { display: block; width: 18px; height: 2px; background: currentColor; position: relative; }
  .menu-toggle span::before, .menu-toggle span::after { content: ''; position: absolute; left: 0; width: 18px; height: 2px; background: currentColor; }
  .menu-toggle span::before { top: -6px; }
  .menu-toggle span::after { top: 6px; }
  .menu-toggle span.open { background: transparent; }
  .menu-toggle span.open::before { top: 0; transform: rotate(45deg); }
  .menu-toggle span.open::after { top: 0; transform: rotate(-45deg); }
  @media (max-width: 1100px) {
    .menu-toggle { display: grid; }
    .nav-container { flex-wrap: wrap; }
    ul { display: none; flex-wrap: wrap; width: 100%; padding: 0.5rem 0; border-top: 1px solid var(--border-muted); }
    ul.open { display: flex; }
    li a { padding: 0.5rem 0.75rem; }
    .github-link { margin-left: 0; }
  }
  @media (max-width: 640px) { .nav-container { padding: 0.65rem 1.25rem; } }
</style>

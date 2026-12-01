<script>
  import { onDestroy, tick } from 'svelte';

  export let videos = [];
  export let id;

  let dialog;
  let player;
  let activeVideo = null;
  let trigger;
  let savedOverflow;

  async function openVideo(video, event) {
    event.preventDefault();
    trigger = event.currentTarget;
    activeVideo = video;
    await tick();
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialog.showModal();
    player.play().catch(() => {}); // Native controls remain available if playback is blocked.
  }

  function restoreScroll() {
    if (savedOverflow !== undefined) {
      document.body.style.overflow = savedOverflow;
      savedOverflow = undefined;
    }
  }

  function handleClose() {
    player?.pause();
    activeVideo = null;
    restoreScroll();
    trigger?.focus({ preventScroll: true });
  }

  function handleBackdropClick(event) {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }

  onDestroy(() => {
    player?.pause();
    restoreScroll();
  });
</script>

<div class="video-gallery">
  {#each videos as video}
    <a href={`${import.meta.env.BASE_URL}${video.src}`} class="video-card" aria-label={`Play ${video.title}`} aria-haspopup="dialog" on:click={(event) => openVideo(video, event)}>
      <img src={`${import.meta.env.BASE_URL}${video.poster}`} alt="" width="480" height="854" loading="lazy" decoding="async" />
      <span class="duration">{video.duration}</span>
      <span class="play-icon" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="m9 5 11 7-11 7z" /></svg>
      </span>
      <span class="video-caption"><strong>{video.title}</strong><span>Play video</span></span>
    </a>
  {/each}
</div>

<!-- Native dialog handles Escape; the Close button provides another keyboard-accessible dismissal. -->
<!-- svelte-ignore a11y-click-events-have-key-events a11y-no-noninteractive-element-interactions -->
<dialog bind:this={dialog} aria-labelledby={`${id}-title`} on:close={handleClose} on:click={handleBackdropClick}>
  {#if activeVideo}
    <div class="player-header">
      <h3 id={`${id}-title`}>{activeVideo.title}</h3>
      <button type="button" class="close-button" on:click={() => dialog.close()} aria-label="Close video">Close</button>
    </div>
    <video bind:this={player} src={`${import.meta.env.BASE_URL}${activeVideo.src}`} poster={`${import.meta.env.BASE_URL}${activeVideo.poster}`} controls playsinline muted preload="none" aria-label={activeVideo.title}>
      Your browser does not support embedded video. <a href={`${import.meta.env.BASE_URL}${activeVideo.src}`}>Open {activeVideo.title}</a>.
    </video>
  {/if}
</dialog>

<style>
  .video-gallery { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem; }
  .video-card { position: relative; display: block; width: 100%; aspect-ratio: 4 / 5; overflow: hidden; border: 1px solid var(--border-muted); background: #05050a; color: var(--text-primary); cursor: pointer; text-align: left; }
  .video-card img { display: block; width: 100%; height: 100%; object-fit: cover; transition: transform 0.25s ease; }
  .video-card:hover { border-color: var(--accent); }
  .video-card:hover img { transform: scale(1.03); }
  .duration { position: absolute; top: 0.75rem; right: 0.75rem; padding: 0.2rem 0.5rem; background: rgba(5, 5, 10, 0.85); color: #fff; font-size: 0.875rem; font-variant-numeric: tabular-nums; }
  .play-icon { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); display: grid; place-items: center; width: 3.5rem; height: 3.5rem; border: 1px solid var(--accent); border-radius: 50%; color: var(--accent); background: rgba(5, 5, 10, 0.8); }
  .video-caption { position: absolute; inset: auto 0 0; padding: 3rem 1rem 1rem; background: linear-gradient(transparent, rgba(5, 5, 10, 0.97)); }
  .video-caption strong { display: block; font-size: 1rem; line-height: 1.4; }
  .video-caption > span { display: block; margin-top: 0.35rem; color: var(--accent); font-size: 0.875rem; }
  a:focus-visible, button:focus-visible, video:focus-visible { outline: 3px solid var(--accent-secondary); outline-offset: 4px; }
  dialog { width: min(40rem, calc(100% - 2rem)); max-height: 92dvh; margin: auto; padding: 1rem; border: 1px solid var(--border-muted); border-radius: 8px; background: var(--surface); color: var(--text-primary); overflow-y: auto; }
  dialog::backdrop { background: rgba(3, 5, 12, 0.9); backdrop-filter: blur(5px); }
  .player-header { display: flex; justify-content: space-between; align-items: center; gap: 1rem; margin-bottom: 1rem; }
  h3 { font-size: 1.125rem; line-height: 1.4; }
  .close-button { flex-shrink: 0; min-height: 44px; padding: 0.5rem 0.85rem; border: 1px solid var(--border-muted); color: var(--text-primary); background: var(--surface-raised); cursor: pointer; font-size: 0.875rem; font-weight: 600; }
  .close-button:hover { border-color: var(--accent); color: var(--accent); }
  video { display: block; width: 100%; height: min(70dvh, 42rem); object-fit: contain; background: #000; }

  @media (max-width: 768px) {
    .video-gallery { grid-template-columns: 1fr; }
    .video-card { aspect-ratio: 16 / 10; }
  }

  @media (prefers-reduced-motion: reduce) {
    .video-card img { transition: none; }
    .video-card:hover img { transform: none; }
  }
</style>

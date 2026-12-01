<script>
  import { wins } from '../lib/wins.js';
  import VideoGallery from './VideoGallery.svelte';
</script>

<section id="wins" aria-labelledby="wins-heading">
  <p class="section-kicker">Built under pressure</p>
  <h2 id="wins-heading">Wins</h2>
  <div class="wins-list">
    {#each wins as win (win.id)}
      <article class="win-card" aria-labelledby={`${win.id}-title`}>
        <div class="win-summary">
          <div class="award">
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M8 3h8v6a4 4 0 0 1-8 0V3Z M8 5H4v2a4 4 0 0 0 4 4 M16 5h4v2a4 4 0 0 1-4 4 M12 13v5 M8 21v-3h8v3 M6 21h12" />
            </svg>
            <span class="win-result">{win.result}</span>
          </div>
          <div class="win-content">
            <p class="win-event">{win.event}</p>
            <h3 id={`${win.id}-title`}>{win.title}</h3>
            <p class="win-description">{win.description}</p>
            <p class="prize">Prize: <strong class="win-prize">{win.prize}</strong></p>
            <ul class="win-links" aria-label={`Videos and story for ${win.title}`}>
              {#if win.videos?.length}
                <li>
                  <a href={`#${win.id}-videos`} class="video-link">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 5 11 7-11 7z" /></svg>
                    Watch demos
                  </a>
                </li>
              {/if}
              {#each win.resources as resource}
                <li>
                  <a href={resource.href} target="_blank" rel="noopener noreferrer" aria-label={`${resource.label}: ${win.title}`}>
                    {resource.label}
                  </a>
                </li>
              {/each}
            </ul>
          </div>
        </div>

        {#if win.videos?.length}
          <div id={`${win.id}-videos`} class="video-demos" role="group" aria-labelledby={`${win.id}-videos-heading`}>
            <h4 id={`${win.id}-videos-heading`}>See Leonardo in action</h4>
            <VideoGallery videos={win.videos} id={`${win.id}-player`} />
          </div>
        {/if}

        <dl class="build-notes">
          {#each win.notes as note}
            <div>
              <dt>{note.title}</dt>
              <dd>{note.description}</dd>
            </div>
          {/each}
        </dl>

        <div class="photo-gallery">
          {#each win.photos as photo}
            <figure>
              <a href={`${import.meta.env.BASE_URL}${photo.src}`} target="_blank" rel="noopener noreferrer" aria-label={`View photo: ${photo.alt}`}>
                <img src={`${import.meta.env.BASE_URL}${photo.src}`} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
              </a>
              <figcaption>{photo.caption}</figcaption>
            </figure>
          {/each}
        </div>
      </article>
    {/each}
  </div>
</section>

<style>
  section { scroll-margin-top: 6rem; }
  .wins-list { display: grid; gap: 2rem; }
  .win-card { min-width: 0; padding: 2rem; border: 1px solid var(--border-muted); background: var(--surface); border-radius: 8px; }
  .win-summary { display: grid; grid-template-columns: 10rem minmax(0, 1fr); gap: 2rem; align-items: start; }
  .award { display: flex; flex-direction: column; align-items: center; gap: 1rem; padding: 1.75rem 1rem; background: var(--surface-raised); border: 1px solid var(--border-muted); color: var(--accent-secondary); }
  .win-result { font-size: 1.65rem; font-weight: 550; line-height: 1.2; letter-spacing: -0.03em; }
  .win-event { color: var(--accent-secondary); font-size: 0.875rem; font-weight: 600; margin-bottom: 0.5rem; }
  h3 { font-size: clamp(1.5rem, 2.5vw, 2rem); line-height: 1.25; letter-spacing: -0.03em; margin-bottom: 1rem; }
  .win-description { color: var(--text-secondary); max-width: 48rem; }
  .prize { margin-top: 1rem; color: var(--text-secondary); }
  .win-prize { color: var(--text-primary); font-weight: 600; }
  .win-links { list-style: none; display: flex; flex-wrap: wrap; gap: 0.75rem; margin-top: 1.5rem; }
  .win-links a { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 44px; padding: 0.5rem 0.85rem; color: var(--text-primary); border: 1px solid var(--border-muted); font-size: 0.875rem; font-weight: 600; }
  .win-links .video-link { color: var(--text-on-accent); background: var(--accent); border-color: var(--accent); }
  .win-links a:hover { background: var(--surface-raised); color: var(--accent); border-color: var(--accent); }
  a:focus-visible { outline: 3px solid var(--accent-secondary); outline-offset: 4px; }
  .video-demos { margin-top: 2rem; padding-top: 2rem; border-top: 1px solid var(--border-muted); scroll-margin-top: 7rem; }
  h4 { font-size: 1.25rem; line-height: 1.4; margin-bottom: 1.25rem; }
  .build-notes { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 2rem; padding-top: 2rem; margin-top: 2rem; border-top: 1px solid var(--border-muted); }
  dt { color: var(--text-primary); font-weight: 600; margin-bottom: 0.5rem; }
  dd { color: var(--text-secondary); }
  .photo-gallery { display: grid; grid-template-columns: 0.75fr 0.745fr 1.333fr; gap: 1rem; margin-top: 2rem; }
  figure { min-width: 0; }
  .photo-gallery a { display: block; }
  img { display: block; width: 100%; height: auto; }
  figcaption { color: var(--text-secondary); font-size: 0.875rem; line-height: 1.6; margin-top: 0.75rem; }

  @media (max-width: 768px) {
    .win-summary { grid-template-columns: 1fr; gap: 1.5rem; }
    .award { justify-self: start; flex-direction: row; padding: 0.75rem 1rem; }
    .build-notes { grid-template-columns: 1fr; gap: 1.5rem; }
    .photo-gallery { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .photo-gallery figure:last-child { grid-column: 1 / -1; }
  }

  @media (max-width: 600px) {
    .win-card { padding: 1.25rem; }
    .photo-gallery { gap: 0.75rem; }
  }
</style>

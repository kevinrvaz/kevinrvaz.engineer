<script>
  import { talks } from '../lib/talks.js';
</script>

<section id="talks" aria-labelledby="talks-heading">
  <p class="section-kicker">Sharing the work</p>
  <h2 id="talks-heading">Talks & Community</h2>
  <p class="section-intro">Sharing what I build and learn, from conference stages to local meetups. Explore the talks, try the demos, and take a look behind the scenes.</p>

  <div class="talk-list">
    {#each talks as talk (talk.id)}
      <article id={talk.id} class="talk-card" aria-labelledby={`${talk.id}-title`}>
        <header class="talk-header">
          <div class="event-info">
            <span class="talk-type" class:conference={talk.type === 'Conference'}>{talk.type}</span>
            <p class="talk-event">{talk.event}</p>
          </div>
          <div class="talk-meta">
            <time datetime={talk.date}>{talk.dateLabel}</time>
            <span class="talk-location">{talk.location}</span>
          </div>
        </header>

        <div class="talk-body" class:with-photos={talk.photos?.length}>
          <div class="talk-content">
            <h3 id={`${talk.id}-title`}>{talk.title}</h3>
            <p class="talk-description">{talk.description}</p>
            <ul class="tags" aria-label="Topics">
              {#each talk.tags as tag}
                <li class="tag">{tag}</li>
              {/each}
            </ul>
            <ul class="talk-links" aria-label={`Resources for ${talk.title}`}>
              {#each talk.resources as resource, i}
                <li>
                  <a href={resource.href} class:primary={i === 0} target="_blank" rel="noopener noreferrer" aria-label={`${resource.label}: ${talk.title}`}>
                    {#if resource.label === 'Watch talk'}
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m9 5 11 7-11 7z" /></svg>
                    {/if}
                    {resource.label}
                  </a>
                </li>
              {/each}
            </ul>
          </div>

          {#if talk.photos?.length}
            <figure>
              <div class="photo-grid" class:single-photo={talk.photos.length === 1}>
                {#each talk.photos as photo, i}
                  <a class:lead-photo={i === 0} href={`${import.meta.env.BASE_URL}${photo.src}`} target="_blank" rel="noopener noreferrer" aria-label={`View photo: ${photo.alt}`}>
                    <img src={`${import.meta.env.BASE_URL}${photo.src}`} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" />
                  </a>
                {/each}
              </div>
              <figcaption>{talk.photoCaption} Select a photo to view it.</figcaption>
            </figure>
          {/if}
        </div>
      </article>
    {/each}
  </div>
</section>

<style>
  section { scroll-margin-top: 6rem; }
  .talk-card { scroll-margin-top: 7rem; }
  h2 { margin-bottom: 1.25rem; }
  .section-intro { max-width: 44rem; color: var(--text-secondary); margin-bottom: 2.5rem; }
  .talk-list { display: grid; gap: 2rem; }
  .talk-card { min-width: 0; padding: 2rem; background: var(--surface); border: 1px solid var(--border-muted); border-radius: 8px; }
  .talk-header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1.5rem; padding-bottom: 1.5rem; margin-bottom: 1.75rem; border-bottom: 1px solid var(--border-muted); }
  .event-info { display: grid; gap: 0.65rem; }
  .talk-type { justify-self: start; padding: 0.15rem 0.65rem; border: 1px solid var(--border-muted); color: var(--accent); font-size: 0.875rem; font-weight: 600; }
  .talk-type.conference { border-color: var(--accent-secondary); color: var(--accent-secondary); }
  .talk-event { color: var(--text-primary); font-weight: 600; }
  .talk-meta { display: grid; gap: 0.3rem; text-align: right; color: var(--text-secondary); font-size: 0.875rem; flex-shrink: 0; }
  time { color: var(--text-primary); }
  .talk-body.with-photos { display: grid; grid-template-columns: 1.05fr 1fr; gap: 2rem; align-items: start; }
  .talk-content { min-width: 0; }
  h3 { max-width: 48rem; margin-bottom: 1rem; font-size: clamp(1.35rem, 2.2vw, 1.65rem); line-height: 1.35; letter-spacing: -0.025em; }
  .talk-description { max-width: 52rem; color: var(--text-secondary); margin-bottom: 1.25rem; }
  ul { list-style: none; display: flex; flex-wrap: wrap; gap: 0.5rem; }
  .tag { padding: 0.2rem 0.65rem; background: var(--surface-raised); border: 1px solid var(--border-muted); border-radius: 4px; color: var(--accent); font-size: 0.875rem; }
  .talk-links { margin-top: 1.75rem; gap: 0.5rem 0.75rem; }
  .talk-links a { display: inline-flex; align-items: center; justify-content: center; gap: 0.5rem; min-height: 44px; padding: 0.5rem 0.75rem; border: 1px solid var(--border-muted); color: var(--text-primary); font-size: 0.875rem; font-weight: 600; }
  .talk-links a.primary { background: var(--accent); color: var(--text-on-accent); border-color: var(--accent); }
  .talk-links a:hover { border-color: var(--accent); background: var(--surface-raised); color: var(--accent); }
  a:focus-visible { outline: 3px solid var(--accent-secondary); outline-offset: 4px; }
  figure { min-width: 0; }
  .photo-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 1fr 1fr; gap: 0.5rem; aspect-ratio: 3 / 2; }
  .photo-grid a { display: block; min-height: 0; overflow: hidden; background: var(--surface-raised); }
  .photo-grid .lead-photo { grid-row: span 2; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .photo-grid.single-photo { display: block; aspect-ratio: auto; }
  .single-photo img { height: auto; }
  figcaption { margin-top: 0.75rem; color: var(--text-secondary); font-size: 0.875rem; line-height: 1.6; }

  @media (max-width: 960px) {
    .talk-body.with-photos { grid-template-columns: 1fr; }
  }

  @media (max-width: 600px) {
    .talk-card { padding: 1.25rem; }
    .talk-header { flex-direction: column; gap: 1rem; margin-bottom: 1.25rem; }
    .talk-meta { text-align: left; }
  }
</style>

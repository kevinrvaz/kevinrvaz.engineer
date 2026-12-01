<script>
  import { featuredProjects, otherProjects } from '../lib/projects.js';
</script>

<section id="projects">
  <p class="section-kicker">Selected builds</p>
  <h2>Featured projects</h2>
  <p class="section-intro">Robots, agent tools, and creative experiments. A look at what I built, how it works, and the constraints along the way.</p>
  <div class="featured-grid">
    {#each featuredProjects as project}
      <article class="project-card featured" id={project.id}>
        <div class="project-media">
          <a class="image-preview" href={`${import.meta.env.BASE_URL}${project.image.src}`} target="_blank" rel="noopener noreferrer" aria-label={`View full screenshot: ${project.title}`}>
            <img src={`${import.meta.env.BASE_URL}${project.image.src}`} alt={project.image.alt} width={project.image.width} height={project.image.height} loading="lazy" decoding="async" />
            <span class="image-caption">{project.image.caption}</span>
          </a>
        </div>
        <div class="project-content">
          <p class="project-category">{project.category}</p>
          <h3>{project.title}</h3>
          <p class="project-description">{project.description}</p>
          <ul class="tags" aria-label="Technologies">{#each project.tags as tag}<li class="tag">{tag}</li>{/each}</ul>
          <div class="project-links">
            {#if project.github}<a href={project.github} target="_blank" rel="noopener noreferrer">Source code</a>{/if}
            {#each project.resources as resource}<a href={resource.href} target={resource.href.startsWith('#') ? undefined : '_blank'} rel={resource.href.startsWith('#') ? undefined : 'noopener noreferrer'}>{resource.label}</a>{/each}
          </div>
          <details class="engineering-notes">
            <summary>Engineering notes<span class="disclosure-icon" aria-hidden="true">+</span></summary>
            <dl>{#each project.notes as note}<div><dt>{note.title}</dt><dd>{note.description}</dd></div>{/each}</dl>
          </details>
        </div>
      </article>
    {/each}
  </div>
  <details class="more-builds">
    <summary>More experiments <span>CLI tools, fundamentals, and games</span></summary>
    <div class="other-grid">
      {#each otherProjects as project}
        <article class="project-card other">
          <h4><a href={project.github} target="_blank" rel="noopener noreferrer">{project.title}</a></h4>
          <p class="project-description">{project.description}</p>
          <ul class="tags" aria-label="Technologies">{#each project.tags as tag}<li class="tag">{tag}</li>{/each}</ul>
        </article>
      {/each}
    </div>
  </details>
  <a class="all-projects" href="https://github.com/kevinrvaz?tab=repositories" target="_blank" rel="noopener noreferrer">All repositories on GitHub</a>
</section>

<style>
  .featured-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1.5rem; align-items: start; }
  .featured { border: 1px solid var(--border-muted); background: var(--surface); border-radius: 8px; overflow: hidden; scroll-margin-top: 6rem; }
  .project-media { aspect-ratio: 16 / 10; background: #151d21; border-bottom: 1px solid var(--border-muted); }
  .image-preview { display: flex; position: relative; width: 100%; height: 100%; align-items: center; padding: 1rem 1rem 3rem; }
  .image-preview img { width: 100%; height: 100%; object-fit: contain; }
  .image-preview:hover { background: #1b252a; }
  .image-caption { position: absolute; bottom: 0.7rem; left: 1rem; right: 1rem; color: var(--text-muted); font: 0.75rem/1.5 var(--font-mono); }
  .project-content { padding: 1.5rem; }
  .project-category { font: 0.8125rem/1.6 var(--font-mono); color: var(--text-muted); margin-bottom: 0.5rem; }
  h3 { font-size: 1.5rem; font-weight: 550; line-height: 1.35; letter-spacing: -0.025em; margin-bottom: 0.75rem; }
  .project-description { color: var(--text-secondary); }
  .tags { display: flex; flex-wrap: wrap; gap: 0.4rem 0.8rem; list-style: none; margin-top: 1.25rem; }
  .tag { color: var(--text-muted); font: 0.8125rem/1.6 var(--font-mono); }
  .project-links { display: flex; flex-wrap: wrap; gap: 0 1.25rem; margin-top: 1rem; }
  .project-links a, .all-projects { display: inline-flex; align-items: center; min-height: 44px; font-size: 0.875rem; text-decoration: underline; text-underline-offset: 0.25em; }
  .engineering-notes { margin-top: 1rem; border-top: 1px solid var(--border-muted); }
  .engineering-notes summary { display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding-top: 0.5rem; font-size: 0.875rem; color: var(--text-primary); list-style: none; }
  summary::-webkit-details-marker { display: none; }
  .disclosure-icon { color: var(--accent); font-size: 1.25rem; }
  details[open] .disclosure-icon { transform: rotate(45deg); }
  dl { display: grid; gap: 1rem; padding-top: 1rem; }
  dt { font: 0.8125rem/1.6 var(--font-mono); color: var(--accent); margin-bottom: 0.25rem; }
  dd { font-size: 1rem; color: var(--text-secondary); }
  .more-builds { margin-top: 2.5rem; border-top: 1px solid var(--border-muted); border-bottom: 1px solid var(--border-muted); }
  .more-builds > summary { padding: 1.25rem 0; font-size: 1.125rem; }
  .more-builds > summary span { color: var(--text-muted); font-size: 0.875rem; margin-left: 1rem; }
  .other-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 2rem; padding: 1rem 0 2rem; }
  h4 { font-size: 1.125rem; font-weight: 500; margin-bottom: 0.5rem; }
  .all-projects { margin-top: 1rem; }
  @media (min-width: 761px) {
    .featured:first-child { grid-column: 1 / -1; display: grid; grid-template-columns: 1.1fr 1fr; }
    .featured:first-child .project-media { aspect-ratio: auto; position: relative; border-bottom: 0; border-right: 1px solid var(--border-muted); min-height: 22rem; }
    .featured:first-child .image-preview { position: absolute; inset: 0; }
  }
  @media (max-width: 760px) { .featured-grid { grid-template-columns: 1fr; } .other-grid { grid-template-columns: 1fr 1fr; } }
  @media (max-width: 480px) { .project-content { padding: 1.25rem; } .other-grid { grid-template-columns: 1fr; } .more-builds > summary span { display: block; margin-left: 1rem; margin-top: 0.25rem; } }
</style>

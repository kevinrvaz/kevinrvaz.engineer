<script>
  import { skillCategories } from '../lib/skills.js';
</script>

<section id="skills">
  <p class="section-kicker">Engineering capabilities</p>
  <h2>Skills</h2>
  <div class="skills-grid">
    {#each skillCategories as category}
      <div class="skill-category">
        <h3>{category.title}</h3>
        <ul class="skill-list">{#each category.skills as skill}<li class="skill">{skill}</li>{/each}</ul>
      </div>
    {/each}
  </div>
</section>

<style>
  .skills-grid { margin-top: 2rem; border-top: 1px solid var(--border-muted); }
  .skill-category { display: grid; grid-template-columns: 16rem 1fr; gap: 2rem; padding: 1.25rem 0; border-bottom: 1px solid var(--border-muted); }
  h3 { font-size: 1rem; font-weight: 500; }
  .skill-list { display: flex; flex-wrap: wrap; gap: 0.5rem; list-style: none; min-width: 0; }
  .skill { max-width: 100%; padding: 0.35rem 0.7rem; border: 1px solid var(--border-muted); border-radius: 4px; background: var(--surface); color: var(--text-secondary); font-size: 0.875rem; line-height: 1.6; }
  @media (max-width: 760px) { .skill-category { grid-template-columns: 1fr; gap: 0.75rem; } }
</style>

<script>
  import { contributions, contributorRanking } from '../lib/contributions.js';
</script>

<section id="open-source">
  <p class="section-kicker">Code beyond my own repos</p>
  <h2>Open source contributions</h2>
  <p class="section-intro">Contributing to <a href="https://github.com/SmartBear/smartbear-mcp" target="_blank" rel="noopener noreferrer">smartbear-mcp</a>, SmartBear’s official MCP server. Selected work on AI-assisted testing, contract-testing tools, and automated MCP verification.</p>
  <div class="contributor-highlight">
    <div class="ranking-summary">
      <p class="ranking-title"><strong>#{contributorRanking.rank}</strong> contributor to smartbear-mcp</p>
    </div>
    <a href={contributorRanking.href} target="_blank" rel="noopener noreferrer">View GitHub contributors</a>
  </div>
  <div class="contributions">
    {#each contributions as contribution}
      <article class="contribution">
        <div class="contribution-meta"><span class="repo">{contribution.repo} #{contribution.number}</span><span class="merged">Merged <time datetime={contribution.date}>{contribution.dateLabel}</time></span></div>
        <h3><a href={contribution.href} target="_blank" rel="noopener noreferrer">{contribution.title}</a></h3>
        <p>{contribution.description}</p>
      </article>
    {/each}
  </div>
</section>

<style>
  .contributor-highlight { display: flex; justify-content: space-between; align-items: center; gap: 1rem 2rem; padding: 1.5rem; margin-bottom: 2rem; border: 1px solid var(--border-muted); border-radius: 6px; background: var(--surface-raised); }
  .ranking-title { color: var(--text-primary); font-size: 1.25rem; font-weight: 500; line-height: 1.5; }
  .ranking-title strong { font-size: 2rem; font-weight: 550; color: var(--accent); margin-right: 0.4rem; }
  .contributor-highlight > a { display: inline-flex; align-items: center; min-height: 44px; flex-shrink: 0; font-size: 0.875rem; text-decoration: underline; text-underline-offset: 0.2em; }
  .contributions { border-top: 1px solid var(--border-muted); }
  .contribution { padding: 1.5rem 0; border-bottom: 1px solid var(--border-muted); }
  .contribution-meta { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.5rem 2rem; margin-bottom: 0.5rem; font: 0.8125rem/1.6 var(--font-mono); color: var(--text-muted); }
  .repo { overflow-wrap: anywhere; }
  .merged { color: #b4d9b4; }
  h3 { font-size: 1.125rem; font-weight: 550; line-height: 1.5; margin-bottom: 0.35rem; }
  h3 a { color: var(--text-primary); }
  h3 a:hover { color: var(--accent); text-decoration: underline; text-underline-offset: 0.2em; }
  p { color: var(--text-secondary); }
  .section-intro a { text-decoration: underline; text-underline-offset: 0.2em; }
  @media (max-width: 760px) { .contributor-highlight { align-items: flex-start; flex-direction: column; padding: 1.25rem; gap: 0.5rem; } }
</style>

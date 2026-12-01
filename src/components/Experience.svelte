<script>
  const experiences = [
    {
      title: 'Senior Software Engineer',
      company: 'SmartBear',
      period: 'June 2025 - Present',
      location: 'Bengaluru, Karnataka, India',
      description: [
        'Working as part of the Swagger Contract Testing AI team',
        'Working on the smartbear-mcp project',
        'Working on PactFlow AI features',
        'Contributor to OSS projects of SmartBear and pact-foundation'
      ]
    },
    {
      title: 'Senior Software Engineer',
      company: 'Blackhawk Network India',
      period: 'March 2024 - June 2025',
      location: 'Bengaluru, Karnataka, India',
      description: [
        'Tech Lead of a team focused on finding use cases of Generative AI within the organisation',
        'Built an AI system based on LLMs to assist users in creating promotions using Agents and RAG approach',
        'Worked on fine-tuning LLMs to work for specific tasks',
        'Conducted internal sessions on building applications with LLMs and Agentic AI solutions',
        'Setup 5 engineering teams for platform & emerging channels divisions',
        'Built common marketing promotion engine for Blackhawk Network'
      ]
    },
    {
      title: 'Software Engineer II',
      company: 'Blackhawk Network India',
      period: 'April 2022 - March 2024',
      location: 'Bengaluru, Karnataka, India',
      description: [
        'Built frontend for a rule engine to make promotions for consumer facing applications',
        'Built a rule engine to evaluate promotions for consumer facing applications',
        'Built backend services and frontend for managing multi-language text on consumer applications',
        'Integrated behaviour analytics and A/B Testing tools on consumer applications',
        'Worked as L3 on-call engineer to support and fix critical issues'
      ]
    },
    {
      title: 'Software Engineer',
      company: 'Blackhawk Network India',
      period: 'August 2020 - April 2022',
      location: 'Bengaluru, Karnataka, India',
      description: [
        'Worked on i18n number formatting, multi-decimal currency support, and address support',
        'Integrated Adyen web drop-in payment method in consumer facing applications',
        'Built CLI tool to automate collection of test results from webdriver.io',
        'Improved merchant website generation time and onboarding process',
        'Part of Security ambassador program ensuring secure code practices'
      ]
    },
    {
      title: 'Student Developer',
      company: 'Crio.Do',
      period: 'January 2020 - August 2020',
      location: 'Remote',
      description: [
        'Built backend APIs during Crio Launch Plus\'20 program',
        'Used BASH scripting for system monitoring and network packet analysis',
        'Built a visual stock portfolio analyzer using Tiingo API',
        'Learned to break down algorithmic problems into reusable chunks'
      ]
    },
    {
      title: 'Python Development Intern',
      company: 'Moodboard Analytics',
      period: 'October 2019 - December 2019',
      location: 'India',
      description: [
        'Built keyword-search based social website scrapers',
        'Built Openschema scraper parsing microdata, json-ld, opengraph implementations',
        'Applied Python automation scripting for web-scraping and data serialization',
        'Used Selenium for browser automation with dynamic JavaScript loading'
      ]
    }
  ];
</script>

<section id="experience">
  <p class="section-kicker">Work history</p>
  <h2>Experience</h2>
  <div class="timeline">
    {#each experiences as exp, i}
      <article class="timeline-item">
        <div class="meta"><span class="period">{exp.period}</span><span class="location">{exp.location}</span></div>
        <div class="timeline-content">
          <p class="company">{exp.company}</p>
          <h3>{exp.title}</h3>
          {#if i < 2}
            <ul>{#each exp.description.slice(0, 2) as item}<li>{item}</li>{/each}</ul>
          {/if}
          <details>
            <summary>{i < 2 ? 'More about this role' : 'Role details'}</summary>
            <ul>{#each exp.description.slice(i < 2 ? 2 : 0) as item}<li>{item}</li>{/each}</ul>
          </details>
        </div>
      </article>
    {/each}
  </div>
</section>

<style>
  .timeline { margin-top: 2rem; border-top: 1px solid var(--border-muted); }
  .timeline-item { display: grid; grid-template-columns: 16rem 1fr; gap: 2rem; padding: 1.75rem 0; border-bottom: 1px solid var(--border-muted); }
  .meta { color: var(--text-muted); font-size: 0.8125rem; }
  .period { font-family: var(--font-mono); }
  .location { display: block; margin-top: 0.5rem; }
  .company { color: var(--accent); font-size: 1rem; margin-bottom: 0.25rem; }
  h3 { font-size: 1.25rem; line-height: 1.4; font-weight: 550; letter-spacing: -0.02em; }
  ul { padding-left: 1.2rem; margin-top: 1rem; color: var(--text-secondary); }
  li { margin-bottom: 0.5rem; padding-left: 0.25rem; }
  li::marker { color: var(--text-muted); }
  summary { color: var(--text-muted); font-size: 0.875rem; padding: 0.65rem 0; }
  summary:hover { color: var(--accent); }
  @media (max-width: 760px) { .timeline-item { grid-template-columns: 1fr; gap: 0.75rem; } .location { display: none; } }
</style>

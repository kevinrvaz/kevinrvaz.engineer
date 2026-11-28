<script>
  const projects = [
    {
      title: 'Reachy Mini AI Assistant',
      description: 'An end-to-end Python pipeline connecting vision, speech, language, and motor control to bring an expressive Reachy Mini robot to life. Includes a live Rerun dashboard for inspecting the pipeline.',
      tags: ['Python', 'Robotics', 'Multimodal AI'],
      github: 'https://github.com/kevinrvaz/reachy_mini_expressive_speech_pipeline',
      talk: { href: '#reachy-mini', label: 'BangPypers talk & demo' },
      featured: true
    },
    {
      title: 'MCP Sampling Demo',
      description: 'A terminal UI that makes MCP sampling visible. Inspect live JSON-RPC traffic between host, client, and server, chat with an agent, and approve or deny sampling requests.',
      tags: ['Python', 'MCP', 'Agentic AI'],
      github: 'https://github.com/kevinrvaz/MCP-sampling',
      talk: { href: '#mcp-sampling', label: 'MCP Dev Summit talk & recording' },
      featured: true
    },
    {
      title: 'MinervaAIStudio',
      description: 'An AI assistant for creative tasks that generates and edits images, video, audio, and 3D structures using open-weight models.',
      tags: ['AI', 'Generative AI', 'Creative Tools'],
      github: 'https://github.com/kevinrvaz/MinervaAIStudio',
      featured: true
    },
    {
      title: 'm3u8-dl',
      description: 'A Python CLI tool for downloading videos from HLS streaming playlists, featuring multi-threaded downloading and ffmpeg integration. Available on PyPI and Docker Hub.',
      tags: ['Python', 'CLI', 'Video Processing'],
      github: 'https://github.com/kevinrvaz/m3u8-dl',
      featured: false
    },
    {
      title: 'gpt2-from-scratch',
      description: 'An educational implementation of GPT-2 based on "Building an LLM from Scratch." Demonstrates deep understanding of transformer architectures.',
      tags: ['LLM', 'Python', 'Jupyter Notebook', 'Deep Learning'],
      github: 'https://github.com/kevinrvaz/gpt2-from-scratch',
      featured: false
    },
    {
      title: 'HackComputer',
      description: 'An in-progress implementation of a 16-bit computer following "The Elements of Computing Systems" (Nand2Tetris).',
      tags: ['Hack Language', 'Computer Architecture', 'Low-level'],
      github: 'https://github.com/kevinrvaz/HackComputer',
      featured: false
    },
    {
      title: 'local-llm-tests',
      description: 'Testing and experimentation with Langchain for local LLM deployment and usage.',
      tags: ['Langchain', 'LLM', 'Jupyter Notebook'],
      github: 'https://github.com/kevinrvaz/local-llm-tests',
      featured: false
    },
    {
      title: 'TappyPlaneGodot',
      description: 'A 2D game built with Godot Engine, showcasing game development skills with GDScript.',
      tags: ['Godot', 'GDScript', 'Game Dev'],
      github: 'https://github.com/kevinrvaz/TappyPlaneGodot',
      featured: false
    }
  ];

  const featuredProjects = projects.filter(p => p.featured);
  const otherProjects = projects.filter(p => !p.featured);
</script>

<section id="projects">
  <h2>Featured Projects</h2>
  <p class="section-intro">Selected work in robotics, agentic AI, and creative tools.</p>

  <div class="featured-grid">
    {#each featuredProjects as project}
      <article class="project-card featured">
        <div class="project-header">
          <svg class="folder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
          </svg>

          <div class="project-links">
            <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} on GitHub`}>
              <svg viewBox="0 0 24 24" fill="currentColor" width="22" height="22">
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
              </svg>
            </a>
          </div>
        </div>
        <h3><a href={project.github} target="_blank" rel="noopener noreferrer">{project.title}</a></h3>
        <p>{project.description}</p>
        {#if project.talk}
          <a class="related-talk" href={project.talk.href}>{project.talk.label}</a>
        {/if}
        <div class="tags">
          {#each project.tags as tag}
            <span class="tag">{tag}</span>
          {/each}
        </div>
      </article>
    {/each}
  </div>

  <h3 class="section-subtitle">Other Projects</h3>
  <div class="other-grid">
    {#each otherProjects as project}
      <article class="project-card">
        <div class="project-header">
          <svg class="folder-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
            <path d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"/>
          </svg>

          <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} on GitHub`}>
            <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z"/>
            </svg>
          </a>
        </div>
        <h4>{project.title}</h4>
        <p>{project.description}</p>
        <div class="tags">
          {#each project.tags as tag}
            <span class="tag">{tag}</span>
          {/each}
        </div>
      </article>
    {/each}
  </div>

  <div class="more-projects">
    <a href="https://github.com/kevinrvaz?tab=repositories" target="_blank" rel="noopener noreferrer" class="view-more">
      View All Repositories on GitHub
    </a>
  </div>
</section>

<style>
  .section-intro {
    color: var(--text-secondary);
    margin-bottom: 2.5rem;
  }

  h3 a { color: inherit; }
  h3 a:hover { color: var(--accent); }
  a:focus-visible { outline: 3px solid var(--accent-secondary); outline-offset: 4px; }
  .related-talk {
    align-self: flex-start;
    padding: 0.5rem 0;
    margin-bottom: 1rem;
    font-size: 0.875rem;
    font-weight: 600;
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }

  .featured-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
    gap: 2rem;
    margin-bottom: 4rem;
    perspective: 1000px;
  }

  .project-card {
    background: rgba(10, 10, 20, 0.95);
    border: 3px solid var(--accent);
    border-radius: 0;
    padding: 1.75rem;
    transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1), border-color 0.4s ease, box-shadow 0.4s ease;
    display: flex;
    flex-direction: column;
    position: relative;
    box-shadow: 6px 6px 0 var(--accent-secondary);
    transform-style: preserve-3d;
    will-change: transform;
    transform: translateZ(0);
    backface-visibility: hidden;
  }

  .project-card::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 5px;
    background: linear-gradient(90deg, var(--accent-secondary), var(--accent), var(--accent));
  }

  .project-card:hover {
    border-color: var(--accent);
    transform: translate(-8px, -8px) rotateX(5deg) rotateY(-5deg) translateZ(0);
    box-shadow:
      16px 16px 0 var(--accent-secondary),
      0 0 30px rgba(255, 0, 255, 0.3);
  }

  .project-card.featured {
    background: linear-gradient(135deg, rgba(10, 10, 20, 0.95), rgba(30, 10, 40, 0.95));
    border-color: var(--accent-secondary);
  }

  .project-header {
    display: grid;
    grid-template-columns: 45px 42px;
    justify-content: space-between;
    gap: 12px;
    align-items: center;
    margin-bottom: 1.25rem;
  }

  .folder-icon {
    width: 45px;
    height: 45px;
    color: var(--accent);
    filter: drop-shadow(0 0 10px rgba(0, 255, 255, 0.5));
    animation: icon-pulse 2s ease-in-out infinite;
  }

  @keyframes icon-pulse {
    0%, 100% { transform: scale(1); filter: drop-shadow(0 0 10px rgba(0, 255, 255, 0.5)); }
    50% { transform: scale(1.1); filter: drop-shadow(0 0 20px rgba(0, 255, 255, 0.8)); }
  }

  .project-links {
    display: flex;
    gap: 0.75rem;
  }

  .project-links a,
  .project-header > a {
    color: var(--text-secondary);
    transition: transform 0.3s ease, color 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
    padding: 0.5rem;
    border: 2px solid transparent;
    will-change: transform;
    transform: translateZ(0);
    backface-visibility: hidden;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 42px;
    height: 42px;
  }

  .project-links a:hover,
  .project-header > a:hover {
    color: var(--accent);
    border-color: var(--accent);
    box-shadow: 3px 3px 0 var(--accent-secondary);
    transform: translate(-2px, -2px) translateZ(0);
  }

  h3 {
    font-size: var(--text-card-title-size);
    color: var(--text-primary);
    margin-bottom: 0.5rem;
    letter-spacing: -0.02em;

    font-weight: 600;

    line-height: 1.35;
  }

  h4 {
    font-size: var(--text-card-title-size);
    color: var(--text-primary);
    margin-bottom: 0.75rem;

    font-weight: 600;

    letter-spacing: -0.02em;

    line-height: 1.35;
  }

  p {
    color: var(--text-secondary);
    font-size: var(--text-body-size);
    flex-grow: 1;
    margin-bottom: 1.25rem;
    line-height: var(--body-leading);
  }

  .tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-top: auto;
  }

  .tag {
    background: var(--surface-raised);
    color: var(--accent);
    padding: 0.3rem 0.75rem;
    border-radius: 4px;
    font-size: var(--text-small-size);
    font-family: var(--font-sans);
    font-weight: 500;
    border: 1px solid var(--border-muted);
    letter-spacing: 0;
  }

  .section-subtitle {
    font-size: var(--text-subheading-size);
    color: var(--text-primary);
    margin-bottom: 2rem;
    letter-spacing: -0.02em;
    position: relative;
    display: inline-block;

    font-weight: 600;
  }

  .section-subtitle::after {
    content: '';
    position: absolute;
    bottom: -5px;
    left: 0;
    width: 100%;
    height: 3px;
    background: linear-gradient(90deg, var(--accent), var(--accent-secondary));
  }

  .other-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: 1.5rem;
    margin-bottom: 2rem;
  }

  .more-projects {
    text-align: center;
    margin-top: 3rem;
  }

  .view-more {
    display: inline-block;
    padding: 1rem 2.5rem;
    border: 3px solid var(--accent);
    border-radius: 0;
    color: var(--accent);
    font-weight: 700;
    letter-spacing: 0.02em;
    transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), background 0.3s ease, color 0.3s ease, box-shadow 0.3s ease;
    position: relative;
    background: transparent;
    box-shadow: 5px 5px 0 var(--accent-secondary);
    will-change: transform;
    transform: translateZ(0);
    backface-visibility: hidden;
  }

  .view-more:hover {
    background: var(--accent);
    color: var(--text-on-accent);
    transform: translate(-5px, -5px) translateZ(0);
    box-shadow: 10px 10px 0 var(--accent-secondary);
  }

  @media (max-width: 400px) {
    .featured-grid {
      grid-template-columns: 1fr;
    }

  }
</style>

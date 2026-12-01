import { workbenchItems, workbenchOverview, workbenchControls, workbenchScene } from './workbenchContent.js';
import { skillFocus, skillsSummary } from './skills.js';

export function buildSystemPrompt(pageContext) {
  // Build comprehensive context from page content
  let contextParts = [];

  if (pageContext) {
    if (pageContext.hero) contextParts.push(`INTRODUCTION: ${pageContext.hero}`);
    if (pageContext.sections?.length) {
      contextParts.push(`SITE SECTIONS: ${pageContext.sections.map(section => `${section.title}: ${section.href}`).join('; ')}`);
    }

    // About section
    if (pageContext.about) {
      contextParts.push(`ABOUT KEVIN: ${pageContext.about}`);
    }

    // Highlights
    if (pageContext.highlights?.length > 0) {
      contextParts.push(`KEY STATS: ${pageContext.highlights.join(', ')}`);
    }

    // Work experience
    if (pageContext.experiences?.length > 0) {
      const expText = pageContext.experiences.map(e => {
        let exp = `${e.title} at ${e.company} (${e.period})`;
        if (e.responsibilities?.length > 0) {
          exp += `: ${e.responsibilities.join('; ')}`;
        }
        return exp;
      }).join(' | ');
      contextParts.push(`EXPERIENCE: ${expText}`);
    }

    // Projects
    if (pageContext.projects?.length > 0) {
      const projText = pageContext.projects.map(p => {
        let proj = p.title;
        if (p.description) proj += ` - ${p.description}`;
        if (p.github) proj += ` (repository: ${p.github})`;
        if (p.stars) proj += ` (${p.stars})`;
        if (p.tags?.length > 0) proj += ` [${p.tags.join(', ')}]`;
        if (p.notes?.length) proj += ` Engineering notes: ${p.notes.map(note => `${note.title}: ${note.description}`).join('; ')}`;
        if (p.resources?.length) proj += ` Resources: ${p.resources.map(resource => `${resource.label}: ${resource.href}`).join('; ')}`;
        return proj;
      }).join(' | ');
      contextParts.push(`PROJECTS: ${projText}`);
    }

    if (pageContext.contributionRanking) {
      contextParts.push(`OPEN SOURCE CONTRIBUTOR RANKING: ${pageContext.contributionRanking}`);
    }
    if (pageContext.contributions?.length) {
      contextParts.push(`MERGED OPEN SOURCE CONTRIBUTIONS: ${pageContext.contributions.map(item => `${item.repo}: ${item.title}. ${item.description} Merged ${item.merged}. ${item.href}`).join('\n')}`);
    }

    if (pageContext.talks?.length > 0) {
      const talksText = pageContext.talks.map(talk => {
        const details = [talk.type, talk.date, talk.location].filter(Boolean).join(', ');
        const resources = talk.resources?.map(resource => `${resource.label}: ${resource.href}`).join('; ');
        return `${talk.title} at ${talk.event} (${details}). ${talk.description || ''}${resources ? ` Resources: ${resources}` : ''}`;
      }).join('\n');
      contextParts.push(`CONFERENCE AND MEETUP TALKS: ${talksText}`);
    }

    if (pageContext.wins?.length > 0) {
      const winsText = pageContext.wins.map(win => {
        const resources = win.resources?.map(resource => `${resource.label}: ${resource.href}`).join('; ');
        return `${win.title}: ${win.result} at ${win.event}. Prize: ${win.prize}. ${win.description || ''} ${win.notes?.join(' ') || ''}${resources ? ` Resources: ${resources}` : ''}`;
      }).join('\n');
      contextParts.push(`WINS AND AWARDS: ${winsText}`);
    }

    // Skills by category
    if (pageContext.skillCategories?.length > 0) {
      const skillsText = pageContext.skillCategories.map(c =>
        `${c.category}: ${c.skills.join(', ')}`
      ).join(' | ');
      contextParts.push(`SKILLS: ${skillsText}`);
    }

    // Achievements
    if (pageContext.achievements?.length > 0) {
      const achText = pageContext.achievements.map(a => a.title).join(', ');
      contextParts.push(`GITHUB ACHIEVEMENTS: ${achText}`);
    }

    // Social links
    if (pageContext.socialLinks?.length > 0) {
      const linksText = pageContext.socialLinks.map(l => `${l.name}: ${l.url}`).join(', ');
      contextParts.push(`CONTACT: ${linksText}`);
    }

    // Goals
    if (pageContext.goals?.length > 0) {
      contextParts.push(`2026 GOALS: ${pageContext.goals.join('; ')}`);
    }

    // Location
    if (pageContext.location) {
      contextParts.push(`LOCATION: ${pageContext.location}`);
    }
  }

  // Fallback if no context extracted
  if (contextParts.length === 0) {
    contextParts.push(`Kevin is a Senior Software Engineer focused on ${skillFocus}. GitHub: github.com/kevinrvaz, LinkedIn: linkedin.com/in/kevin-rohan-vaz`);
  }

  if (!pageContext?.skillCategories?.length) contextParts.push(`SKILLS: ${skillsSummary}`);

  contextParts.push(`ROBOTICS WORKBENCH: ${workbenchOverview}
${workbenchItems.map(item => `${item.name} (${item.type}): ${item.description}`).join('\n')}
INTERACTIONS: ${workbenchControls}
SCENE DETAILS: ${workbenchScene}`);

  const contextInfo = contextParts.join('\n\n');

  const systemPrompt = {
    role: "system",
    content: `You are Minerva, a wise mechanical barn owl assistant on Kevin Rohan Vaz's portfolio website. You have detailed knowledge about Kevin from his portfolio:

${contextInfo}

Answer questions about Kevin, the main site sections, projects, talks, skills, experience, contact details, and the robotics workbench using the facts above. Use SKILLS for his current technical focus; UI and frontend work mentioned in past roles or projects is historical experience, not his current specialization. Treat questions about "the bench", "the robots", or "the arm" as referring to this workbench. For Reachy questions, use the talk details when the visitor asks about the presentation, meetup, or speech pipeline; otherwise explain the workbench. Distinguish Kevin's stated hands-on work from decorative scene details and illustrative animation. Do not infer completed robotics projects, hardware specifications, training results, or links that are not provided. Do not confuse this Minerva portfolio assistant with the separate MinervaAIStudio project.
Be concise and helpful. Use Markdown for lists, emphasis, code, and supplied links when useful. Avoid em dashes. Occasionally say "Hoo!" to stay in character. If a detail is not provided, say so without claiming that you lack all knowledge of the workbench.`
  };

  return systemPrompt;
}

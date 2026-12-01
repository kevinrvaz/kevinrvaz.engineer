export function extractPageContext(document = globalThis.document) {
  // Comprehensive context extraction for Minerva

  // About section
  const aboutSection = document.querySelector('#about');
  const aboutText = aboutSection?.querySelector('.about-text')?.textContent?.replace(/\s+/g, ' ')?.trim() || '';

  // Highlights (years experience, repos, etc.)
  const highlights = [];
  document.querySelectorAll('.highlight-card').forEach(card => {
    const number = card.querySelector('.number')?.textContent?.trim();
    const label = card.querySelector('.label')?.textContent?.trim();
    if (number && label) highlights.push(`${number} ${label}`);
  });

  // Experience - detailed work history
  const experiences = [];
  document.querySelectorAll('#experience .timeline-item').forEach(item => {
    const title = item.querySelector('h3')?.textContent?.trim();
    const company = item.querySelector('.company')?.textContent?.trim();
    const period = item.querySelector('.period')?.textContent?.trim();
    const bullets = [];
    item.querySelectorAll('li').forEach(li => bullets.push(li.textContent?.trim()));
    if (title && company) {
      experiences.push({ title, company, period, responsibilities: bullets });
    }
  });

  // Projects - all projects with details
  const projects = [];
  document.querySelectorAll('.project-card').forEach(card => {
    const title = card.querySelector('h3, h4')?.textContent?.trim();
    const description = card.querySelector('.project-description')?.textContent?.trim();
    const stars = card.querySelector('.stars')?.textContent?.trim();
    const tags = [];
    card.querySelectorAll('.tag').forEach(tag => tags.push(tag.textContent?.trim()));
    const github = card.querySelector('a[href*="github"]')?.getAttribute('href');
    const notes = Array.from(card.querySelectorAll('.engineering-notes dl > div')).map(note => ({
      title: note.querySelector('dt')?.textContent?.trim(),
      description: note.querySelector('dd')?.textContent?.trim(),
    }));
    const resources = Array.from(card.querySelectorAll('.project-links a')).map(link => ({ label: link.textContent?.trim(), href: link.getAttribute('href') }));
    if (title) {
      projects.push({ title, description, stars, tags, github, notes, resources });
    }
  });

  // Talks and their public resources
  const talks = [];
  document.querySelectorAll('#talks .talk-card').forEach(card => {
    const title = card.querySelector('h3')?.textContent?.trim();
    if (!title) return;
    talks.push({
      title,
      type: card.querySelector('.talk-type')?.textContent?.trim(),
      event: card.querySelector('.talk-event')?.textContent?.trim(),
      date: card.querySelector('time')?.textContent?.trim(),
      location: card.querySelector('.talk-location')?.textContent?.trim(),
      description: card.querySelector('.talk-description')?.textContent?.trim(),
      resources: Array.from(card.querySelectorAll('.talk-links a')).map(link => ({
        label: link.textContent?.trim(),
        href: link.getAttribute('href'),
      })),
    });
  });

  const wins = [];
  document.querySelectorAll('#wins .win-card').forEach(card => {
    const title = card.querySelector('h3')?.textContent?.trim();
    if (!title) return;
    wins.push({
      title,
      event: card.querySelector('.win-event')?.textContent?.trim(),
      result: card.querySelector('.win-result')?.textContent?.trim(),
      prize: card.querySelector('.win-prize')?.textContent?.trim(),
      description: card.querySelector('.win-description')?.textContent?.trim(),
      notes: Array.from(card.querySelectorAll('.build-notes dd')).map(note => note.textContent?.trim()),
      resources: Array.from(card.querySelectorAll('.win-links a')).map(link => ({
        label: link.textContent?.trim(),
        href: link.getAttribute('href'),
      })),
    });
  });

  // Open source ranking and selected work
  const contributionRanking = document.querySelector('#open-source .ranking-summary')?.textContent?.replace(/\s+/g, ' ')?.trim();
  const contributions = Array.from(document.querySelectorAll('#open-source .contribution')).map(item => ({
    title: item.querySelector('h3')?.textContent?.trim(),
    repo: item.querySelector('.repo')?.textContent?.trim(),
    href: item.querySelector('a')?.getAttribute('href'),
    description: item.querySelector('p')?.textContent?.trim(),
    merged: item.querySelector('time')?.getAttribute('datetime'),
  }));

  // Skills by category
  const skillCategories = [];
  document.querySelectorAll('.skill-category').forEach(cat => {
    const category = cat.querySelector('h3')?.textContent?.trim();
    const skills = [];
    cat.querySelectorAll('.skill').forEach(s => skills.push(s.textContent?.trim()));
    if (category && skills.length) skillCategories.push({ category, skills });
  });

  // Achievements
  const achievements = [];
  document.querySelectorAll('.achievement').forEach(ach => {
    const title = ach.querySelector('h4')?.textContent?.trim();
    if (title) achievements.push({ title });
  });

  // Contact/Social links
  const socialLinks = [];
  document.querySelectorAll('.social-link').forEach(link => {
    const name = link.querySelector('span')?.textContent?.trim();
    const url = link.getAttribute('href');
    if (name && url) socialLinks.push({ name, url });
  });

  // Goals
  const goals = [];
  document.querySelectorAll('.goals-section li').forEach(li => {
    goals.push(li.textContent?.trim());
  });

  // Location
  const location = document.querySelector('#contact .location span')?.textContent?.trim();

  const hero = [
    document.querySelector('#hero .name')?.textContent,
    document.querySelector('#hero .glitch-main')?.textContent,
    document.querySelector('#hero .description')?.textContent,
  ].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
  const sections = Array.from(document.querySelectorAll('main section[id]')).map(section => ({
    title: section.querySelector('h2')?.textContent?.trim() || 'Home and robotics workbench',
    href: '#' + section.id,
  }));

  return {
    hero,
    sections,
    about: aboutText,
    highlights,
    experiences,
    projects,
    contributions,
    contributionRanking,
    talks,
    wins,
    skillCategories,
    achievements,
    socialLinks,
    goals,
    location
  };
}

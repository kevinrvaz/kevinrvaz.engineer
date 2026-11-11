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
    const description = card.querySelector('p')?.textContent?.trim();
    const stars = card.querySelector('.stars')?.textContent?.trim();
    const tags = [];
    card.querySelectorAll('.tag').forEach(tag => tags.push(tag.textContent?.trim()));
    const github = card.querySelector('a[href*="github"]')?.getAttribute('href');
    if (title) {
      projects.push({ title, description, stars, tags, github });
    }
  });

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
    skillCategories,
    achievements,
    socialLinks,
    goals,
    location
  };
}

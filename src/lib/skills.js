// Current focus, grounded in Kevin's professional work and featured builds.
export const skillFocus = 'backend engineering, AI agents, MCP integrations, contract testing, and robotics';

export const skillCategories = [
  {
    title: 'Programming',
    skills: ['Python', 'Rust', 'TypeScript', 'JavaScript'],
  },
  {
    title: 'Backend & APIs',
    skills: ['Backend development', 'REST API development', 'MCP server development', 'API integration', 'Contract testing'],
  },
  {
    title: 'AI & machine learning',
    skills: ['PyTorch', 'Hugging Face', 'AI agent development', 'LLM integration', 'LLM fine-tuning', 'Speech processing', 'Computer vision'],
  },
  {
    title: 'Robotics',
    skills: ['Robot simulation', 'Inverse kinematics', 'Robot motion control', 'Teleoperation', 'Hardware debugging'],
  },
  {
    title: 'Delivery & testing',
    skills: ['Containerization', 'CI/CD automation', 'Automated testing', 'Package development'],
  },
];

export const skillsSummary = skillCategories
  .map(({ title, skills }) => `${title}: ${skills.join(', ')}`)
  .join(' | ');

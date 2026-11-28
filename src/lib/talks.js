const reachyRepo = 'https://github.com/kevinrvaz/reachy_mini_expressive_speech_pipeline';
const samplingRepo = 'https://github.com/kevinrvaz/MCP-sampling';

// Keep newest talks first. Event pages and repository links are the sources for these details.
export const talks = [
  {
    id: 'reachy-mini',
    type: 'Meetup',
    title: 'Building an Expressive AI on the Reachy Mini',
    event: 'BangPypers × Pathfinder Community',
    date: '2026-11-21',
    dateLabel: '21 November 2026',
    location: 'Bengaluru, India',
    description: 'Giving a small robot a personality with Python. An end-to-end demo connecting vision, speech, language, and motor control on the Reachy Mini, with a live Rerun dashboard to see the pipeline in action.',
    tags: ['Robotics', 'Python', 'Multimodal AI'],
    resources: [
      { label: 'Slides (PPTX)', href: `${reachyRepo}/blob/main/Reachy%20Mini%20AI%20Assistant.pptx` },
      { label: 'Demo code', href: reachyRepo },
      { label: 'Meetup recap', href: 'https://bangalore.pythonindia.org/blog/2026/11/21/november-meetup/' },
    ],
    photoCaption: 'From the demo to the community.',
    photos: [
      { src: 'talks/reachy-mini-demo.webp', width: 900, height: 1200, alt: 'Kevin demonstrating Reachy Mini with a microphone and laptop at the BangPypers meetup' },
      { src: 'talks/reachy-mini-presentation.webp', width: 1200, height: 900, alt: 'Kevin presenting Reachy Mini’s degrees of freedom to the meetup audience' },
      { src: 'talks/bangpypers-community.webp', width: 1200, height: 900, alt: 'Speakers and attendees together at the BangPypers and Pathfinder Community meetup' },
    ],
  },
  {
    id: 'mcp-sampling',
    type: 'Conference',
    title: 'Beyond Tools and Resources: A Deep Dive into MCP Sampling for Agentic Features',
    event: 'MCP Dev Summit Bengaluru',
    // The event ran 9–10 June; use month precision rather than infer the session day.
    date: '2026-06',
    dateLabel: 'June 2026',
    location: 'Bengaluru, India',
    description: 'Exploring how MCP servers can request LLM generations through the host client. The companion terminal demo makes sampling visible, tracing JSON-RPC messages between host, client, and server, with approval controls for sampling requests.',
    tags: ['MCP', 'Agentic AI', 'Python'],
    resources: [
      { label: 'Watch talk', href: 'https://youtu.be/Pq0_MdLZKUU' },
      { label: 'Slides (PPTX)', href: `${samplingRepo}/blob/main/MCP-DevSummit-Bengaluru-PPT.pptx` },
      { label: 'Demo code', href: samplingRepo },
      { label: 'Session details', href: 'https://mcpbengaluru26.sched.com/event/2NLMt/beyond-tools-and-resources-a-deep-dive-into-mcp-sampling-for-agentic-features-kevin-vaz-smartbear' },
    ],
    photoCaption: 'On stage at MCP Dev Summit Bengaluru.',
    photos: [
      { src: 'talks/mcp-dev-summit.webp', width: 799, height: 533, alt: 'Kevin speaking at the podium at MCP Dev Summit Bengaluru' },
    ],
  },
];

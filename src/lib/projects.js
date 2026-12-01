export const featuredProjects = [
  {
    id: 'reachy-pipeline', title: 'Reachy Mini AI Assistant', category: 'Robotics / Multimodal AI',
    description: 'Vision, conversation, and expressive motion in one Python pipeline. A small robot with an inspectable inner life.',
    image: { src: 'projects/reachy-dashboard.webp', width: 1800, height: 987, alt: 'Reachy Mini Rerun dashboard showing robot pose, measured motor angles, live camera, audio, and voice activity', caption: 'Inside the pipeline · Rerun dashboard' },
    tags: ['Python', 'Ollama', 'Kokoro', 'Rerun'],
    github: 'https://github.com/kevinrvaz/reachy_mini_expressive_speech_pipeline',
    resources: [{ label: 'Talk & demo', href: '#reachy-mini' }],
    notes: [
      { title: 'Problem', description: 'Connect what a robot sees and hears to what it says and how it moves.' },
      { title: 'Approach', description: 'Voice activity detection captures utterances; Ollama handles model calls; separate worker queues drive Kokoro speech synthesis and expressive movement.' },
      { title: 'Constraints', description: 'Audio must match the robot’s output rate and channel count. Utterance buffering is bounded, and the current setup depends on Apple MPS.' },
      { title: 'Result', description: 'An expressive robot demo, presented at BangPypers, with a Rerun dashboard for inspecting pose, measured motor angles, camera, microphone, and logs.' },
    ],
  },
  {
    id: 'mcp-inspector', title: 'MCP Sampling Demo', category: 'Developer tools / Agentic AI',
    description: 'Make server-initiated model calls visible. Follow the JSON-RPC messages, inspect the request, and approve or deny sampling.',
    image: { src: 'projects/mcp-sampling.webp', width: 1440, height: 903, alt: 'MCP Sampling terminal interface with host conversation and four directional JSON-RPC message panes', caption: 'Actual terminal demo · JSON-RPC inspector' },
    tags: ['Python', 'Textual', 'FastMCP', 'JSON-RPC'],
    github: 'https://github.com/kevinrvaz/MCP-sampling',
    resources: [{ label: 'Talk & recording', href: '#mcp-sampling' }],
    notes: [
      { title: 'Problem', description: 'Explain how an MCP server can request model inference from its client, and where user approval belongs.' },
      { title: 'Approach', description: 'A Textual interface traces messages in four directions across host, client, and server. FastMCP tools request inference through sampling; the client asks for approval before calling the model.' },
      { title: 'Constraints', description: 'Sampling needs client support. This demo makes approval explicit and bounds PDF extraction to 20,000 characters.' },
      { title: 'Result', description: 'Inspectable research, PDF summarization, and arithmetic examples, demonstrated at MCP Dev Summit Bengaluru.' },
    ],
  },
  {
    id: 'minerva-studio', title: 'MinervaAIStudio', category: 'Generative AI / Creative tools',
    description: 'A creative workspace for images, audio, video, and 3D, with selectable tools and visible agent steps.',
    image: { src: 'projects/minerva-studio.webp', width: 1280, height: 720, alt: 'Minerva AI Studio interface showing a generated 3D chess piece, agent messages, and model settings', caption: 'Image to 3D · Interface from the published demo' },
    tags: ['Gradio', 'LangChain', 'Modal', 'MCP'],
    github: 'https://github.com/kevinrvaz/MinervaAIStudio',
    resources: [{ label: 'Watch demo', href: 'https://www.youtube.com/watch?v=JKW4LsLfK1E' }],
    notes: [
      { title: 'Problem', description: 'Bring different generative media tools into one workspace without hiding the agent’s steps.' },
      { title: 'Approach', description: 'A Gradio interface connects a LangChain agent, Ollama-backed GPT-OSS models, Modal execution, and MCP tools.' },
      { title: 'Constraints', description: 'Different tools need different model settings and execution environments. The interface exposes tool selection and model parameters, while sessions persist messages and configuration.' },
      { title: 'Result', description: 'A published demo shows image-to-3D generation with a GLB preview, alongside the agent’s streamed model and tool updates.' },
    ],
  },
];

export const otherProjects = [
  { title: 'm3u8-dl', description: 'A multithreaded HLS downloader with ffmpeg integration. Available on PyPI and Docker Hub.', tags: ['Python', 'CLI'], github: 'https://github.com/kevinrvaz/m3u8-dl' },
  { title: 'gpt2-from-scratch', description: 'An educational GPT-2 implementation following Building an LLM from Scratch.', tags: ['Python', 'Transformers'], github: 'https://github.com/kevinrvaz/gpt2-from-scratch' },
  { title: 'HackComputer', description: 'Building a 16-bit computer from the ground up with Nand2Tetris. In progress.', tags: ['Computer architecture'], github: 'https://github.com/kevinrvaz/HackComputer' },
  { title: 'local-llm-tests', description: 'Experiments with LangChain and local language models.', tags: ['LangChain', 'LLMs'], github: 'https://github.com/kevinrvaz/local-llm-tests' },
  { title: 'TappyPlaneGodot', description: 'A 2D game built with Godot and GDScript.', tags: ['Godot', 'GDScript'], github: 'https://github.com/kevinrvaz/TappyPlaneGodot' },
];

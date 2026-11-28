// Result and build details supplied by Kevin from his LinkedIn post.
export const wins = [
  {
    id: 'leonardo-sketchbot',
    title: 'Leonardo / SketchBot',
    event: 'Bharat1.ai Physical AI Hackathon',
    result: '2nd place',
    prize: 'SO-101 robot arm',
    description: 'Building a robot that sketches from an input photo using an SO-101 arm. A weekend of experimenting with robot motion, pencil-on-paper drawing, and the gap between simulation and the real world.',
    notes: [
      { title: 'Exploring the approaches', description: 'Teleoperation, imitation learning, inverse kinematics, and policy experiments, with GPT-Astra helping generate Isaac Sim simulations. Multiple cameras, including my phone, helped estimate depth, position, and performance.' },
      { title: 'Closing the sim-to-real gap', description: 'Pencil friction, wobble, motor jitters, and drawing speed all affected the result. I iterated between simulations, motor corrections, and real-robot trials, even using hair bands to hold the pencil steady.' },
    ],
    resources: [
      { label: 'Hackathon blog', href: 'https://www.b1s.ai/hackathons/blog/b1-s-hacktober-india-s-longest-physical-ai-hackathon' },
      { label: 'Read the LinkedIn post', href: 'https://www.linkedin.com/feed/update/urn:li:activity:7517747848042446848/' },
    ],
    videos: [
      { src: 'wins/videos/sketchbot-drawing.mp4', poster: 'wins/videos/sketchbot-drawing.webp', title: 'SketchBot drawing demo', duration: '0:34' },
      { src: 'wins/videos/robot-arm-demo.mp4', poster: 'wins/videos/robot-arm-demo.webp', title: 'Robot arm demo', duration: '0:25' },
      { src: 'wins/videos/sketchbot-close-up.mp4', poster: 'wins/videos/sketchbot-close-up.webp', title: 'SketchBot close-up', duration: '0:13' },
    ],
    photos: [
      { src: 'wins/sketchbot-arm.webp', width: 960, height: 1280, alt: 'SO-101 arm holding a pencil secured with hair bands above a sketchbook', caption: 'Leonardo at the drawing board' },
      { src: 'wins/hackathon-group.webp', width: 720, height: 966, alt: 'A group at the physical AI hackathon beside an XP Robotics banner', caption: 'At the physical AI hackathon' },
      { src: 'wins/robotics-workbench.webp', width: 1280, height: 960, alt: 'Hackathon workbench with robot arms, laptops, and drawing materials', caption: 'A weekend of building and testing' },
    ],
  },
];

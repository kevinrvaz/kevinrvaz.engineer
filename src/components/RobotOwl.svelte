<script>
  export let compact = false;
</script>

<svg viewBox="0 0 100 108" class="owl-svg" class:compact aria-hidden="true">
  <!-- Antenna/Ears with tech details -->
  <polygon class="mech-ear left-ear" points="20,32 14,7 38,24 34,34" />
  <polygon class="mech-ear right-ear" points="80,32 86,7 62,24 66,34" />
  <circle class="antenna-tip" cx="28" cy="8" r="3" />
  <circle class="antenna-tip" cx="72" cy="8" r="3" />
  <line class="antenna-glow" x1="28" y1="11" x2="28" y2="18" />
  <line class="antenna-glow" x1="72" y1="11" x2="72" y2="18" />

  <!-- Main body shell - hexagonal/angular -->
  <path class="mech-body" d="M25,23 Q50,13 75,23 L84,44 L79,77 Q73,94 50,97 Q27,94 21,77 L16,44 Z" />

  <!-- Articulated wings give the small icon a recognizable owl silhouette. -->
  <path class="mech-wing" d="M22,47 Q9,52 10,72 L19,88 L28,76 L29,56 Z" />
  <path class="mech-wing" d="M78,47 Q91,52 90,72 L81,88 L72,76 L71,56 Z" />
  <path class="wing-seam" d="M16,60 L23,67 M14,69 L21,76 M84,60 L77,67 M86,69 L79,76" />

  <!-- Face plate with panel lines -->
  <path class="face-plate" d="M50,29 Q36,15 24,29 Q14,43 24,60 L42,72 L50,80 L58,72 L76,60 Q86,43 76,29 Q64,15 50,29 Z" />
  <path class="panel-line" d="M50,18 L50,35" />
  <path class="panel-line" d="M28,50 L38,50" />
  <path class="panel-line" d="M62,50 L72,50" />

  <!-- Eye housings - mechanical sockets -->
  <polygon class="eye-housing left-housing" points="35,30 49,36 49,55 35,62 21,55 21,36" />
  <polygon class="eye-housing right-housing" points="65,30 79,36 79,55 65,62 51,55 51,36" />

  <!-- Inner eye rings -->
  <circle class="eye-ring" cx="35" cy="46" r="12" />
  <circle class="eye-ring" cx="65" cy="46" r="12" />

  <!-- LED Eyes with scanning effect -->
  <circle class="mech-eye left-eye" cx="35" cy="46" r="9" />
  <circle class="mech-eye right-eye" cx="65" cy="46" r="9" />

  <!-- Pupil cores -->
  <circle class="mech-pupil" cx="35" cy="46" r="4" />
  <circle class="mech-pupil" cx="65" cy="46" r="4" />

  <!-- Scanning lines in eyes -->
  <line class="scan-line" x1="28" y1="46" x2="42" y2="46" />
  <line class="scan-line" x1="58" y1="46" x2="72" y2="46" />

  <!-- Eye shine/reflection -->
  <circle class="mech-shine" cx="32" cy="43" r="2" />
  <circle class="mech-shine" cx="62" cy="43" r="2" />

  <!-- Beak - angular/mechanical -->
  <path class="mech-beak" d="M50,58 L44,66 L50,78 L56,66 Z" />
  <line class="beak-detail" x1="50" y1="62" x2="50" y2="74" />

  <!-- Chest vents/grille -->
  <path class="vent-line" d="M38,82 L62,82" />
  <path class="vent-line" d="M40,86 L60,86" />
  <path class="vent-line" d="M42,90 L58,90" />

  <!-- Corner rivets/bolts -->
  <circle class="rivet" cx="28" cy="28" r="2" />
  <circle class="rivet" cx="72" cy="28" r="2" />
  <circle class="rivet" cx="22" cy="55" r="2" />
  <circle class="rivet" cx="78" cy="55" r="2" />
  <circle class="rivet" cx="28" cy="75" r="2" />
  <circle class="rivet" cx="72" cy="75" r="2" />

  <!-- Circuit traces -->
  <path class="circuit-trace" d="M28,32 L22,38 L22,48" />
  <path class="circuit-trace" d="M72,32 L78,38 L78,48" />

  <path class="owl-talons" d="M33,91 L30,98 M37,92 L37,99 M41,92 L44,98 M59,92 L56,98 M63,92 L63,99 M67,91 L70,98" />

  <!-- Nest at the bottom - woven bowl shape -->
  <g class="nest">
    <!-- Nest bowl base/shadow -->
    <ellipse class="nest-shadow" cx="50" cy="102" rx="38" ry="6" />

    <!-- Back layer of twigs -->
    <path class="nest-twig-back" d="M12,94 Q25,88 38,92 Q50,86 62,92 Q75,88 88,94" />
    <path class="nest-twig-back" d="M15,96 Q30,90 45,95 Q55,89 70,94 Q82,91 85,96" />

    <!-- Nest bowl shape -->
    <path class="nest-bowl" d="M8,96 Q8,104 20,106 Q35,108 50,108 Q65,108 80,106 Q92,104 92,96 Q85,92 75,91 Q60,89 50,89 Q40,89 25,91 Q15,92 8,96 Z" />

    <!-- Middle layer twigs - woven effect -->
    <path class="nest-twig" d="M10,97 Q22,93 32,98 Q42,94 52,99 Q62,94 72,98 Q82,95 90,97" />
    <path class="nest-twig" d="M14,100 Q28,96 40,101 Q50,97 60,101 Q72,97 86,100" />
    <path class="nest-twig" d="M18,103 Q32,99 44,103 Q54,100 66,103 Q78,100 82,103" />

    <!-- Front rim twigs -->
    <path class="nest-twig-front" d="M6,95 Q18,91 30,96 Q42,92 50,96 Q58,92 70,96 Q82,91 94,95" />
    <path class="nest-twig-front" d="M12,98 Q24,94 36,99 Q48,95 60,99 Q72,95 88,98" />

    <!-- Stray twigs sticking out -->
    <path class="nest-stray" d="M8,94 L4,90" />
    <path class="nest-stray" d="M92,94 L96,89" />
    <path class="nest-stray" d="M20,92 L17,87" />
    <path class="nest-stray" d="M80,92 L84,88" />
    <path class="nest-stray" d="M14,96 L9,93" />
    <path class="nest-stray" d="M86,96 L92,93" />
  </g>
</svg>

<style>
  .owl-svg {
    width: 62px;
    height: 66px;
    filter: drop-shadow(0 0 2px var(--accent));
    transition: all 0.3s ease;
  }

  :global(.owl-button:hover) .owl-svg {
    filter: drop-shadow(0 0 3px var(--accent));
    animation: owl-bounce 0.5s ease;
  }

  @keyframes owl-bounce {
    0%, 100% { transform: translateY(0) rotate(0deg); }
    25% { transform: translateY(-3px) rotate(-5deg); }
    50% { transform: translateY(0) rotate(0deg); }
    75% { transform: translateY(-2px) rotate(5deg); }
  }

  /* Mechanical Owl Styles */
  .mech-wing { fill: #2a4355; stroke: #91adbe; stroke-width: 1.5; }
  .wing-seam { fill: none; stroke: #91adbe; stroke-width: 1.5; }
  .owl-talons { fill: none; stroke: #bdcbd3; stroke-width: 2.5; stroke-linecap: round; }

  .mech-ear {
    fill: #728b9b;
    stroke: var(--accent);
    stroke-width: 1.5;
  }

  .antenna-tip {
    fill: var(--accent-secondary);
    filter: drop-shadow(0 0 4px var(--accent-secondary));
    animation: antenna-pulse 2s ease-in-out infinite;
  }

  @keyframes antenna-pulse {
    0%, 100% { opacity: 1; filter: drop-shadow(0 0 4px var(--accent-secondary)); }
    50% { opacity: 0.6; filter: drop-shadow(0 0 8px var(--accent-secondary)); }
  }

  .antenna-glow {
    stroke: var(--accent-secondary);
    stroke-width: 2;
    opacity: 0.6;
  }

  .mech-body {
    fill: #536d7e;
    stroke: var(--accent);
    stroke-width: 2;
    filter: drop-shadow(0 0 3px color-mix(in srgb, var(--accent) 30%, transparent));
  }

  .face-plate {
    fill: #b6c8d0;
    stroke: #e0ebef;
    stroke-width: 1.5;
  }

  .panel-line {
    stroke: color-mix(in srgb, var(--accent) 30%, transparent);
    stroke-width: 1;
    stroke-dasharray: 2 2;
  }

  .eye-housing {
    fill: #101e2b;
    stroke: #536d7e;
    stroke-width: 2;
  }

  .eye-ring {
    fill: none;
    stroke: color-mix(in srgb, var(--accent) 40%, transparent);
    stroke-width: 1;
    stroke-dasharray: 4 2;
    animation: ring-rotate 8s linear infinite;
    transform-origin: center;
  }

  .owl-svg .eye-ring:first-of-type {
    transform-origin: 35px 46px;
  }

  .owl-svg .eye-ring:last-of-type {
    transform-origin: 65px 46px;
  }

  @keyframes ring-rotate {
    to { transform: rotate(360deg); }
  }

  .mech-eye {
    fill: var(--accent-blue);
    filter: drop-shadow(0 0 6px var(--accent-blue));
    transition: filter 0.3s ease;
    animation: eye-color-cycle 6s ease-in-out infinite;
  }

  @keyframes eye-color-cycle {
    0%, 100% { fill: var(--accent); filter: drop-shadow(0 0 2px var(--accent)); }
    50% { fill: var(--accent-secondary); filter: drop-shadow(0 0 2px var(--accent-secondary)); }
  }

  :global(.owl-button:hover) .mech-eye {
    animation: none;
    fill: var(--text-primary);
    filter: drop-shadow(0 0 3px var(--text-primary));
  }

  .mech-pupil {
    fill: var(--text-on-accent);
    transition: all 0.2s ease;
  }

  .scan-line {
    stroke: var(--text-muted);
    stroke-width: 1;
    animation: scan-move 2s ease-in-out infinite;
  }

  @keyframes scan-move {
    0%, 100% { opacity: 0.3; transform: translateY(-2px); }
    50% { opacity: 0.8; transform: translateY(2px); }
  }

  .mech-shine {
    fill: var(--text-primary);
    opacity: 0.9;
  }

  .mech-beak {
    fill: var(--chat-warm);
    stroke: #795f3e;
    stroke-width: 1;
  }

  .beak-detail {
    stroke: color-mix(in srgb, var(--accent-blue) 50%, transparent);
    stroke-width: 1;
  }

  .vent-line {
    fill: none;
    stroke: color-mix(in srgb, var(--accent) 40%, transparent);
    stroke-width: 1.5;
    stroke-linecap: round;
  }

  .rivet {
    fill: #293c4c;
    stroke: var(--accent);
    stroke-width: 1;
  }

  .circuit-trace {
    fill: none;
    stroke: var(--accent);
    stroke-width: 1;
    opacity: 0.5;
    stroke-dasharray: 3 2;
    animation: circuit-flow 1.5s linear infinite;
  }

  @keyframes circuit-flow {
    to { stroke-dashoffset: -10; }
  }

  /* Nest styles */
  .nest-shadow {
    fill: rgba(0, 0, 0, 0.3);
  }

  .nest-bowl {
    fill: #2a1a0f;
    stroke: #4a3020;
    stroke-width: 1;
  }

  .nest-twig-back {
    fill: none;
    stroke: #3d2515;
    stroke-width: 2.5;
    stroke-linecap: round;
  }

  .nest-twig {
    fill: none;
    stroke: #5a3d2b;
    stroke-width: 2;
    stroke-linecap: round;
  }

  .nest-twig-front {
    fill: none;
    stroke: #7a5438;
    stroke-width: 2.5;
    stroke-linecap: round;
  }

  .nest-stray {
    fill: none;
    stroke: #6b4830;
    stroke-width: 1.5;
    stroke-linecap: round;
  }


  .owl-svg.compact { width: 40px; height: 40px; }
  @media (prefers-reduced-motion: reduce) {
    .owl-svg, .antenna-tip, .eye-ring, .mech-eye, .scan-line, .circuit-trace { animation: none; }
  }
</style>

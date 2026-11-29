<script>
  import { onMount } from 'svelte';

  import { workbenchItems as items } from '../lib/workbenchContent.js';
  export let onReady = () => {};

  let canvas;
  let engine;
  let selected = null;
  let status = 'static';
  let paused = false;
  $: active = items.find(item => item.id === selected) || items[0];
  $: staticView = status === 'static' || status === 'unavailable';

  function select(id) {
    selected = id;
    engine?.select(id);
  }
  function toggleMotion() {
    paused = !paused;
    engine?.pause(paused);
  }
  onMount(() => {
    status = 'loading';
    let mounted = true;
    let reportedReady = false;
    const updateStatus = value => {
      if (!mounted) return;
      status = value;
      if (value !== 'loading' && !reportedReady) {
        reportedReady = true;
        onReady();
      }
    };
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => { paused = motionPreference.matches; engine?.pause(paused); };
    updateMotion();
    motionPreference.addEventListener('change', updateMotion);
    import('../lib/robotWorkbench.js').then(({ createRobotWorkbench }) => {
      if (!mounted) return;
      try {
        engine = createRobotWorkbench(canvas, {
          onSelect: select,
          onStatus: updateStatus,
        });
        engine.select(selected);
        engine.pause(paused);
      } catch (error) {
        updateStatus('unavailable');
        console.warn('Workbench preview unavailable:', error);
      }
    }).catch(() => updateStatus('unavailable'));
    return () => { mounted = false; motionPreference.removeEventListener('change', updateMotion); engine?.dispose(); };
  });
</script>

<div class="workbench" style="--item-color:{active.color}">
  <div class="bench-header">
    <span class="bench-title"><span class="status-dot"></span> THE ROBOTICS WORKBENCH</span>
    <span class="edition">KRV / LAB 01</span>
  </div>
  <div class="viewport">
    <div class="stage-glow"></div>
    <canvas bind:this={canvas} aria-label="Interactive 3D workbench with two SO-101 arms on a wooden desk, Reachy Mini, development screens, a camera stand, and an electronics board. Drag to rotate. Use the buttons below to select an object." class:hidden={staticView}></canvas>
    {#if staticView || status === 'loading'}
      <img class="fallback" src="./workbench.jpg" alt="My robotics workbench with two dark robot arms, Reachy Mini, and development screens" />
    {/if}
    {#if status === 'loading'}
      <div class="scene-status" role="status">Assembling the workbench…</div>
    {:else if status === 'partial'}
      <div class="scene-status" role="status">Some models couldn’t load. You can still explore below.</div>
    {:else if status === 'unavailable'}
      <div class="scene-status" role="status">A look at the real workbench. Explore the hardware below.</div>
    {/if}
    <div class="scene-footer">
      <span>{staticView ? 'FROM MY DESK' : 'DRAG TO EXPLORE · SELECT AN OBJECT'}</span>
      {#if !staticView}
        <div class="scene-controls">
          <button type="button" on:click={toggleMotion} aria-pressed={paused} aria-label={paused ? 'Resume robot animation' : 'Pause robot animation'}>{paused ? 'Resume' : 'Pause'}</button>
          <button type="button" on:click={() => engine?.reset()} aria-label="Reset workbench camera">Reset view</button>
        </div>
      {/if}
    </div>
  </div>
  <div class="object-picker" aria-label="Explore the workbench">
    {#each items as item}
      <button type="button" disabled={status === 'static'} class:active={selected === item.id} on:click={() => select(item.id)} aria-pressed={selected === item.id} aria-controls="workbench-description" style="--color:{item.color}">
        <span class="item-number">{item.number}</span>
        <span><strong>{item.name}</strong><small>{item.type}</small></span>
        <span class="item-dot"></span>
      </button>
    {/each}
  </div>
  <div class="object-description" id="workbench-description" aria-live="polite">
    <span class="detail-label">ON MY BENCH / {active.number}</span>
    <p>{active.description}</p>
  </div>
  <p class="scene-note">Inspired by my actual workbench. Illustrative motion.</p>
</div>

<style>
  .workbench { width: 100%; min-width: 0; text-align: left; border: 1px solid #38505e; border-radius: 18px; background: linear-gradient(145deg, #10212ce8, #0a101bf5 65%); box-shadow: 0 24px 80px #0005, 0 0 70px #00d4ff08; overflow: hidden; }
  .bench-header { display: flex; justify-content: space-between; gap: 12px; padding: 21px 24px 0; position: relative; z-index: 1; }
  .bench-title, .edition { font: 10px var(--font-mono); letter-spacing: 1.6px; color: var(--text-secondary); }
  .bench-title { display: flex; align-items: center; gap: 8px; }
  .status-dot { width: 6px; height: 6px; background: #a9efb7; border-radius: 50%; box-shadow: 0 0 9px #a9efb755; }
  .edition { color: #738a9b; }
  .viewport { height: 430px; position: relative; background: radial-gradient(ellipse at 50% 42%, #293544 0%, #1b2937 45%, #101d2a 78%, #0b1621 100%); margin-top: 16px; }
  canvas { position: relative; display: block; width: 100%; height: 100%; cursor: grab; touch-action: pan-y; }
  canvas:active { cursor: grabbing; }
  canvas.hidden { display: none; }
  .stage-glow { position: absolute; inset: 15% 5% 5%; background: radial-gradient(ellipse, #bce6fa18, transparent 70%); pointer-events: none; }
  .scene-status { position: absolute; bottom: 55px; left: 18px; right: 18px; margin: auto; width: fit-content; padding: 7px 12px; background: #0c1924e8; border: 1px solid #344d5c; border-radius: 6px; color: #c4d5e0; font-size: 11px; text-align: center; pointer-events: none; }
  .fallback { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; padding: 20px 20px 45px; border-radius: 24px; pointer-events: none; }
  .scene-footer { position: absolute; bottom: 12px; left: 24px; right: 24px; display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .scene-footer > span { font: 8px var(--font-mono); letter-spacing: 1px; color: #93a9b9; }
  .scene-controls { display: flex; gap: 6px; }
  .scene-controls button { border: 1px solid #344857; border-radius: 5px; padding: 5px 8px; background: #101d29de; color: var(--text-secondary); font-size: 10px; cursor: pointer; }
  .object-picker { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 7px; padding: 0 18px; }
  .object-picker button { appearance: none; display: flex; align-items: center; gap: 9px; text-align: left; padding: 13px 10px; border: 1px solid #2a3c49; background: #111d29; border-radius: 8px; color: var(--text-primary); cursor: pointer; transition: border-color 180ms, background 180ms; }
  .object-picker button:hover, .object-picker button.active { border-color: var(--color); background: #182936; }
  .item-number { font: 10px var(--font-mono); color: var(--color); }
  strong { display: block; font-size: var(--text-small-size); white-space: nowrap; }
  small { display: block; font-size: 11px; color: var(--text-muted); margin-top: 3px; }
  .item-dot { width: 4px; height: 4px; border-radius: 50%; margin-left: auto; background: var(--color); opacity: 0.3; }
  .active .item-dot { opacity: 1; box-shadow: 0 0 8px var(--color); }
  .object-description { padding: 18px 24px 6px; min-height: 100px; }
  .detail-label { font: 8px var(--font-mono); letter-spacing: 1.4px; color: var(--item-color); }
  .object-description p { font-size: 14px; color: var(--text-secondary); line-height: 1.7; margin-top: 6px; max-width: 450px; }
  .scene-note { margin: 0; padding: 5px 24px 18px; font-size: 11px; color: var(--text-muted); }
  button:focus-visible { outline: 2px solid #fff; outline-offset: 3px; }
  @media (max-width: 600px) {
    .bench-header { padding: 18px 15px 0; }
    .bench-title { font-size: 8px; letter-spacing: 1px; }
    .edition { font-size: 8px; letter-spacing: 0; }
    .viewport { height: 340px; }
    .object-picker { padding: 0 10px; gap: 5px; }
    .object-picker button { gap: 5px; padding: 11px 7px; }
    strong { font-size: 12px; }
    small { font-size: 10px; }
    .item-number, .item-dot { display: none; }
    .scene-footer { left: 15px; right: 15px; }
    .scene-footer > span { font-size: 7px; letter-spacing: 0; }
    .object-description { padding-left: 16px; padding-right: 16px; min-height: 112px; }
    .scene-note { padding-left: 16px; padding-right: 16px; }
  }
</style>

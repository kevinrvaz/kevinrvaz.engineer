<script>
  import { onMount } from 'svelte';

  import { workbenchItems as items } from '../lib/workbenchContent.js';
  export let onReady = () => {};

  let canvas;
  let engine;
  let selected = null;
  let status = 'static';
  let paused = false;
  let view = 'bench';
  let inspecting = false;
  let joints = [];
  $: canInspect = selected === 'so101' && joints.length > 0 && !staticView;
  $: active = items.find(item => item.id === selected) || items[0];
  $: staticView = status === 'static' || status === 'unavailable';

  function select(id) {
    selected = id;
    if (selected !== 'so101') inspecting = false;
    engine?.select(id);
    joints = engine?.getArmJoints() || [];
  }
  function toggleMotion() {
    paused = !paused;
    engine?.pause(paused);
    if (!paused) inspecting = false;
  }
  function toggleInspector() {
    inspecting = !inspecting;
    if (inspecting) {
      paused = true;
      joints = engine?.inspectArm() || [];
    }
  }
  function adjustJoint(id, event) {
    engine?.setArmJoint(id, Number(event.currentTarget.value));
    joints = engine?.getArmJoints() || [];
  }
  onMount(() => {
    status = 'loading';
    let mounted = true;
    let reportedReady = false;
    const updateStatus = value => {
      if (!mounted) return;
      status = value;
      joints = engine?.getArmJoints() || [];
      if (value !== 'loading' && !reportedReady) {
        reportedReady = true;
        onReady();
      }
    };
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotion = () => { paused = motionPreference.matches; inspecting = false; engine?.pause(paused); };
    updateMotion();
    motionPreference.addEventListener('change', updateMotion);
    import('../lib/robotWorkbench.js').then(({ createRobotWorkbench }) => {
      if (!mounted) return;
      try {
        engine = createRobotWorkbench(canvas, {
          onSelect: select,
          onStatus: updateStatus,
          onViewChange: value => { view = value; },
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

<div class="workbench">
  <div class="bench-header"><span class="bench-title">The robotics workbench</span><span class="edition">Interactive 3D</span></div>
  <div class="viewport">
    <canvas bind:this={canvas} aria-label="Interactive 3D workbench with two SO-101 arms, Reachy Mini, and electronics. Drag to rotate, or use the camera and object buttons below." class:hidden={staticView}></canvas>
    {#if staticView || status === 'loading'}
      <img class="fallback" src="./workbench.jpg" alt="My robotics workbench with two robot arms, Reachy Mini, and development screens" />
    {/if}
    {#if status === 'loading'}<div class="scene-status" role="status">Assembling the workbench…</div>
    {:else if status === 'partial'}<div class="scene-status" role="status">Some models couldn’t load. You can still explore below.</div>
    {:else if status === 'unavailable'}<div class="scene-status" role="status">A look at the real workbench. Explore the hardware below.</div>{/if}
    <span class="scene-hint">{staticView ? 'From my desk' : 'Drag to orbit · Select a model'}</span>
  </div>
  {#if !staticView}
    <div class="scene-toolbar">
      <div class="camera-controls" role="group" aria-label="Camera view">
        {#each ['bench', 'front', 'top'] as preset}
          <button type="button" aria-pressed={view === preset} on:click={() => engine?.setView(preset)}>{preset}</button>
        {/each}
      </div>
      <button class="motion-control" type="button" on:click={toggleMotion} aria-pressed={paused} aria-label={paused ? 'Resume robot animation' : 'Pause robot animation'}>{paused ? 'Resume' : 'Pause'}</button>
    </div>
  {/if}
  <div class="object-picker" aria-label="Explore the workbench">
    {#each items as item}
      <button type="button" disabled={status === 'static'} class:active={selected === item.id} on:click={() => select(item.id)} aria-pressed={selected === item.id} aria-controls="workbench-description"><strong>{item.name}</strong><small>{item.type}</small></button>
    {/each}
  </div>
  <div class="object-description" id="workbench-description" aria-live="polite">
    <p>{active.description}</p>
  </div>
  {#if canInspect}
    <div class="joint-inspector">
      <button type="button" class="inspect-toggle" aria-expanded={inspecting} aria-controls="arm-joints" on:click={toggleInspector}>Adjust SO-101 joints <span aria-hidden="true">{inspecting ? '−' : '+'}</span></button>
      {#if inspecting}
        <div id="arm-joints">
          <p class="joint-note">Model angles in degrees. Animation paused; sliders follow the URDF joint limits.</p>
          <div class="joint-grid">
            {#each joints as joint}
              <div class="joint-control">
                <label for={`joint-${joint.id}`}>{joint.label}<output for={`joint-${joint.id}`}>{joint.value.toFixed(1)}°</output></label>
                <input id={`joint-${joint.id}`} type="range" min={joint.min} max={joint.max} step="0.1" value={joint.value} aria-valuetext={`${joint.value.toFixed(1)} degrees`} on:input={(event) => adjustJoint(joint.id, event)} />
              </div>
            {/each}
          </div>
        </div>
      {/if}
    </div>
  {/if}
  <p class="scene-note">Inspired by my desk. Illustrative motion; no hardware connection.</p>
</div>

<style>
  .workbench { width: 100%; min-width: 0; border: 1px solid var(--border-muted); border-radius: 8px; background: var(--surface); overflow: hidden; }
  .bench-header { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.25rem 1rem; padding: 1rem 1.25rem; border-bottom: 1px solid var(--border-muted); }
  .bench-title { font-size: 0.875rem; color: var(--text-primary); }
  .edition { color: var(--text-muted); font: 0.75rem/1.5 var(--font-mono); }
  .viewport { height: 360px; position: relative; background: #17232d; }
  canvas { display: block; width: 100%; height: 100%; cursor: grab; touch-action: pan-y; }
  canvas:active { cursor: grabbing; }
  canvas.hidden { display: none; }
  .fallback { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; pointer-events: none; }
  .scene-status { position: absolute; bottom: 3rem; left: 1rem; right: 1rem; width: fit-content; margin: auto; padding: 0.5rem 0.75rem; background: #0b1012ee; border: 1px solid var(--border-muted); border-radius: 4px; color: var(--text-secondary); font-size: 0.875rem; text-align: center; }
  .scene-hint { position: absolute; bottom: 0.65rem; left: 1rem; color: #d0dade; background: #101618db; padding: 0.2rem 0.5rem; font: 0.75rem/1.5 var(--font-mono); pointer-events: none; }
  .scene-toolbar { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; padding: 0.35rem 1rem; border-bottom: 1px solid var(--border-muted); }
  .camera-controls { display: flex; gap: 0.25rem; }
  .scene-toolbar button { color: var(--text-muted); background: transparent; border: 1px solid transparent; border-radius: 4px; min-height: 44px; padding: 0.5rem 0.65rem; font-size: 0.875rem; cursor: pointer; }
  .camera-controls button { text-transform: capitalize; }
  .scene-toolbar button:hover, .scene-toolbar button[aria-pressed="true"] { color: var(--accent); background: var(--surface-raised); }
  .object-picker { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding: 1rem 1rem 0; gap: 0.5rem; }
  .object-picker button { text-align: left; padding: 0.7rem; border: 1px solid var(--border-muted); border-radius: 4px; background: transparent; color: var(--text-primary); cursor: pointer; }
  .object-picker button:hover, .object-picker button.active { border-color: var(--accent); background: var(--surface-raised); }
  strong { display: block; font-size: 0.875rem; font-weight: 550; }
  small { display: block; color: var(--text-muted); font-size: 0.75rem; margin-top: 0.2rem; }
  .object-description { padding: 1rem 1.25rem 0; }
  .object-description p { font-size: 1rem; color: var(--text-secondary); line-height: 1.65; }
  .scene-note { padding: 0.75rem 1.25rem 1rem; color: var(--text-muted); font-size: 0.75rem; }
  .joint-inspector { margin: 1rem 1.25rem 0; border-top: 1px solid var(--border-muted); }
  .inspect-toggle { display: flex; justify-content: space-between; align-items: center; width: 100%; padding: 0.75rem 0; min-height: 44px; border: 0; color: var(--accent); background: transparent; cursor: pointer; font-size: 0.875rem; }
  .joint-note { font-size: 0.8125rem; color: var(--text-muted); margin-bottom: 1rem; }
  .joint-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem 1.5rem; }
  .joint-control label { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; color: var(--text-secondary); font-size: 0.8125rem; }
  output { color: var(--accent); font: 0.75rem/1.5 var(--font-mono); font-variant-numeric: tabular-nums; }
  input { width: 100%; height: 28px; accent-color: var(--accent); cursor: pointer; }
  @media (max-width: 640px) { .viewport { height: 320px; } .object-picker { padding-left: 0.75rem; padding-right: 0.75rem; gap: 0.35rem; } .object-picker button { padding: 0.65rem 0.45rem; } small { font-size: 0.75rem; } .bench-header { padding: 0.85rem 1rem; } }
  @media (max-width: 360px) { .edition { display: none; } .joint-grid { grid-template-columns: 1fr; } }
</style>

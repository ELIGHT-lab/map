<script>
  import { T, useThrelte, useTask } from '@threlte/core';
  import { OrbitControls, interactivity, HTML } from '@threlte/extras';
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { floors } from './data.js';
  import Slab from '#lib/Slab.svelte';
  import Rooms from '#lib/Rooms.svelte';
  import Route from '#lib/Route.svelte';
  import Stairs from '#lib/Stairs.svelte';

  let { expanded, selectedFloor, onFloorClick, picked, onPick, route = [], marks = null } = $props();

  interactivity();
  const { size } = useThrelte();

  const opts = { duration: 600, easing: cubicOut };
  const gap = new Tween(0.4, opts);
  const zoom = new Tween(34, opts);
  const focusY = new Tween(0, opts);

  // 길찾기 중에는 경로가 지나는 층만 보여 주고 위아래로 촘촘히 쌓음
  const shown = $derived(
    route.length
      ? [...new Set(route.map((n) => n.floor))].sort((a, b) => a - b)
      : floors.map((f) => f.id)
  );
  const yOf = (f) => Math.max(0, shown.indexOf(f)) * gap.current;

  // 화면에 건물이 꽉 차도록 확대 비율 계산
  const BW = 14.5, BD = 9.0;
  const K = 0.707, SIN = 0.618, COS = 0.786;
  function fitZoom(g, one, n) {
    const w = size.current.width;
    const h = size.current.height;
    const sw = (BW + BD) * K;
    const sh = (BW + BD) * K * SIN + (one ? 0 : (n - 1) * g * COS) + 1.5;
    return Math.min((w * 0.82) / sw, (h * 0.8) / sh);
  }

  $effect(() => {
    const n = shown.length;
    const g = expanded ? (route.length ? 3.2 : 2.6) : 0.4;
    gap.target = g;
    zoom.target = fitZoom(g, selectedFloor !== null, n);
    const idx = selectedFloor !== null ? shown.indexOf(selectedFloor) : (n - 1) / 2;
    focusY.target = Math.max(0, idx) * g;
  });

  // 사용자가 직접 확대한 값을 읽어서 방 이름 표시에 사용
  let cam = $state();
  let camZoom = $state(34);
  useTask(() => {
    if (cam && Math.abs(cam.zoom - camZoom) > 0.5) camZoom = cam.zoom;
  });

  const showShafts = $derived(selectedFloor === null && !route.length && !(marks && marks.size));
</script>

<T.OrthographicCamera
  bind:ref={cam}
  makeDefault
  position={[18, 20 + focusY.current, 18]}
  zoom={zoom.current}
>
  <OrbitControls enableDamping minZoom={12} maxZoom={220} target={[0, focusY.current, 0]} />
</T.OrthographicCamera>

<T.AmbientLight intensity={1.2} />
<T.DirectionalLight position={[10, 20, 10]} intensity={2} />

{#each floors as f}
  {#if shown.includes(f.id) && (selectedFloor === null || f.id <= selectedFloor)}
    {@const dim = selectedFloor !== null && selectedFloor !== f.id}
    <T.Group position.y={yOf(f.id)}>
      <Slab
        floor={f.id}
        color={selectedFloor === f.id ? '#fff3c4' : '#e9e7e1'}
        opacity={dim ? 0.45 : 1}
        onclick={() => onFloorClick(f.id)}
      />

      <HTML position={[-8.6, 0.3, 5.2]} center pointerEvents="none" zIndexRange={[5, 0]}>
        <div class="fl">{f.id}F</div>
      </HTML>

      {#if selectedFloor === f.id}
        <Rooms floor={f.id} {picked} {onPick} {marks} {camZoom} />
      {:else if marks && marks.size}
        <Rooms floor={f.id} {picked} {onPick} {marks} onlyMarked {camZoom} />
      {/if}
    </T.Group>
  {/if}
{/each}

{#if showShafts}
  <Stairs gap={gap.current} />
{/if}

<Route {route} {yOf} />

<style>
  .fl {
    padding: 1px 8px;
    border-radius: 10px;
    background: #1b2530;
    color: #fff;
    font: 700 12px 'Noto Sans KR', sans-serif;
  }
</style>
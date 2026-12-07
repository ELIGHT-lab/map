<script>
  import { T } from '@threlte/core';
  import { HTML } from '@threlte/extras';
  import * as THREE from 'three';
  import { roomsByFloor, catHsl, isStairRoom } from '#lib/data.js';

  // marks: Map(방 id → 색). onlyMarked: 표시된 방만 그림
  let { floor, picked = null, onPick = () => {}, marks = null, onlyMarked = false, camZoom = 40 } = $props();
  let hovered = $state(null);

  const STEPS = 8;
  const FLIP = ['중앙 계단', 'A동 계단', 'S동 계단']; // 오르막 방향을 반대로 돌릴 계단
  const hasMarks = $derived(!!marks && marks.size > 0);

  function stepsOf(r) {
    const xs = r.pts.map((p) => p[0]);
    const zs = r.pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    const z0 = Math.min(...zs), z1 = Math.max(...zs);
    const w = x1 - x0, d = z1 - z0;
    const alongX = w >= d;
    const flip = FLIP.some((k) => r.name.includes(k));
    return Array.from({ length: STEPS }, (_, i) => {
      const j = flip ? STEPS - 1 - i : i;
      const h = 0.1 + (0.6 * (j + 1)) / STEPS;
      return alongX
        ? { pos: [x0 + ((i + 0.5) * w) / STEPS, 0.15 + h / 2, (z0 + z1) / 2], size: [w / STEPS, h, d] }
        : { pos: [(x0 + x1) / 2, 0.15 + h / 2, z0 + ((i + 0.5) * d) / STEPS], size: [w, h, d / STEPS] };
    });
  }

  function build(r) {
    if (isStairRoom(r)) return { r, steps: stepsOf(r) };
    const shape = new THREE.Shape(r.pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: r.area > 6000 ? 0.2 : 0.5,
      bevelEnabled: false
    });
    return { r, geo, edges: new THREE.EdgesGeometry(geo) };
  }
  let list = $derived(
    (roomsByFloor[floor] ?? [])
      .filter((r) => !onlyMarked || marks?.has(r.id))
      .map(build)
  );

  const roomColor = (r, on, hot, mk) => mk ?? catHsl(r.category, on ? 68 : hot ? 60 : 52);

  // ----- 방 이름 -----
  const textW = (s) => [...s].reduce((a, c) => a + (c.charCodeAt(0) > 255 ? 11 : 6.2), 0);
  const width = (lines) => Math.max(...lines.map(textW));
  function labelLines(r) {
    const m = r.name.match(/^([A-Za-z]\d{2,3})\s*\((.+)\)\s*$/);
    if (m) return { full: [m[1], m[2]], short: [m[1]] };
    const base = r.name.replace(/\s*\(.*\)\s*$/, '');
    return { full: [r.name], short: [base.length <= 5 ? base : base.slice(0, 5) + '…'] };
  }
  // 화면에서 방이 충분히 커졌을 때만 이름을 보여 줌 (확대할수록 자세히)
  function pickLabel(r, always) {
    const { full, short } = labelLines(r);
    if (always) return full;
    const px = Math.max(r.w, r.d) * camZoom * 0.9;
    if (px >= width(full) + 6) return full;
    if (px >= width(short) + 6) return short;
    return null;
  }
</script>

{#each list as { r, geo, edges, steps } (r.id)}
  {@const on = picked?.id === r.id}
  {@const hot = hovered === r.id}
  {@const mk = marks?.get(r.id)}
  {@const faded = hasMarks && !onlyMarked && !mk}
  {@const lines = pickLabel(r, onlyMarked || on || hot || !!mk)}

  {#if steps}
    {#each steps as s}
      <T.Mesh
        position={s.pos}
        onclick={(e) => { e.stopPropagation(); onPick(r); }}
        onpointerenter={(e) => { e.stopPropagation(); hovered = r.id; }}
        onpointerleave={() => { if (hovered === r.id) hovered = null; }}
      >
        <T.BoxGeometry args={s.size} />
        <T.MeshStandardMaterial
          color={mk ?? (on || hot ? catHsl('vertical', 62) : catHsl('vertical'))}
          transparent
          opacity={faded ? 0.3 : 1}
        />
      </T.Mesh>
    {/each}
  {:else}
    <T.Group rotation.x={-Math.PI / 2} position.y={0.15}>
      <T.Mesh
        geometry={geo}
        onclick={(e) => { e.stopPropagation(); onPick(r); }}
        onpointerenter={(e) => { e.stopPropagation(); hovered = r.id; }}
        onpointerleave={() => { if (hovered === r.id) hovered = null; }}
      >
        <T.MeshStandardMaterial color={roomColor(r, on, hot, mk)} transparent opacity={faded ? 0.3 : 1} />
      </T.Mesh>
      <T.LineSegments geometry={edges}>
        <T.LineBasicMaterial color={on ? '#ffffff' : '#1b2530'} />
      </T.LineSegments>
    </T.Group>
  {/if}

  {#if lines}
    <HTML position={[r.center[0], 1.1, r.center[1]]} center pointerEvents="none" zIndexRange={[5, 0]}>
      <div class="lb" class:big={on || hot || !!mk}>
        {#each lines as t}<div>{t}</div>{/each}
      </div>
    </HTML>
  {/if}
{/each}

<style>
  .lb {
    font: 600 10.5px/1.15 'Noto Sans KR', 'Malgun Gothic', sans-serif;
    color: #111;
    text-align: center;
    white-space: nowrap;
    text-shadow: -1px 0 #fff, 1px 0 #fff, 0 -1px #fff, 0 1px #fff, 0 0 3px #fff;
    user-select: none;
  }
  .lb.big {
    font-size: 12.5px;
  }
</style>
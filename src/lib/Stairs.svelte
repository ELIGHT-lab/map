<script>
  import { T } from '@threlte/core';
  import { rooms } from '#lib/data.js';

  let { gap = 4 } = $props();

  const groups = new Map();
  for (const r of rooms) {
    if (!r.name.includes('계단') || r.area > 5000) continue;
    if (!groups.has(r.name)) groups.set(r.name, []);
    groups.get(r.name).push(r);
  }

  const shafts = [...groups.entries()]
    .filter(([, g]) => g.length > 1)
    .map(([name, g]) => {
      const fl = g.map((r) => r.floor);
      const r0 = g[0];
      const xs = r0.pts.map((p) => p[0]);
      const zs = r0.pts.map((p) => p[1]);
      return {
        name,
        lo: Math.min(...fl),
        hi: Math.max(...fl),
        x: r0.center[0],
        z: r0.center[1],
        w: Math.max(...xs) - Math.min(...xs),
        d: Math.max(...zs) - Math.min(...zs)
      };
    });
</script>

{#each shafts as s (s.name)}
  {@const h = (s.hi - s.lo) * gap}
  <T.Mesh position={[s.x, (s.lo - 1) * gap + 0.15 + h / 2, s.z]}>
    <T.BoxGeometry args={[s.w * 0.9, h, s.d * 0.9]} />
    <T.MeshBasicMaterial color="#f59e0b" transparent opacity={0.18} depthWrite={false} />
  </T.Mesh>
{/each}
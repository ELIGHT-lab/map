<script>
  import { T } from '@threlte/core';
  import * as THREE from 'three';
  import footprints from '#lib/footprints.json';
  import { PLATE } from '#lib/data.js';

  let { floor, color = '#e9e7e1', opacity = 1, onclick = () => {} } = $props();

  const toX = (x) => (x / 1191 - 0.5) * PLATE.w;
  const toZ = (y) => (y / 842 - 0.5) * PLATE.d;
  const ring = (pts) => pts.map(([x, y]) => new THREE.Vector2(toX(x), -toZ(y)));

  let geos = $derived(
    (footprints.floors[floor] ?? []).map((p) => {
      const shape = new THREE.Shape(ring(p.outer));
      shape.holes = p.holes.map((h) => new THREE.Path(ring(h)));
      return new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false });
    })
  );
</script>

<!-- 윗면이 y=0.15가 되도록 배치 -->
<T.Group rotation.x={-Math.PI / 2} position.y={-0.15}>
  {#each geos as g}
    <T.Mesh
      geometry={g}
      onclick={(e) => {
        e.stopPropagation();
        onclick();
      }}
    >
      <T.MeshStandardMaterial {color} transparent {opacity} />
    </T.Mesh>
  {/each}
</T.Group>
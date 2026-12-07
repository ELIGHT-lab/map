<script>
  import { T } from '@threlte/core';
  import * as THREE from 'three';
  import { PLATE } from '#lib/data.js';

  // yOf: 층 번호 → 높이 (Scene이 알려 줌)
  let { route = [], yOf = (f) => (f - 1) * 4 } = $props();
  const PW = 1191, PH = 842;

  const toWorld = (n) =>
    new THREE.Vector3((n.x / PW - 0.5) * PLATE.w, yOf(n.floor) + 0.45, (n.y / PH - 0.5) * PLATE.d);

  let pts = $derived(route.map(toWorld));

  let geo = $derived.by(() => {
    if (pts.length < 2) return null;
    const path = new THREE.CurvePath();
    for (let i = 0; i < pts.length - 1; i++) {
      if (pts[i].distanceTo(pts[i + 1]) > 1e-6) path.add(new THREE.LineCurve3(pts[i], pts[i + 1]));
    }
    if (!path.curves.length) return null;
    return new THREE.TubeGeometry(path, Math.max(8, pts.length * 6), 0.07, 6, false);
  });

  // 층이 바뀌는 지점
  let jumps = $derived(
    route.filter(
      (n, i) =>
        (route[i + 1] && route[i + 1].floor !== n.floor) ||
        (route[i - 1] && route[i - 1].floor !== n.floor)
    )
  );
</script>

<!-- depthTest를 꺼서 다른 층 바닥에 가려지지 않게 항상 위에 그림 -->
{#if geo}
  <T.Mesh geometry={geo} renderOrder={10}>
    <T.MeshBasicMaterial color="#e5322d" depthTest={false} transparent />
  </T.Mesh>
  <T.Mesh position={pts[0].toArray()} renderOrder={11}>
    <T.SphereGeometry args={[0.24, 16, 16]} />
    <T.MeshBasicMaterial color="#1f9d55" depthTest={false} transparent />
  </T.Mesh>
  <T.Mesh position={pts[pts.length - 1].toArray()} renderOrder={11}>
    <T.SphereGeometry args={[0.24, 16, 16]} />
    <T.MeshBasicMaterial color="#1769d1" depthTest={false} transparent />
  </T.Mesh>
  {#each jumps as n}
    <T.Mesh position={toWorld(n).toArray()} renderOrder={11}>
      <T.SphereGeometry args={[0.16, 12, 12]} />
      <T.MeshBasicMaterial color="#f59e0b" depthTest={false} transparent />
    </T.Mesh>
  {/each}
{/if}
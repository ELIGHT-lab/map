<script>
  import { Canvas } from '@threlte/core';
  import Scene from '#lib/Scene.svelte';
  import { Pathfinder } from '#lib/pathfinder.js';
  import graph from '#lib/graph.json';
  import { rooms, roomForNode, CATS, catHsl } from '#lib/data.js';

  const pf = new Pathfinder(graph);
  const labelOf = (n) => `${n.floor}F ${n.name}`;
  const norm = (s) => String(s).replace(/\s+/g, '').toLowerCase();

  const places = graph.nodes
    .filter((n) => n.name)
    .sort((a, b) => a.floor - b.floor || a.name.localeCompare(b.name, 'ko'));
  const byLabel = new Map();
  for (const n of places) if (!byLabel.has(labelOf(n))) byLabel.set(labelOf(n), n.id);
  const labels = [...byLabel.keys()];

  const FLOORS = [5, 4, 3, 2, 1];
  const C_START = '#1f9d55', C_END = '#1769d1', C_STAIR = '#f59e0b', C_HIT = '#ffd400';

  let expanded = $state(false);
  let selectedFloor = $state(null);
  let picked = $state(null);
  let panel = $state(null); // 'search' | 'route' | null
  let legendOpen = $state(typeof window !== 'undefined' && window.innerWidth > 700);

  // 검색
  let query = $state('');
  let hits = $derived.by(() => {
    const q = norm(query);
    if (!q) return [];
    return rooms.filter((r) => norm(`${r.floor}F${r.name}`).includes(q));
  });

  // 길찾기
  let fromText = $state('');
  let toText = $state('');
  let errFrom = $state('');
  let errTo = $state('');
  let errRoute = $state('');
  let routeMsg = $state('');
  let route = $state.raw([]);

  // 자동완성
  let active = $state(null); // 'from' | 'to' | null (지금 입력 중인 칸)
  let cursor = $state(0);    // 키보드로 고른 후보 번호
  let showAll = $state(false); // 칸을 눌렀을 때는 전체 목록, 글자를 치면 걸러서
  let suggestions = $derived.by(() => {
    if (!active) return [];
    const text = active === 'from' ? fromText : toText;
    const q = norm(text);
    if (showAll || !q) return labels;
    return labels.filter((l) => norm(l).includes(q));
  });

  function onFocus(kind) {
    active = kind;
    cursor = 0;
    showAll = true;
  }
  function onType(kind) {
    active = kind;
    cursor = 0;
    showAll = false;
    if (kind === 'from') errFrom = '';
    else errTo = '';
  }
  function choose(kind, label) {
    if (kind === 'from') {
      fromText = label;
      errFrom = '';
    } else {
      toText = label;
      errTo = '';
    }
    active = null;
    showAll = false;
  }
  // 지도에 색으로 표시할 방
  let marks = $derived.by(() => {
    if (panel === 'search' && hits.length) return new Map(hits.map((r) => [r.id, C_HIT]));
    if (route.length) {
      const m = new Map();
      for (const n of route) {
        if (n.type !== 'stair') continue;
        const r = roomForNode(n);
        if (r) m.set(r.id, C_STAIR);
      }
      const a = roomForNode(route[0]);
      const b = roomForNode(route[route.length - 1]);
      if (a) m.set(a.id, C_START);
      if (b) m.set(b.id, C_END);
      return m;
    }
    return null;
  });

  function onFloorClick(id) {
    if (!expanded) {
      expanded = true;
      return;
    }
    selectedFloor = selectedFloor === id ? null : id;
    picked = null;
  }
  function pickFloor(id) {
    expanded = true;
    selectedFloor = selectedFloor === id ? null : id;
    picked = null;
  }
  function collapse() {
    expanded = false;
    selectedFloor = null;
    picked = null;
  }
  function togglePanel(p) {
    panel = panel === p ? null : p;
    active = null;
  }
  function focusRoom(r) {
    expanded = true;
    selectedFloor = r.floor;
    picked = r;
  }

  function resolve(text) {
    const t = text.trim();
    if (!t) return null;
    if (byLabel.has(t)) return byLabel.get(t);
    const q = norm(t);
    const hit = places.find((n) => norm(labelOf(n)).includes(q));
    return hit ? hit.id : null;
  }

  function clearRoute() {
    route = [];
    routeMsg = '';
    errRoute = '';
  }

  function go() {
    active = null;
    // 먼저 이전 결과를 모두 지움 → 오류가 나도 옛 경로가 남지 않음
    clearRoute();
    errFrom = '';
    errTo = '';
    const a = resolve(fromText);
    const b = resolve(toText);
    if (!fromText.trim()) errFrom = '출발지를 입력해 주세요';
    else if (!a) errFrom = '일치하는 장소가 없어요. 이름을 다시 확인해 주세요';
    if (!toText.trim()) errTo = '도착지를 입력해 주세요';
    else if (!b) errTo = '일치하는 장소가 없어요. 이름을 다시 확인해 주세요';
    if (errFrom || errTo) return;
    if (a === b) {
      errRoute = '출발지와 도착지가 같아요';
      return;
    }
    const r = pf.findPath(a, b);
    if (!r.found) {
      errRoute = r.error === 'no-route' ? '이어지는 경로를 찾지 못했어요' : '없는 장소예요';
      return;
    }
    route = r.path;
    selectedFloor = null;
    picked = null;
    expanded = true;
    const fl = [...new Set(r.path.map((n) => n.floor))];
    routeMsg = fl.length > 1 ? `${fl.join('F → ')}F · 계단 이용` : `${fl[0]}F · 같은 층`;
  }
  function swap() {
    [fromText, toText] = [toText, fromText];
    [errFrom, errTo] = ['', ''];
    active = null;
  }

  // 방 카드 → 출발/도착
  const nodeOf = (room) => places.find((n) => n.floor === room.floor && n.name === room.name) ?? null;
  let pickedNode = $derived(picked ? nodeOf(picked) : null);
  let isFrom = $derived(!!pickedNode && fromText === labelOf(pickedNode));
  let isTo = $derived(!!pickedNode && toText === labelOf(pickedNode));
  function useAs(kind) {
    if (!pickedNode) return;
    if (kind === 'from') {
      fromText = labelOf(pickedNode);
      errFrom = '';
    } else {
      toText = labelOf(pickedNode);
      errTo = '';
    }
    active = null;
    panel = 'route'; // 길찾기 카드를 열어서 채워진 걸 바로 보여 줌
  }
</script>

<div class="wrap">
<div class="top-title">
  <span>made by BEATUS</span>
</div>
<img class='bg-logo' src='https://www.cnsa.hs.kr/assets/images/sub/sub0105_img01.png' alt='Logo' />
  <Canvas>
    <Scene {expanded} {selectedFloor} {onFloorClick} {picked} {route} {marks} onPick={(r) => (picked = r)} />
  </Canvas>

  <div class="rail">
    {#each FLOORS as f}
      <button class:on={selectedFloor === f} onclick={() => pickFloor(f)}>{f}F</button>
    {/each}
    {#if expanded}
      <button class="ghost" onclick={collapse}>합치기</button>
    {/if}
  </div>

  <div class="top">
    <div class="tabs">
      <button class:on={panel === 'search'} onclick={() => togglePanel('search')}>검색</button>
      <button class:on={panel === 'route'} onclick={() => togglePanel('route')}>길찾기</button>
    </div>

    {#if panel === 'search'}
      <section class="card">
        <h3>방 검색</h3>
        <input placeholder="방 이름 (예: 화장실, A201, 갤럭시)" bind:value={query} />
        {#if query.trim()}
          {#if hits.length}
            <p class="hint">{hits.length}곳 · 지도에 노란색으로 표시돼요</p>
            <div class="hits">
              {#each hits.slice(0, 8) as r (r.id)}
                <button class="hit" onclick={() => focusRoom(r)}>{r.floor}F {r.name}</button>
              {/each}
              {#if hits.length > 8}<p class="hint">외 {hits.length - 8}곳</p>{/if}
            </div>
          {:else}
            <p class="err">일치하는 방이 없어요</p>
          {/if}
        {/if}
      </section>
    {/if}

    {#if panel === 'route'}
      <section class="card">
        <h3>길찾기</h3>

        <div class="field">
          <input
            placeholder="출발지 (예: 갤럭시홀)"
            autocomplete="off"
            bind:value={fromText}
            class:bad={errFrom}
            oninput={() => onType('from')}
            onfocus={() => onFocus('from')}
            onclick={() => onFocus('from')}
            onblur={() => (active = active === 'from' ? null : active)}
            onkeydown={(e) => onKey(e, 'from')}
          />
          {#if active === 'from' && suggestions.length}
            <ul class="sug" role="listbox">
              {#each suggestions as s, i (s)}
                <li>
                  <button
                    class:cur={i === cursor}
                    onmousedown={(e) => e.preventDefault()}
                    onclick={() => choose('from', s)}>{s}</button>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
        {#if errFrom}<p class="err">{errFrom}</p>{/if}

        <button class="swap" onclick={swap} aria-label="출발지와 도착지 바꾸기">⇅</button>

        <div class="field">
          <input
            placeholder="도착지 (예: N503)"
            autocomplete="off"
            bind:value={toText}
            class:bad={errTo}
            oninput={() => onType('to')}
            onfocus={() => onFocus('to')}
            onclick={() => onFocus('to')}
            onblur={() => (active = active === 'to' ? null : active)}
            onkeydown={(e) => onKey(e, 'to')}
          />
          {#if active === 'to' && suggestions.length}
            <ul class="sug" role="listbox">
              {#each suggestions as s, i (s)}
                <li>
                  <button
                    class:cur={i === cursor}
                    onmousedown={(e) => e.preventDefault()}
                    onclick={() => choose('to', s)}>{s}</button>
                </li>
              {/each}
            </ul>
          {/if}
        </div>
        {#if errTo}<p class="err">{errTo}</p>{/if}

        <div class="row">
          <button class="primary" onclick={go}>찾기</button>
          {#if route.length}<button onclick={clearRoute}>지우기</button>{/if}
        </div>
        {#if errRoute}<p class="err">{errRoute}</p>{/if}
        {#if routeMsg}<p class="hint">{routeMsg}</p>{/if}
      </section>
    {/if}
  </div>

  <details class="legend" open={legendOpen}>
    <summary>범례</summary>
    <ul>
      {#each CATS as c}
        <li><i style="background:{catHsl(c.key)}"></i>{c.name}</li>
      {/each}
      {#if route.length && !(panel === 'search' && hits.length)}
        <li><i style="background:{C_START}"></i>출발</li>
        <li><i style="background:{C_END}"></i>도착</li>
        <li><i style="background:{C_STAIR}"></i>지나는 계단</li>
      {/if}
      {#if panel === 'search' && hits.length}
        <li><i style="background:{C_HIT}"></i>검색 결과</li>
      {/if}
    </ul>
  </details>

  {#if picked}
    <aside class="info">
      <button class="close" onclick={() => (picked = null)} aria-label="닫기">×</button>
      <h2>{picked.name || '이름 없음'}</h2>
      <p>{picked.floor}층</p>
      {#if pickedNode}
        <div class="row">
          <button class:set={isFrom} onclick={() => useAs('from')}>
            {isFrom ? '출발지로 설정됨' : '여기서 출발'}
          </button>
          <button class:set={isTo} onclick={() => useAs('to')}>
            {isTo ? '도착지로 설정됨' : '여기로 도착'}
          </button>
        </div>
      {:else}
        <p class="err">이 방은 길찾기 지점이 없어요</p>
      {/if}
    </aside>
  {/if}
</div>

<style>
  :global(html, body) {
    margin: 0;
    height: 100%;
    overflow: hidden;
    font-family: 'Noto Sans KR', 'Malgun Gothic', system-ui, sans-serif;
  }
  .wrap { position: relative; width: 100%; height: 100%; background: #eef0f2; }
  button, input { font: inherit; box-sizing: border-box; }
  button {
    padding: 8px 14px;
    border: 1px solid #c5ccd3;
    border-radius: 8px;
    background: #fff;
    cursor: pointer;
  }
  button:hover { border-color: #1769d1; }
  button.primary, button.on { background: #1769d1; border-color: #1769d1; color: #fff; }
  button.set { background: #e7f5ec; border-color: #1f9d55; color: #14693a; font-weight: 600; }
  .row { display: flex; gap: 6px; flex-wrap: wrap; }

  .rail {
    position: absolute; left: 12px; top: 12px;
    display: flex; flex-direction: column; gap: 6px; z-index: 20;
  }
  .rail button { min-width: 52px; }
  .rail .ghost { margin-top: 8px; color: #5d6b7a; }

  .top {
    position: absolute; top: 12px; right: 12px; z-index: 20;
    width: min(290px, calc(100% - 24px));
    display: grid; gap: 8px; justify-items: end;
  }
  .tabs { display: flex; gap: 6px; }
  .card {
    width: 100%; display: grid; gap: 6px; padding: 14px;
    background: #fff; border: 1px solid #d8dde3; border-radius: 12px;
    box-shadow: 0 4px 16px #0000001a;
  }
  .card h3 { margin: 0 0 2px; font-size: 15px; }
  .card input { width: 100%; padding: 9px 10px; border: 1px solid #c5ccd3; border-radius: 8px; }
  .card input.bad { border-color: #d93025; }
  .swap { justify-self: center; padding: 2px 12px; line-height: 1.2; }
  .hint { margin: 0; font-size: 13px; color: #5d6b7a; }
  .err { margin: 0; font-size: 13px; color: #d93025; }
  .hits { display: grid; gap: 4px; max-height: 240px; overflow: auto; }
  .hit { text-align: left; padding: 6px 10px; }

  /* 자동완성 목록 */
  .field { position: relative; }
  .sug {
    position: absolute; left: 0; right: 0; top: calc(100% + 4px); z-index: 30;
    margin: 0; padding: 4px; list-style: none;
    background: #fff; border: 1px solid #d8dde3; border-radius: 10px;
    box-shadow: 0 6px 18px #00000026;
    max-height: 240px; overflow: auto;
  }
  .sug button {
    width: 100%; text-align: left; padding: 8px 10px;
    border: none; border-radius: 6px; background: none;
  }
  .sug button:hover, .sug button.cur { background: #e8f0fc; }

  .legend {
    position: absolute; left: 12px; bottom: 12px; z-index: 20;
    background: #fff; border: 1px solid #d8dde3; border-radius: 10px;
    padding: 8px 12px; font-size: 13px; box-shadow: 0 2px 10px #00000014;
    max-height: 45vh; overflow: auto;
  }
  .legend summary { cursor: pointer; font-weight: 600; }
  .legend ul { list-style: none; margin: 8px 0 0; padding: 0; display: grid; gap: 4px; }
  .legend li { display: flex; align-items: center; gap: 8px; }
  .legend i { width: 14px; height: 14px; border-radius: 4px; border: 1px solid #00000022; flex: none; }

  .info {
    position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); z-index: 20;
    min-width: 260px; padding: 14px 16px; background: #fff;
    border: 1px solid #d8dde3; border-radius: 12px; box-shadow: 0 4px 16px #0000001a;
  }
  .info h2 { margin: 0 0 2px; font-size: 17px; }
  .info p { margin: 0 0 10px; color: #5d6b7a; font-size: 13px; }
  .info p.err { color: #d93025; margin: 0; }
  .close { position: absolute; top: 4px; right: 6px; padding: 0 8px; border: none; background: none; font-size: 20px; }

  @media (max-width: 600px) {
    .info { left: 12px; right: 12px; transform: none; bottom: 64px; min-width: 0; }
  }
  .bg-logo {
  position: absolute; left: 50%; top: 50%; z-index: 0;
  transform: translate(-50%, -50%);
  width: min(55vw, 460px);
  opacity: 0.10;
  mix-blend-mode: multiply;
  pointer-events: none;
  user-select: none;
  }
    .top-title {
    position: fixed;
    top: 20px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 50;

    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 50px;
    font-weight: 700;
    color: #111827;
    white-space: nowrap;
    pointer-events: none;
  }

  .top-title img {
    height: 20px;
    width: auto;
    object-fit: contain;
  }

</style>
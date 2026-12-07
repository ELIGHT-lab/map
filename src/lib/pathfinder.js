/**
 *   import { Pathfinder } from "./pathfinder.js";
 *   const pf = await Pathfinder.fromUrl("graph.json");
 *   const r = pf.findPath("1F-002", "4F-142");
 *   if (r.found) r.path;   // 지나는 노드 순서대로
 */

const AVOID = new Set(["elevator"]);

const CACHE_LIMIT = 100;

export class Pathfinder {
  /**
   * @param {{nodes: object[], edges: object[]}} graph 
   */
  constructor(graph) {
    if (!graph || !Array.isArray(graph.nodes) || !Array.isArray(graph.edges)) {
      throw new Error("데이터 형식 오류");
    }
    this.page = graph.page || { width: 1191, height: 842 }; // 노드 좌표 기준 (PDF)
    /** @type {Map<string, object>} */
    this.nodes = new Map();
    for (const n of graph.nodes) this.nodes.set(n.id, { ...n });

    // 인접 리스트: id -> [{to, weight, kind}]
    /** @type {Map<string, Array<{to:string, weight:number, kind:string}>>} */
    this.adj = new Map();
    for (const id of this.nodes.keys()) this.adj.set(id, []);
    for (const e of graph.edges) {
      if (!this.nodes.has(e.from) || !this.nodes.has(e.to)) continue;
      const kind = e.kind || "walk";
      const weight = Number(e.weight);
      if (!(weight >= 0)) continue;
      this.adj.get(e.from).push({ to: e.to, weight, kind });
      this.adj.get(e.to).push({ to: e.from, weight, kind });
    }

    // DP - 한 출발점에서 모든 노드까지의 최단 경로 트리)
    /** @type {Map<string, Map<string, string>>} */
    this.cache = new Map();
  }

  /** URL/경로에서 JSON을 받아 생성 */
  static async fromUrl(url) {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${url}`);
    return new Pathfinder(await res.json());
  }

  getNode(id) { return this.nodes.get(id) || null; }

  /**
   * 이름으로 노드 찾기 (부분 일치, 대소문자·공백 무시)
   * @param {string} query
   * @param {{floor?:number, type?:string}} [filter]
   */
  findNodes(query, filter = {}) {
    const q = norm(query);
    const out = [];
    for (const n of this.nodes.values()) {
      if (filter.floor != null && n.floor !== filter.floor) continue;
      if (filter.type && n.type !== filter.type) continue;
      if (q && !norm(n.name).includes(q) && !norm(n.id).includes(q)) continue;
      out.push(n);
    }
    return out;
  }

  /**
   * 최단 경로 다익스트라
   *
   * @param {string} from
   * @param {string} to
   * @returns {{found: true, path: object[]} | {found: false, path: [], error: string}}
   *          path = 지나는 노드 . 출발부터 도착까지 순서대로
   *          error = "unknown-node" | "no-route"
   */
  findPath(from, to) {
    for (const id of [from, to]) {
      if (typeof id !== "string" || !this.nodes.has(id)) return fail("unknown-node");
    }
    const ids = this._pathFromTree(this._tree(from), from, to);
    if (ids) return { found: true, path: ids.map(id => this.nodes.get(id)) };
    return fail("no-route");
  }

  /**
   * PDF 좌표  도면 이미지 픽셀 좌표 변환
   * @param {number} x @param {number} y
   * @param {number} imageWidth
   */
  toImageCoords(x, y, imageWidth) {
    const s = imageWidth / this.page.width;
    return { x: x * s, y: y * s };
  }

  



  
  /** 출발점 source의 최단 경로 트리 */
  _tree(source) {
    let prev = this.cache.get(source);
    if (!prev) {
      prev = this._dijkstra(source);
      this.cache.set(source, prev);
      if (this.cache.size > CACHE_LIMIT) this.cache.delete(this.cache.keys().next().value);
    }
    return prev;
  }

  /** 트리(prev)에서 도착점부터 거꾸로 따라가 경로 복원. 못 가는 노드면 null */
  _pathFromTree(prev, source, target) {
    if (target !== source && !prev.has(target)) return null;
    const path = [target];
    while (path[0] !== source) path.unshift(prev.get(path[0]));
    return path;
  }

  /**
   * 다익스트라 (인접 리스트 + 최소 거리 노드 선형 탐색)
   * @returns {Map<string, string>} prev: 노드 id -> 최단 경로에서 바로 앞 노드 id
   */
  _dijkstra(source) {
    const dist = new Map();     // 출발점에서 각 노드까지 지금까지 찾은 최단 거리
    const prev = new Map();     // 최단 경로에서 바로 앞 노드 . 경로 복원용
    const visited = new Set();  // 최단 거리가 확정된 노드
    for (const id of this.nodes.keys()) dist.set(id, Infinity);
    dist.set(source, 0);

    while (true) {
      let u = null, best = Infinity;
      for (const [id, d] of dist) {
        if (!visited.has(id) && d < best) { best = d; u = id; }
      }
      if (u === null) break;
      visited.add(u);

      for (const e of this.adj.get(u)) {
        if (AVOID.has(e.kind) || visited.has(e.to)) continue;   // 엘리베이터 무시
        const nd = best + e.weight;
        if (nd < dist.get(e.to)) { dist.set(e.to, nd); prev.set(e.to, u); }
      }
    }
    return prev;
  }
}

// 보조
function fail(error) { return { found: false, path: [], error }; }
function norm(s) { return String(s ?? "").toLowerCase().replace(/\s+/g, ""); }

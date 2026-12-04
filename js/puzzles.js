/* The Fragments of Aether — puzzle engines.
   Each engine: new Engine(host, src, params, { onMove(n), onSolve(n) })
   Grid puzzles use DOM tiles (percent-positioned, image on an inner .face); ring puzzles use canvas.
   Every engine computes `this.par` from the actual scramble (exact optimum where it is tractable)
   and supports keyboard play (see `keyHelp`). */
(function () {
  "use strict";
  const rand = (n) => Math.floor(Math.random() * n);
  const mod = (a, n) => ((a % n) + n) % n;
  const cycles = (arr) => { // number of cycles in a permutation (arr[pos] = home)
    const seen = new Array(arr.length).fill(false); let c = 0;
    for (let i = 0; i < arr.length; i++) if (!seen[i]) { c++; for (let j = i; !seen[j]; j = arr[j]) seen[j] = true; }
    return c;
  };

  /**
   * Base for every engine.
   * Subclasses implement isSolved(), computePar() and onKey(e). After each action they call move() and then checkWin().
   * Keyboard input is global while the play screen is active, no modal is open, and focus isn't on a form control.
   */
  class Base {
    constructor(host, src, params, cb) {
      this.host = host; this.src = src; this.p = params || {}; this.cb = cb;
      this.moves = 0; this.solved = false; this.dirCCW = false; this.par = 1;
      this._key = (e) => {
        if (this.solved || document.body.dataset.screen !== "play") return;
        if (document.querySelector("#modal.open")) return;
        const tg = e.target && e.target.tagName;
        if (tg === "INPUT" || tg === "TEXTAREA" || (tg === "BUTTON" && (e.key === "Enter" || e.key === " "))) return;
        if (this.onKey(e)) { e.preventDefault(); this.host.classList.add("kbd"); if (this.showCursor) this.showCursor(); }
      };
      this._ptr = () => this.host.classList.remove("kbd");
      window.addEventListener("keydown", this._key);
      host.addEventListener("pointerdown", this._ptr);
    }
    onKey() { return false; }
    /** Show another picture on the same board without touching its state (quantum pairs, see duality.js). */
    setImage(src) { this.src = src; this.host.querySelectorAll(".face").forEach((f) => (f.style.backgroundImage = `url("${src}")`)); }
    move() { if (this.solved) return; this.moves++; this.cb.onMove(this.moves); }
    checkWin() {
      if (!this.solved && this.isSolved()) {
        this.solved = true;
        this.host.classList.add("solved");
        setTimeout(() => this.cb.onSolve(this.moves), 650);
      }
    }
    destroy() {
      window.removeEventListener("keydown", this._key);
      this.host.removeEventListener("pointerdown", this._ptr);
      this.host.innerHTML = ""; this.host.className = "board-host";
    }
  }

  /* ---------------- grid base ---------------- */
  class Grid extends Base {
    constructor(host, src, params, cb) {
      super(host, src, params, cb);
      this.n = this.p.n || 4; this.N = this.n * this.n;
      this.board = document.createElement("div");
      this.board.className = "board grid";
      this.board.setAttribute("role", "application");
      this.board.setAttribute("aria-label", "Puzzle board");
      this.board.addEventListener("contextmenu", (e) => e.preventDefault());
      this.host.appendChild(this.board);
      this.tiles = [];
      this.cur = 0;
      this.cursor = document.createElement("div");
      this.cursor.className = "kcursor";
      this.board.appendChild(this.cursor);
    }
    makeTile(home) {
      const n = this.n, el = document.createElement("div"), face = document.createElement("div");
      el.className = "tile"; face.className = "face";
      const hr = Math.floor(home / n), hc = home % n;
      el.style.width = el.style.height = 100 / n + "%";
      face.style.backgroundImage = `url("${this.src}")`;
      face.style.backgroundSize = `${n * 100}% ${n * 100}%`;
      face.style.backgroundPosition = `${n > 1 ? (hc / (n - 1)) * 100 : 0}% ${n > 1 ? (hr / (n - 1)) * 100 : 0}%`;
      el.appendChild(face);
      el.dataset.home = home;
      this.board.insertBefore(el, this.cursor);
      this.tiles[home] = el;
      return el;
    }
    placeAt(el, pos) {
      const n = this.n;
      el.style.left = (pos % n) * (100 / n) + "%";
      el.style.top = Math.floor(pos / n) * (100 / n) + "%";
    }
    showCursor() {
      const n = this.n, s = this.cursor.style;
      s.width = s.height = 100 / n + "%";
      s.left = (this.cur % n) * (100 / n) + "%"; s.top = Math.floor(this.cur / n) * (100 / n) + "%";
    }
    /** Move the keyboard cursor with arrow keys; returns true when an arrow key was handled. */
    cursorKey(e, size = this.n) {
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (!d) return false;
      const r = Math.floor(this.cur / size), c = this.cur % size;
      this.cur = mod(r + d[0], size) * size + mod(c + d[1], size);
      return true;
    }
    /** Default grid keys: arrows move the cursor; Enter/Space act (Shift reverses). */
    onKey(e) {
      if (!e.shiftKey && this.cursorKey(e)) return true;
      if (e.key === "Enter" || e.key === " ") { this.activate(this.cur, e.shiftKey); return true; }
      return false;
    }
    activate() {}
  }

  /* ---------------- Sliding Stones ---------------- */
  class Slide extends Grid {
    constructor(...a) {
      super(...a);
      const N = this.N; this.empty = N - 1;
      this.arr = [...Array(N).keys()];
      let last = -1, e = this.empty;
      const steps = this.p.scramble || 80;
      for (let i = 0; i < steps || this.isSolved(); i++) {
        const nb = this.neighbors(e).filter((x) => x !== last);
        const t = nb[rand(nb.length)];
        [this.arr[e], this.arr[t]] = [this.arr[t], this.arr[e]];
        last = e; e = t;
      }
      for (let h = 0; h < N; h++) {
        const el = this.makeTile(h);
        if (h === this.empty) el.classList.add("gap");
        el.addEventListener("pointerdown", (ev) => { ev.preventDefault(); this.tap(this.posOf(h)); });
      }
      this.computePar(); this.render();
    }
    /** Par from Manhattan distance (a lower bound on single-tile moves), with human slack. Multi-tile slides count as one move. */
    computePar() {
      const n = this.n; let m = 0;
      this.arr.forEach((h, p) => { if (h !== this.empty) m += Math.abs(Math.floor(h / n) - Math.floor(p / n)) + Math.abs((h % n) - (p % n)); });
      this.manhattan = m;
      this.par = Math.max(this.N, Math.ceil(m * 2));
    }
    neighbors(p) {
      const n = this.n, r = Math.floor(p / n), c = p % n, o = [];
      if (r > 0) o.push(p - n); if (r < n - 1) o.push(p + n);
      if (c > 0) o.push(p - 1); if (c < n - 1) o.push(p + 1);
      return o;
    }
    posOf(h) { return this.arr.indexOf(h); }
    /** Arrow keys slide the neighbouring stone into the gap; Enter slides the stone under the cursor (Shift+arrows move the cursor). */
    onKey(e) {
      const map = { ArrowLeft: [0, 1], ArrowRight: [0, -1], ArrowUp: [1, 0], ArrowDown: [-1, 0] };
      const d = map[e.key];
      if (d && !e.shiftKey) {
        const g = this.posOf(this.empty), r = Math.floor(g / this.n) + d[0], c = (g % this.n) + d[1];
        if (r >= 0 && c >= 0 && r < this.n && c < this.n) { this.tap(r * this.n + c); this.cur = g; }
        return true;
      }
      if (d && e.shiftKey) return this.cursorKey(e);
      if (e.key === "Enter" || e.key === " ") { this.tap(this.cur); return true; }
      return false;
    }
    tap(p) {
      if (this.solved) return;
      const n = this.n, g = this.posOf(this.empty);
      const pr = Math.floor(p / n), pc = p % n, gr = Math.floor(g / n), gc = g % n;
      if (p === g || (pr !== gr && pc !== gc)) return;
      const step = pr === gr ? Math.sign(pc - gc) : Math.sign(pr - gr) * n;
      let cur = g;
      while (cur !== p) {
        const nx = cur + step;
        [this.arr[cur], this.arr[nx]] = [this.arr[nx], this.arr[cur]];
        cur = nx;
      }
      Sound.tick();
      this.render(); this.move(); this.checkWin();
    }
    render() { this.arr.forEach((h, pos) => this.placeAt(this.tiles[h], pos)); }
    isSolved() { return this.arr.every((h, i) => h === i); }
  }

  /* ---------------- Scattered Shards (+ optional turning) ---------------- */
  class Swap extends Grid {
    constructor(host, src, params, cb, withTurn) {
      super(host, src, params, cb);
      const N = this.N; this.turn = !!withTurn;
      this.arr = [...Array(N).keys()];
      this.rot = new Array(N).fill(0);
      this.ang = new Array(N).fill(0);
      do {
        for (let i = N - 1; i > 0; i--) { const j = rand(i + 1); [this.arr[i], this.arr[j]] = [this.arr[j], this.arr[i]]; }
      } while (this.arr.filter((h, i) => h === i).length > Math.max(1, Math.floor(N / 8)));
      if (this.turn) for (let h = 0; h < N; h++) { this.rot[h] = rand(4); this.ang[h] = this.rot[h] * 90; }
      this.sel = -1;
      for (let h = 0; h < N; h++) {
        const el = this.makeTile(h);
        el.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          if (ev.button === 2 || (ev.shiftKey && this.turn)) { if (this.turn) this.spin(h); return; }
          this.tap(h);
        });
      }
      this.computePar(); this.render();
    }
    /** Exact optimum: minimum swaps = N − cycles; plus quarter-turns needed (turns only go clockwise). */
    computePar() {
      const swaps = this.N - cycles(this.arr);
      const turns = this.turn ? this.rot.reduce((a, r) => a + mod(4 - r, 4), 0) : 0;
      this.optimal = swaps + turns;
      this.par = Math.ceil(this.optimal * (this.turn ? 1.3 : 1.25));
    }
    /** Enter selects/swaps the shard under the cursor; R (or Shift+Enter) turns it in Shards of Chaos. */
    onKey(e) {
      if (this.turn && (e.key === "r" || e.key === "R" || ((e.key === "Enter" || e.key === " ") && e.shiftKey))) { this.spin(this.arr[this.cur]); return true; }
      if (!e.shiftKey && this.cursorKey(e)) return true;
      if (e.key === "Enter" || e.key === " ") { this.tap(this.arr[this.cur]); return true; }
      if (e.key === "Escape" && this.sel !== -1) { this.sel = -1; this.render(); return true; }
      return false;
    }
    tap(h) {
      if (this.solved || this.isLocked(h)) return;
      if (this.sel === -1) { this.sel = h; Sound.tick(0.6); }
      else if (this.sel === h) { if (this.turn) this.spin(h); else this.sel = -1; }
      else {
        const a = this.arr.indexOf(this.sel), b = this.arr.indexOf(h);
        [this.arr[a], this.arr[b]] = [this.arr[b], this.arr[a]];
        this.sel = -1; Sound.tick(); this.move();
      }
      this.render(); this.checkWin();
    }
    spin(h) {
      if (this.solved || this.isLocked(h)) return;
      this.rot[h] = (this.rot[h] + 1) % 4; this.ang[h] += 90;
      Sound.tick(0.8); this.move(); this.render(); this.checkWin();
    }
    isLocked(h) { return this.arr.indexOf(h) === h && this.rot[h] === 0; }
    render() {
      this.arr.forEach((h, pos) => {
        const el = this.tiles[h];
        this.placeAt(el, pos);
        el.firstChild.style.transform = `rotate(${this.ang[h]}deg)` + (this.sel === h ? " scale(.9)" : "");
        el.classList.toggle("selected", this.sel === h);
        el.classList.toggle("locked", this.isLocked(h));
      });
    }
    isSolved() { return this.arr.every((h, i) => h === i) && this.rot.every((r) => r === 0); }
  }

  /* ---------------- Turning Tiles ----------------
     The image is on an inner .face, so the clickable tile never moves while it animates
     (this fixes clicks being missed mid-rotation). */
  class Turn extends Grid {
    constructor(...a) {
      super(...a);
      const N = this.N;
      this.rot = []; this.ang = [];
      do {
        for (let i = 0; i < N; i++) { this.rot[i] = rand(4); this.ang[i] = this.rot[i] * 90; }
      } while (this.rot.filter((r) => r === 0).length > N * 0.3);
      for (let h = 0; h < N; h++) {
        const el = this.makeTile(h); this.placeAt(el, h);
        el.addEventListener("pointerdown", (ev) => {
          ev.preventDefault();
          this.activate(h, ev.button === 2 || ev.shiftKey);
        });
      }
      this.computePar(); this.render();
    }
    /** Exact optimum with both directions (min(r, 4−r) per tile); par assumes clockwise-only play plus 15% slack. */
    computePar() {
      this.optimal = this.rot.reduce((a, r) => a + Math.min(r, 4 - r), 0);
      this.par = Math.ceil(this.rot.reduce((a, r) => a + mod(4 - r, 4), 0) * 1.15);
    }
    activate(h, rev) {
      if (this.solved) return;
      const d = rev || this.dirCCW ? -1 : 1;
      this.rot[h] = mod(this.rot[h] + d, 4); this.ang[h] += d * 90;
      Sound.tick(); this.render(); this.move(); this.checkWin();
    }
    render() {
      this.tiles.forEach((el, h) => {
        el.firstChild.style.transform = `rotate(${this.ang[h]}deg)`;
        el.classList.toggle("locked", this.rot[h] === 0);
      });
    }
    isSolved() { return this.rot.every((r) => r === 0); }
  }

  /* ---------------- Tides (row / column shifting) ---------------- */
  class Shift extends Grid {
    constructor(host, src, params, cb) {
      super(host, src, params, cb);
      const n = this.n, N = this.N;
      this.arr = [...Array(N).keys()];
      const k = this.p.scramble || 12;
      for (let i = 0; i < k || this.isSolved(); i++) {
        if (Math.random() < 0.5) this.shiftRow(rand(n), rand(n - 1) + 1); else this.shiftCol(rand(n), rand(n - 1) + 1);
      }
      for (let h = 0; h < N; h++) this.makeTile(h);
      host.classList.add("framed");
      const mk = (cls, fn, label) => {
        const b = document.createElement("button");
        b.className = "arrow " + cls; b.setAttribute("aria-label", label);
        b.addEventListener("click", fn); return b;
      };
      for (const side of ["top", "bottom", "left", "right"]) {
        const strip = document.createElement("div");
        strip.className = "arrows arrows-" + side;
        for (let i = 0; i < n; i++) {
          const dir = side === "left" || side === "top" ? -1 : 1;
          const fn = () => this.doShift(side === "left" || side === "right" ? "row" : "col", i, dir);
          strip.appendChild(mk(side, fn, `Shift ${side === "left" || side === "right" ? "row" : "column"} ${i + 1}`));
        }
        host.appendChild(strip);
      }
      this.bindDrag();
      this.computePar(); this.render();
    }
    /** No exact optimum is computed (state space is too large); the scramble length is an upper bound, plus slack. */
    computePar() { this.par = Math.ceil((this.p.scramble || 12) * 1.6); }
    shiftRow(r, d) {
      const n = this.n, row = [];
      for (let c = 0; c < n; c++) row.push(this.arr[r * n + c]);
      for (let c = 0; c < n; c++) this.arr[r * n + mod(c + d, n)] = row[c];
    }
    shiftCol(c, d) {
      const n = this.n, col = [];
      for (let r = 0; r < n; r++) col.push(this.arr[r * n + c]);
      for (let r = 0; r < n; r++) this.arr[mod(r + d, n) * n + c] = col[r];
    }
    /** Arrows move the cursor; Shift+arrows shift the cursor's row or column (the cursor travels with it). */
    onKey(e) {
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
      if (d && e.shiftKey) {
        const n = this.n, r = Math.floor(this.cur / n), c = this.cur % n;
        if (d[0] === 0) this.doShift("row", r, d[1]); else this.doShift("col", c, d[0]);
        this.cur = mod(r + d[0], n) * n + mod(c + d[1], n);
        return true;
      }
      return this.cursorKey(e);
    }
    doShift(kind, i, d, fromDrag) {
      if (this.solved || mod(d, this.n) === 0) { this.render(); return; }
      const before = this.arr.slice();
      kind === "row" ? this.shiftRow(i, d) : this.shiftCol(i, d);
      Sound.tick();
      if (!fromDrag) this.arr.forEach((h, pos) => {
        const old = before.indexOf(h), n = this.n;
        const jumped = kind === "row" ? Math.abs((old % n) - (pos % n)) > 1 : Math.abs(Math.floor(old / n) - Math.floor(pos / n)) > 1;
        if (jumped) {
          const el = this.tiles[h]; el.classList.add("nojump");
          requestAnimationFrame(() => requestAnimationFrame(() => el.classList.remove("nojump")));
        }
      });
      this.render(); this.move(); this.checkWin();
    }
    /** Drag a row/column; tiles crossing an edge get a ghost copy on the opposite edge, so the wrap looks seamless. */
    bindDrag() {
      const b = this.board; let st = null;
      b.addEventListener("pointerdown", (e) => {
        if (this.solved) return;
        const r = b.getBoundingClientRect(), t = r.width / this.n;
        st = { x: e.clientX, y: e.clientY, row: Math.floor((e.clientY - r.top) / t), col: Math.floor((e.clientX - r.left) / t), t, axis: null, ghosts: [] };
        b.setPointerCapture(e.pointerId);
      });
      b.addEventListener("pointermove", (e) => {
        if (!st) return;
        const dx = e.clientX - st.x, dy = e.clientY - st.y;
        if (!st.axis && Math.hypot(dx, dy) > 8) {
          st.axis = Math.abs(dx) > Math.abs(dy) ? "row" : "col";
          for (let k = 0; k < this.n; k++) {
            const pos = st.axis === "row" ? st.row * this.n + k : k * this.n + st.col;
            const g = this.tiles[this.arr[pos]].cloneNode(true);
            g.classList.add("ghost", "dragging"); g.style.display = "none";
            b.insertBefore(g, this.cursor); st.ghosts.push(g);
          }
        }
        if (!st.axis) return;
        const n = this.n, W = st.t * n, off = st.axis === "row" ? dx : dy, prop = st.axis === "row" ? "left" : "top";
        for (let k = 0; k < n; k++) {
          const pos = st.axis === "row" ? st.row * n + k : k * n + st.col;
          const el = this.tiles[this.arr[pos]], g = st.ghosts[k];
          const v = mod(k * st.t + off, W); // 0..W; tile spans [v, v+t)
          el.classList.add("dragging");
          el.style[prop] = (v / W) * 100 + "%";
          if (v > W - st.t) { g.style.display = ""; g.style[prop] = ((v - W) / W) * 100 + "%"; } else g.style.display = "none";
        }
      });
      const end = (e) => {
        if (!st) return;
        const s = st; st = null;
        s.ghosts.forEach((g) => g.remove());
        this.tiles.forEach((el) => el.classList.remove("dragging"));
        if (!s.axis) { this.render(); return; }
        const off = s.axis === "row" ? e.clientX - s.x : e.clientY - s.y;
        const k = Math.round(off / s.t);
        // tiles already sit near their final spots; snap without a cross-board animation
        this.tiles.forEach((el) => el.classList.add("nojump"));
        this.doShift(s.axis, s.axis === "row" ? s.row : s.col, k, true);
        requestAnimationFrame(() => requestAnimationFrame(() => this.tiles.forEach((el) => el.classList.remove("nojump"))));
      };
      b.addEventListener("pointerup", end);
      b.addEventListener("pointercancel", end);
    }
    render() {
      this.arr.forEach((h, pos) => {
        this.placeAt(this.tiles[h], pos);
        this.tiles[h].classList.toggle("home", h === pos);
      });
    }
    isSolved() { return this.arr.every((h, i) => h === i); }
  }

  /* ---------------- Mirror Veil (lights-out on an image) ---------------- */
  class Flip extends Grid {
    constructor(...a) {
      super(...a);
      const N = this.N;
      this.st = new Array(N).fill(0);
      const k = this.p.scramble || 5;
      do {
        this.st.fill(0);
        const picks = new Set();
        while (picks.size < Math.min(k, N)) picks.add(rand(N));
        picks.forEach((p) => this.toggle(p));
      } while (this.isSolved());
      for (let h = 0; h < N; h++) {
        const el = this.makeTile(h); this.placeAt(el, h);
        el.addEventListener("pointerdown", (ev) => { ev.preventDefault(); this.activate(h); });
      }
      this.computePar(); this.render();
    }
    /** Exact minimum presses: solve A·x = state over GF(2), then search the null space for the lightest solution. Par is 2× the optimum. */
    computePar() {
      this.optimal = Flip.minPresses(this.n, this.st);
      this.par = Math.max(2, this.optimal * 2);
    }
    static minPresses(n, state) {
      const N = n * n, rows = [];
      for (let p = 0; p < N; p++) { // row p: which presses affect cell p, plus the rhs bit
        const r = new Array(N + 1).fill(0), pr = Math.floor(p / n), pc = p % n;
        [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { const rr = pr + a, cc = pc + b; if (rr >= 0 && cc >= 0 && rr < n && cc < n) r[rr * n + cc] = 1; });
        r[N] = state[p]; rows.push(r);
      }
      const pivCol = []; let row = 0;
      for (let col = 0; col < N && row < N; col++) {
        let pr = -1; for (let i = row; i < N; i++) if (rows[i][col]) { pr = i; break; }
        if (pr < 0) continue;
        [rows[row], rows[pr]] = [rows[pr], rows[row]];
        for (let i = 0; i < N; i++) if (i !== row && rows[i][col]) for (let j = col; j <= N; j++) rows[i][j] ^= rows[row][j];
        pivCol.push(col); row++;
      }
      for (let i = row; i < N; i++) if (rows[i][N]) return Infinity; // unsolvable (never happens: scrambles use legal presses)
      const free = []; for (let c = 0; c < N; c++) if (!pivCol.includes(c)) free.push(c);
      let best = Infinity;
      for (let mask = 0; mask < 1 << free.length; mask++) {
        const x = new Array(N).fill(0);
        free.forEach((c, i) => { x[c] = (mask >> i) & 1; });
        pivCol.forEach((c, r) => { let v = rows[r][N]; free.forEach((f) => { if (rows[r][f]) v ^= x[f]; }); x[c] = v; });
        best = Math.min(best, x.reduce((a, b) => a + b, 0));
      }
      return best;
    }
    activate(h) {
      if (this.solved) return;
      this.toggle(h); Sound.tick(); this.render(); this.move(); this.checkWin();
    }
    toggle(p) {
      const n = this.n, r = Math.floor(p / n), c = p % n;
      [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
        const rr = r + dr, cc = c + dc;
        if (rr >= 0 && cc >= 0 && rr < n && cc < n) this.st[rr * n + cc] ^= 1;
      });
    }
    render() { this.tiles.forEach((el, h) => el.classList.toggle("veiled", !!this.st[h])); }
    isSolved() { return this.st.every((v) => !v); }
  }

  /* ---------------- Whirlpool (2x2 rotations) ---------------- */
  class Whirl extends Grid {
    constructor(...a) {
      super(...a);
      const n = this.n, N = this.N;
      this.arr = [...Array(N).keys()];
      const k = this.p.scramble || 15;
      for (let i = 0; i < k || this.isSolved(); i++) this.rotate(rand(n - 1), rand(n - 1), Math.random() < 0.5 ? 1 : -1);
      for (let h = 0; h < N; h++) this.makeTile(h);
      for (let r = 0; r < n - 1; r++) for (let c = 0; c < n - 1; c++) {
        const b = document.createElement("button");
        b.className = "pivot"; b.setAttribute("aria-label", `Whirl ${r + 1},${c + 1}`); b.tabIndex = -1;
        b.style.left = ((c + 1) * 100) / n + "%"; b.style.top = ((r + 1) * 100) / n + "%";
        b.addEventListener("pointerdown", (ev) => {
          ev.preventDefault(); ev.stopPropagation();
          this.activate(r * (n - 1) + c, ev.button === 2 || ev.shiftKey);
        });
        this.board.appendChild(b);
      }
      this.computePar(); this.render();
    }
    /** The scramble length is an upper bound on the optimum; par allows 2×. */
    computePar() { this.par = Math.ceil((this.p.scramble || 15) * 2); }
    /** The cursor moves over pivots ((n−1)×(n−1)); Enter whirls clockwise, Shift+Enter counter-clockwise. */
    onKey(e) {
      if (!e.shiftKey && this.cursorKey(e, this.n - 1)) return true;
      if (e.key === "Enter" || e.key === " ") { this.activate(this.cur, e.shiftKey); return true; }
      return false;
    }
    showCursor() {
      const n = this.n, m = n - 1, s = this.cursor.style;
      s.width = s.height = 200 / n + "%";
      s.left = (this.cur % m) * (100 / n) + "%"; s.top = Math.floor(this.cur / m) * (100 / n) + "%";
    }
    activate(pivot, rev) {
      if (this.solved) return;
      const m = this.n - 1, d = rev || this.dirCCW ? -1 : 1;
      this.rotate(Math.floor(pivot / m), pivot % m, d); Sound.tick(); this.render(); this.move(); this.checkWin();
    }
    rotate(r, c, d) {
      const n = this.n, a = r * n + c, b = a + 1, e = a + n + 1, f = a + n;
      const A = this.arr;
      if (d > 0) [A[a], A[b], A[e], A[f]] = [A[f], A[a], A[b], A[e]];
      else [A[a], A[b], A[e], A[f]] = [A[b], A[e], A[f], A[a]];
    }
    render() {
      this.arr.forEach((h, pos) => { this.placeAt(this.tiles[h], pos); this.tiles[h].classList.toggle("home", h === pos); });
    }
    isSolved() { return this.arr.every((h, i) => h === i); }
  }

  /* ---------------- Orrery Rings / Stepped Seal (canvas) ---------------- */
  class Rings extends Base {
    constructor(host, src, params, cb, square) {
      super(host, src, params, cb);
      this.square = !!square;
      this.L = this.p.layers || 3;
      this.steps = this.square ? 4 : this.p.steps || 8;
      this.linked = !!this.p.linked;
      this.off = new Array(this.L + 1).fill(0);
      this.target = new Array(this.L + 1).fill(0);
      this.disp = new Array(this.L + 1).fill(0);
      const k = this.p.scramble || 10;
      for (let i = 0; i < k || this.isSolved(); i++) this.turnRing(1 + rand(this.L), Math.random() < 0.5 ? 1 : -1);
      this.disp = this.target.slice();
      this.hover = -1; this.kRing = this.L;
      this.board = document.createElement("div");
      this.board.className = "board rings" + (this.square ? " square" : "");
      this.board.setAttribute("role", "application"); this.board.setAttribute("aria-label", "Ring puzzle");
      this.canvas = document.createElement("canvas");
      this.board.appendChild(this.canvas);
      host.appendChild(this.board);
      this.img = new Image();
      this.img.onload = () => this.draw();
      this.img.src = src;
      this.ro = new ResizeObserver(() => this.fit());
      this.ro.observe(this.board);
      const c = this.canvas;
      c.addEventListener("contextmenu", (e) => e.preventDefault());
      c.addEventListener("pointerdown", (e) => {
        e.preventDefault(); if (this.solved) return;
        const i = this.ringAt(e); if (i < 1) return;
        this.player(i, e.button === 2 || e.shiftKey || this.dirCCW ? -1 : 1);
      });
      c.addEventListener("pointermove", (e) => { const i = this.ringAt(e); if (i !== this.hover) { this.hover = i; this.draw(); } });
      c.addEventListener("pointerleave", () => { this.hover = -1; this.draw(); });
      c.addEventListener("wheel", (e) => {
        if (this.solved) return;
        const i = this.ringAt(e); if (i < 1) return;
        e.preventDefault();
        const now = performance.now(); if (now - (this.lastWheel || 0) < 140) return; this.lastWheel = now;
        this.player(i, e.deltaY > 0 ? 1 : -1);
      }, { passive: false });
      this.computePar();
    }
    /**
     * Exact optimum. Unlinked: Σ min(o, S−o). Linked: turning ring i by x moves ring i+1 by −x, so the
     * needed turns are unique mod S (x₁ = −o₁, xᵢ = xᵢ₋₁ − oᵢ); cost Σ min(x, S−x).
     */
    computePar() {
      const S = this.steps, c = (x) => Math.min(mod(x, S), S - mod(x, S));
      let opt = 0;
      if (!this.linked) for (let i = 1; i <= this.L; i++) opt += c(this.off[i]);
      else { let x = 0; for (let i = 1; i <= this.L; i++) { x = i === 1 ? -this.off[1] : x - this.off[i]; opt += c(x); } }
      this.optimal = opt;
      this.par = Math.ceil(opt * (this.linked ? 1.8 : 1.3)) + 1;
    }
    player(i, d) { if (this.solved) return; this.turnRing(i, d); Sound.tick(); this.move(); this.anim(); }
    /** Up/Down select a ring (highlighted), Left/Right turn it counter-clockwise/clockwise, Enter turns it clockwise. */
    onKey(e) {
      if (e.key === "ArrowUp") this.kRing = Math.min(this.L, this.kRing + 1);
      else if (e.key === "ArrowDown") this.kRing = Math.max(1, this.kRing - 1);
      else if (e.key === "ArrowLeft") this.player(this.kRing, -1);
      else if (e.key === "ArrowRight" || e.key === "Enter" || e.key === " ") this.player(this.kRing, e.shiftKey || this.dirCCW ? -1 : 1);
      else return false;
      this.hover = this.kRing; this.draw();
      return true;
    }
    turnRing(i, d) {
      const S = this.steps;
      this.off[i] = mod(this.off[i] + d, S); this.target[i] += d;
      if (this.linked && i < this.L) { this.off[i + 1] = mod(this.off[i + 1] - d, S); this.target[i + 1] -= d; }
    }
    fit() {
      const r = this.board.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
      this.size = r.width;
      this.canvas.width = Math.round(r.width * dpr); this.canvas.height = Math.round(r.width * dpr);
      this.canvas.style.width = this.canvas.style.height = r.width + "px";
      this.dpr = dpr; this.draw();
    }
    ringAt(e) {
      const r = this.canvas.getBoundingClientRect();
      const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      const R = r.width / 2, d = this.square ? Math.max(Math.abs(x), Math.abs(y)) : Math.hypot(x, y);
      if (d > R) return -1;
      return Math.min(this.L, Math.floor((d / R) * (this.L + 1)));
    }
    anim() {
      if (this.raf) return;
      const tick = () => {
        let moving = false;
        for (let i = 0; i <= this.L; i++) {
          const t = this.target[i], dd = t - this.disp[i];
          if (Math.abs(dd) > 0.002) { this.disp[i] += dd * 0.22; moving = true; } else this.disp[i] = t;
        }
        this.draw();
        if (moving) this.raf = requestAnimationFrame(tick);
        else { this.raf = null; this.checkWin(); }
      };
      this.raf = requestAnimationFrame(tick);
    }
    path(ctx, R) {
      if (this.square) ctx.rect(-R, -R, 2 * R, 2 * R);
      else { ctx.moveTo(R, 0); ctx.arc(0, 0, R, 0, Math.PI * 2); }
    }
    draw() {
      const ctx = this.canvas.getContext("2d"); if (!ctx || !this.size) return;
      const W = this.canvas.width, R = W / 2, L = this.L, stepA = (Math.PI * 2) / this.steps;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, W);
      ctx.translate(R, R);
      if (!this.img.complete || !this.img.naturalWidth) return;
      for (let i = L; i >= 0; i--) {
        const ro = (R * (i + 1)) / (L + 1), ri = (R * i) / (L + 1);
        ctx.save();
        ctx.beginPath(); this.path(ctx, ro); if (i > 0) this.path(ctx, ri);
        ctx.clip("evenodd");
        ctx.rotate(this.disp[i] * stepA);
        ctx.drawImage(this.img, -R, -R, W, W);
        ctx.restore();
      }
      const gold = getComputedStyle(document.documentElement).getPropertyValue("--gold").trim() || "#d9b45a";
      for (let i = 1; i <= L + 1; i++) {
        const rr = (R * i) / (L + 1) - (i === L + 1 ? 1.5 * this.dpr : 0);
        ctx.beginPath(); this.path(ctx, rr);
        ctx.lineWidth = (i === L + 1 ? 3 : 1.6) * this.dpr;
        ctx.strokeStyle = this.solved ? "rgba(255,230,160,.0)" : gold;
        ctx.globalAlpha = 0.85; ctx.stroke(); ctx.globalAlpha = 1;
      }
      if (this.hover > 0 && !this.solved) {
        const ro = (R * (this.hover + 1)) / (L + 1), ri = (R * this.hover) / (L + 1);
        ctx.beginPath(); this.path(ctx, ro); this.path(ctx, ri);
        ctx.fillStyle = "rgba(255,240,200,.10)"; ctx.fill("evenodd");
      }
    }
    isSolved() { return this.off.every((o) => o === 0); }
    setImage(src) { this.src = src; const im = new Image(); im.onload = () => { if (this.src === src) { this.img = im; this.draw(); } }; im.src = src; }
    checkWin() { super.checkWin(); if (this.solved) this.draw(); }
    destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); super.destroy(); }
  }

  /* ---------------- factory + helpers ---------------- */
  const KEYS = {
    slide: "Arrows slide a stone into the gap · Shift+arrows move the cursor · Enter slides from the cursor",
    swap: "Arrows move · Enter picks / swaps · Esc cancels",
    swapturn: "Arrows move · Enter picks / swaps · R turns",
    turn: "Arrows move · Enter turns · Shift+Enter turns back",
    shift: "Arrows move · Shift+arrows shift the row / column",
    flip: "Arrows move · Enter flips",
    whirl: "Arrows choose a pivot · Enter whirls · Shift+Enter whirls back",
    rings: "Up/Down choose a ring · Left/Right turn it",
    ziggurat: "Up/Down choose a terrace · Left/Right turn it",
  };
  window.Puzzles = {
    create(type, host, src, params, cb) {
      switch (type) {
        case "slide": return new Slide(host, src, params, cb);
        case "swap": return new Swap(host, src, params, cb, false);
        case "swapturn": return new Swap(host, src, params, cb, true);
        case "turn": return new Turn(host, src, params, cb);
        case "shift": return new Shift(host, src, params, cb);
        case "flip": return new Flip(host, src, params, cb);
        case "whirl": return new Whirl(host, src, params, cb);
        case "rings": return new Rings(host, src, params, cb, false);
        case "ziggurat": return new Rings(host, src, params, cb, true);
      }
      throw new Error("Unknown puzzle type " + type);
    },
    hasDirection(type) { return ["turn", "whirl", "rings", "ziggurat"].includes(type); },
    keyHelp(type) { return KEYS[type] || ""; },
    /** Par for a live game instance (computed from its actual scramble). */
    par(game) { return game ? game.par : 0; },
    _Flip: Flip, // exposed for tests (pure solver, not a debug backdoor)
  };
})();

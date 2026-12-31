// Finn: a jointed wooden mannequin. Every pose is a set of targets (hands, feet, hips, chest); two-bone IK does the rest.
import { T, V3, clamp, lerp, sst, damp, PI, TAU, wrap } from './engine.js';
const UA = .30, FA = .26, TH = .43, SH = .38;
const N = ['py', 'px', 'pz', 'prx', 'pry', 'prz', 'crx', 'cry', 'crz', 'hrx', 'hry', 'hrz', 'lx', 'ly', 'lz', 'rx', 'ry', 'rz', 'flx', 'fly', 'flz', 'frx', 'fry', 'frz', 'flp', 'frp', 'kl', 'kr', 'el', 'er', 'ly2', 'ry2'];
export const base = () => ({ py: .93, px: 0, pz: 0, prx: 0, pry: 0, prz: 0, crx: 0, cry: 0, crz: 0, hrx: 0, hry: 0, hrz: 0, lx: -.27, ly: .90, lz: .06, rx: .27, ry: .90, rz: .06, flx: -.10, fly: .09, flz: 0, frx: .10, fry: .09, frz: 0, flp: 0, frp: 0, kl: 0, kr: 0, el: 0, er: 0, ly2: 0, ry2: 0 });
const P = (o) => Object.assign(base(), o), s = Math.sin, c = Math.cos;
// note: hero faces +z, so his left hand is at +x; "l" here is screen-left seen from behind (+x), kept consistent through mirroring
export const pose = {
  idle(t) { const b = s(t * 1.7) * .008; return P({ py: .92 + b, crx: .03 + b, crz: s(t * .6) * .015, prz: -.03, hry: s(t * .45) * .35 * sst(.2, .8, s(t * .23)), ly: .91 + b * 2, ry: .91 + b * 2, lx: -.25, rx: .25, flx: -.13, frx: .12, flz: -.04, frz: .06 }) },
  run(p, v) { // v 0..1 walk to sprint
    const k = lerp(.24, .52, v), h = lerp(.10, .34, v), f = q => { const a = q % TAU, st = c(a), sw = Math.max(0, s(a)); return [st * k - .04 * v, .09 + sw * h * (st < 0 ? 1.25 : .7), lerp(.5, 1.15, v) * (s(a) > 0 ? (st < 0 ? .9 : -.25) : (st < -.3 ? .5 : -.05))] }, L = f(p), Rr = f(p + PI), sw = s(p + PI / 2);
    return P({ py: .90 - .035 * v + Math.abs(s(p)) * -.0 + c(p * 2) * -.028 * (.4 + v), pz: .02, prx: .10 * v, pry: -sw * .22 * v, prz: s(p) * .05, crx: .07 + .26 * v, cry: sw * .34 * (.5 + v * .5), crz: s(p) * .03, hrx: -.18 * v, hry: -sw * .1 * v, lx: -.25 - .03 * v, ly: lerp(.95, 1.10, v) + sw * -.13 * v, lz: -sw * lerp(.18, .36, v) + .12 * v, rx: .25 + .03 * v, ry: lerp(.95, 1.10, v) + sw * .13 * v, rz: sw * lerp(.18, .36, v) + .12 * v, flx: -.085, frx: .085, flz: L[0], fly: L[1], flp: L[2], frz: Rr[0], fry: Rr[1], frp: Rr[2] })
  },
  air(vy, side) { const u = sst(-6, 8, vy); return P({ py: .95, prx: .12, crx: lerp(-.06, .22, u), cry: side * .2, lx: -.36, rx: .36, ly: lerp(1.35, 1.72, u), ry: lerp(1.30, 1.55, u), lz: lerp(.18, .32, u), rz: lerp(.10, .28, u), flz: side * .30 + .02, frz: -side * .34 + .02, fly: side > 0 ? .34 : .16, fry: side > 0 ? .14 : .34, flp: .5, frp: .5, hrx: .05 }) },
  land() { return P({ py: .62, prx: .25, crx: .40, hrx: -.4, lx: -.34, rx: .34, ly: .50, ry: .62, lz: .28, rz: .22, flx: -.17, frx: .17, flz: .16, frz: -.16, frp: .4 }) },
  roll(t) { const a = t * TAU; return P({ py: .42, prx: a, crx: .9, hrx: .6, lx: -.18, rx: .18, ly: .35, ry: .35, lz: .3, rz: .3, flx: -.1, frx: .1, fly: .3, fry: .3, flz: .1, frz: .1 }) },
  hang(t, mv, ph) { const r = s(ph) * mv; return P({ py: .86 + Math.abs(r) * .03, pz: .04, prx: -.10, prz: r * .10, crx: .05, crz: -r * .10, hrx: -.28, hry: mv * .5, lx: -.23 - Math.max(0, r) * .10 * 1, ly: 1.90, lz: .43, rx: .23 + Math.max(0, -r) * .10, ry: 1.90, rz: .43, flx: -.14 - .05 * r, frx: .14 - .05 * r, fly: .36 + s(ph + 1) * .07 * Math.abs(mv) + s(t * 1.3) * .008, fry: .24 - s(ph + 1) * .07 * Math.abs(mv), flz: .33, frz: .33, flp: -.5, frp: -.5, el: -.4, er: -.4 }) },
  hop(k) { const a = s(k * PI); return P({ py: .93, crx: -.10, hrx: -.4, lx: -.22, rx: .22, ly: lerp(1.5, 1.95, k), ry: lerp(1.5, 1.95, k), lz: .36, rz: .36, flx: -.12, frx: .12, fly: .12 + a * .1, fry: .3 * a + .1, flz: .15, frz: -.05, flp: .8, frp: .6 }) },
  rope(t, sw) { return P({ py: 1.0, prx: sw * .5, crx: -sw * .25, lx: -.05, ly: 1.98, lz: .02, rx: .05, ry: 1.80, rz: .02, flx: -.07, frx: .07, fly: .22, fry: .16, flz: .10 + sw * .30, frz: .02 + sw * .34, flp: .6, frp: .6, hrx: -.1, el: .3, er: .3 }) },
  zip(t) { return P({ py: 1.0, prx: -.5, crx: .1, lx: -.18, ly: 2.02, lz: .10, rx: .18, ry: 2.02, rz: .10, flx: -.1, frx: .1, fly: .30 + s(t * 7) * .03, fry: .22 + s(t * 7 + 1) * .03, flz: .42, frz: .28, flp: .4, frp: .4, hrx: -.05 }) },
  push(p, m) { const k = .28 * m, f = q => [c(q) * k - .30, .09 + Math.max(0, s(q)) * .10 * m]; const L = f(p), Rr = f(p + PI); return P({ py: .74, pz: -.10, prx: .45, crx: .50, hrx: -.55, lx: -.22, ly: 1.12, lz: .60, rx: .22, ry: 1.12, rz: .60, flz: L[0], fly: L[1], frz: Rr[0], fry: Rr[1], flp: .4, frp: .4 }) },
  car(st, t) { return P({ py: .40, pz: 0, prx: -.25, crx: .10 + s(t * 31) * .006, crz: -st * .10, hry: -st * .25, hrx: .08, lx: -.20 * c(st), ly: .72 + .20 * s(st), lz: .40, rx: .20 * c(st), ry: .72 - .20 * s(st), rz: .40, flx: -.13, frx: .13, fly: .20, fry: .20, flz: .78, frz: .82, flp: -.6, frp: -.6 }) },
  ski(st, air, t) { return P({ py: 1.12 + air * .18, pz: -.35 - air * .05, prx: .30, crx: .32 - air * .15, crz: -st * .18, prz: -st * .10, hrx: -.38, hry: -st * .3, lx: -.38, ly: 1.36, lz: .42, rx: .38, ry: 1.36, rz: .42, flx: -.36, frx: .36, fly: .55, fry: .55, flz: -.12, frz: -.12, el: .5, er: .5 }) },
  board(lean, air, t, grab) { const cr = lerp(.70, .82, air) - Math.abs(lean) * .10; return P({ py: cr - grab * .20, pz: lean * -.10, prx: .20 + lean * .1, prz: .0, crx: .30 - lean * .22 + grab * .3, cry: -.55, hry: -.85, hrx: -.15, lx: -.55 + grab * .3, ly: lerp(1.12, 1.45, air) - lean * .12 - grab * .3, lz: .10, rx: lerp(.50, .15, grab), ry: lerp(1.10, 1.40, air) + lean * .12 - grab * .95, rz: lerp(-.05, .18, grab), flx: -.36, frx: .36, fly: .15, fry: .15, flz: .0, frz: .0, kl: -.35, kr: .35 }) },
  aim(p, pull) { return P({ py: .88, pry: -.7, cry: -.35, hry: 1.0, prx: .02, crx: .02, lx: -.10, ly: 1.42, lz: .52, rx: .16, ry: 1.40, rz: lerp(.42, .10, pull), flx: -.12, frx: .16, flz: .20, frz: -.18 }) },
  turn(k) { return P({ py: .88, prx: .12, crx: .22, hrx: -.1, lx: -.20 + s(k) * .1, ly: 1.12 + c(k) * .1, lz: .44, rx: .20 + s(k) * .1, ry: 1.12 - c(k) * .1, rz: .44 }) },
  reach() { return P({ py: .93, crx: -.04, lx: -.24, rx: .20, ry: 1.72, rz: .36, hrx: -.3 }) },
  cheer(t) { return P({ py: .90 + Math.abs(s(t * 5)) * .05, crx: -.12, lx: -.34, rx: .34, ly: 1.92 + s(t * 10) * .05, ry: 1.92 + c(t * 10) * .05, lz: .05, rz: .05, hrx: -.25 }) },
  hurt() { return P({ py: .86, crx: -.35, hrx: .3, lx: -.5, rx: .5, ly: 1.3, ry: 1.2, lz: .1, rz: .2, flz: .2, frz: -.2 }) }
};
const UP = V3(0, 1, 0), Yd = V3(0, -1, 0), vA = V3(), vB = V3(), vC = V3(), vD = V3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), E = new T.Euler(), M = new T.Matrix4();
function along(o, from, to, hint) { // local -y runs from a to b, local +z leans toward the hint
  vA.subVectors(from, to).normalize(); vC.copy(hint).addScaledVector(vA, -hint.dot(vA)).normalize(); vD.crossVectors(vA, vC); M.makeBasis(vD, vA, vC); o.quaternion.setFromRotationMatrix(M); o.position.copy(from)
}
function ik(a, t, l1, l2, pole, out) { // middle joint
  const d = vA.subVectors(t, a); let L = d.length(); const mx = (l1 + l2) * .999; if (L > mx) { t.copy(a).addScaledVector(d, mx / L); d.subVectors(t, a); L = mx } if (L < .06) { d.y -= .06; L = .06 } d.divideScalar(L);
  const x = clamp((l1 * l1 - l2 * l2 + L * L) / (2 * L), -l1, l1), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)); vB.copy(pole).addScaledVector(d, -pole.dot(d)).normalize(); return out.copy(a).addScaledVector(d, x).addScaledVector(vB, h)
}
function skinned(c, n) { // the packed mesh, unpacked, with its bone weights read back out of the second uv
  const s = c.geometry; if (s.userData.sk) return s.userData.sk; const g = new T.BufferGeometry(), p = s.attributes.position, w = s.attributes.uv1, N = p.count, P = new Float32Array(N * 3), I = new Uint16Array(N * 4), W = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const x = P[i * 3] = p.getX(i) * c.scale.x + c.position.x; P[i * 3 + 1] = p.getY(i) * c.scale.x + c.position.y; P[i * 3 + 2] = p.getZ(i) * c.scale.x + c.position.z; const a = w.getX(i), b = w.getY(i), r = x > 0 ? 1 : 0, k = i * 4; if (n === 'pants') { I.set([0, 5 + r, 7 + r, 0], k); W.set([1 - a, a * (1 - b), a * b, 0], k) } else { const t = a * 2, q = t < 1 ? 0 : 1, f = t - q; I.set([q, q + 1, 3 + r, 0], k); W.set([(1 - f) * (1 - b), f * (1 - b), b, 0], k) } }
  g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', s.attributes.normal); g.setAttribute('uv', s.attributes.uv); g.setAttribute('color', s.attributes.color); g.setAttribute('skinIndex', new T.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new T.BufferAttribute(W, 4)); g.setIndex(s.index); return s.userData.sk = g
}
export class Hero {
  constructor(D) {
    this.g = new T.Group(); this.body = new T.Group(); this.g.add(this.body); const cp = (g, n) => D[n] && D[n].children.forEach(c => { const k = new T.Mesh(c.geometry, c.material); k.name = c.name; k.position.copy(c.position); k.scale.copy(c.scale); k.receiveShadow = true; k.castShadow = !/brass|eye/.test(c.name) && !(c.name === 'linen' && /foot|farm|bag/.test(n)); g.add(k) }), m = (...ns) => { const g = new T.Group(); ns.forEach(n => cp(g, n)); if (D['old_' + ns[0]]) { g.old = new T.Group(); cp(g.old, 'old_' + ns[0]); g.old.visible = false; g.add(g.old) } this.body.add(g); return g };
    for (const n of ['pelvis', 'belly', 'chest', 'bag']) this[n] = m(n); this.scarf = new T.Group(); cp(this.scarf, 'scarf'); this.chest.add(this.scarf); this.head = m('head', 'eyes', 'hair'); this.A = [0, 1].map(() => [m('uarm'), m('farm'), m('hand')]); this.A[0][2].scale.x = -1; this.L = [0, 1].map(() => [m('thigh'), m('shin'), m('foot')]); this.sling = m('sling'); this.sling.visible = false;
    { // the clothes bend with him: shirt and straps over hips, waist, chest and upper arms; trousers over hips, thighs and shins
      const at = (p, a) => { const M4 = new T.Matrix4(); if (a) { const u = V3(...a).negate().normalize(), c = V3(0, 0, 1); M4.makeBasis(V3().crossVectors(u, c), u, c) } return M4.setPosition(...p).invert() }, A = 40 * PI / 180, G = 5 * PI / 180, sA = Math.sin(A), cA = Math.cos(A), sG = Math.sin(G), cG = Math.cos(G), B = [this.pelvis, this.belly, this.chest, this.A[0][0], this.A[1][0], this.L[0][0], this.L[1][0], this.L[0][1], this.L[1][1]];
      const inv = [at([0, .93, 0]), at([0, 1.03, 0]), at([0, 1.22, 0]), at([-.205, 1.395, 0], [-sA, -cA, 0]), at([.205, 1.395, 0], [sA, -cA, 0]), at([-.085, .90, 0], [-sG, -cG, 0]), at([.085, .90, 0], [sG, -cG, 0]), at([-.085 - sG * TH, .90 - cG * TH, 0], [-sG, -cG, 0]), at([.085 + sG * TH, .90 - cG * TH, 0], [sG, -cG, 0])], sk = new T.Skeleton(B, inv);
      this.skins = {}; for (const n of ['shirt', 'strap', 'belt', 'pants']) { const L = this.skins[n] = []; for (const c of D['sk_' + n].children) { const k = new T.SkinnedMesh(skinned(c, n), c.material); k.name = c.name; k.receiveShadow = true; k.castShadow = /linen|twill/.test(c.name) && n !== 'strap' && n !== 'belt'; k.frustumCulled = false; this.body.add(k); k.bind(sk, new T.Matrix4()); L.push(k) } }
    }
    this.p = base(); this.t = base(); this.k = 14; this.sq = 0; this.bagA = 0; this.bagV = 0; this.wh = [null, null]; this.hw = 0
  }
  set(p, k = 14) { this.t = p; this.k = k }
  snap(p) { this.t = p; Object.assign(this.p, p) }
  shatter(v, floor) { // a wooden man comes apart at the pegs
    if (this.bits) return; this.whole(false); this.g.updateMatrixWorld(true); const root = this.g.parent; this.bits = this.body.children.filter(o => o.visible && !o.isSkinnedMesh).map(o => { const h = { o, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), y0: 0 }; root.attach(o); const c = o.position, a = Math.random() * TAU, k = 2 + Math.random() * 3.4; h.v = new T.Vector3(v.x * .55 + Math.sin(a) * k, Math.max(0, v.y * .3) + 4 + Math.random() * 5, v.z * .55 + Math.cos(a) * k); h.w = new T.Vector3(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(22); h.f = floor; return h })
  }
  whole(v) { for (const n in this.skins) this.skins[n].forEach(k => { if (k.off) return; k.visible = v }); this.body.children.forEach(o => { if (o.old) o.old.visible = !v }) }
  mend() { if (!this.bits) return; this.whole(true); for (const b of this.bits) { this.body.add(b.o); b.o.position.copy(b.p); b.o.quaternion.copy(b.q); b.o.scale.copy(b.s) } this.bits = null }
  tumble(dt) { for (const b of this.bits) { const p = b.o.position; b.v.y -= 24 * dt; p.addScaledVector(b.v, dt); const y = b.f(p.x, p.y, p.z) + .16; if (p.y < y) { p.y = y; if (b.v.y < -2) { b.v.y *= -.38; b.w.multiplyScalar(.7) } else b.v.y = 0; const k = Math.exp(-3.2 * dt); b.v.x *= k; b.v.z *= k; b.w.multiplyScalar(Math.exp(-5 * dt)) } const w = b.w.length(); if (w > .01) b.o.quaternion.premultiply(new T.Quaternion().setFromAxisAngle(b.w.clone().divideScalar(w), w * dt)) } }
  update(dt, acc = 0) {
    if (this.bits) return this.tumble(dt);
    const p = this.p, t = this.t, k = 1 - Math.exp(-this.k * dt); for (const n of N) { if (n === 'prx' && Math.abs(t[n] - p[n]) > PI) p[n] += t[n] > p[n] ? TAU : -TAU; p[n] += (t[n] - p[n]) * k } this.sq = damp(this.sq, 0, 9, dt);
    const y = p.py - this.sq * .26; this.pelvis.position.set(p.px, y, p.pz); E.set(p.prx, p.pry, p.prz, 'YXZ'); this.pelvis.quaternion.setFromEuler(E);
    const qp = this.pelvis.quaternion, sp = V3(0, .10, 0).applyQuaternion(qp).add(this.pelvis.position); this.belly.position.copy(sp); E.set(p.prx + p.crx * .5, (p.pry + p.cry) * .5, p.prz + p.crz * .5, 'YXZ'); this.belly.quaternion.setFromEuler(E);
    this.chest.position.copy(V3(0, .19, 0).applyQuaternion(this.belly.quaternion).add(sp)); E.set(p.prx + p.crx, p.pry + p.cry, p.prz + p.crz, 'YXZ'); this.chest.quaternion.setFromEuler(E); const qc = this.chest.quaternion, cp = this.chest.position;
    this.head.position.copy(V3(0, .345, .008).applyQuaternion(qc).add(cp)); E.set(p.prx * .35 + p.crx * .35 + p.hrx, p.pry + p.cry + p.hry, (p.prz + p.crz) * .4 + p.hrz, 'YXZ'); this.head.quaternion.setFromEuler(E);
    this.bagV += (-this.bagA * 90 - this.bagV * 7 + acc * 6) * dt; this.bagA = clamp(this.bagA + this.bagV * dt, -.8, .8); this.bag.position.copy(V3(-.150, -.025, -.118).applyQuaternion(qp).add(this.pelvis.position)); E.set(p.prx * .4 + this.bagA * .6, p.pry + .95, -.05 - Math.max(0, this.kick || 0) * .7, 'YXZ'); this.bag.quaternion.setFromEuler(E);
    const fw = V3(0, 0, 1).applyQuaternion(qc), hw = this.hw;
    for (const i of [0, 1]) { // arms; i=0 is the one at -x
      const sg = i ? 1 : -1, sh = V3(sg * .205, .175, 0).applyQuaternion(qc).add(cp), h = i ? V3(p.rx, p.ry, p.rz) : V3(p.lx, p.ly, p.lz); if (this.wh[i] && hw > 0) h.lerp(this.wh[i], hw); const e = i ? p.er : p.el; const pole = V3(sg * (.55 + e), -.7, -.75).applyQuaternion(qc), el = ik(sh, h, UA, FA, pole, V3()), [u, f, d] = this.A[i];
      along(u, sh, el, fw); along(f, el, h, fw); d.position.copy(h); d.quaternion.copy(f.quaternion).multiply(q1.setFromAxisAngle(UP, -sg * PI / 2 * sst(-.25, .55, (el.y - h.y) / FA))) // palms turn in when the arm hangs, forward when it reaches up
    }
    for (const i of [0, 1]) { const sg = i ? 1 : -1, hp = V3(sg * .085, -.03, 0).applyQuaternion(qp).add(this.pelvis.position), f = i ? V3(p.frx, p.fry, p.frz) : V3(p.flx, p.fly, p.flz), kn = V3((i ? p.kr : p.kl) + sg * .12, .2, 1).applyQuaternion(qp), k = ik(hp, f, TH, SH, kn, V3()), [a, b, d] = this.L[i]; if (!i) this.kick = clamp((hp.z - k.z) * 2.2, 0, 1); const fz = V3(0, 0, 1).applyQuaternion(qp); along(a, hp, k, fz); along(b, k, f, fz); d.position.copy(f); E.set((i ? p.frp : p.flp), p.pry * .4 + sg * .10, 0, 'YXZ'); d.quaternion.setFromEuler(E); if (Math.abs(p.prx) > .8) d.quaternion.copy(b.quaternion) }
    if (this.sling.visible) { this.sling.position.copy(this.A[0][2].position); this.sling.position.y += .12; this.sling.quaternion.setFromEuler(E.set(0, p.pry + .4, 0)) }
  }
}

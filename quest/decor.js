// Flat, painted-on story: tape, chalk, sawdust, boot prints, pencil sums, painted board ends. One mesh a zone, laid out by build/decor_place.py on the real surfaces and lit by their own baked light.
import { T, grab, tex, material } from './engine.js';
let pic; const Z = [];
export async function decor(scene, lm) { // lm: the baked light pictures by zone
  const b = await grab('decor.bin').then(q => q.arrayBuffer()), h = new Uint32Array(b, 0, 1)[0]; pic = pic || tex('tex/decal.webp', 1, false);
  for (const e of JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, h)))) {
    const n = e.nv, g = new T.BufferGeometry(); let o = 4 + h + e.o; const q = new T.InterleavedBuffer(new Uint16Array(b, o, n * 8), 8), at = (s, k) => new T.InterleavedBufferAttribute(q, s, k, true); g.setAttribute('position', at(3, 0)); g.setAttribute('uv', at(2, 4)); g.setAttribute('uv1', at(2, 6)); o += n * 16;
    g.setAttribute('normal', new T.BufferAttribute(new Int8Array(b, o, n * 4), 4, true)); o += n * 4; const c = new Uint8Array(b, o, n * 4), f = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) f[i] = i % 4 === 3 ? c[i] / 255 : Math.pow(c[i] / 255, 2.2); g.setAttribute('color', new T.BufferAttribute(f, 4)); o += n * 4; g.setIndex(new T.BufferAttribute(new Uint16Array(b, o, e.ni), 1)); g.boundingSphere = new T.Sphere(new T.Vector3(.5, .5, .5), .87);
    const m = new T.Mesh(g, material('print', lm[e.z], { map: pic, roughness: .85, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.scale.setScalar(e.sc); m.position.fromArray(e.lo); m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true; m.renderOrder = -1; m.visible = false; scene.add(m); Z.push(m)
  }
}
export const showDecor = on => { for (const m of Z) m.visible = on }; // off when the floor is under water, and in the attic and the clock

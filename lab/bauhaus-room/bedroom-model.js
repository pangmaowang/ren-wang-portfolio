import * as THREE from 'three';

/* =========================================================
   BAUHAUS BEDROOM
   Wall colour after Hinnerk Scheper's wall-painting workshop
   (painted fields, coloured window reveals, black skirting);
   furniture after Erich Dieckmann (square-block joinery, cane
   seats, runner-construction tubular steel) and the Dessau
   metal workshop. Textures are procedural canvases — they
   enrich the viewer; OBJ/GLB keep geometry + material colour.
   ========================================================= */

/* ---------- procedural texture kit ---------- */
function tex(draw, w, h, rx, ry) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx || 1, ry || 1);
  t.anisotropy = 16;
  return t;
}
const rnd = (a, b) => a + Math.random() * (b - a);

const woodTex = (base, dark) => tex((x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 240; i++) {
    x.globalAlpha = rnd(0.03, 0.14);
    x.strokeStyle = i % 5 ? dark : '#8a6a44';
    x.lineWidth = rnd(1.2, 5.2);
    const y = rnd(0, h);
    x.beginPath(); x.moveTo(0, y);
    for (let s = 0; s <= w; s += 32) x.lineTo(s, y + Math.sin(s / 80 + i) * rnd(1, 7));
    x.stroke();
  }
  x.globalAlpha = 1;
}, 1024, 256, 4, 1);

const caneTex = tex((x, w, h) => {
  x.fillStyle = '#d9c093'; x.fillRect(0, 0, w, h);
  const p = 32;
  for (let i = 0; i < w; i += p) {
    x.fillStyle = 'rgba(120,92,52,0.30)'; x.fillRect(i, 0, 4, h);
    x.fillStyle = 'rgba(255,246,224,0.55)'; x.fillRect(i + p / 2, 0, p / 2 - 6, h);
  }
  for (let j = 0; j < h; j += p) {
    x.fillStyle = 'rgba(120,92,52,0.30)'; x.fillRect(0, j, w, 4);
    x.fillStyle = 'rgba(255,246,224,0.35)'; x.fillRect(0, j + p / 2, w, p / 2 - 6);
  }
}, 512, 512, 4, 4);

const clothTex = (base, thread) => tex((x, w, h) => {
  x.fillStyle = base; x.fillRect(0, 0, w, h);
  x.globalAlpha = 0.35;
  for (let i = 0; i < w; i += 8) { x.fillStyle = thread; x.fillRect(i, 0, 4, h); }
  x.globalAlpha = 0.22;
  for (let j = 0; j < h; j += 8) { x.fillStyle = thread; x.fillRect(0, j, w, 4); }
  x.globalAlpha = 0.10;
  for (let i = 0; i < 3200; i++) { x.fillStyle = i % 2 ? '#fff' : '#000'; x.fillRect(rnd(0, w), rnd(0, h), 3, 3); }
  x.globalAlpha = 1;
}, 512, 512, 7, 7);

const plasterTex = tex((x, w, h) => {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 17000; i++) {
    x.globalAlpha = rnd(0.02, 0.06);
    x.fillStyle = i % 2 ? '#000' : '#fff';
    x.fillRect(rnd(0, w), rnd(0, h), rnd(1.5, 5), rnd(1.5, 5));
  }
  x.globalAlpha = 1;
}, 512, 512, 3, 2);

// Gunta Stölzl / Anni Albers style woven hanging
const weaveTex = tex((x, w, h) => {
  const pal = ['#c22a1f', '#1c4b93', '#efb01f', '#20201e', '#e8e0cd', '#8c3f2e', '#6d7f74'];
  x.fillStyle = '#e8e0cd'; x.fillRect(0, 0, w, h);
  let y = 0;
  while (y < h) {
    const bh = Math.round(rnd(36, 148));
    if (Math.random() < 0.45) {
      let cx = 0;
      while (cx < w) {
        const bw = Math.round(rnd(56, 192));
        x.fillStyle = pal[(Math.random() * pal.length) | 0];
        x.fillRect(cx, y, bw, bh); cx += bw;
      }
    } else {
      x.fillStyle = pal[(Math.random() * pal.length) | 0];
      x.fillRect(0, y, w, bh);
      x.fillStyle = 'rgba(232,224,205,0.45)';
      for (let s = 0; s < w; s += 44) x.fillRect(s, y, 18, bh);
    }
    y += bh;
  }
  x.globalAlpha = 0.2;
  for (let s = 0; s < w; s += 10) { x.fillStyle = '#000'; x.fillRect(s, 0, 2, h); }
  x.globalAlpha = 1;
}, 512, 768, 1, 1);

const rugTex = tex((x, w, h) => {
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, w, h);
  x.globalAlpha = 0.16;
  for (let j = 0; j < h; j += 6) { x.fillStyle = '#000'; x.fillRect(0, j, w, 2); }
  for (let i = 0; i < w; i += 12) { x.fillStyle = '#000'; x.fillRect(i, 0, 2, h); }
  x.globalAlpha = 1;
}, 256, 256, 14, 11);

/* ---------- surface-quality maps ----------
   Greyscale roughness maps so each family reads as its own substance:
   grain-following satin on wood, matte breathing on textile, faint
   brushing on metal. Values multiply the material roughness. */
const woodRough = tex((x, w, h) => {
  x.fillStyle = '#b9b9b9'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 200; i++) {
    x.globalAlpha = rnd(0.10, 0.30);
    x.strokeStyle = i % 3 ? '#7e7e7e' : '#dcdcdc';
    x.lineWidth = rnd(1.6, 6.0);
    const y = rnd(0, h);
    x.beginPath(); x.moveTo(0, y);
    for (let s = 0; s <= w; s += 32) x.lineTo(s, y + Math.sin(s / 80 + i) * rnd(1, 7));
    x.stroke();
  }
  x.globalAlpha = 1;
}, 1024, 256, 4, 1);

const clothRough = tex((x, w, h) => {
  x.fillStyle = '#efefef'; x.fillRect(0, 0, w, h);
  x.globalAlpha = 0.30;
  for (let i = 0; i < w; i += 8) { x.fillStyle = '#c4c4c4'; x.fillRect(i, 0, 4, h); }
  x.globalAlpha = 0.18;
  for (let j = 0; j < h; j += 8) { x.fillStyle = '#d4d4d4'; x.fillRect(0, j, w, 4); }
  x.globalAlpha = 0.10;
  for (let i = 0; i < 3600; i++) { x.fillStyle = i % 2 ? '#fff' : '#9a9a9a'; x.fillRect(rnd(0, w), rnd(0, h), 3, 3); }
  x.globalAlpha = 1;
}, 512, 512, 7, 7);

const metalRough = tex((x, w, h) => {
  x.fillStyle = '#8e8e8e'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    x.globalAlpha = rnd(0.04, 0.13);
    x.fillStyle = i % 2 ? '#f2f2f2' : '#5c5c5c';
    x.fillRect(0, rnd(0, h), w, rnd(1, 3.2));
  }
  x.globalAlpha = 1;
}, 512, 512, 1, 3);

/* ---------- materials ---------- */
const std = (name, o) => new THREE.MeshStandardMaterial(Object.assign({ name }, o));
const phys = (name, o) => new THREE.MeshPhysicalMaterial(Object.assign({ name }, o));
// lacquered / enamelled surfaces: thin specular coat over a matte body
const enamel = (name, color) => phys(name, {
  color, roughness: 0.62, clearcoat: 0.5, clearcoatRoughness: 0.22, metalness: 0,
});
// woven or napped textile: matte body with a soft grazing sheen
const fabric = (name, o) => phys(name, Object.assign({
  roughnessMap: clothRough, bumpMap: o.map, bumpScale: 0.13,
  sheen: 0.5, sheenRoughness: 0.85, sheenColor: new THREE.Color(0xfff3e4), metalness: 0,
}, o));

const M = {
  plaster:    std('plaster_chalk', { color: 0xefece3, roughness: 0.97, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.035 }),
  plasterB:   std('plaster_warmgrey', { color: 0xdbd6c9, roughness: 0.97, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.035 }),
  fieldCyan:  std('paint_field_cyan', { color: 0xa7c2bc, roughness: 0.9, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.02 }),
  fieldOchre: std('paint_field_ochre', { color: 0xc9ad80, roughness: 0.9, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.02 }),
  oakA:       std('floor_oak_a', { color: 0xd6c09c, roughness: 0.78, roughnessMap: woodRough, map: woodTex('#d8c3a0', '#a98a5f') }),
  oakB:       std('floor_oak_b', { color: 0xcbb28c, roughness: 0.82, roughnessMap: woodRough, map: woodTex('#cfb894', '#9d7f56') }),
  oakC:       std('floor_oak_c', { color: 0xdfcaa8, roughness: 0.76, roughnessMap: woodRough, map: woodTex('#e0cbaa', '#b0906a') }),
  ash:        phys('ash_wood', { color: 0xc9a97c, roughness: 0.72, roughnessMap: woodRough, map: woodTex('#cdae82', '#9a7a4e'), clearcoat: 0.25, clearcoatRoughness: 0.5 }),
  padauk:     phys('padauk_wood', { color: 0x93472f, roughness: 0.6, roughnessMap: woodRough, map: woodTex('#96482f', '#5e2718'), clearcoat: 0.35, clearcoatRoughness: 0.42 }),
  cane:       std('cane_weave', { color: 0xe0c9a0, roughness: 0.88, map: caneTex, bumpMap: caneTex, bumpScale: 0.2 }),
  steel:      std('black_steel', { color: 0x2a2c2f, roughness: 0.62, roughnessMap: metalRough, metalness: 0.85 }),
  chrome:     std('nickel_tube', { color: 0xe7e9ec, roughness: 0.28, roughnessMap: metalRough, metalness: 0.95 }),
  red:        enamel('bauhaus_red', 0xc22a1f),
  blue:       enamel('bauhaus_blue', 0x1c4b93),
  yellow:     enamel('bauhaus_yellow', 0xefb01f),
  charcoal:   fabric('charcoal_felt', { color: 0x3c3f43, roughness: 0.95, map: clothTex('#3d4045', '#22242a') }),
  linen:      fabric('linen', { color: 0xece7dc, roughness: 0.92, map: clothTex('#efeae0', '#cbc3b2'), sheen: 0.7 }),
  canvasBlk:  fabric('black_canvas', { color: 0x26251f, roughness: 0.88, map: clothTex('#2b2a24', '#0e0d0b'), sheen: 0.35 }),
  concrete:   std('concrete', { color: 0xbcb9b0, roughness: 0.96, map: plasterTex, bumpMap: plasterTex, bumpScale: 0.06 }),
  glass:      phys('window_glass', { color: 0xdfeaf0, roughness: 0.03, metalness: 0, ior: 1.5, transparent: true, opacity: 0.16, specularIntensity: 1 }),
  glassB:     phys('window_glass_b', { color: 0xe6eff3, roughness: 0.03, metalness: 0, ior: 1.5, transparent: true, opacity: 0.22, specularIntensity: 1 }),
  opal:       phys('opal_shade', { color: 0xfffaf0, roughness: 0.55, transmission: 0.25, thickness: 0.4, emissive: 0xffdcaa, emissiveIntensity: 0.3 }),
  weaving:    fabric('weaving_workshop', { color: 0xffffff, roughness: 0.96, map: weaveTex, bumpScale: 0.2 }),
  rugWool:    fabric('rug_wool', { color: 0xe6dfd0, roughness: 0.97, map: rugTex, bumpScale: 0.3, sheen: 0.25 }),
  rugRed:     fabric('rug_red', { color: 0xb03222, roughness: 0.97, map: rugTex, bumpScale: 0.3, sheen: 0.25 }),
  rugBlue:    fabric('rug_blue', { color: 0x24508f, roughness: 0.97, map: rugTex, bumpScale: 0.3, sheen: 0.25 }),
  rugYellow:  fabric('rug_yellow', { color: 0xe0a628, roughness: 0.97, map: rugTex, bumpScale: 0.3, sheen: 0.25 }),
  rugDark:    fabric('rug_charcoal', { color: 0x35373a, roughness: 0.97, map: rugTex, bumpScale: 0.3, sheen: 0.25 }),
};

/* ---------- build helpers ---------- */
const g = new THREE.Group();
g.name = 'bauhaus_bedroom';

function put(name, geo, mat, pos, rot, parent) {
  const m = new THREE.Mesh(geo, mat);
  m.name = name;
  if (pos) m.position.set(pos[0], pos[1], pos[2]);
  if (rot) m.rotation.set(rot[0], rot[1], rot[2]);
  (parent || g).add(m);
  return m;
}
function box(name, x0, x1, y0, y1, z0, z1, mat, parent) {
  return put(name, new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat,
    [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], null, parent);
}
function slab(name, w, h, d, pos, mat, rot, parent) {
  return put(name, new THREE.BoxGeometry(w, h, d), mat, pos, rot, parent);
}
/* Filled-textile geometry: a segmented box whose faces dome outward and whose
   edges draw in, the way a stuffed pillow or a laid duvet actually sits. */
function plush(w, h, d, puff = 0.5, pinch = 0.18) {
  const geo = new THREE.BoxGeometry(w, h, d, 16, 6, 16);
  const p = geo.attributes.position;
  const hx = w / 2, hy = h / 2, hz = d / 2;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const u = Math.min(1, Math.abs(x) / hx), v = Math.min(1, Math.abs(z) / hz);
    const dome = Math.cos(u * Math.PI / 2) * Math.cos(v * Math.PI / 2);
    y += Math.sign(y) * hy * puff * Math.pow(dome, 0.6);
    const draw = 1 - pinch * puff * (1 - dome) - pinch * 0.5 * puff * Math.pow(Math.abs(y) / hy, 3);
    p.setXYZ(i, x * draw, y, z * draw);
  }
  geo.computeVertexNormals();
  return geo;
}
function pillow(name, w, h, d, pos, mat, rot, parent, puff = 0.5, pinch = 0.18) {
  return put(name, plush(w, h, d, puff, pinch), mat, pos, rot, parent);
}
function softBox(name, x0, x1, y0, y1, z0, z1, mat, parent, puff = 0.3, pinch = 0.1) {
  return put(name, plush(x1 - x0, y1 - y0, z1 - z0, puff, pinch), mat,
    [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], null, parent);
}
function tube(name, pts, radius, mat, parent, closed = false) {
  const v = pts.map((p) => new THREE.Vector3(p[0], p[1], p[2]));
  const dense = [];
  const n = closed ? v.length : v.length - 1;
  for (let i = 0; i < n; i++) {
    const a = v[i], b = v[(i + 1) % v.length];
    [0, 0.22, 0.5, 0.78].forEach((t) => dense.push(a.clone().lerp(b, t)));
  }
  if (!closed) dense.push(v[v.length - 1].clone());
  const curve = new THREE.CatmullRomCurve3(dense, closed, 'centripetal', 0.5);
  return put(name, new THREE.TubeGeometry(curve, dense.length * 9, radius, 20, closed), mat, null, null, parent);
}
function cyl(name, r, h, mat, pos, rot, parent, r2) {
  return put(name, new THREE.CylinderGeometry(r, r2 === undefined ? r : r2, h, 48), mat, pos, rot, parent);
}
const noShadow = [];

/* =========================================================
   SHELL  —  room x [-2.30, 2.30]  z [-2.10, 2.10]  h 2.90
   ========================================================= */
const shell = new THREE.Group(); shell.name = 'shell'; g.add(shell);

box('floor_substrate', -2.30, 2.30, -0.02, 0.004, -2.10, 2.10, M.steel, shell);
const plankMats = [M.oakA, M.oakB, M.oakC, M.oakB];
for (let i = 0; i < 21; i++) {
  const z0 = -2.10 + i * 0.2;
  box('floor_plank_' + (i + 1), -2.30, 2.30, 0.004, 0.022, z0 + 0.004, z0 + 0.196, plankMats[i % 4], shell);
}

box('wall_back', -2.42, 2.30, 0, 2.90, -2.22, -2.10, M.plaster, shell);
box('baseboard_back', -2.30, 2.30, 0, 0.085, -2.10, -2.080, M.steel, shell);
// Scheper-style painted fields: cyan alcove over the bed, ochre band at the head of the room
box('paint_field_bed', -2.10, -0.02, 0, 2.90, -2.099, -2.095, M.fieldCyan, shell);
box('paint_field_frieze', -0.02, 2.30, 2.42, 2.90, -2.099, -2.095, M.fieldOchre, shell);

const OP = { z0: -1.35, z1: 1.05, y0: 0.90, y1: 2.35 };
box('wall_left_a', -2.42, -2.30, 0, 2.90, -2.10, OP.z0, M.plasterB, shell);
box('wall_left_b', -2.42, -2.30, 0, 2.90, OP.z1, 2.16, M.plasterB, shell);
box('wall_left_sill_wall', -2.42, -2.30, 0, OP.y0, OP.z0, OP.z1, M.plasterB, shell);
box('wall_left_header', -2.42, -2.30, OP.y1, 2.90, OP.z0, OP.z1, M.plasterB, shell);
box('baseboard_left', -2.30, -2.282, 0, 0.085, -2.10, 2.10, M.steel, shell);
// coloured window reveals (Arndt/Scheper: embrasures framed in strong colour)
box('reveal_bottom', -2.418, -2.302, OP.y0, OP.y0 + 0.022, OP.z0, OP.z1, M.blue, shell);
box('reveal_top', -2.418, -2.302, OP.y1 - 0.022, OP.y1, OP.z0, OP.z1, M.blue, shell);
box('reveal_side_a', -2.418, -2.302, OP.y0, OP.y1, OP.z0, OP.z0 + 0.022, M.blue, shell);
box('reveal_side_b', -2.418, -2.302, OP.y0, OP.y1, OP.z1 - 0.022, OP.z1, M.blue, shell);

const win = new THREE.Group(); win.name = 'window'; shell.add(win);
const GX = -2.365;
// six panes, alternating glass so the glazing reads as real sheets
const vSplit = [OP.z0 + 0.03, -0.55, 0.25, OP.z1 - 0.03];
const hSplit = [OP.y0 + 0.03, 1.90, OP.y1 - 0.03];
let pane = 0;
for (let r = 0; r < 2; r++) {
  for (let c = 0; c < 3; c++) {
    pane++;
    const m = put('window_pane_' + pane,
      new THREE.PlaneGeometry(vSplit[c + 1] - vSplit[c] - 0.04, hSplit[r + 1] - hSplit[r] - 0.04),
      pane % 2 ? M.glass : M.glassB,
      [GX, (hSplit[r] + hSplit[r + 1]) / 2, (vSplit[c] + vSplit[c + 1]) / 2], [0, Math.PI / 2, 0], win);
    noShadow.push(m);
  }
}
box('mullion_bottom', GX - 0.03, GX + 0.03, OP.y0, OP.y0 + 0.06, OP.z0, OP.z1, M.steel, win);
box('mullion_top', GX - 0.03, GX + 0.03, OP.y1 - 0.06, OP.y1, OP.z0, OP.z1, M.steel, win);
box('mullion_end_a', GX - 0.03, GX + 0.03, OP.y0, OP.y1, OP.z0, OP.z0 + 0.06, M.steel, win);
box('mullion_end_b', GX - 0.03, GX + 0.03, OP.y0, OP.y1, OP.z1 - 0.06, OP.z1, M.steel, win);
[-0.55, 0.25].forEach((z, i) =>
  box('mullion_vert_' + (i + 1), GX - 0.022, GX + 0.022, OP.y0, OP.y1, z, z + 0.04, M.steel, win));
box('mullion_transom', GX - 0.022, GX + 0.022, 1.90, 1.94, OP.z0, OP.z1, M.steel, win);
box('window_sill', -2.44, -2.255, OP.y0 - 0.035, OP.y0 + 0.005, OP.z0 - 0.06, OP.z1 + 0.06, M.concrete, win);
cyl('window_handle_stem', 0.013, 0.13, M.chrome, [GX + 0.055, 1.42, 0.22], null, win);
cyl('window_handle_knob', 0.022, 0.03, M.chrome, [GX + 0.055, 1.50, 0.22], null, win);
// sill objects
cyl('sill_pot', 0.07, 0.13, M.plasterB, [-2.35, 0.971, -1.02], null, win, 0.055);
cyl('sill_tumbler', 0.035, 0.09, M.glassB, [-2.34, 0.951, 0.62], null, win);

// radiator
const rad = new THREE.Group(); rad.name = 'radiator'; shell.add(rad);
for (let i = 0; i < 13; i++) {
  cyl('radiator_fin_' + (i + 1), 0.028, 0.52, M.plasterB, [-2.20, 0.42, -1.18 + i * 0.055], null, rad);
}
cyl('radiator_manifold_top', 0.032, 0.72, M.plasterB, [-2.20, 0.66, -0.85], [Math.PI / 2, 0, 0], rad);
cyl('radiator_manifold_bottom', 0.032, 0.72, M.plasterB, [-2.20, 0.18, -0.85], [Math.PI / 2, 0, 0], rad);
cyl('radiator_valve', 0.026, 0.09, M.chrome, [-2.20, 0.13, -0.44], [0, 0, Math.PI / 2], rad);
box('radiator_bracket_a', -2.28, -2.22, 0.10, 0.72, -1.22, -1.19, M.steel, rad);
box('radiator_bracket_b', -2.28, -2.22, 0.10, 0.72, -0.51, -0.48, M.steel, rad);

// surface conduit + bakelite rotary switch (Neues Bauen detail)
const el = new THREE.Group(); el.name = 'electrical'; shell.add(el);
// surface wiring on the open left-wall pier beside the window (z 1.05–2.16)
const SW = -2.298;
cyl('switch_body', 0.038, 0.026, M.plasterB, [SW + 0.013, 1.12, 1.28], [0, 0, Math.PI / 2], el);
cyl('switch_toggle', 0.008, 0.05, M.steel, [SW + 0.04, 1.12, 1.28], [0, 0, Math.PI / 2], el);
box('conduit_riser', SW, SW + 0.024, 1.14, 2.30, 1.268, 1.292, M.plasterB, el);
box('conduit_elbow', SW, SW + 0.024, 2.276, 2.300, 1.292, 1.72, M.plasterB, el);
box('junction_box', SW, SW + 0.03, 2.20, 2.32, 1.70, 1.82, M.plasterB, el);
cyl('junction_screw', 0.008, 0.012, M.steel, [SW + 0.034, 2.26, 1.76], [0, 0, Math.PI / 2], el);

/* =========================================================
   WALL COMPOSITION + woven hanging
   ========================================================= */
const art = new THREE.Group(); art.name = 'wall_composition'; g.add(art);
const AZ = -2.092;
function panel(name, x0, x1, y0, y1, mat) {
  put(name, new THREE.PlaneGeometry(x1 - x0, y1 - y0), mat, [(x0 + x1) / 2, (y0 + y1) / 2, AZ], null, art);
}
panel('composition_red', -1.78, -1.06, 1.34, 2.34, M.red);
panel('composition_blue', -0.94, -0.50, 1.90, 2.34, M.blue);
put('composition_circle', new THREE.CircleGeometry(0.21, 48), M.yellow, [-0.72, 1.58, AZ], null, art);
panel('composition_bar', -1.00, -0.965, 1.20, 2.44, M.steel);
panel('composition_rule', -1.90, -0.40, 1.16, 1.185, M.steel);

const hang = new THREE.Group(); hang.name = 'woven_hanging'; g.add(hang);
const HX = -2.296;
cyl('hanging_rod', 0.011, 0.56, M.chrome, [HX, 2.02, -1.72], [Math.PI / 2, 0, 0], hang);
put('hanging_cloth', new THREE.PlaneGeometry(0.52, 0.86), M.weaving, [HX + 0.004, 1.578, -1.72], [0, Math.PI / 2, 0], hang);
box('hanging_batten', HX, HX + 0.014, 1.11, 1.15, -1.99, -1.45, M.steel, hang);

/* =========================================================
   BED — Dieckmann square-block joinery, oak + padauk
   x [-1.65, -0.05]  z [-2.04, 0.01]
   ========================================================= */
const bed = new THREE.Group(); bed.name = 'bed'; g.add(bed);
const P = 0.075;                       // post section
const posts = [
  ['head_l', -1.65, -2.04, 0.96], ['head_r', -0.05 - P, -2.04, 0.96],
  ['foot_l', -1.65, 0.01 - P, 0.44], ['foot_r', -0.05 - P, 0.01 - P, 0.44],
];
posts.forEach(([k, x0, z0, hh]) => box('bed_post_' + k, x0, x0 + P, 0, hh, z0, z0 + P, M.ash, bed));
box('bed_rail_l', -1.645, -1.585, 0.30, 0.42, -2.00, -0.03, M.ash, bed);
box('bed_rail_r', -0.115, -0.055, 0.30, 0.42, -2.00, -0.03, M.ash, bed);
box('bed_rail_head', -1.60, -0.10, 0.30, 0.42, -2.035, -1.975, M.ash, bed);
box('bed_rail_foot', -1.60, -0.10, 0.30, 0.42, -0.045, 0.015, M.ash, bed);
box('bed_headboard_panel', -1.60, -0.10, 0.46, 0.93, -2.028, -1.982, M.padauk, bed);
box('bed_footboard_panel', -1.60, -0.10, 0.30, 0.42, -0.038, 0.008, M.padauk, bed);
for (let i = 0; i < 11; i++) {
  const z = -1.96 + i * 0.183;
  box('bed_slat_' + (i + 1), -1.60, -0.10, 0.40, 0.418, z, z + 0.09, M.ash, bed);
}
softBox('mattress', -1.60, -0.10, 0.418, 0.60, -1.98, -0.03, M.linen, bed, 0.16, 0.05);
box('bed_sheet', -1.605, -0.095, 0.605, 0.635, -1.60, -0.025, M.linen, bed);
softBox('blanket', -1.615, -0.085, 0.628, 0.706, -1.24, -0.02, M.charcoal, bed, 0.3, 0.06);
softBox('blanket_turnback', -1.615, -0.085, 0.652, 0.698, -1.35, -1.21, M.linen, bed, 0.45, 0.08);
box('blanket_drape_l', -1.635, -1.615, 0.44, 0.70, -1.24, -0.02, M.charcoal, bed);
box('blanket_drape_r', -0.085, -0.065, 0.44, 0.70, -1.24, -0.02, M.charcoal, bed);
pillow('pillow_left', 0.66, 0.155, 0.40, [-1.24, 0.712, -1.72], M.linen, [-0.13, 0.03, 0.02], bed, 0.62, 0.26);
pillow('pillow_right', 0.66, 0.155, 0.40, [-0.47, 0.712, -1.72], M.linen, [-0.11, -0.03, -0.02], bed, 0.62, 0.26);
pillow('cushion_red', 0.36, 0.12, 0.36, [-1.18, 0.80, -1.44], M.red, [-0.06, 0.34, 0.03], bed, 0.7, 0.3);
pillow('cushion_blue', 0.30, 0.10, 0.30, [-0.58, 0.772, -1.40], M.blue, [-0.06, -0.22, -0.03], bed, 0.7, 0.3);
pillow('throw_blanket', 1.58, 0.05, 0.38, [-0.85, 0.74, -0.30], M.red, null, bed, 0.5, 0.05);
slab('throw_drape_l', 0.045, 0.26, 0.38, [-1.648, 0.60, -0.30], M.red, null, bed);
slab('throw_drape_r', 0.045, 0.26, 0.38, [-0.052, 0.60, -0.30], M.red, null, bed);

// bedside rugs — weaving workshop runners, one each side
function rugStrip(name, x0, x1, z0, z1, mat, y) {
  put(name, new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat,
    [(x0 + x1) / 2, y, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], bed);
}
box('bedside_rug_r', 0.04, 0.62, 0.019, 0.025, -1.55, -0.30, M.rugWool, bed);
rugStrip('bedside_rug_r_band1', 0.04, 0.62, -1.40, -1.30, M.rugRed, 0.0262);
rugStrip('bedside_rug_r_band2', 0.04, 0.62, -1.24, -1.20, M.rugDark, 0.0262);
rugStrip('bedside_rug_r_band3', 0.04, 0.62, -0.62, -0.50, M.rugBlue, 0.0262);
box('bedside_rug_l', -2.22, -1.72, 0.019, 0.025, -1.58, -0.34, M.rugWool, bed);
rugStrip('bedside_rug_l_band1', -2.22, -1.72, -1.40, -1.28, M.rugYellow, 0.0262);
rugStrip('bedside_rug_l_band2', -2.22, -1.72, -0.74, -0.66, M.rugDark, 0.0262);

/* =========================================================
   NIGHTSTAND + Wagenfeld-type lamp + carafe
   ========================================================= */
const ns = new THREE.Group(); ns.name = 'nightstand'; g.add(ns);
box('nightstand_top', 0.10, 0.56, 0.44, 0.50, -2.06, -1.62, M.ash, ns);
box('nightstand_side_l', 0.10, 0.13, 0.05, 0.44, -2.06, -1.62, M.plaster, ns);
box('nightstand_side_r', 0.53, 0.56, 0.05, 0.44, -2.06, -1.62, M.plaster, ns);
box('nightstand_shelf', 0.13, 0.53, 0.20, 0.235, -2.06, -1.62, M.plaster, ns);
box('nightstand_back', 0.13, 0.53, 0.05, 0.44, -2.065, -2.035, M.yellow, ns);
box('nightstand_plinth', 0.16, 0.50, 0, 0.05, -2.02, -1.66, M.steel, ns);
pillow('nightstand_book', 0.20, 0.035, 0.26, [0.33, 0.253, -1.85], M.blue, [0, 0.2, 0], ns, 0.08, 0.4);
slab('nightstand_book_2', 0.19, 0.03, 0.25, [0.32, 0.286, -1.86], M.linen, [0, -0.12, 0], ns);
cyl('carafe_body', 0.055, 0.16, M.glassB, [0.19, 0.58, -1.72], null, ns, 0.048);
cyl('carafe_neck', 0.022, 0.05, M.glassB, [0.19, 0.685, -1.72], null, ns);
cyl('tumbler', 0.032, 0.075, M.glassB, [0.28, 0.5375, -1.70], null, ns);

const lamp = new THREE.Group(); lamp.name = 'table_lamp'; g.add(lamp);
cyl('lamp_base', 0.095, 0.018, M.chrome, [0.44, 0.509, -1.86], null, lamp);
cyl('lamp_stem', 0.014, 0.20, M.chrome, [0.44, 0.618, -1.86], null, lamp);
cyl('lamp_collar', 0.035, 0.02, M.chrome, [0.44, 0.722, -1.86], null, lamp);
put('lamp_shade', new THREE.SphereGeometry(0.115, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.opal,
  [0.44, 0.735, -1.86], [Math.PI, 0, 0], lamp);

/* =========================================================
   WARDROBE — built-in cupboard, oak edges, one blue door
   ========================================================= */
const wd = new THREE.Group(); wd.name = 'wardrobe'; g.add(wd);
box('wardrobe_carcass', 0.75, 2.28, 0.08, 2.12, -2.06, -1.46, M.plasterB, wd);
box('wardrobe_plinth', 0.82, 2.21, 0, 0.08, -2.02, -1.50, M.steel, wd);
box('wardrobe_top_rail', 0.75, 2.28, 2.12, 2.17, -2.06, -1.44, M.padauk, wd);
const doorMats = [M.plaster, M.plaster, M.blue];
for (let i = 0; i < 3; i++) {
  const x0 = 0.78 + i * 0.50;
  box('wardrobe_door_' + (i + 1), x0, x0 + 0.47, 0.11, 2.09, -1.49, -1.455, doorMats[i], wd);
  box('wardrobe_door_edge_' + (i + 1), x0, x0 + 0.47, 0.11, 0.135, -1.492, -1.452, M.ash, wd);
  cyl('wardrobe_handle_' + (i + 1), 0.011, 0.30, M.chrome, [x0 + (i === 2 ? 0.06 : 0.41), 1.28, -1.505], null, wd);
}
pillow('wardrobe_case_red', 0.34, 0.22, 0.30, [1.02, 2.28, -1.72], M.red, null, wd, 0.1, 0.5);
pillow('wardrobe_case_grey', 0.28, 0.18, 0.26, [1.42, 2.26, -1.74], M.charcoal, null, wd, 0.12, 0.5);

/* =========================================================
   DESK under the glazing + cantilever chair (cane seat)
   ========================================================= */
const desk = new THREE.Group(); desk.name = 'desk'; g.add(desk);
box('desk_top', -2.28, -1.66, 0.72, 0.755, 0.10, 1.52, M.ash, desk);
box('desk_edge', -2.28, -1.66, 0.70, 0.72, 0.10, 0.125, M.padauk, desk);
box('desk_drawer', -2.24, -1.78, 0.605, 0.72, 1.02, 1.50, M.plaster, desk);
cyl('desk_drawer_pull', 0.012, 0.20, M.chrome, [-2.01, 0.657, 1.008], [0, 0, Math.PI / 2], desk);
[[-1.72, 0.16], [-1.72, 1.46]].forEach((p, i) => {
  tube('desk_leg_' + (i + 1), [
    [p[0], 0.04, p[1]], [p[0], 0.72, p[1]], [-2.24, 0.72, p[1]], [-2.24, 0.04, p[1]],
  ], 0.016, M.chrome, desk);
});
tube('desk_stretcher', [[-1.72, 0.14, 0.18], [-1.72, 0.14, 1.44]], 0.014, M.chrome, desk);
slab('desk_tray', 0.26, 0.028, 0.36, [-2.00, 0.769, 0.42], M.red, null, desk);
[0, 1, 2].forEach((i) =>
  slab('desk_book_' + (i + 1), 0.22, 0.035, 0.30, [-1.96 + i * 0.012, 0.7725 + i * 0.037, 1.22],
    [M.blue, M.linen, M.yellow][i], [0, 0.06 * i - 0.05, 0], desk));
cyl('desk_cup', 0.042, 0.11, M.steel, [-1.80, 0.81, 0.86], null, desk);
[[-1.795, 0.9], [-1.812, 0.86], [-1.786, 0.845]].forEach((p, i) =>
  cyl('desk_pencil_' + (i + 1), 0.005, 0.20, [M.yellow, M.red, M.blue][i], [p[0], 0.90, p[1]], [0.09 * (i - 1), 0, 0.07 * (i - 1)], desk));
put('desk_paper', new THREE.PlaneGeometry(0.21, 0.297), M.linen, [-2.02, 0.757, 0.86], [-Math.PI / 2, 0, 0.12], desk);
// Kandinsky-ish study pinned above the desk
box('study_card', -2.297, -2.290, 1.02, 1.36, 0.42, 0.72, M.linen, desk);
box('study_mark_a', -2.289, -2.286, 1.10, 1.28, 0.48, 0.53, M.red, desk);
box('study_mark_b', -2.289, -2.286, 1.06, 1.14, 0.58, 0.68, M.blue, desk);

const chair = new THREE.Group(); chair.name = 'cantilever_chair';
chair.position.set(-1.34, 0, 0.82); chair.rotation.y = -Math.PI / 2 + 0.18; g.add(chair);
const profile = [
  [0, 0.04, -0.20], [0, 0.04, 0.28], [0, 0.10, 0.36], [0, 0.40, 0.36],
  [0, 0.46, 0.29], [0, 0.46, -0.19], [0, 0.53, -0.27], [0, 0.86, -0.27],
];
[-0.22, 0.22].forEach((x, i) =>
  tube('chair_frame_' + (i ? 'r' : 'l'), profile.map((p) => [x, p[1], p[2]]), 0.017, M.chrome, chair));
tube('chair_cross_front', [[-0.22, 0.46, 0.28], [0.22, 0.46, 0.28]], 0.015, M.chrome, chair);
tube('chair_cross_back', [[-0.22, 0.46, -0.18], [0.22, 0.46, -0.18]], 0.015, M.chrome, chair);
tube('chair_cross_top', [[-0.22, 0.84, -0.27], [0.22, 0.84, -0.27]], 0.015, M.chrome, chair);
tube('chair_cross_floor', [[-0.22, 0.04, -0.19], [0.22, 0.04, -0.19]], 0.015, M.chrome, chair);
slab('chair_seat_frame', 0.47, 0.03, 0.50, [0, 0.475, 0.045], M.ash, null, chair);
slab('chair_seat_cane', 0.42, 0.016, 0.45, [0, 0.493, 0.045], M.cane, null, chair);
slab('chair_back_frame', 0.47, 0.34, 0.028, [0, 0.685, -0.268], M.ash, null, chair);
slab('chair_back_cane', 0.42, 0.29, 0.016, [0, 0.685, -0.251], M.cane, null, chair);

/* =========================================================
   RUG — weaving-workshop geometry
   ========================================================= */
const rug = new THREE.Group(); rug.name = 'rug'; g.add(rug);
function rpanel(name, x0, x1, z0, z1, mat) {
  put(name, new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat,
    [(x0 + x1) / 2, 0.0272, (z0 + z1) / 2], [-Math.PI / 2, 0, 0], rug);
}
box('rug_body', -0.30, 2.10, 0.019, 0.027, 0.18, 1.98, M.rugWool, rug);
rpanel('rug_band_dark_a', -0.30, 2.10, 0.18, 0.30, M.rugDark);
rpanel('rug_band_dark_b', -0.30, 2.10, 1.86, 1.98, M.rugDark);
rpanel('rug_bar_red', 0.10, 1.34, 0.46, 0.66, M.rugRed);
rpanel('rug_bar_blue', 0.10, 0.72, 0.78, 0.92, M.rugBlue);
rpanel('rug_square_yellow', 1.52, 1.94, 0.46, 0.88, M.rugYellow);
rpanel('rug_rule', -0.30, 2.10, 1.16, 1.19, M.rugDark);
rpanel('rug_notch', 0.40, 0.62, 1.30, 1.72, M.rugDark);
rpanel('rug_stitch', 1.30, 1.40, 1.10, 1.80, M.rugRed);

/* =========================================================
   LOUNGE CHAIR — runner construction, stretched canvas
   ========================================================= */
const lounge = new THREE.Group(); lounge.name = 'lounge_chair';
lounge.position.set(1.26, 0, 1.06); lounge.rotation.y = -2.15; g.add(lounge);
[-0.33, 0.33].forEach((x, i) => {
  const s = i ? 'r' : 'l';
  // one continuous bent tube: floor runner → front upright → armrest → back
  tube('lounge_runner_' + s, [
    [x, 0.04, -0.30], [x, 0.04, 0.36], [x, 0.11, 0.42], [x, 0.56, 0.42],
    [x, 0.62, 0.36], [x, 0.62, -0.26], [x, 0.68, -0.32], [x, 0.86, -0.32],
  ], 0.018, M.chrome, lounge);
  tube('lounge_stay_' + s, [[x, 0.04, -0.30], [x, 0.40, -0.30]], 0.016, M.chrome, lounge);
  slab('lounge_arm_pad_' + s, 0.05, 0.024, 0.52, [x, 0.634, 0.04], M.ash, null, lounge);
});
tube('lounge_cross_top', [[-0.33, 0.84, -0.32], [0.33, 0.84, -0.32]], 0.016, M.chrome, lounge);
tube('lounge_cross_seat_front', [[-0.33, 0.38, 0.36], [0.33, 0.38, 0.36]], 0.016, M.chrome, lounge);
tube('lounge_cross_seat_back', [[-0.33, 0.38, -0.28], [0.33, 0.38, -0.28]], 0.016, M.chrome, lounge);
tube('lounge_cross_floor', [[-0.33, 0.04, 0.34], [0.33, 0.04, 0.34]], 0.016, M.chrome, lounge);
slab('lounge_seat_sling', 0.64, 0.022, 0.62, [0, 0.383, 0.04], M.canvasBlk, [0.04, 0, 0], lounge);
slab('lounge_back_sling', 0.64, 0.40, 0.022, [0, 0.61, -0.315], M.canvasBlk, [-0.08, 0, 0], lounge);
pillow('lounge_cushion', 0.50, 0.07, 0.46, [0, 0.428, 0.05], M.charcoal, [0.04, 0, 0], lounge, 0.6, 0.22);

/* =========================================================
   NESTING TABLES (B9-type) + metal-workshop bowl
   ========================================================= */
const nest = new THREE.Group(); nest.name = 'nesting_tables'; g.add(nest);
[[0.34, 1.46, 0.44, M.red, 'a'], [0.34, 0.95, 0.36, M.blue, 'b']].forEach(([cx, cz, h, mat, key]) => {
  const w = h * 0.86;
  slab('nest_top_' + key, w, 0.03, w, [cx, h, cz], mat, null, nest);
  [-1, 1].forEach((s, i) => {
    tube('nest_frame_' + key + '_' + i, [
      [cx + s * w * 0.44, 0.04, cz - w * 0.44], [cx + s * w * 0.44, h - 0.02, cz - w * 0.44],
      [cx + s * w * 0.44, h - 0.02, cz + w * 0.44], [cx + s * w * 0.44, 0.04, cz + w * 0.44],
    ], 0.013, M.chrome, nest);
  });
});
// Brandt-type spun bowl
put('bowl_body', new THREE.SphereGeometry(0.085, 32, 16, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), M.chrome,
  [0.34, 0.541, 1.46], null, nest);
cyl('bowl_foot', 0.035, 0.026, M.chrome, [0.34, 0.468, 1.46], null, nest);

/* =========================================================
   FLOOR LAMP + floor details
   ========================================================= */
const fl = new THREE.Group(); fl.name = 'floor_lamp'; g.add(fl);
cyl('floorlamp_base', 0.15, 0.022, M.steel, [-2.02, 0.033, -1.86], null, fl);
cyl('floorlamp_stem', 0.016, 1.42, M.chrome, [-2.02, 0.75, -1.86], null, fl);
tube('floorlamp_arm', [[-2.02, 1.44, -1.86], [-2.02, 1.60, -1.86], [-1.78, 1.64, -1.72]], 0.016, M.chrome, fl);
put('floorlamp_shade', new THREE.CylinderGeometry(0.115, 0.145, 0.20, 40, 1, true), M.steel, [-1.78, 1.54, -1.72], null, fl);
put('floorlamp_diffuser', new THREE.CircleGeometry(0.14, 40), M.opal, [-1.78, 1.445, -1.72], [Math.PI / 2, 0, 0], fl);

const misc = new THREE.Group(); misc.name = 'details'; g.add(misc);
cyl('vase', 0.075, 0.30, M.plaster, [2.08, 0.172, -0.62], null, misc, 0.06);
pillow('slipper_l', 0.11, 0.05, 0.26, [0.24, 0.05, -0.62], M.charcoal, [0, 0.16, 0], misc, 0.55, 0.3);
pillow('slipper_r', 0.11, 0.05, 0.26, [0.40, 0.05, -0.60], M.charcoal, [0, 0.10, 0], misc, 0.55, 0.3);
// tubular valet stand by the wardrobe
const valet = new THREE.Group(); valet.name = 'valet_stand'; g.add(valet);
tube('valet_frame', [
  [2.06, 0.04, -1.10], [2.06, 1.34, -1.10], [2.06, 1.36, -0.80], [2.06, 0.04, -0.80],
], 0.015, M.chrome, valet);
tube('valet_bar', [[2.00, 1.35, -0.95], [2.12, 1.35, -0.95]], 0.013, M.chrome, valet);
pillow('valet_coat', 0.11, 0.62, 0.30, [2.05, 1.00, -0.95], M.charcoal, null, valet, 0.35, 0.35);

/* =========================================================
   METAL-WORKSHOP TEA TROLLEY  —  bent tubular steel frame,
   two large spoked wheels, ash trays
   ========================================================= */
const trolley = new THREE.Group(); trolley.name = 'tea_trolley'; g.add(trolley);
const TX0 = 1.54, TX1 = 1.96, TZ0 = 0.38, TZ1 = 0.72;
[TX0, TX1].forEach((x, i) => {
  tube('trolley_frame_' + (i ? 'r' : 'l'), [
    [x, 0.16, TZ1], [x, 0.78, TZ1], [x, 0.86, TZ1 - 0.06],
    [x, 0.84, TZ0 + 0.04], [x, 0.16, TZ0],
  ], 0.015, M.chrome, trolley);
});
tube('trolley_handle', [[TX0, 0.865, TZ1 - 0.055], [TX1, 0.865, TZ1 - 0.055]], 0.015, M.chrome, trolley);
tube('trolley_brace_low', [[TX0, 0.16, TZ0], [TX1, 0.16, TZ0]], 0.014, M.chrome, trolley);
tube('trolley_brace_high', [[TX0, 0.62, TZ1], [TX1, 0.62, TZ1]], 0.014, M.chrome, trolley);
slab('trolley_tray_low', 0.40, 0.024, 0.32, [1.75, 0.348, 0.55], M.ash, null, trolley);
slab('trolley_tray_high', 0.40, 0.024, 0.32, [1.75, 0.638, 0.55], M.ash, null, trolley);
slab('trolley_tray_edge', 0.40, 0.03, 0.016, [1.75, 0.664, 0.398], M.blue, null, trolley);
[TX0 - 0.03, TX1 + 0.03].forEach((x, i) => {
  cyl('trolley_wheel_' + (i ? 'r' : 'l'), 0.10, 0.022, M.steel, [x, 0.10, TZ1], [0, 0, Math.PI / 2], trolley);
  cyl('trolley_hub_' + (i ? 'r' : 'l'), 0.026, 0.03, M.chrome, [x, 0.10, TZ1], [0, 0, Math.PI / 2], trolley);
  cyl('trolley_caster_' + (i ? 'r' : 'l'), 0.042, 0.02, M.steel, [x, 0.042, TZ0], [0, 0, Math.PI / 2], trolley);
});

/* tea service after the Dessau metal workshop: hemisphere body, disc lid,
   tube handle, cylindrical cups on a lacquered tray */
const tea = new THREE.Group(); tea.name = 'tea_service'; g.add(tea);
cyl('tea_tray', 0.115, 0.012, M.red, [1.70, 0.656, 0.55], null, tea);
put('teapot_body', new THREE.SphereGeometry(0.072, 36, 18, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2),
  M.chrome, [1.68, 0.734, 0.55], null, tea);
cyl('teapot_foot', 0.03, 0.012, M.chrome, [1.68, 0.668, 0.55], null, tea);
cyl('teapot_lid', 0.05, 0.014, M.chrome, [1.68, 0.741, 0.55], null, tea);
cyl('teapot_knob', 0.012, 0.018, M.padauk, [1.68, 0.757, 0.55], null, tea);
tube('teapot_handle', [[1.68, 0.735, 0.617], [1.70, 0.775, 0.655], [1.68, 0.735, 0.688]], 0.009, M.padauk, tea);
cyl('teapot_spout', 0.014, 0.09, M.chrome, [1.626, 0.745, 0.55], [0, 0, 1.05], tea, 0.008);
cyl('tea_cup_a', 0.029, 0.045, M.plaster, [1.78, 0.685, 0.50], null, tea);
cyl('tea_cup_b', 0.029, 0.045, M.plaster, [1.79, 0.685, 0.60], null, tea);

/* =========================================================
   BUILDING BLOCKS  —  Siedhoff-Buscher-type primaries, on the floor
   ========================================================= */
const blocks = new THREE.Group(); blocks.name = 'building_blocks'; g.add(blocks);
slab('block_cube_red', 0.11, 0.11, 0.11, [1.30, 0.077, 1.78], M.red, [0, 0.24, 0], blocks);
cyl('block_cylinder_blue', 0.052, 0.12, M.blue, [1.45, 0.082, 1.70], null, blocks);
put('block_prism_yellow', new THREE.CylinderGeometry(0.075, 0.075, 0.10, 3), M.yellow,
  [1.30, 0.185, 1.78], [0, 0.9, 0], blocks);
put('block_dome_ash', new THREE.SphereGeometry(0.052, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2),
  M.ash, [1.45, 0.142, 1.70], null, blocks);

/* =========================================================
   WALL CLOCK  —  black rim, rectangular markers only
   ========================================================= */
const clk = new THREE.Group(); clk.name = 'wall_clock'; g.add(clk);
const CZ = -2.088;
cyl('clock_rim', 0.135, 0.032, M.steel, [0.33, 1.66, CZ], [Math.PI / 2, 0, 0], clk);
put('clock_face', new THREE.CircleGeometry(0.118, 48), M.plaster, [0.33, 1.66, CZ + 0.018], null, clk);
[[0, 0.098], [0.098, 0], [0, -0.098], [-0.098, 0]].forEach(([dx, dy], i) => {
  slab('clock_mark_' + (i + 1), i % 2 ? 0.028 : 0.012, i % 2 ? 0.012 : 0.028, 0.004,
    [0.33 + dx, 1.66 + dy, CZ + 0.021], i === 0 ? M.red : M.steel, null, clk);
});
slab('clock_hand_hour', 0.012, 0.062, 0.005, [0.33, 1.688, CZ + 0.024], M.steel, null, clk);
slab('clock_hand_minute', 0.062, 0.010, 0.005, [0.363, 1.66, CZ + 0.026], M.steel, [0, 0, 0.2], clk);
cyl('clock_pin', 0.009, 0.012, M.red, [0.33, 1.66, CZ + 0.028], [Math.PI / 2, 0, 0], clk);

export const model = g;
export const noShadowMeshes = noShadow.map((m) => m.name);

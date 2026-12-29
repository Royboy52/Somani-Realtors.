import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Coordinates in metres. The entrance is on +Z. Lighting is baked once per
// vertex, leaving a small set of static draw calls even on integrated GPUs.
export async function buildHouse(canvas: HTMLCanvasElement) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(72, 1, 0.012, 190);
  scene.background = new T.Color(0x234d76);
  let seed = 23;
  function rnd() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const tex = new T.TextureLoader();
  const [view, house] = await Promise.all(
    ["vista", "lake"].map((id) => tex.loadAsync("./media/" + id + ".webp")),
  );
  const maps: Record<string, T.Texture> = { view, house };
  function texture(
    id: string,
    w: number,
    h: number,
    paint: (c: CanvasRenderingContext2D) => void,
  ) {
    const a = document.createElement("canvas");
    a.width = w;
    a.height = h;
    paint(a.getContext("2d")!);
    return (maps[id] = new T.CanvasTexture(a));
  }
  texture("wood", 1024, 512, (c) => {
    c.fillStyle = "#eddfce";
    c.fillRect(0, 0, 1024, 512);
    for (let k = 0; k < 11000; k++) {
      const y = rnd() * 512,
        x = rnd() * 1280 - 320;
      c.fillStyle = rnd() > 0.4 ? "#49231117" : "#ffffff45";
      c.fillRect(x, y, rnd() * 340, rnd() * 2);
    }
    for (let i = 0; i < 8; i++) {
      c.fillStyle = "#42230965";
      c.fillRect(0, 64 * i, 1024, 1.4);
      c.fillRect(rnd() * 1024, i * 64, 1, 64);
    }
  });
  texture("lime", 512, 512, (c) => {
    c.fillStyle = "#fdfbf7";
    c.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 85000; i++) {
      c.fillStyle = rnd() > 0.5 ? "#4833220d" : "#b2a8990d";
      c.fillRect(rnd() * 512, rnd() * 512, 2, 1 + rnd() * 3);
    }
  });
  texture("art", 512, 640, (c) => {
    c.fillStyle = "#efe6d7";
    c.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 65; i++) {
      c.fillStyle = [
        "#b54520",
        "#d47445",
        "#a42f0b",
        "#452122",
        "#251e1b",
        "#e0a459",
      ][i % 6];
      c.fillRect(
        18 + rnd() * 120,
        80 + rnd() * 430,
        260 + rnd() * 180,
        2 + rnd() * 98,
      );
    }
  });
  texture("ink", 512, 640, (c) => {
    c.fillStyle = "#f9f2e7";
    c.fillRect(0, 0, 512, 640);
    for (let i = 0; i < 85; i++) {
      c.save();
      c.translate(256, 310);
      c.rotate(i % 3 === 0 ? 1.9 : -0.96);
      c.fillStyle = ["#241f1e", "#c5b6a1", "#231e1d", "#8e7050"][i % 4];
      c.fillRect(
        -350 + rnd() * 270,
        (rnd() - 0.5) * 145,
        200 + rnd() * 410,
        rnd() * 26,
      );
      c.restore();
    }
  });
  texture("fire", 512, 128, (c) => {
    c.fillStyle = "#241512";
    c.fillRect(0, 0, 512, 128);
    for (let i = 0; i < 200; i++) {
      const x = rnd() * 512;
      const g = c.createLinearGradient(0, 125, 0, 20 + rnd() * 95);
      g.addColorStop(0, "#fffadb");
      g.addColorStop(0.35, "#ffb132");
      g.addColorStop(1, "#e3430600");
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - 12, 121);
      c.lineTo(x + 12, 124);
      c.lineTo(x + 30 * rnd(), 0);
      c.fill();
    }
  });
  texture("shadow", 128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, "#140b06cf");
    g.addColorStop(0.54, "#140b0667");
    g.addColorStop(1, "#140b0600");
    c.fillStyle = g;
    c.fillRect(0, 0, 128, 128);
  });
  texture("screen", 1024, 640, (c) => {
    c.drawImage(house.image, 0, 0, 1024, 640);
    const g = c.createLinearGradient(0, 0, 650, 0);
    g.addColorStop(0, "#051826e8");
    g.addColorStop(1, "#05182608");
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 640);
    c.fillStyle = "white";
    c.font = "bold 22px Arial";
    c.fillText("V E L O R A    /    01", 50, 55);
    c.font = "bold 76px Arial";
    c.fillText("ARDMERE", 48, 218);
    c.font = "24px Arial";
    c.fillText("Oliveto Lario, Lake Como", 50, 268);
    c.beginPath();
    c.moveTo(0, 440);
    c.lineTo(620, 640);
    c.lineTo(0, 640);
    c.fill();
    c.fillStyle = "#252b28";
    c.font = "bold 22px Arial";
    c.fillText("ARCHITECTURE", 50, 570);
  });
  for (const t of Object.values(maps)) {
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    t.wrapS = t.wrapT = T.RepeatWrapping;
  }
  const lights: number[][] = [
    [0, 4, 0, 6],
    [0, 2.2, 3, 3],
    [-1.6, 2, -1.8, 2],
    [1, 4.9, -3, 3],
    [-7, 4.3, -1, 8],
    [-7, 2, -4, 2],
    [-10, 3, 0, 4],
    [-4, 3, -3, 3],
    [-9, 4, 3, 3],
    [4, 2.6, 2, 3],
    [3.3, 2.6, -1.7, 2],
    [8, 2.8, 1, 4],
    [8, 2.8, -3, 4],
    [10, 1.6, -1, 2],
    [6.6, 2.5, -6.5, 4],
    [7.13, 1.2, -9.05, 1.35],
    [5.1, 2.2, -9, 1.3],
    [9, 2.8, -9, 2],
    [-1.95, 2, 6, 3],
    [1.95, 2, 6, 3],
    [-4, 2, 6, 3],
    [5, 2, 6, 3],
  ];
  const batches: Record<string, T.BufferGeometry[]> = {};
  function add(
    g: T.BufferGeometry,
    x: number,
    y: number,
    z: number,
    col: string,
    id = "",
    ry = 0,
    rx = 0,
    rz = 0,
  ) {
    if (g.index) {
      const old = g;
      g = g.toNonIndexed();
      old.dispose();
    }
    g.deleteAttribute("color");
    g.rotateZ(rz);
    g.rotateX(rx);
    g.rotateY(ry);
    g.translate(x, y, z);
    const p = g.attributes.position,
      n = g.attributes.normal,
      u = g.attributes.uv;
    const colors = new Float32Array(p.count * 3),
      base = new T.Color(col);
    const flat = ["view", "fire", "light", "screen", "shadow", "pool"].includes(
      id,
    );
    for (let i = 0; i < p.count; i++) {
      const a = p.getX(i),
        b = p.getY(i),
        d = p.getZ(i),
        nx = n.getX(i),
        ny = n.getY(i),
        nz = n.getZ(i);
      if (id === "wood" || id === "lime")
        u.setXY(
          i,
          (Math.abs(nx) > 0.65 ? d : a) / 3.5,
          (Math.abs(ny) > 0.65 ? d : b) / 1.8,
        );
      let r = 1,
        v = 1,
        h = 1;
      if (!flat) {
        let energy = 0.29 + ny * 0.09 + nx * 0.041 + nz * 0.048;
        for (const [lx, ly, lz, power] of lights) {
          const dx = lx - a,
            dy = ly - b,
            dz = lz - d,
            dd = dx * dx + dy * dy + dz * dz;
          if (dd > 39) continue;
          const dot = nx * dx + ny * dy + nz * dz;
          if (dot > 0)
            energy +=
              ((power * dot) / ((dd + 1.36) * Math.sqrt(dd + 0.1))) *
              (1 - dd / 39);
        }
        const ao =
          (1 - 0.44 * Math.exp(-Math.abs(b) * 4) * (1 - Math.abs(ny))) *
          (1 -
            0.19 * Math.exp(-Math.abs(Math.abs(a) - 2.45) * 5) * Math.abs(ny));
        const cool =
          0.22 * Math.exp(-Math.abs(d - 5) / 1.7) +
          0.09 * Math.exp(-Math.abs(d + 10) / 1.7);
        energy = 1.7 * (1 - Math.exp(-energy * 0.97)) * ao;
        r = energy + cool * 0.23;
        v = 0.862 * energy + cool * 0.71;
        h = 0.695 * energy + cool * 1.4;
      }
      colors[3 * i] = base.r * r;
      colors[3 * i + 1] = base.g * v;
      colors[3 * i + 2] = base.b * h;
    }
    g.setAttribute("color", new T.BufferAttribute(colors, 3));
    (batches[id] ??= []).push(g);
  }
  const metal = "#302b29",
    stone = "#ecdfcb",
    white = "#fcf7ef",
    oak = "#bd8b62",
    walnut = "#704531",
    dark = "#372723",
    gold = "#c79550";
  const pi = Math.PI,
    H = pi / 2;
  function box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c = stone,
    id = "",
    ry = 0,
    rz = 0,
  ) {
    const s = (n: number) => (n > 1.14 ? Math.ceil(n * 2.4) : 1);
    add(
      new T.BoxGeometry(w, h, d, s(w), s(h), s(d)),
      x,
      y,
      z,
      c,
      id,
      ry,
      0,
      rz,
    );
  }
  function soft(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    ry = 0,
    rz = 0,
  ) {
    add(
      new RoundedBoxGeometry(w, h, d, 2, 0.088),
      x,
      y,
      z,
      c,
      "lime",
      ry,
      0,
      rz,
    );
  }
  function plane(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    id: string,
    ry = 0,
    rx = 0,
    c = "#ffffff",
  ) {
    add(new T.PlaneGeometry(w, h), x, y, z, c, id, ry, rx);
  }
  function shade(x: number, z: number, w: number, d: number, y = 0.009) {
    plane(x, y, z, w, d, "shadow", 0, -H);
  }
  function cyl(
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    c = metal,
    r2 = r,
    id = "",
  ) {
    add(new T.CylinderGeometry(r, r2, h, 24), x, y, z, c, id);
  }
  function ball(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    c: string,
    id = "",
    rz = 0,
  ) {
    add(
      new T.SphereGeometry(1, 12, 8).scale(w, h, d),
      x,
      y,
      z,
      c,
      id,
      0,
      0,
      rz,
    );
  }
  function plant(x: number, z: number, s = 1) {
    shade(x, z, 1.4 * s, 1.4 * s);
    cyl(x, 0.31 * s, z, 0.3 * s, 0.62 * s, metal, 0.22 * s);
    cyl(x, 1.01 * s, z, 0.021 * s, 1.13 * s, walnut);
    for (let i = 0; i < 80; i++) {
      const a = rnd() * pi * 2,
        y = rnd(),
        r = 0.48 * rnd() * Math.sin(pi * y);
      ball(
        x + Math.cos(a) * r * s,
        (0.87 + y * 1.42) * s,
        z + Math.sin(a) * r * s,
        0.063 * s,
        0.19 * s,
        0.088 * s,
        ["#253328", "#465932", "#797943", "#354626"][i % 4],
        "",
        Math.cos(a) * -1.1,
      );
    }
  }
  function frame(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    id: string,
    ry = 0,
  ) {
    box(x, y, z, w + 0.07, h + 0.07, 0.055, metal, "", ry);
    plane(x + Math.sin(ry) * 0.031, y, z + Math.cos(ry) * 0.031, w, h, id, ry);
  }
  function rings(x: number, z: number, y: number) {
    cyl(x, (6.4 + y) / 2, z, 0.008, 6.4 - y);
    for (let j = 0; j < 3; j++)
      add(
        new T.TorusGeometry(0.58 - j * 0.092, 0.018, 8, 68),
        x,
        y - 0.13 * j,
        z,
        "#fff9d8",
        "light",
        0.75 * j,
        1.25 - 0.54 * j,
      );
  }
  // Distant backdrop beyond the glazed walls.
  plane(0, 7, -39, 138, 46, "view");
  plane(0, 7, 39, 138, 46, "view", pi);
  plane(-39, 7, 0, 138, 46, "view", H);
  plane(39, 7, 0, 138, 46, "view", -H);
  box(0, -0.13, -2.8, 23, 0.26, 15.8, "#eac49b", "wood");
  box(-4.35, 6.53, 0, 14.2, 0.26, 10.2, oak, "wood");
  box(7, 3.52, -2.7, 9.1, 0.23, 15.6, white, "lime");
  for (const side of [-1, 1]) {
    box(side * 2.45, 3.2, -2.06, 0.26, 6.4, 6.12, white, "lime");
    box(side * 2.45, 4.88, 3, 0.26, 3.04, 4.1, white, "lime");
    box(side * 2.45, 1.68, 4.84, 0.26, 3.36, 0.42, stone, "lime");
    box(side * 2.45, 3.35, 2.8, 0.31, 0.08, 3.7, walnut, "wood");
    box(side * 1.66, 3.2, -5, 1.75, 6.4, 0.24, white, "lime");
    box(side * 0.79, 4.57, -4.85, 0.055, 2.22, 0.1, metal);
    box(side * 1.32, 1.7, 5, 0.09, 3.4, 0.14, metal);
    box(side * 2.08, 3.16, 5, 0.8, 6.3, 0.4, stone, "lime");
    box(side * 2.08, 1.91, 5.25, 0.12, 0.79, 0.13, metal);
    box(side * 2.08, 1.91, 5.33, 0.09, 0.7, 0.04, "#fff2be", "light");
  }
  box(0, 1.74, -5, 1.65, 3.48, 0.25, stone, "lime");
  box(0, 5.99, -5, 1.65, 0.82, 0.25, white, "lime");
  box(0, 4.52, -4.86, 0.05, 2.2, 0.1, metal);
  box(0, 3.36, -4.32, 4.9, 0.24, 1.4, oak, "wood");
  box(-0.85, 4.39, -3.65, 2.98, 0.05, 0.06, walnut);
  for (let i = 0; i <= 5; i++)
    box(-2.3 + i * 0.59, 3.92, -3.65, 0.021, 1, 0.025, metal);
  box(0, 3.45, 5, 4.6, 0.15, 0.16, metal);
  box(0, 5.26, 5, 0.07, 3.5, 0.15, metal);
  box(0, -0.11, 6.27, 5.4, 0.21, 2.44, stone, "lime");
  box(6.5, -0.15, 8.45, 9.8, 0.24, 6.78, stone, "lime");
  for (let i = 0; i < 7; i++) {
    box(0, -0.08 * i, 7.6 + i * 0.76, 3.6, 0.15, 0.72, stone, "lime");
    box(0, -0.08 * i, 7.97 + i * 0.76, 3.58, 0.028, 0.02, "#ffe39c", "light");
  }
  box(-6, -0.11, 9.5, 8.4, 0.21, 6.4, "#1598b0", "pool");
  for (let i = 0; i < 90; i++)
    box(
      -2 - rnd() * 7,
      -0.001,
      7 + rnd() * 5,
      0.1 + rnd() * 0.6,
      0.012,
      0.023,
      "#64cedb",
      "pool",
    );
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 5; i++)
      box(side * (2.6 + i * 1.76), 3.2, 5, 0.086, 6.45, 0.14, metal);
    box(side * 7, 3.4, 5, 8.9, 0.13, 0.16, metal);
    box(side * 7, 6.4, 5, 8.9, 0.22, 0.38, metal);
    plant(side * 1.74, 5.79, 0.84);
  }
  box(0, 6.4, 5, 5, 0.22, 0.38, metal);
  box(7, 5, 5, 8.9, 3.2, 0.24, stone, "lime");
  // Foyer and cantilevered stair.
  for (let j = 0; j < 19; j++) {
    const y = (j + 1) * 0.18,
      z = 0.85 - j * 0.246;
    box(1.48, y, z, 1.5, 0.092, 0.278, oak, "wood");
    box(1.49, y - 0.05, z + 0.099, 1.31, 0.014, 0.02, "#ffe9ad", "light");
    if (j % 3 === 0) box(0.78, y + 0.5, z, 0.023, 1, 0.023, metal);
  }
  add(
    new T.BoxGeometry(0.046, 0.055, 5.58),
    0.78,
    2.8,
    -1.36,
    walnut,
    "wood",
    0,
    0.632,
  );
  rings(0, 0.3, 4.55);
  plant(-0.92, -3.9, 0.96);
  box(-0.21, 0.009, 1.05, 1.27, 0.014, 6.7, "#a37f61", "lime");
  box(-2.055, 0.66, -1.06, 0.55, 0.61, 2.17, dark, "wood");
  shade(-2, -1.06, 1.1, 3);
  frame(-2.28, 2.23, -1.04, 1.7, 2.1, "art", H);
  ball(-2, 1.12, -0.56, 0.18, 0.2, 0.18, white);
  cyl(-2, 1.29, -0.56, 0.072, 0.16, white);
  // Great room.
  box(-11.4, 3.2, 0, 0.26, 6.4, 10.2, white, "lime");
  for (let i = 0; i < 8; i++)
    box(-7, 6.27, -4.8 + i * 1.38, 8.8, 0.25, 0.15, oak, "wood");
  for (const s of [-1, 1]) {
    box(-7 + s * 3.7, 3.2, -5, 1.7, 6.4, 0.24, white, "lime");
    for (const x of [1.41, 2.14, 2.89])
      box(-7 + s * x, 3, -4.97, 0.07, 6, 0.16, metal);
    box(-7 + s * 2.16, 3, -4.97, 1.55, 0.08, 0.16, metal);
    box(-7 + s * 2.16, 6, -4.97, 1.55, 0.9, 0.2, white, "lime");
  }
  box(-7, 3.2, -4.83, 2.83, 6.4, 0.5, stone, "lime");
  box(-7, 0.32, -4.3, 6.8, 0.22, 0.76, stone, "lime");
  box(-7, 0.81, -4.54, 2.01, 0.69, 0.13, metal);
  plane(-7, 0.79, -4.46, 1.88, 0.49, "fire");
  rings(-7, -0.62, 5.01);
  frame(-11.24, 2.34, -0.52, 2.37, 2.59, "ink", H);
  frame(-2.61, 2.34, -1.68, 2.23, 2.5, "ink", -H);
  plant(-3.72, -3.63, 1.26);
  plant(-10.48, 3.88, 1.1);
  box(-7, 0.015, -0.26, 6.47, 0.024, 5.98, "#cabcaa", "lime");
  function couch(x: number, z: number, a: number, count: number) {
    const w = count * 1.07,
      dx = Math.cos(a),
      dz = -Math.sin(a);
    shade(x, z, a ? 2.4 : w + 1.4, a ? w + 1.4 : 2.4, 0.035);
    soft(x, 0.29, z, w + 0.27, 0.43, 1.11, "#cbb79f", a);
    for (let i = 0; i < count; i++) {
      const b = x + dx * (i - (count - 1) / 2) * 1.07,
        c = z + dz * (i - (count - 1) / 2) * 1.07;
      soft(b, 0.51, c, 1.065, 0.19, 1.01, "#efe1c8", a);
      soft(b - dz * 0.48, 0.76, c + dx * 0.48, 1.06, 0.75, 0.26, "#dfcdb5", a);
      if (i % 2 === 0)
        soft(
          b - dz * 0.27,
          0.79,
          c + dx * 0.27,
          0.54,
          0.51,
          0.21,
          i === 0 ? "#6b6959" : "#ba744a",
          a,
          0.13,
        );
    }
    for (const side of [-1, 1])
      soft(
        x + dx * w * 0.5 * side,
        0.6,
        z + dz * w * 0.5 * side,
        0.24,
        0.45,
        1.1,
        "#d6c2ab",
        a,
      );
  }
  couch(-7, 1.87, 0, 4);
  couch(-9.57, -0.44, -H, 3);
  couch(-4.46, -0.44, H, 3);
  shade(-7, -0.49, 3.9, 2.7, 0.04);
  cyl(-7, 0.24, -0.49, 0.91, 0.37, dark);
  cyl(-7, 0.46, -0.49, 1.05, 0.092, walnut, 1.05, "wood");
  ball(-7.21, 0.63, -0.5, 0.23, 0.2, 0.23, stone);
  cyl(-7.21, 0.81, -0.5, 0.096, 0.15, stone);
  for (let j = 0; j < 3; j++)
    box(
      -6.5,
      0.54 + j * 0.056,
      -0.32,
      0.39,
      0.053,
      0.52,
      [white, metal, oak][j],
      "",
      0.15 * j,
    );
  // Kitchen, dining area and glass partition.
  box(2.45, 1.78, -7.78, 0.26, 3.62, 5.75, stone, "lime");
  box(11.4, 1.78, -2.79, 0.26, 3.62, 15.6, white, "lime");
  for (let i = 0; i < 7; i++)
    box(6.9, 3.28, 4.46 - i * 2.26, 8.76, 0.28, 0.23, dark, "wood");
  box(10.91, 0.52, -0.35, 0.75, 1.04, 7.43, walnut, "wood");
  box(10.83, 1.05, -0.35, 0.92, 0.095, 7.57, white, "lime");
  for (let i = 0; i < 10; i++) {
    const z = -3.74 + i * 0.75;
    box(10.94, 2.46, z, 0.65, 1.27, 0.735, walnut, "wood");
    box(10.54, 0.55, z, 0.07, 0.94, 0.728, walnut, "wood");
    box(10.49, 0.95, z, 0.05, 0.029, 0.41, gold);
  }
  box(10.72, 1.81, -0.35, 0.14, 0.031, 7.36, "#fff5d2", "light");
  box(10.91, 1.43, 3.62, 0.8, 2.85, 1.47, walnut, "wood");
  for (let j = 0; j < 2; j++) {
    box(10.497, 1.23 + j * 0.69, 3.61, 0.035, 0.65, 1.05, metal);
    box(10.44, 1.42 + j * 0.69, 3.61, 0.08, 0.03, 0.87, "#aaa5a0");
  }
  box(8.24, 0.5, -1.6, 1.4, 1, 4.6, dark, "wood");
  box(8.1, 1.04, -1.6, 1.8, 0.13, 4.92, white, "lime");
  for (const s of [-1, 1])
    box(8.1, 0.54, -1.6 + s * 2.42, 1.8, 1.08, 0.093, white, "lime");
  shade(8, -1.6, 3.4, 7);
  for (let i = 0; i < 4; i++) {
    const z = -3.19 + i * 1.03;
    cyl(6.96, 0.71, z, 0.285, 0.136, walnut);
    cyl(6.96, 0.365, z, 0.039, 0.68);
    cyl(6.96, 0.04, z, 0.23, 0.056);
    shade(6.96, z, 0.95, 0.95);
    cyl(8, 2.8, z, 0.012, 1.2);
    cyl(8, 2.36, z, 0.08, 0.29, gold);
    ball(8, 2.14, z, 0.154, 0.154, 0.154, "#fff6dc", "light");
  }
  cyl(8.34, 1.23, -0.48, 0.18, 0.28, stone, 0.088);
  ball(8.34, 1.53, -0.48, 0.24, 0.24, 0.22, "#425129");
  box(7.88, 0.8, 2.79, 3.62, 0.124, 1.21, walnut, "wood");
  shade(7.88, 2.79, 5, 2.95);
  for (const side of [-1, 1]) {
    cyl(7.88 + side * 1.14, 0.39, 2.79, 0.29, 0.77, metal);
    for (let i = 0; i < 4; i++) {
      const x = 6.56 + i * 0.87,
        z = 2.79 + 0.83 * side;
      soft(x, 0.49, z, 0.58, 0.14, 0.59, "#ae7853");
      soft(x, 0.78, z + 0.25 * side, 0.58, 0.61, 0.137, "#ab734f");
      for (const s of [-1, 1])
        for (const t of [-1, 1])
          box(x + 0.23 * s, 0.23, z + 0.19 * t, 0.04, 0.44, 0.04, metal);
    }
  }
  for (let i = 0; i < 8; i++) {
    const x = 6.66 + rnd() * 2.48,
      y = 1.91 + rnd() * 0.46;
    cyl(x, (3.4 + y) / 2, 2.77, 0.007, 3.4 - y);
    ball(x, y, 2.77, 0.135, 0.135, 0.135, "#fff2cf", "light");
  }
  for (const x of [2.6, 3.97, 5.27, 7.74, 9.23, 10.58, 11.24])
    box(x, 1.62, -4.78, 0.057, 3.25, 0.083, metal);
  box(6.9, 2.89, -4.78, 8.76, 0.05, 0.09, metal);
  box(6.9, 3.18, -4.78, 8.76, 0.52, 0.24, walnut, "wood");
  for (const s of [-1, 1]) {
    box(6.5 + s * 1.42, 1.92, -10.42, 0.1, 2.47, 0.16, metal);
    box(6.5 + s * 2.86, 1.75, -10.44, 2.97, 3.5, 0.26, white, "lime");
    const x = 6.5 + s * 2.63;
    box(x, 1.66, -10.17, 2.35, 3.32, 0.18, dark, "wood");
    for (let i = 0; i < 3; i++)
      box(x + (i - 1) * 1.13, 1.66, -9.95, 0.079, 3.28, 0.47, walnut, "wood");
    for (let i = 0; i < 6; i++) {
      const y = 0.23 + i * 0.51;
      box(x, y, -9.95, 2.3, 0.06, 0.5, walnut, "wood");
      box(x, y - 0.031, -9.86, 2.18, 0.008, 0.046, "#fdd5a2", "light");
      for (const a of [-1, 1]) {
        const n = 2 + Math.floor(rnd() * 8);
        for (let j = 0; j < n; j++) {
          const h = 0.24 + rnd() * 0.15,
            X = x + 0.56 * a + (j - n * 0.5) * 0.084;
          box(
            X,
            y + 0.034 + h * 0.5,
            -9.88,
            0.081,
            h,
            0.25,
            [stone, walnut, white, metal, "#a8977c", "#e6c38b"][
              Math.floor(rnd() * 6)
            ],
            "",
            0,
            j === n - 1 ? -0.2 : 0,
          );
          box(X, y + 0.102, -9.75, 0.062, 0.011, 0.009, gold);
        }
      }
    }
  }
  box(6.5, 0.58, -10.42, 3, 1.16, 0.28, white, "lime");
  box(6.5, 3.27, -10.42, 3, 0.36, 0.29, white, "lime");
  box(6.5, 2, -10.38, 0.046, 2, 0.11, metal);
  box(6.5, 1.16, -10.36, 2.96, 0.066, 0.36, walnut);
  box(6.5, 0.019, -7.99, 2.81, 0.032, 4.02, "#a34d39", "lime");
  for (let i = 0; i < 4; i++)
    for (const s of [-1, 1])
      box(
        6.5 + s * (1.32 - i * 0.054),
        0.037,
        -7.99,
        0.024,
        0.004,
        3.97,
        i % 2 ? stone : dark,
      );
  shade(6.5, -9, 3.5, 2.7, 0.05);
  box(6.5, 0.77, -9, 2.18, 0.087, 1, walnut, "wood");
  for (const s of [-1, 1])
    box(6.5 + s * 0.98, 0.4, -9, 0.08, 0.8, 0.92, dark, "wood");
  cyl(7.21, 0.95, -9.16, 0.13, 0.27, walnut, 0.174);
  cyl(7.21, 1.24, -9.16, 0.17, 0.316, "#fff6db", 0.19, "light");
  cyl(7.16, 0.83, -8.71, 0.132, 0.027, white);
  cyl(7.16, 0.89, -8.71, 0.077, 0.112, white, 0.054);
  cyl(7.16, 0.948, -8.71, 0.066, 0.002, dark);
  for (let i = 0; i < 5; i++)
    box(
      5.79,
      0.84 + i * 0.047,
      -9.07,
      0.39,
      0.046,
      0.31,
      [metal, stone, walnut, white, "#194539"][i],
      "",
      rnd() * 0.3,
    );
  box(6.5, 0.832, -8.93, 0.55, 0.031, 0.386, metal);
  box(6.5, 0.849, -8.943, 0.509, 0.004, 0.181, dark);
  for (let i = 0; i < 5; i++)
    for (let j = 0; j < 14; j++)
      box(
        6.273 + j * 0.035,
        0.852,
        -9.01 + i * 0.032,
        0.032,
        0.002,
        0.028,
        "#605c56",
      );
  box(6.5, 1.014, -9.119, 0.55, 0.355, 0.019, metal);
  plane(6.5, 1.014, -9.107, 0.525, 0.328125, "screen");
  for (const s of [-1, 1]) {
    shade(-7 + s * 2.6, -0.44, 2.6, 4.9, 0.038);
    shade(-7 + s * 2.6, -4.26, 3.8, 1.35);
    shade(6.5 + s * 2.7, -9.71, 4, 1.4);
    shade(s * 2.25, -1.67, 1.15, 8);
    shade(s * 2.22, 5.5, 1.7, 2.1);
    shade(6.5 + s * 0.98, -9.04, 0.65, 1.7, 0.044);
    for (let i = 0; i < 4; i++)
      shade(6.56 + i * 0.87, 2.79 + 0.83 * s, 1.19, 1.5);
  }
  shade(1.42, -1.2, 2.69, 6.38);
  shade(-7, 1.8, 5.5, 1.88, 0.038);
  shade(7.21, -9.16, 0.63, 0.51, 0.82);
  shade(6.5, -8.98, 1, 0.61, 0.82);
  shade(7.16, -8.71, 0.41, 0.35, 0.82);
  for (let i = 0; i < 8; i++) {
    box(-7, 6.13, -4.8 + i * 1.38, 8.71, 0.017, 0.023, "#ffefbc", "light");
  }
  for (const [id, parts] of Object.entries(batches)) {
    const g = mergeGeometries(parts);
    const mat = new T.MeshBasicMaterial({
      map: maps[id] ?? null,
      vertexColors: true,
      transparent: id === "shadow",
      depthWrite: id !== "shadow",
    });
    scene.add(new T.Mesh(g, mat));
    for (const part of parts) part.dispose();
  }
  const keys = [
    // time, x, eye height, z, heading, pitch, vertical field of view
    [0, -0.82, 2.38, 13, -3, 1, 68],
    [1.95, -0.53, 2.24, 11.6, -4, 0, 68],
    [2.5, -0.21, 1.91, 7.65, -3, 4, 72],
    [3.06, 0, 1.63, 4.41, 0, 8, 74],
    [3.65, 0, 1.59, 3.67, 0, 9, 74],
    [5.75, 0, 1.59, 3.67, 0, 9, 74],
    [6.27, -1.12, 1.62, 3.05, 50, 8, 76],
    [6.98, -4.13, 1.63, 3.25, 101, 10, 75],
    [7.55, -6.28, 1.63, 3.61, 69, 8, 76],
    [8.72, -7, 1.67, 3.52, 0, 7, 69],
    [9.3, -7, 1.67, 3.52, 0, 7, 69],
    [9.85, -6.28, 1.61, 3.16, -83, 7, 74],
    [10.28, -3.19, 1.57, 2.83, -90, 2, 73],
    [10.85, 1.17, 1.58, 2.78, -90, 1, 72],
    [11.43, 3.79, 1.57, 2.32, -67, 1, 74],
    [12.13, 4.94, 1.55, 1.86, -20, 0, 71],
    [12.7, 4.94, 1.55, 1.86, -20, 0, 71],
    [13.48, 5.54, 1.56, -2.61, -6, 0, 69],
    [14.14, 6.47, 1.51, -5.27, 0, -2, 70],
    [14.96, 6.5, 1.37, -7.45, 0, -4, 69],
    [15.49, 6.5, 1.37, -7.45, 0, -4, 69],
    [16.12, 6.5, 1.161, -8.35, 0, -9, 62],
    [16.76, 6.5, 1.014, -8.814, 0, 0, 58.5],
    [17.06, 6.5, 1.014, -8.93, 0, 0, 58.5],
  ];
  function draw(time: number, turn: number, tilt: number, moving: boolean) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(
      devicePixelRatio,
      Math.sqrt((moving ? 900000 : 2300000) / (w * h)),
    );
    if (
      canvas.width !== Math.floor(w * scale) ||
      canvas.height !== Math.floor(h * scale)
    )
      renderer.setSize(w * scale, h * scale, false);
    const i = Math.max(
      1,
      keys.findIndex((k) => k[0] >= Math.min(17.06, Math.max(0.001, time))),
    );
    const b = keys[i - 1],
      c = keys[i],
      a = keys[i - 2] || b,
      d = keys[i + 1] || c;
    const t = T.MathUtils.clamp((time - b[0]) / (c[0] - b[0]), 0, 1);
    // Monotone cubic interpolation keeps the camera inside doorways and still during holds.
    const pose = b.map((n, j) => {
      const tangent = (x: number, y: number) =>
        x * y <= 0 ? 0 : (2 * x * y) / (x + y);
      const m = tangent(n - a[j], c[j] - n),
        q = tangent(c[j] - n, d[j] - c[j]);
      return (
        n +
        (c[j] - n) * t * t * (3 - 2 * t) +
        t * (1 - t) * (m * (1 - t) - q * t)
      );
    });
    const rad = pi / 180;
    camera.aspect = w / h;
    camera.fov = pose[6] + Math.max(0, 1.38 - w / h) * 13;
    camera.position.set(pose[1], pose[2], pose[3]);
    camera.rotation.set(
      (pose[5] + tilt) * rad,
      (pose[4] + turn) * rad,
      0,
      "YXZ",
    );
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }
  function dispose() {
    for (const obj of scene.children) {
      const m = obj as T.Mesh<T.BufferGeometry, T.Material>;
      m.geometry.dispose();
      m.material.dispose();
    }
    for (const map of Object.values(maps)) map.dispose();
    renderer.dispose();
  }
  return { draw, dispose };
}

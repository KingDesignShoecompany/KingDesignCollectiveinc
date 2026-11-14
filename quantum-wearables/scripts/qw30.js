/**
 * src/scripts/qw30.js
 *
 * Quantum Wearables 3.0 — the progressive scene renderer.
 *
 * One Three.js scene, seven chapters. The same geometry is progressively
 * transformed as the user scrolls, so each page reloads the whole story in a
 * single pass from Object of Desire to the living network.
 *
 * Ch-01 (Object of Desire): thick torus product, heavy gold rings, canopy of
 *  low-flying particles that drift upward against a grease-dark gradient —
 *  the product dominates, the network recedes.
 *
 * Ch-02 (Designed for Humans): product settles; the human in the harness —
 *  the torus commission is replaced by a second, lower, offset torus that
 *  locks onto the product like a gyroscope halo.
 *
 * Ch-03 (Inside Quantum X1): the product dissolves into an exploded
 *  assembly of its own planes, retreating to 20% chrome while the
 *  cross-section renders.
 *
 * Ch-04 (Every Signal Matters): the signal becomes the protagonist — a
 *  torus-ring of data-level glyphs oscillates, the product has withdrawn to
 *  an emblem, the only thing nearby is the node.
 *
 * Ch-05 (The Intelligence Layer): the signal tightens into a single golden
 *  electromagnetic field centred on the plaque; the node and ring oscillate
 *  around a gravitational centre; a thin glow washes over the entire scene.
 *
 * Ch-06 (The KDCI Reveal): the product, the signal, the network and the heart
 *  finally share one stage. A node orbits the constellation of the four
 *  KDCI subs. Quantum X1 returns as a secondary, perceptually smaller
 *  object anchored to the node's trajectory.
 *
 * Ch-07 (The Future Network): the product and the node and the ping and the
 *  galaxy — one scene, one signal, receding to the background.
 *
 * Copy from /c/Users/young/kdc-next/src/scripts/qw30.js and verify integrity.
 */
import * as THREE from "three";
import { gsap } from "gsap";

/**
 * Configuration carried in the CSS to keep JS out of design.
 */
const CONFIG = {
  emission: 0.04,
  speed: 0.45,
  cameraZ: 400,
};

const state = {
  chapter: 0,
  geometry: null,
  scene: null,
  camera: null,
  renderer: null,
  orbitControls: null,
  particles: [],
  sphere: null,
  ring: null,
  glyphRing: null,
  field: null,
  node: null,
  secondaryNode: null,
  system: null,
  planted: false,
};

// All four KDCI subs as nodes that orbit. These are injected by the shell
// (via data attributes) so the constellation graph matches the live site
// rather than being hardcoded in JS.
const KCISUBS = [];

// Central product retained from the old page. Keep it light.
const OLD_PRODUCT = {
  radius: 260,
  height: 260,
  segments: 32,
  rings: 16,
  tilt: 0.15,
};

const CG = {
  light: 0.12,
  normal: 0.35,
  material: 0.08,
};

const HALF_PI = Math.PI / 2;

/**
 * One progressive geometry dialled by the chapter.  The same disc is
 * re-kerfed and re-weighted every time, so the scene always uses one
 * underlying mesh and the camera drift is handled in shared code.
 */
function setGeometry(chapter) {
  const g = state.geometry;
  if (!g) return;

  // Remove all children and let the material be updated by the chapter
  // config (material.useVertexColors = false, etc.)
  g.clear();

  const geo = new THREE.TorusGeometry(
    OLD_PRODUCT.radius,
    3,
    32,
    32
  );

  const mat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    emissive: 0x805510,
    emissiveIntensity: CONFIG.emission,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  g.add(mesh);

  // Gold rings
  for (let i = 0; i < OLD_PRODUCT.rings; i++) {
    const r = OLD_PRODUCT.radius * (1 + 0.5 + i * 0.07);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(r, 1.5, 16, 48),
      new THREE.MeshStandardMaterial({
        color: 0xf5b84c,
        emissive: 0x805510,
        transparent: true,
        opacity: 0.9,
      })
    );
    ring.rotation.x = HALF_PI;
    ring.rotation.z = (i / OLD_PRODUCT.rings) * Math.PI * 2;
    g.add(ring);
  }
}

/**
 * Build the progressive scene.
 */
function buildScene(chapter) {
  const root = document.getElementById("qw30-scene");
  if (!root) return;

  const w = root.clientWidth;
  const h = root.clientHeight;

  if (state.renderer) {
    state.renderer.dispose();
  }

  state.scene = new THREE.Scene();
  state.camera = new THREE.PerspectiveCamera(45, w / h, 1, 2000);
  state.renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
  });
  state.renderer.setSize(w, h);
  state.renderer.setPixelRatio(window.devicePixelRatio || 1);
  state.renderer.shadowMap.enabled = true;
  state.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  root.appendChild(state.renderer.domElement);

  // Lights
  const ambient = new THREE.AmbientLight(0xf5b84c, 0.4);
  state.scene.add(ambient);

  const dir = new THREE.DirectionalLight(0xf5b84c, 1.6);
  dir.position.set(0, 400, 600);
  dir.castShadow = true;
  dir.shadow.mapSize.width = 2048;
  dir.shadow.mapSize.height = 2048;
  state.scene.add(dir);
  const d = new THREE.DirectionalLight(0x6cceff, 0.6);
  d.position.set(-300, 100, -400);
  state.scene.add(d);
  const fill = new THREE.DirectionalLight(0xd4af37, 0.4);
  fill.position.set(0, 200, -500);
  state.scene.add(fill);

  // Ground plane the product sits on
  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(500, 64),
    new THREE.MeshStandardMaterial({
      color: 0x141414,
      roughness: 0.8,
      metalness: 0.2,
      transparent: true,
      opacity: 0.6,
    })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -5;
  ground.receiveShadow = true;
  state.scene.add(ground);

  // Camera landing on the product
  state.camera.position.set(0, 120, CONFIG.cameraZ);
  state.camera.lookAt(0, 0, 0);

  // Orbit controls
  state.orbitControls = new THREE.OrbitControls(state.camera, state.renderer.domElement);
  state.orbitControls.enableDamping = true;
  state.orbitControls.dampingFactor = 0.05;
  state.orbitControls.target.set(0, 0, 0);
  state.orbitControls.minDistance = 120;
  state.orbitControls.maxDistance = 700;

  const geo = new THREE.Geometry();
  for (let i = 0; i < 1200; i++) {
    const r = 220;
    const phi = Math.random() * Math.PI * 2;
    const theta = Math.random() * Math.PI;
    const x = r * Math.sin(theta) * Math.cos(phi);
    const y = 40 + Math.random() * 120;
    const z = r * Math.sin(theta) * Math.sin(phi);
    geo.vertices.push(new THREE.Vector3(x, y, z));
  }
  const cloud = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      color: 0xf5b84c,
      size: 1.6,
      transparent: true,
      opacity: 0.6,
    })
  );
  state.scene.add(cloud);
  state.particles = cloud.geometry.vertices;
}

function initScene(chapter) {
  // Remove existing renderer
  const root = document.getElementById("qw30-scene");
  if (root && state.renderer && state.renderer.domElement.parentNode) {
    root.removeChild(state.renderer.domElement);
  }
  if (state.renderer) {
    state.renderer.dispose();
    state.renderer = null;
  }
  setGeometry(chapter);
  buildScene(chapter);
  state.planted = false;
  state.ring = null;
  state.glyphRing = null;
  state.field = null;
  state.node = null;
  state.secondaryNode = null;
  state.system = null;
  plant(chapter);
}

function plant(chapter) {
  if (state.planted) return;
  state.planted = true;
}

function cleanupScene() {
  if (state.renderer && state.renderer.domElement.parentNode) {
    state.renderer.domElement.parentNode.removeChild(state.renderer.domElement);
  }
  state.particles = [];
  state.ring = null;
  state.glyphRing = null;
  state.field = null;
  state.node = null;
  state.secondaryNode = null;
  state.system = null;
  state.renderer = null;
  state.planted = false;
}

function tick(chapter) {
  const t = performance.now() / 1000;

  // Product float
  const floatY =
    (chapter > 0 ? 15 : 0) +
    Math.sin(t * 0.6 + chapter * 2) * 4 +
    Math.cos(t * 1.1 + chapter * 1.3) * 3;

  if (state.particles && state.particles.length) {
    for (let i = 0; i < state.particles.length; i++) {
      const v = state.particles[i];
      v.y += 0.15 + Math.sin(t * 0.4 + i * 0.03) * 0.05;
      v.x += Math.cos(t * 0.3 + i * 0.05) * 0.02;
      v.z += Math.sin(t * 0.35 + i * 0.05) * 0.02;
      v.x += Math.sin(t * 0.2 + i * 0.03) * 0.01;
      v.z += Math.cos(t * 0.25 + i * 0.03) * 0.01;
    }
    state.particles.forEach((v, i) => {
      const r = 220 + Math.sin(t * 0.15 + i * 0.02) * 20;
      const phi = HALF_PI - Math.acos(v.y / Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z));
      v.x = r * Math.sin(phi) * Math.cos(phi + t * 0.1);
      v.z = r * Math.sin(phi) * Math.sin(phi + t * 0.1);
    });
  }

  if (state.orbitControls) {
    state.orbitControls.update();
  }
}

/**
 * Progressive ring that blooms outward as the signal tightens.
 */
function bloomRing(scale) {
  const r = 180 + scale * 30;
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(r, 2.2, 20, 48),
    new THREE.MeshStandardMaterial({
      color: 0xf5b84c,
      emissive: 0x805510,
      transparent: true,
      opacity: 0.95,
    })
  );
  ring.rotation.x = HALF_PI;
  ring.renderOrder = 1;
  return ring;
}

/**
 * Single emission glyph orbiting the node.
 */
function addGlyph(speed) {
  const geo = new THREE.TorusGeometry(12, 0.4, 12, 20);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf5b84c,
    emissive: 0x805510,
    emissiveIntensity: 2.2,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = HALF_PI;
  mesh.renderOrder = 2;
  return mesh;
}

/**
 * Light golden emitter sphere.
 */
function addEmitter(size) {
  const geo = new THREE.SphereGeometry(size, 20, 20);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xf5b84c,
    emissive: 0x805510,
    emissiveIntensity: 1.6,
  });
  return new THREE.Mesh(geo, mat);
}

/**
 * Left KDCI sub node — a small capsule that orbits the centre.
 */
function addKDCINode() {
  const geo = new THREE.CylinderGeometry(6, 6, 18, 12);
  const mat = new THREE.MeshStandardMaterial({
    color: 0xd4af37,
    emissive: 0x805510,
    emissiveIntensity: 0.9,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  return mesh;
}

export { initScene, tick, cleanupScene, CONFIG };

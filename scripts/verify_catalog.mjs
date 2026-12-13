import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');

const catalogJsonPath = path.join(ROOT, 'catalog.json');
const catalogDataPath = path.join(ROOT, 'assets', 'catalog-data.js');
const enginePath = path.join(ROOT, 'assets', 'engine.js');
const indexPath = path.join(ROOT, 'index.html');

const catalog = JSON.parse(fs.readFileSync(catalogJsonPath, 'utf8'));

// 1. Verify catalog.json and assets/catalog-data.js deep parity
const dataCode = fs.readFileSync(catalogDataPath, 'utf8');
const dataCtx = { window: {} };
vm.runInNewContext(dataCode, dataCtx);
const catalogData = dataCtx.window.WARM_ORANGE_CATALOG;

assert.ok(catalogData && Array.isArray(catalogData.components), 'assets/catalog-data.js must define window.WARM_ORANGE_CATALOG.components');
assert.equal(catalog.components.length, catalogData.components.length, 'catalog.json and catalog-data.js component counts must match');
assert.ok(catalog.components.length >= 48 && catalog.components.length <= 64, `Component count ${catalog.components.length} must be in 48..64`);
assert.equal(JSON.stringify(catalog), JSON.stringify(catalogData), 'catalog.json and assets/catalog-data.js must be deeply identical');

// 2. Verify 4 visual worldviews
const requiredThemes = ['dark-cinema', 'warm-editorial', 'swiss-white', 'cyber-terminal'];
assert.ok(Array.isArray(catalog.themes), 'catalog.themes must exist');
const themeIds = new Set(catalog.themes.map((t) => t.id));
const skinIds = new Set((catalog.skins || []).map((s) => s.id));
for (const th of requiredThemes) {
  assert.ok(themeIds.has(th), `catalog.themes missing required worldview: ${th}`);
  assert.ok(skinIds.has(th), `catalog.skins missing required worldview: ${th}`);
}

// 3. Evaluate assets/engine.js & live-render every single component on a mock Canvas2D
const engineCode = fs.readFileSync(enginePath, 'utf8');
const engineCtx = {
  window: {},
  performance: { now: () => 0 },
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: () => {},
  MediaRecorder: undefined,
};
engineCtx.window = engineCtx;
vm.runInNewContext(engineCode, engineCtx);
const { MotionStageEngine, SKINS } = engineCtx.WarmOrangeEngine || {};
assert.ok(typeof MotionStageEngine === 'function', 'engine.js must export MotionStageEngine');
for (const th of requiredThemes) {
  assert.ok(SKINS[th], `engine.js SKINS missing required worldview: ${th}`);
}

const renderSceneMatch = engineCode.match(/renderScene\s*\([^)]*\)\s*\{[\s\S]*?\n\s{4}\}/);
assert.ok(renderSceneMatch, 'Could not locate renderScene() in assets/engine.js');
const renderSceneBody = renderSceneMatch[0];

const mockCtx = {
  save() {}, restore() {}, clearRect() {}, fillRect() {}, strokeRect() {}, rect() {},
  beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, arcTo() {}, ellipse() {},
  quadraticCurveTo() {}, bezierCurveTo() {},
  fill() {}, stroke() {}, clip() {}, translate() {}, rotate() {}, scale() {}, transform() {}, setTransform() {},
  fillText() {}, strokeText() {}, measureText: (s) => ({ width: String(s || '').length * 14 }),
  setLineDash() {}, drawImage() {}, roundRect() {},
  createLinearGradient: () => ({ addColorStop() {} }),
  createRadialGradient: () => ({ addColorStop() {} }),
};
const mockCanvas = { width: 1920, height: 1080, style: {}, getContext: () => mockCtx };

const seenIds = new Set();
const seenTypes = new Set();
const slotCounts = { A: 0, B: 0, C: 0, D: 0 };

for (const comp of catalog.components) {
  assert.ok(comp.id && typeof comp.id === 'string', 'Component missing string id');
  assert.ok(!seenIds.has(comp.id), `Duplicate component id: ${comp.id}`);
  seenIds.add(comp.id);

  assert.ok(comp.type && typeof comp.type === 'string', `Component #${comp.id} missing type`);
  assert.ok(!seenTypes.has(comp.type), `Duplicate component type: ${comp.type}`);
  seenTypes.add(comp.type);

  assert.ok(comp.name && typeof comp.name === 'string', `Component #${comp.id} missing name`);
  assert.ok(comp.title && typeof comp.title === 'string', `Component #${comp.id} missing title`);
  assert.ok(comp.group && typeof comp.group === 'string', `Component #${comp.id} missing group`);
  assert.ok(comp.desc && typeof comp.desc === 'string', `Component #${comp.id} missing desc`);

  assert.ok(['A', 'B', 'C', 'D'].includes(comp.cameraSlot), `Component #${comp.id} invalid cameraSlot: ${comp.cameraSlot}`);
  slotCounts[comp.cameraSlot] += 1;

  assert.ok(Array.isArray(comp.recommendedThemes) && comp.recommendedThemes.length > 0, `Component #${comp.id} missing recommendedThemes array`);
  for (const rt of comp.recommendedThemes) {
    assert.ok(requiredThemes.includes(rt), `Component #${comp.id} has unknown recommendedTheme: ${rt}`);
  }

  assert.equal(comp.supportsTransparent, true, `Component #${comp.id} must have supportsTransparent === true`);
  assert.equal(comp.defaultData?.type, comp.type, `Component #${comp.id} defaultData.type mismatch`);
  assert.ok(renderSceneBody.includes(`case '${comp.type}':`), `engine.js renderScene() missing case '${comp.type}' (#${comp.id})`);

  // Smoke-render component hero frame without any Studio dependencies
  const eng = new MotionStageEngine(mockCanvas);
  eng.setProject({
    title: comp.title,
    aspectRatio: '16:9',
    skin: comp.defaultSkin || 'dark-cinema',
    fps: 30,
    scenes: [comp.defaultData],
  });
  eng.renderAt(Number(comp.heroFrame || 2.1));
}

// 4. Verify index.html inline script parses cleanly & legacy studio/checker files stay deleted
const indexHtml = fs.readFileSync(indexPath, 'utf8');
const scriptMatches = [...indexHtml.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
assert.ok(scriptMatches.length > 0, 'index.html must include gallery inline script');
scriptMatches.forEach((m, idx) => {
  if (m[1].trim()) new vm.Script(m[1], { filename: `index.html#inline-${idx + 1}` });
});
assert.equal(fs.existsSync(path.join(ROOT, 'studio.html')), false, 'Legacy studio.html must remain removed');
assert.equal(fs.existsSync(path.join(ROOT, 'checker.html')), false, 'Legacy checker.html must remain removed');

// 5. Verify README.md & README_EN.md contain only the single GitHub Pages link
for (const docName of ['README.md', 'README_EN.md']) {
  const txt = fs.readFileSync(path.join(ROOT, docName), 'utf8');
  const urls = [...new Set([...txt.matchAll(/https?:\/\/[^)\s"<>]+/g)].map((m) => m[0]))];
  assert.deepEqual(urls, ['https://junzixie.github.io/agares-motion-skill/'], `${docName} must contain only the single GitHub Pages gallery URL, got: ${urls.join(', ')}`);
}

// 6. Verify zero local path or upstream leak across all repo text files
const forbidden = [
  /(?:E:\\AI\\|E:\/AI\/|E:\\Agares\\|E:\/Agares\/|E:\\xiangmu|C:\\Users\\Administrator|C:\/Users\/Administrator)/i,
  /video-shotcraft/i,
];
function scan(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '_verify') continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) scan(full);
    else if (/\.(html|js|mjs|json|md|css|txt)$/i.test(ent.name)) {
      if (ent.name === 'verify_catalog.mjs') continue;
      const txt = fs.readFileSync(full, 'utf8');
      for (const rx of forbidden) {
        assert.ok(!rx.test(txt), `Forbidden pattern ${rx} matched in ${full}`);
      }
    }
  }
}
scan(ROOT);

console.log(`PASS: Verified & smoke-rendered all ${catalog.components.length} components, clean gallery index.html, single-link READMEs, and zero leaks.`);
console.log(`Worldviews (${requiredThemes.length}): ${requiredThemes.join(', ')}`);
console.log(`Camera slots: A=${slotCounts.A}, B=${slotCounts.B}, C=${slotCounts.C}, D=${slotCounts.D}`);

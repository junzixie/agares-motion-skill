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
const studioPath = path.join(ROOT, 'assets', 'studio.js');

const catalog = JSON.parse(fs.readFileSync(catalogJsonPath, 'utf8'));

// Evaluate assets/catalog-data.js in isolated VM context
const dataCode = fs.readFileSync(catalogDataPath, 'utf8');
const dataCtx = { window: {} };
vm.runInNewContext(dataCode, dataCtx);
const catalogData = dataCtx.window.WARM_ORANGE_CATALOG;

assert.ok(catalogData && Array.isArray(catalogData.components), 'assets/catalog-data.js must define window.WARM_ORANGE_CATALOG.components');
assert.equal(catalog.components.length, catalogData.components.length, 'catalog.json and catalog-data.js component counts must match');
assert.ok(catalog.components.length >= 32 && catalog.components.length <= 36, `Component count ${catalog.components.length} must be in 32..36`);
assert.equal(JSON.stringify(catalog), JSON.stringify(catalogData), 'catalog.json and assets/catalog-data.js must be deeply identical');

// Verify 4 visual worldviews
const requiredThemes = ['dark-cinema', 'warm-editorial', 'swiss-white', 'cyber-terminal'];
assert.ok(Array.isArray(catalog.themes), 'catalog.themes must exist');
const themeIds = new Set(catalog.themes.map((t) => t.id));
const skinIds = new Set((catalog.skins || []).map((s) => s.id));
for (const th of requiredThemes) {
  assert.ok(themeIds.has(th), `catalog.themes missing required worldview: ${th}`);
  assert.ok(skinIds.has(th), `catalog.skins missing required worldview: ${th}`);
}

// Evaluate assets/engine.js SKINS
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
const engineSkins = engineCtx.WarmOrangeEngine?.SKINS || {};
for (const th of requiredThemes) {
  assert.ok(engineSkins[th], `engine.js SKINS missing required worldview: ${th}`);
}

// Extract renderScene body in engine.js and renderInspectorForm body in studio.js
const renderSceneMatch = engineCode.match(/renderScene\s*\([^)]*\)\s*\{[\s\S]*?\n\s{4}\}/);
assert.ok(renderSceneMatch, 'Could not locate renderScene() in assets/engine.js');
const renderSceneBody = renderSceneMatch[0];

const studioCode = fs.readFileSync(studioPath, 'utf8');
const formMatch = studioCode.match(/function\s+renderInspectorForm\s*\(\)\s*\{[\s\S]*?\n\s{2}\}/);
assert.ok(formMatch, 'Could not locate renderInspectorForm() in assets/studio.js');
const formBody = formMatch[0];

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

  assert.ok(
    renderSceneBody.includes(`case '${comp.type}':`),
    `engine.js renderScene() missing case '${comp.type}' (#${comp.id})`
  );
  assert.ok(
    formBody.includes(`d.type === '${comp.type}'`),
    `studio.js renderInspectorForm() missing branch for d.type === '${comp.type}' (#${comp.id})`
  );
}

console.log(`PASS: Verified ${catalog.components.length} components across catalog.json, catalog-data.js, engine.js, and studio.js.`);
console.log(`Worldviews (${requiredThemes.length}): ${requiredThemes.join(', ')}`);
console.log(`Camera slots: A=${slotCounts.A}, B=${slotCounts.B}, C=${slotCounts.C}, D=${slotCounts.D}`);

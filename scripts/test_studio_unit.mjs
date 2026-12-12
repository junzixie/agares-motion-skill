#!/usr/bin/env node
/**
 * Agares Motion Studio — Automated Unit, DSP & Security Regression Suite (Zero-Dependency Node.js 18+)
 * Covers:
 *  1. Offline voice-beat RMS envelope & silence pause cutting accuracy (synthetic PCM waveform)
 *  2. Continuous monologue soft-dip auto-splitting within [minSceneSec, maxSceneSec]
 *  3. Four-slot (A/B/C/D) zero-adjacent-duplicate smart casting against 36-component catalog.json
 *  4. Manual merge & split scene operations preserving exact timeline sync
 *  5. 5 one-click viral topic presets & brand accent swatches schema validation
 *  6. Real DOM XSS defense test running assets/studio.js in a mock-DOM VM with malicious scenes.json
 *  7. Inline HTML <script> syntax verification & zero local path / upstream ad leak audit
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(__filename), '..');
const require = createRequire(import.meta.url);

const catalog = JSON.parse(fs.readFileSync(path.join(ROOT, 'catalog.json'), 'utf8'));
const VoiceBeat = require(path.join(ROOT, 'assets', 'voice-beat.js'));
const Presets = require(path.join(ROOT, 'assets', 'presets.js'));
const ScreenZoom = require(path.join(ROOT, 'assets', 'screen-zoom.js'));
const ShareLink = require(path.join(ROOT, 'assets', 'share-link.js'));
const ZipStore = require(path.join(ROOT, 'assets', 'zip-store.js'));

const validTypes = new Set(catalog.components.map((c) => c.type));
const validSkins = new Set(catalog.skins.map((s) => s.id));
const compByType = new Map(catalog.components.map((c) => [c.type, c]));

let passed = 0;
function test(name, fn) {
  fn();
  passed += 1;
  console.log(`[PASS] ${name}`);
}

/** Synthesize deterministic mono PCM samples from timed speech/silence segments. */
function synthesizeVoicePcm(sampleRate, timelineSpec) {
  const totalSec = timelineSpec.reduce((s, seg) => s + seg.dur, 0);
  const totalSamples = Math.round(totalSec * sampleRate);
  const out = new Float32Array(totalSamples);
  let cursor = 0;
  for (const seg of timelineSpec) {
    const count = Math.round(seg.dur * sampleRate);
    const amp = seg.amp || 0;
    for (let i = 0; i < count && (cursor + i) < totalSamples; i++) {
      const t = (cursor + i) / sampleRate;
      if (amp > 0.01) {
        // Multi-harmonic speech-like burst
        out[cursor + i] = amp * (0.65 * Math.sin(2 * Math.PI * 220 * t) + 0.35 * Math.sin(2 * Math.PI * 520 * t));
      } else {
        // Subtle deterministic room floor
        out[cursor + i] = amp * Math.sin(2 * Math.PI * 60 * t);
      }
    }
    cursor += count;
  }
  return { samples: out, sampleRate, totalSec };
}

// 1. Offline voice-beat silence cutting accuracy
test('Voice-beat RMS silence detection cuts synthetic speech + pauses accurately', () => {
  const sr = 16000;
  // 4 spoken clauses separated by 3 pauses (midpoints: 3.375s, 6.70s, 8.95s; total: 12.60s)
  const pcm = synthesizeVoicePcm(sr, [
    { dur: 3.10, amp: 0.48 },
    { dur: 0.55, amp: 0.002 },
    { dur: 2.75, amp: 0.45 },
    { dur: 0.60, amp: 0.002 },
    { dur: 1.70, amp: 0.50 },
    { dur: 0.50, amp: 0.002 },
    { dur: 3.40, amp: 0.46 },
  ]);

  const res = VoiceBeat.detectVoiceSegments(pcm.samples, pcm.sampleRate, {
    silenceThreshold: 0.12,
    minSilenceSec: 0.35,
    minSceneSec: 1.8,
    maxSceneSec: 6.0,
  });

  assert.equal(res.segments.length, 4, `Expected 4 voice segments, got ${res.segments.length}`);
  assert.equal(res.cutPoints.length, 3, `Expected 3 cut points, got ${res.cutPoints.length}`);

  const expectedCuts = [3.375, 6.70, 8.95];
  expectedCuts.forEach((exp, idx) => {
    const diff = Math.abs(res.cutPoints[idx] - exp);
    assert.ok(diff <= 0.12, `Cut #${idx + 1} expected ~${exp}s, got ${res.cutPoints[idx]}s (diff=${diff.toFixed(3)}s)`);
  });

  const sumDur = res.segments.reduce((acc, seg) => acc + seg.durationSec, 0);
  assert.ok(Math.abs(sumDur - pcm.totalSec) <= 0.06, `Summed duration ${sumDur}s must match audio ${pcm.totalSec}s`);
});

// 2. Long continuous monologue soft-dip auto-splitting
test('Voice-beat splits continuous speech > maxSceneSec at lowest-energy dip', () => {
  const sr = 16000;
  const pcm = synthesizeVoicePcm(sr, [
    { dur: 5.25, amp: 0.50 },
    { dur: 0.30, amp: 0.14 }, // soft breath dip centered at 5.40s (above hard silence threshold)
    { dur: 5.45, amp: 0.50 },
  ]);

  const res = VoiceBeat.detectVoiceSegments(pcm.samples, pcm.sampleRate, {
    silenceThreshold: 0.10,
    minSilenceSec: 0.35,
    minSceneSec: 2.0,
    maxSceneSec: 6.0,
  });

  assert.ok(res.segments.length >= 2, `Expected >=2 segments, got ${res.segments.length}`);
  for (const seg of res.segments) {
    assert.ok(seg.durationSec <= 6.15, `Segment duration ${seg.durationSec}s exceeded maxSceneSec`);
    assert.ok(seg.durationSec >= 1.9, `Segment duration ${seg.durationSec}s below minSceneSec`);
  }
  assert.ok(Math.abs(res.cutPoints[0] - 5.40) <= 0.35, `Soft split should land near 5.40s dip, got ${res.cutPoints[0]}s`);
});

// 3. Four-slot (A/B/C/D) zero-adjacent-duplicate smart casting
test('Four-slot smart caster enforces A->B/C/D->A cadence with zero adjacent duplicate types', () => {
  const syntheticSegments = Array.from({ length: 12 }, (_, i) => ({
    index: i,
    startSec: i * 3.0,
    endSec: (i + 1) * 3.0,
    durationSec: i === 3 || i === 8 ? 1.9 : 3.2,
    peakRms: 0.4,
    energyScore: 0.7,
  }));

  const scenes = VoiceBeat.autoCastFourSlotScenes(syntheticSegments, catalog.components, {
    skin: 'dark-cinema',
    annotateTimeSubtitles: true,
  });

  assert.equal(scenes.length, 12);
  assert.equal(compByType.get(scenes[0].type)?.cameraSlot, 'A', 'Opening scene must be A slot');
  assert.equal(compByType.get(scenes[11].type)?.cameraSlot, 'A', 'Closing scene must be A slot');

  const slotsSeen = new Set();
  for (let i = 0; i < scenes.length; i++) {
    const sc = scenes[i];
    assert.ok(validTypes.has(sc.type), `Invalid casted type: ${sc.type}`);
    slotsSeen.add(compByType.get(sc.type).cameraSlot);
    if (i > 0) {
      assert.notEqual(sc.type, scenes[i - 1].type, `Adjacent duplicate component type at index ${i}: ${sc.type}`);
    }
  }
  assert.ok(slotsSeen.has('A') && slotsSeen.has('B') && slotsSeen.has('C') && slotsSeen.has('D'),
    `Expected all 4 camera slots A/B/C/D, saw: ${[...slotsSeen].join(',')}`);
});

// 4. Manual merge & split scene operations
test('Manual scene split & merge preserve total duration and avoid adjacent duplicates', () => {
  const initial = [
    { type: 'hero-wall', duration: 4.0, subtitle: '第一幕测试', _voiceStart: 0, _voiceEnd: 4.0 },
    { type: 'cta-outro', duration: 3.6, subtitle: '结尾测试', _voiceStart: 4.0, _voiceEnd: 7.6 },
  ];
  const splitRes = VoiceBeat.splitSceneAt(initial, 0, 0.5, catalog.components);
  assert.ok(splitRes && splitRes.scenes.length === 3);
  assert.notEqual(splitRes.scenes[0].type, splitRes.scenes[1].type);
  assert.notEqual(splitRes.scenes[1].type, splitRes.scenes[2].type);
  const sumAfterSplit = splitRes.scenes.reduce((a, s) => a + s.duration, 0);
  assert.ok(Math.abs(sumAfterSplit - 7.6) < 0.02, `Split total duration drifted: ${sumAfterSplit}`);

  const mergeRes = VoiceBeat.mergeAdjacentScenes(splitRes.scenes, 0, 'next');
  assert.ok(mergeRes && mergeRes.scenes.length === 2);
  const sumAfterMerge = mergeRes.scenes.reduce((a, s) => a + s.duration, 0);
  assert.ok(Math.abs(sumAfterMerge - 7.6) < 0.02, `Merge total duration drifted: ${sumAfterMerge}`);
});

// 5. One-click topic presets & brand swatches schema check
test('All 5 one-click topic presets use valid catalog types, valid skins, and zero adjacent duplicates', () => {
  assert.equal(Presets.TOPIC_PRESETS.length, 5, 'Must provide 5 one-click viral presets');
  assert.ok(Presets.BRAND_ACCENT_SWATCHES.length >= 6, 'Must provide >=6 brand accent swatches');

  const seenPresetIds = new Set();
  for (const preset of Presets.TOPIC_PRESETS) {
    assert.ok(preset.id && !seenPresetIds.has(preset.id), `Duplicate/empty preset id: ${preset.id}`);
    seenPresetIds.add(preset.id);
    const p = preset.project;
    assert.ok(p && Array.isArray(p.scenes) && p.scenes.length >= 4, `Preset ${preset.id} needs >=4 scenes`);
    assert.ok(validSkins.has(p.skin), `Preset ${preset.id} has unknown skin: ${p.skin}`);
    assert.match(p.accentColor, /^#[0-9a-fA-F]{6}$/, `Preset ${preset.id} has invalid accentColor: ${p.accentColor}`);

    for (let i = 0; i < p.scenes.length; i++) {
      const sc = p.scenes[i];
      assert.ok(validTypes.has(sc.type), `Preset ${preset.id} scene #${i} unknown type: ${sc.type}`);
      assert.ok(typeof sc.duration === 'number' && sc.duration >= 0.8 && sc.duration <= 12,
        `Preset ${preset.id} scene #${i} invalid duration: ${sc.duration}`);
      if (i > 0) {
        assert.notEqual(sc.type, p.scenes[i - 1].type, `Preset ${preset.id} adjacent duplicate type at #${i}`);
      }
    }
  }
});

// 6. Real DOM XSS regression test executing assets/studio.js in mock-DOM VM (async init)
async function runAsyncXssAndApiTest() {
  const innerHtmlWrites = [];
  const elementsById = new Map();

  function createMockEl(tag = 'div', id = '') {
    let _innerHTML = '';
    const classes = new Set();
    const attrs = new Map();
    const children = [];
    const el = {
      tagName: tag.toUpperCase(),
      id,
      value: '',
      textContent: '',
      title: '',
      disabled: false,
      hidden: false,
      type: '',
      min: '',
      max: '',
      step: '',
      rows: 3,
      width: 1920,
      height: 1080,
      dataset: {},
      style: {},
      children,
      className: '',
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        toggle: (c, force) => (force === undefined ? (classes.has(c) ? classes.delete(c) : classes.add(c)) : (force ? classes.add(c) : classes.delete(c))),
        contains: (c) => classes.has(c),
      },
      setAttribute: (k, v) => attrs.set(k, String(v)),
      getAttribute: (k) => attrs.get(k) ?? null,
      appendChild: (child) => { children.push(child); return child; },
      querySelector: () => createMockEl('span'),
      addEventListener: () => {},
      focus: () => {},
      click: () => {},
      select: () => {},
      remove: () => {},
      getBoundingClientRect: () => ({ left: 0, width: 400 }),
      getContext: () => ({
        save() {}, restore() {}, clearRect() {}, fillRect() {}, strokeRect() {}, rect() {},
        beginPath() {}, closePath() {}, moveTo() {}, lineTo() {}, arc() {}, arcTo() {}, ellipse() {},
        quadraticCurveTo() {}, bezierCurveTo() {},
        fill() {}, stroke() {}, clip() {}, translate() {}, rotate() {}, scale() {}, transform() {}, setTransform() {},
        fillText() {}, strokeText() {}, measureText: (s) => ({ width: String(s || '').length * 14 }),
        setLineDash() {}, drawImage() {}, roundRect() {},
        createLinearGradient: () => ({ addColorStop() {} }),
        createRadialGradient: () => ({ addColorStop() {} }),
      }),
      toDataURL: () => 'data:image/png;base64,iVBORw0KGgo=',
      get innerHTML() { return _innerHTML; },
      set innerHTML(val) {
        _innerHTML = String(val);
        if (_innerHTML) innerHtmlWrites.push({ id: el.id || el.className || el.tagName, html: _innerHTML });
      },
    };
    if (id) elementsById.set(id, el);
    return el;
  }

  const domListeners = {};
  const storageMap = new Map();
  const mockDocument = {
    activeElement: null,
    body: createMockEl('body'),
    getElementById(id) {
      if (!elementsById.has(id)) createMockEl(id.includes('Canvas') || id === 'stage' ? 'canvas' : 'div', id);
      return elementsById.get(id);
    },
    createElement: (tag) => createMockEl(tag),
    querySelector: () => createMockEl('div'),
    addEventListener: (ev, fn) => { (domListeners[ev] ||= []).push(fn); },
    execCommand: () => true,
  };

  const sandbox = {
    console,
    Math, Date, JSON, Array, Object, String, Number, Boolean, RegExp, Set, Map, Error, SyntaxError, Promise,
    Float32Array, Uint8Array, Uint32Array, DataView, ArrayBuffer,
    TextEncoder, TextDecoder, CompressionStream, DecompressionStream, Buffer, btoa, atob,
    URLSearchParams,
    setTimeout: () => 1,
    clearTimeout: () => {},
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    performance: { now: () => 0 },
    location: { search: '', hash: '', href: 'http://localhost/studio.html' },
    history: { replaceState: () => {} },
    document: mockDocument,
    localStorage: {
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => storageMap.set(k, String(v)),
      removeItem: (k) => storageMap.delete(k),
    },
    navigator: { clipboard: { writeText: async () => {} } },
    addEventListener: () => {},
    Image: function MockImage() { this.complete = false; this.naturalWidth = 0; },
    Audio: function MockAudio() { this.pause = () => {}; this.play = async () => {}; },
    URL: { createObjectURL: () => 'blob:mock', revokeObjectURL: () => {} },
    Blob: class MockBlob {
      constructor(parts, opts) { this.parts = parts; this.type = opts && opts.type || ''; this.size = 128; }
    },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);

  for (const rel of [
    'assets/catalog-data.js',
    'assets/voice-beat.js',
    'assets/presets.js',
    'assets/screen-zoom.js',
    'assets/share-link.js',
    'assets/zip-store.js',
    'assets/engine.js',
    'assets/studio.js',
  ]) {
    const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    vm.runInContext(code, ctx, { filename: rel });
  }

  for (const fn of domListeners.DOMContentLoaded || []) {
    await fn();
  }
  assert.ok(sandbox.warmOrangeStudio, 'window.warmOrangeStudio must be initialized');

  const xssType = '<img src=x onerror=alert(1)>';
  const maliciousPayload = {
    title: '<svg onload=alert(2)>',
    aspectRatio: '16:9',
    skin: 'dark-cinema',
    accentColor: '#FF0000;background:url(javascript:alert(5))',
    screenshotUrl: 'javascript:alert(4)',
    scenes: [
      {
        type: xssType,
        duration: 3.5,
        subtitle: '"><script>alert(3)</script>',
        screenshotUrl: 'javascript:alert(6)',
      },
    ],
  };

  innerHtmlWrites.length = 0;
  sandbox.warmOrangeStudio.importScenesJson(maliciousPayload);

  assert.ok(innerHtmlWrites.length > 0, 'Expected DOM renders after importScenesJson');
  let sawEscapedPayload = false;
  for (const w of innerHtmlWrites) {
    assert.ok(!/<img\b/i.test(w.html), `Unescaped <img tag in ${w.id}: ${w.html}`);
    assert.ok(!/<svg\b/i.test(w.html), `Unescaped <svg tag in ${w.id}: ${w.html}`);
    assert.ok(!/<script\b/i.test(w.html), `Unescaped <script tag in ${w.id}: ${w.html}`);
    if (w.html.includes('&lt;img src=x onerror=alert(1)&gt;')) {
      sawEscapedPayload = true;
    }
  }
  assert.ok(sawEscapedPayload, 'Escaped XSS string must appear in rendered DOM proving active sanitization');

  const proj = sandbox.warmOrangeStudio.getProjectJson();
  assert.equal(proj.screenshotUrl, '', 'Top-level javascript: screenshotUrl must be stripped');
  assert.equal(proj.scenes[0].screenshotUrl, '', 'Scene-level javascript: screenshotUrl must be stripped');
  assert.equal(proj.accentColor, '', 'Malformed CSS-injection accentColor must be rejected');

  // Verify preset loading, brand accent override, splitScene & mergeScene via Studio API
  assert.equal(sandbox.warmOrangeStudio.applyPreset('ai-tool-demo'), true);
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().scenes.length, 5);
  assert.equal(sandbox.warmOrangeStudio.setBrandAccent('#10b981'), '#10B981');
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().accentColor, '#10B981');
  assert.equal(sandbox.warmOrangeStudio.splitScene(0, 0.5), true);
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().scenes.length, 6);
  assert.equal(sandbox.warmOrangeStudio.mergeScene(0, 'next'), true);
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().scenes.length, 5);

  // Verify S3 toggles (transparent <-> greenScreen mutual exclusion + Karaoke modes) & #s= share round-trip in Studio VM
  assert.equal(sandbox.warmOrangeStudio.setTransparentBg(true), true);
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().transparentBg, true);
  assert.equal(sandbox.warmOrangeStudio.setGreenScreenBg(true), true);
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().greenScreenBg, true);
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().transparentBg, false, 'Enabling greenScreen must turn off transparentBg');
  assert.equal(sandbox.warmOrangeStudio.setKaraokeMode('standard'), 'standard');
  assert.equal(sandbox.warmOrangeStudio.setKaraokeMode('off'), 'off');
  assert.equal(sandbox.warmOrangeStudio.setKaraokeMode('karaoke'), 'karaoke');

  const generatedShare = await sandbox.warmOrangeStudio.generateShareLink();
  assert.ok(generatedShare.hash.startsWith('#s='), 'generateShareLink must produce #s= hash');
  const loadedShareOk = await sandbox.warmOrangeStudio.loadFromShareHash(generatedShare.hash);
  assert.equal(loadedShareOk, true, 'loadFromShareHash must unpack and load project');
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().scenes.length, 5);

  // Malicious #s= hash payload must be sanitized through importScenesJson + escapeHtml
  const maliciousShare = await ShareLink.encodeProjectToHash({
    title: '<svg onload=alert(9)>',
    aspectRatio: '16:9',
    skin: 'dark-cinema',
    accentColor: 'red;background:url(javascript:alert(1))',
    screenshotUrl: 'javascript:alert(7)',
    scenes: [{ type: '<img src=x onerror=alert(8)>', duration: 3.0, subtitle: '<script>alert(9)</script>' }],
  });
  innerHtmlWrites.length = 0;
  await sandbox.warmOrangeStudio.loadFromShareHash(maliciousShare.hash);
  for (const w of innerHtmlWrites) {
    assert.ok(!/<img\b/i.test(w.html), `Unescaped <img from #s= hash in ${w.id}`);
    assert.ok(!/<svg\b/i.test(w.html), `Unescaped <svg from #s= hash in ${w.id}`);
    assert.ok(!/<script\b/i.test(w.html), `Unescaped <script from #s= hash in ${w.id}`);
  }
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().screenshotUrl, '');
  assert.equal(sandbox.warmOrangeStudio.getProjectJson().accentColor, '');

  passed += 1;
  console.log('[PASS] Live Studio VM DOM XSS escape + URL sanitization + S3 toggles + #s= share round-trip');
}

// 8. S3 Screen Studio spring zoom interpolation & strict viewport boundary clamping
test('Screen Studio spring zoom interpolation, click ripple, SFX cues & strict boundary clamping', () => {
  assert.equal(ScreenZoom.springEase(0), 0);
  assert.equal(ScreenZoom.springEase(1), 1);
  assert.ok(ScreenZoom.springEase(0.35) > 0.5, 'Spring ease must rise briskly');

  const kfs = ScreenZoom.generateDemoKeyframes(18);
  assert.equal(kfs.length, 3, 'Demo generator must return 3 keyframes');
  assert.ok(kfs[0].time < kfs[1].time && kfs[1].time < kfs[2].time, 'Keyframes must be sorted chronologically');

  const first = kfs[0];
  const before = ScreenZoom.evaluateScreenZoom(Math.max(0, first.time - 0.5), kfs, 18);
  assert.equal(before.zoom, 1, 'Zoom must be 1.0 outside keyframe windows');
  assert.equal(before.phase, 'idle');

  const entering = ScreenZoom.evaluateScreenZoom(first.time + 0.12, kfs, 18);
  assert.equal(entering.phase, 'enter');
  assert.ok(entering.zoom > 1.05 && entering.rippleProgress > 0 && entering.rippleProgress < 1, 'Entering must zoom + show ripple');

  const holding = ScreenZoom.evaluateScreenZoom(first.time + first.enterSec + 0.3, kfs, 18);
  assert.equal(holding.phase, 'hold');
  assert.ok(Math.abs(holding.zoom - first.zoom) <= 0.05, 'Hold phase must stay near target zoom');
  assert.equal(holding.lensOpacity, 1, 'Optical lens must be fully visible during hold');

  const exiting = ScreenZoom.evaluateScreenZoom(first.time + first.enterSec + first.holdSec + first.exitSec * 0.5, kfs, 18);
  assert.equal(exiting.phase, 'exit');
  assert.ok(exiting.zoom < first.zoom && exiting.zoom > 1, 'Exit phase must smoothly ease back to 1.0');

  // Strict boundary clamping at extreme corners (top-left & bottom-right)
  for (const [fx, fy] of [[0.0, 0.0], [0.02, 0.98], [0.99, 0.01], [1.0, 1.0]]) {
    const vp = ScreenZoom.computeClampedViewport(1920, 1080, 1080, 1920, 2.5, fx, fy);
    assert.ok(vp.sx >= 0, `sx out of bounds: ${vp.sx}`);
    assert.ok(vp.sy >= 0, `sy out of bounds: ${vp.sy}`);
    assert.ok(vp.sx + vp.sw <= 1920.01, `sx+sw exceeded videoW: ${vp.sx + vp.sw}`);
    assert.ok(vp.sy + vp.sh <= 1080.01, `sy+sh exceeded videoH: ${vp.sy + vp.sh}`);
    assert.ok(vp.screenFocusX >= vp.dx && vp.screenFocusX <= vp.dx + vp.dw, 'screenFocusX must stay within frame');
    assert.ok(vp.screenFocusY >= vp.dy && vp.screenFocusY <= vp.dy + vp.dh, 'screenFocusY must stay within frame');
  }

  const cues = ScreenZoom.collectZoomSfxCues(kfs, 18);
  assert.ok(cues.some((c) => c.kind === 'whoosh') && cues.some((c) => c.kind === 'snap'), 'Zoom SFX cues must include whoosh and snap');
});

// 9. S3 Discrete integer-frame Karaoke subtitle engine
test('Discrete integer-frame Karaoke subtitle maps contiguous frames with zero gaps & preserves ASCII tokens', () => {
  const text = '离线编码 H.264 MP4 支持 Canvas2D 30fps 零抖动';
  const tl = ScreenZoom.buildKaraokeWordFrames(text, 3.6, 30);
  assert.equal(tl.fps, 30);
  assert.equal(tl.totalFrames, 108);
  assert.ok(tl.words.length >= 6);
  assert.ok(tl.words.some((w) => w.text === 'H.264'), 'ASCII token H.264 must not be split');
  assert.ok(tl.words.some((w) => w.text === 'Canvas2D'), 'ASCII token Canvas2D must not be split');

  assert.equal(tl.words[0].startFrame, 0);
  assert.equal(tl.words[tl.words.length - 1].endFrame, tl.totalFrames);
  for (let i = 0; i < tl.words.length; i++) {
    const w = tl.words[i];
    assert.ok(Number.isInteger(w.startFrame) && Number.isInteger(w.endFrame), 'Frame boundaries must be strict integers');
    assert.ok(w.endFrame > w.startFrame, 'Every token must span >= 1 integer frame');
    if (i > 0) {
      assert.equal(w.startFrame, tl.words[i - 1].endFrame, 'Adjacent tokens must be contiguous with zero gaps');
    }
  }

  const startState = ScreenZoom.evaluateKaraokeAtTime(text, 0.0, 3.6, 30);
  const midState = ScreenZoom.evaluateKaraokeAtTime(text, 1.8, 3.6, 30);
  const endState = ScreenZoom.evaluateKaraokeAtTime(text, 3.55, 3.6, 30);
  assert.equal(startState.frame, 0);
  assert.equal(midState.frame, 54);
  assert.ok(startState.activeIndex <= midState.activeIndex && midState.activeIndex <= endState.activeIndex, 'Active word index must progress monotonically');
});

// 10. S3 CompressionStream('deflate-raw') #s= share link + zip-bomb & XSS guard + local ISO SVG QR
async function runShareLinkAndQrTest() {
  const sampleProj = {
    title: '爆款工具测评_5幕分享',
    aspectRatio: '9:16',
    skin: 'cyber-terminal',
    accentColor: '#00F0FF',
    karaokeMode: 'karaoke',
    screenshotUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
    scenes: [
      { type: 'hero-wall', duration: 3.6, badge: '实测', bigNumber: 10, bigUnit: '秒', subtitle: '十秒出片零安装', screenshotUrl: 'blob:http://localhost/abc' },
      { type: 'verdict-strike-slam', duration: 2.0, mythText: '旧痛点', truthText: '直接分享链接复刻', subtitle: '一条链接复刻模板' },
    ],
  };

  const enc = await ShareLink.encodeProjectToHash(sampleProj);
  assert.ok(enc.hash.startsWith('#s='), 'Hash must start with #s=');
  assert.equal(enc.strippedCount, 2, 'Must strip both top-level dataURL and scene-level blob URL');
  assert.ok(enc.compressedBytes < enc.rawBytes, `deflate-raw must shrink payload (${enc.compressedBytes} < ${enc.rawBytes})`);

  const dec = await ShareLink.decodeHashToProject(`https://example.com/studio.html${enc.hash}`);
  assert.equal(dec.title, sampleProj.title);
  assert.equal(dec.aspectRatio, '9:16');
  assert.equal(dec.skin, 'cyber-terminal');
  assert.equal(dec.accentColor, '#00F0FF');
  assert.equal(dec.scenes.length, 2);
  assert.equal(dec.screenshotUrl, '');
  assert.equal(dec.scenes[0].screenshotUrl, '');

  // Zip-bomb protection: highly compressible payload exceeding maxDecompressedBytes must be rejected
  const hugeJson = JSON.stringify({ title: 'bomb', scenes: [{ type: 'hero-wall', subtitle: 'A'.repeat(20000) }] });
  const cs = new CompressionStream('deflate-raw');
  const w = cs.writable.getWriter();
  w.write(new TextEncoder().encode(hugeJson));
  w.close();
  const bombBuf = new Uint8Array(await new Response(cs.readable).arrayBuffer());
  const bombToken = Buffer.from(bombBuf).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  await assert.rejects(
    () => ShareLink.decodeHashToProject(`#s=${bombToken}`, { maxDecompressedBytes: 4096 }),
    /超过安全上限/,
    'Oversized decompressed payload must be rejected'
  );

  // Prototype pollution & javascript: URL interception
  const polluted = ShareLink.sanitizeSharedProject(JSON.parse('{"title":"x","__proto__":{"polluted":true},"screenshotUrl":"javascript:alert(1)","scenes":[{"type":"hero-wall","screenshotUrl":"data:text/html,<script>1</script>"}]}'));
  assert.equal(({}).polluted, undefined, 'Prototype must not be polluted');
  assert.equal(polluted.screenshotUrl, '');
  assert.equal(polluted.scenes[0].screenshotUrl, '');

  // Local pure-JS ISO SVG QR code generation (zero external network calls)
  const shareUrl = `https://junzixie.github.io/agares-motion-skill/studio.html${enc.hash}`;
  const qr = ShareLink.renderQrSvg(shareUrl, { pixelSize: 220 });
  assert.ok(qr.svg.startsWith('<svg xmlns="http://www.w3.org/2000/svg"'), 'QR output must be valid SVG');
  assert.ok(qr.svg.endsWith('</svg>'), 'QR SVG must close cleanly');
  assert.ok(!/https?:\/\/api\.|qrserver|chart\.googleapis/i.test(qr.svg), 'QR SVG must not reference any external QR API');
  const mat = ShareLink.generateQrMatrix(shareUrl);
  assert.equal(mat.matrix.length, mat.size);
  // Verify top-left, top-right, bottom-left 7x7 finder outer borders are dark (1)
  for (let i = 0; i < 7; i++) {
    assert.equal(mat.matrix[0][i], 1, 'Top-left finder top border');
    assert.equal(mat.matrix[i][0], 1, 'Top-left finder left border');
    assert.equal(mat.matrix[0][mat.size - 1 - i], 1, 'Top-right finder top border');
    assert.equal(mat.matrix[mat.size - 1][i], 1, 'Bottom-left finder bottom border');
  }

  passed += 1;
  console.log('[PASS] Native deflate-raw #s= share link round-trip + zip-bomb/XSS guard + pure-JS ISO SVG QR');
}

// 11. S3 Zero-dependency PKZIP packager (CRC32 + real binary PKZIP validation)
test('Pure-JS PKZIP packager creates valid CRC32-verified ZIP with PNG frames and UTF-8 README', () => {
  // Known standard IEEE 802.3 CRC-32 test vector: crc32("123456789") === 0xCBF43926
  assert.equal(ZipStore.crc32(new TextEncoder().encode('123456789')), 0xCBF43926, 'CRC-32 must match IEEE 802.3 vector');

  const fakePng = new Uint8Array([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D]);
  const readme = ZipStore.buildJianyingReadme({ title: '测试透明序列', fps: 24, totalFrames: 2, width: 1080, height: 1920 });
  const zipBytes = ZipStore.createZipBytes([
    { name: 'frames/frame_0001.png', data: fakePng },
    { name: 'frames/frame_0002.png', data: fakePng },
    { name: 'README_剪映导入说明.txt', data: readme },
  ]);

  const dv = new DataView(zipBytes.buffer, zipBytes.byteOffset, zipBytes.byteLength);
  // Verify EOCD at end (22 bytes, comment length 0)
  const eocdPos = zipBytes.length - 22;
  assert.equal(dv.getUint32(eocdPos, true), 0x06054B50, 'Missing EOCD signature');
  assert.equal(dv.getUint16(eocdPos + 10, true), 3, 'EOCD entry count must be 3');
  const cdOffset = dv.getUint32(eocdPos + 16, true);
  assert.equal(dv.getUint32(cdOffset, true), 0x02014B50, 'Missing Central Directory signature');

  // Parse all 3 local file headers & verify CRC32 + exact payload bytes
  let p = 0;
  const extracted = [];
  for (let i = 0; i < 3; i++) {
    assert.equal(dv.getUint32(p, true), 0x04034B50, `Entry #${i} missing Local File Header signature`);
    assert.equal(dv.getUint16(p + 6, true) & 0x0800, 0x0800, `Entry #${i} missing UTF-8 flag`);
    const storedCrc = dv.getUint32(p + 14, true);
    const compSize = dv.getUint32(p + 18, true);
    const nameLen = dv.getUint16(p + 26, true);
    const extraLen = dv.getUint16(p + 28, true);
    const name = new TextDecoder().decode(zipBytes.subarray(p + 30, p + 30 + nameLen));
    const dataStart = p + 30 + nameLen + extraLen;
    const payload = zipBytes.subarray(dataStart, dataStart + compSize);
    assert.equal(ZipStore.crc32(payload), storedCrc, `CRC-32 mismatch for ${name}`);
    extracted.push({ name, payload });
    p = dataStart + compSize;
  }
  assert.equal(extracted[0].name, 'frames/frame_0001.png');
  assert.deepEqual(Array.from(extracted[0].payload), Array.from(fakePng));
  assert.equal(extracted[2].name, 'README_剪映导入说明.txt');
  assert.ok(new TextDecoder().decode(extracted[2].payload).includes('100% 零黑底'), 'UTF-8 README content preserved');
});

// 7. Inline HTML script syntax & zero local path / upstream leak audit
test('HTML inline scripts parse cleanly and repository has zero local path or upstream ad leaks', () => {
  for (const htmlName of ['index.html', 'checker.html', 'studio.html']) {
    const html = fs.readFileSync(path.join(ROOT, htmlName), 'utf8');
    const scriptMatches = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)];
    scriptMatches.forEach((m, idx) => {
      const src = m[1];
      if (src.trim()) {
        new vm.Script(src, { filename: `${htmlName}#inline-${idx + 1}` });
      }
    });
  }

  const forbidden = [
    /(?:E:\\AI\\|E:\/AI\/|E:\\Agares\\|E:\/Agares\/|E:\\xiangmu|C:\\Users\\Administrator|C:\/Users\/Administrator)/i,
    /video-shotcraft/i,
  ];
  function scan(dir) {
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '_verify') continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) {
        scan(full);
      } else if (/\.(html|js|mjs|json|md|css|txt)$/i.test(ent.name)) {
        if (ent.name === 'test_studio_unit.mjs') continue; // contains regex patterns itself
        const txt = fs.readFileSync(full, 'utf8');
        for (const rx of forbidden) {
          assert.ok(!rx.test(txt), `Forbidden local path / upstream leak matched ${rx} in ${full}`);
        }
      }
    }
  }
  scan(ROOT);
});

await runAsyncXssAndApiTest();
await runShareLinkAndQrTest();
console.log(`\nALL STUDIO UNIT & SECURITY TESTS PASSED (${passed}/${passed})`);

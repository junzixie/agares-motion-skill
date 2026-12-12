/* Agares Motion Skill — Zero-Backend URL Hash Template Sharing (#s=...) + Pure-JS ISO QR SVG
 * Zero server, zero external QR API, zero dependencies. Works in Browser (window.AgaresShareLink) & Node.js 18+.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.AgaresShareLink = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  const MAX_RAW_BYTES = 64 * 1024;
  const MAX_ENCODED_CHARS = 24000;
  const MAX_DECOMPRESSED_BYTES = 128 * 1024;
  const MAX_SCENES = 60;
  const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

  function utf8Encode(str) {
    return new TextEncoder().encode(String(str));
  }

  function utf8Decode(bytes) {
    return new TextDecoder('utf-8', { fatal: false }).decode(bytes);
  }

  function bytesToBase64Url(bytes) {
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    const b64 = typeof btoa === 'function'
      ? btoa(binary)
      : Buffer.from(bytes).toString('base64');
    return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function base64UrlToBytes(b64url) {
    const clean = String(b64url || '').trim();
    if (!clean || !/^[A-Za-z0-9_-]+$/.test(clean)) {
      throw new Error('分享链接编码包含非法字符');
    }
    if (clean.length > MAX_ENCODED_CHARS) {
      throw new Error('分享链接超出安全长度上限');
    }
    const padLen = (4 - (clean.length % 4)) % 4;
    const b64 = clean.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat(padLen);
    if (typeof atob === 'function') {
      const bin = atob(b64);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    }
    return new Uint8Array(Buffer.from(b64, 'base64'));
  }

  function sanitizeHexColor(v) {
    if (typeof v !== 'string') return '';
    const s = v.trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : '';
  }

  function sanitizeShareUrl(url) {
    if (typeof url !== 'string') return '';
    const s = url.trim();
    if (!s) return '';
    // Strip heavy inline dataURLs & local blob URLs; reject javascript:/data:text/html
    if (/^(data:|blob:|javascript:|vbscript:|file:)/i.test(s)) return '';
    if (/^https?:\/\/[^\s"'<>]+$/i.test(s) && s.length <= 512) return s;
    if (/^[./A-Za-z0-9_-][./A-Za-z0-9_\-%]*\.(png|jpe?g|webp|gif|bmp)(\?[^"'<>]*)?$/i.test(s)) return s;
    return '';
  }

  function deepSanitizeValue(val, depth = 0) {
    if (depth > 8) return '';
    if (val === null || val === undefined) return '';
    if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
    if (typeof val === 'boolean') return val;
    if (typeof val === 'string') return val.slice(0, 1200);
    if (Array.isArray(val)) {
      return val.slice(0, MAX_SCENES).map((item) => deepSanitizeValue(item, depth + 1));
    }
    if (typeof val === 'object') {
      const out = {};
      const keys = Object.keys(val).slice(0, 64);
      for (const k of keys) {
        if (FORBIDDEN_KEYS.has(k)) continue;
        if (k === 'screenshotUrl' || k === 'imageUrl' || k === 'audioUrl') {
          out[k] = sanitizeShareUrl(val[k]);
        } else {
          out[k] = deepSanitizeValue(val[k], depth + 1);
        }
      }
      return out;
    }
    return '';
  }

  /**
   * Strip large binary dataURL / blob assets before encoding into URL hash,
   * returning `{ cleaned, strippedCount }`.
   */
  function stripHeavyAssetsForShare(project) {
    if (!project || typeof project !== 'object' || !Array.isArray(project.scenes) || !project.scenes.length) {
      throw new Error('当前工程缺少有效 scenes 数组，无法生成分享链接');
    }
    let strippedCount = 0;
    const checkStrip = (u) => {
      if (typeof u === 'string' && /^(data:|blob:)/i.test(u.trim())) {
        strippedCount += 1;
        return '';
      }
      return sanitizeShareUrl(u);
    };

    const cleaned = {
      v: 1,
      title: String(project.title || 'Agares 分享模板').slice(0, 120),
      aspectRatio: project.aspectRatio === '9:16' ? '9:16' : '16:9',
      skin: String(project.skin || 'dark-cinema').slice(0, 40),
      accentColor: sanitizeHexColor(project.accentColor || ''),
      transparentBg: Boolean(project.transparentBg),
      karaokeMode: ['karaoke', 'standard', 'off'].includes(project.karaokeMode) ? project.karaokeMode : 'karaoke',
      sfxPreset: ['subtle', 'cinema', 'off'].includes(project.sfxPreset) ? project.sfxPreset : 'subtle',
      fps: 30,
      scenes: project.scenes.slice(0, MAX_SCENES).map((sc) => {
        const copy = deepSanitizeValue(sc, 1);
        if (sc && typeof sc === 'object' && sc.screenshotUrl) {
          copy.screenshotUrl = checkStrip(sc.screenshotUrl);
        }
        return copy;
      }),
    };
    if (project.screenshotUrl) {
      const safeTop = checkStrip(project.screenshotUrl);
      if (safeTop) cleaned.screenshotUrl = safeTop;
    }
    return { cleaned, strippedCount };
  }

  function sanitizeSharedProject(parsed) {
    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.scenes) || !parsed.scenes.length) {
      throw new Error('分享链接不包含有效多幕配置');
    }
    const safe = deepSanitizeValue(parsed, 0);
    safe.title = String(safe.title || '分享模板').slice(0, 120);
    safe.aspectRatio = safe.aspectRatio === '9:16' ? '9:16' : '16:9';
    safe.skin = typeof safe.skin === 'string' ? safe.skin.slice(0, 40) : 'dark-cinema';
    safe.accentColor = sanitizeHexColor(safe.accentColor || '');
    safe.transparentBg = Boolean(safe.transparentBg);
    safe.karaokeMode = ['karaoke', 'standard', 'off'].includes(safe.karaokeMode) ? safe.karaokeMode : 'karaoke';
    safe.sfxPreset = ['subtle', 'cinema', 'off'].includes(safe.sfxPreset) ? safe.sfxPreset : 'subtle';
    safe.screenshotUrl = sanitizeShareUrl(safe.screenshotUrl || '');
    safe.fps = 30;
    safe.scenes = (Array.isArray(safe.scenes) ? safe.scenes : []).slice(0, MAX_SCENES).map((sc) => {
      const obj = (sc && typeof sc === 'object' && !Array.isArray(sc)) ? sc : { type: 'hero-wall' };
      obj.screenshotUrl = sanitizeShareUrl(obj.screenshotUrl || '');
      if (obj.duration !== undefined) {
        const dur = Number(obj.duration);
        obj.duration = Number.isFinite(dur) ? Math.max(0.8, Math.min(12, dur)) : 4.0;
      }
      return obj;
    });
    if (!safe.scenes.length) throw new Error('分享模板场景列表为空');
    return safe;
  }

  async function deflateRaw(bytes) {
    if (typeof CompressionStream === 'undefined') {
      throw new Error('当前运行环境不支持原生 CompressionStream("deflate-raw")');
    }
    const cs = new CompressionStream('deflate-raw');
    const writer = cs.writable.getWriter();
    const writePromise = writer.write(bytes).then(() => writer.close());
    const reader = cs.readable.getReader();
    const chunks = [];
    let total = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      total += value.byteLength;
    }
    await writePromise;
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.byteLength;
    }
    return out;
  }

  async function inflateRawWithLimit(bytes, maxBytes = MAX_DECOMPRESSED_BYTES) {
    if (typeof DecompressionStream === 'undefined') {
      throw new Error('当前运行环境不支持原生 DecompressionStream("deflate-raw")');
    }
    const ds = new DecompressionStream('deflate-raw');
    const writer = ds.writable.getWriter();
    // Avoid unhandled rejection if reader aborts early due to size limit
    const writePromise = writer.write(bytes).then(() => writer.close()).catch(() => {});
    const reader = ds.readable.getReader();
    const chunks = [];
    let total = 0;
    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
          await reader.cancel().catch(() => {});
          throw new Error(`分享链接解压体积超过安全上限（${maxBytes} 字节）`);
        }
        chunks.push(value);
      }
    } finally {
      await writePromise;
    }
    const out = new Uint8Array(total);
    let offset = 0;
    for (const c of chunks) {
      out.set(c, offset);
      offset += c.byteLength;
    }
    return out;
  }

  /**
   * Compress project JSON into `#s=<base64url>` hash using native CompressionStream('deflate-raw').
   */
  async function encodeProjectToHash(project, opts = {}) {
    const { cleaned, strippedCount } = stripHeavyAssetsForShare(project);
    const jsonStr = JSON.stringify(cleaned);
    const rawBytes = utf8Encode(jsonStr);
    const maxRaw = Number(opts.maxRawBytes) || MAX_RAW_BYTES;
    if (rawBytes.byteLength > maxRaw) {
      throw new Error(`模板文案体积过大（${rawBytes.byteLength} 字节，上限 ${maxRaw} 字节），请精简幕数或导出工程 .json 文件分享`);
    }
    const compressed = await deflateRaw(rawBytes);
    const token = bytesToBase64Url(compressed);
    if (token.length > MAX_ENCODED_CHARS) {
      throw new Error('压缩后的分享链接超出浏览器 URL 安全长度限制');
    }
    return {
      hash: `#s=${token}`,
      token,
      rawBytes: rawBytes.byteLength,
      compressedBytes: compressed.byteLength,
      strippedCount,
    };
  }

  /**
   * Extract `#s=...` token from a URL or hash string, inflate with zip-bomb guard,
   * and run strict security sanitization.
   */
  async function decodeHashToProject(hashOrUrl, opts = {}) {
    const str = String(hashOrUrl || '').trim();
    let token = str;
    const hashIdx = str.indexOf('#');
    if (hashIdx >= 0) token = str.slice(hashIdx + 1);
    const match = token.match(/(?:^|&)s=([A-Za-z0-9_-]+)/);
    if (match) token = match[1];
    else if (token.startsWith('s=')) token = token.slice(2);
    if (!token) throw new Error('未找到有效的 #s= 模板分享参数');

    const compressed = base64UrlToBytes(token);
    const maxDecompressed = Number(opts.maxDecompressedBytes) || MAX_DECOMPRESSED_BYTES;
    const rawBytes = await inflateRawWithLimit(compressed, maxDecompressed);
    const jsonText = utf8Decode(rawBytes);
    let parsed;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      throw new Error('分享链接内容损坏，无法解析为 JSON');
    }
    return sanitizeSharedProject(parsed);
  }

  function extractShareToken(hashStr) {
    const h = String(hashStr || '').replace(/^#/, '');
    const m = h.match(/(?:^|&)s=([A-Za-z0-9_-]+)/);
    return m ? m[1] : '';
  }

  /* =========================================================================
   * PURE-JS ISO/IEC 18004 QR CODE GENERATOR (Byte Mode, ECC Level L, v1..v40)
   * Zero external dependencies, zero network requests, 100% locally scannable.
   * ========================================================================= */

  // GF(256) with primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
  const GF_EXP = new Uint8Array(512);
  const GF_LOG = new Uint8Array(256);
  (function initGf() {
    let x = 1;
    for (let i = 0; i < 255; i++) {
      GF_EXP[i] = x;
      GF_LOG[x] = i;
      x <<= 1;
      if (x & 0x100) x ^= 0x11D;
    }
    for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
  })();

  function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
  }

  function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
      const next = new Array(poly.length + 1).fill(0);
      const factor = GF_EXP[i];
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], factor);
      }
      poly = next;
    }
    return poly;
  }

  function rsComputeRemainder(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const buf = new Uint8Array(data.length + ecCount);
    buf.set(data, 0);
    for (let i = 0; i < data.length; i++) {
      const coef = buf[i];
      if (coef !== 0) {
        for (let j = 1; j < gen.length; j++) {
          buf[i + j] ^= gfMul(gen[j], coef);
        }
      }
    }
    return buf.slice(data.length);
  }

  // ISO/IEC 18004 ECC Level L specs for Versions 1..40:
  // [totalCodewords, ecPerBlock, g1Blocks, g1DataCw, g2Blocks, g2DataCw]
  const QR_L_SPECS = [
    null,
    [26, 7, 1, 19, 0, 0], [44, 10, 1, 34, 0, 0], [70, 15, 1, 55, 0, 0], [100, 20, 1, 80, 0, 0],
    [134, 26, 1, 108, 0, 0], [172, 18, 2, 68, 0, 0], [196, 20, 2, 78, 0, 0], [242, 24, 2, 97, 0, 0],
    [292, 30, 2, 116, 0, 0], [346, 18, 2, 68, 2, 69], [404, 20, 4, 81, 0, 0], [466, 24, 2, 92, 2, 93],
    [532, 26, 4, 107, 0, 0], [581, 30, 3, 115, 1, 116], [655, 22, 5, 87, 1, 88], [733, 24, 5, 98, 1, 99],
    [815, 28, 1, 107, 5, 108], [901, 30, 5, 120, 1, 121], [991, 28, 3, 113, 4, 114], [1085, 28, 3, 107, 5, 108],
    [1156, 28, 4, 116, 4, 117], [1258, 28, 2, 111, 7, 112], [1364, 30, 4, 121, 5, 122], [1474, 30, 6, 117, 4, 118],
    [1588, 26, 8, 106, 4, 107], [1706, 28, 10, 114, 2, 115], [1828, 30, 8, 122, 4, 123], [1921, 30, 3, 117, 10, 118],
    [2051, 30, 7, 116, 7, 117], [2185, 30, 5, 115, 10, 116], [2323, 30, 13, 115, 3, 116], [2465, 30, 17, 115, 0, 0],
    [2611, 30, 17, 115, 1, 116], [2761, 30, 13, 115, 6, 116], [2876, 30, 12, 121, 7, 122], [3034, 30, 6, 121, 14, 122],
    [3196, 30, 17, 122, 4, 123], [3362, 30, 4, 122, 18, 123], [3532, 30, 20, 117, 4, 118], [3706, 30, 19, 118, 6, 119],
  ];

  // Alignment pattern centers for Versions 2..40
  const ALIGN_POS = [
    [], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34],
    [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50], [6, 30, 54], [6, 32, 58], [6, 34, 62],
    [6, 26, 46, 66], [6, 26, 48, 70], [6, 26, 50, 74], [6, 30, 54, 78], [6, 30, 56, 82], [6, 30, 58, 86], [6, 34, 62, 90],
    [6, 28, 50, 72, 94], [6, 26, 50, 74, 98], [6, 30, 54, 78, 102], [6, 28, 54, 80, 106], [6, 32, 58, 84, 110], [6, 30, 58, 86, 114], [6, 34, 62, 90, 118],
    [6, 26, 50, 74, 98, 122], [6, 30, 54, 78, 102, 126], [6, 26, 52, 78, 104, 130], [6, 30, 56, 82, 108, 134], [6, 34, 60, 86, 112, 138], [6, 30, 58, 86, 114, 142], [6, 34, 62, 90, 118, 146],
    [6, 30, 54, 78, 102, 126, 150], [6, 24, 50, 76, 102, 128, 154], [6, 28, 54, 80, 106, 132, 158], [6, 32, 58, 84, 110, 136, 162], [6, 26, 54, 82, 110, 138, 166], [6, 30, 58, 86, 114, 142, 170],
  ];

  function chooseQrVersion(byteLen) {
    for (let v = 1; v <= 40; v++) {
      const spec = QR_L_SPECS[v];
      const dataCap = spec[2] * spec[3] + spec[4] * spec[5];
      const countBits = v <= 9 ? 8 : 16;
      const neededBits = 4 + countBits + byteLen * 8;
      if (Math.ceil(neededBits / 8) <= dataCap) return v;
    }
    throw new Error('二维码内容超出 QR v40-L 最大容量（2953 字节）');
  }

  function buildQrCodewords(bytes, version) {
    const [, ecPerBlock, g1B, g1D, g2B, g2D] = QR_L_SPECS[version];
    const dataCap = g1B * g1D + g2B * g2D;
    const bits = [];
    const pushBits = (val, len) => {
      for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
    };
    pushBits(0b0100, 4); // Byte mode indicator
    pushBits(bytes.length, version <= 9 ? 8 : 16);
    for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
    // Terminator (up to 4 zero bits)
    const maxBits = dataCap * 8;
    const term = Math.min(4, maxBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const dataCw = new Uint8Array(dataCap);
    for (let i = 0; i < bits.length / 8; i++) {
      let b = 0;
      for (let k = 0; k < 8; k++) b = (b << 1) | bits[i * 8 + k];
      dataCw[i] = b;
    }
    const padBytes = [0xEC, 0x11];
    let padIdx = 0;
    for (let i = bits.length / 8; i < dataCap; i++) {
      dataCw[i] = padBytes[padIdx % 2];
      padIdx += 1;
    }

    // Split into RS blocks & compute EC codewords
    const blocks = [];
    const ecs = [];
    let offset = 0;
    for (let i = 0; i < g1B; i++) {
      const blk = dataCw.slice(offset, offset + g1D);
      offset += g1D;
      blocks.push(blk);
      ecs.push(rsComputeRemainder(blk, ecPerBlock));
    }
    for (let i = 0; i < g2B; i++) {
      const blk = dataCw.slice(offset, offset + g2D);
      offset += g2D;
      blocks.push(blk);
      ecs.push(rsComputeRemainder(blk, ecPerBlock));
    }

    // Interleave data then EC codewords
    const maxD = Math.max(g1D, g2D);
    const out = [];
    for (let col = 0; col < maxD; col++) {
      for (let b = 0; b < blocks.length; b++) {
        if (col < blocks[b].length) out.push(blocks[b][col]);
      }
    }
    for (let col = 0; col < ecPerBlock; col++) {
      for (let b = 0; b < ecs.length; b++) {
        out.push(ecs[b][col]);
      }
    }
    return new Uint8Array(out);
  }

  function bchFormatBits(eccBits, maskIdx) {
    const data = (eccBits << 3) | maskIdx;
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >>> i) & 1) rem ^= 0x537 << (i - 10);
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function bchVersionBits(version) {
    let rem = version << 12;
    for (let i = 17; i >= 12; i--) {
      if ((rem >>> i) & 1) rem ^= 0x1F25 << (i - 12);
    }
    return (version << 12) | rem;
  }

  function maskBit(maskIdx, r, c) {
    switch (maskIdx) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2 + (r * c) % 3) === 0;
      case 6: return (((r * c) % 2 + (r * c) % 3) % 2) === 0;
      case 7: return (((r + c) % 2 + (r * c) % 3) % 2) === 0;
      default: return false;
    }
  }

  function penaltyScore(grid, size) {
    let score = 0;
    // Rule 1: 5+ consecutive same color
    for (let r = 0; r < size; r++) {
      let runLen = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === grid[r][c - 1]) {
          runLen += 1;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          runLen = 1;
        }
      }
    }
    for (let c = 0; c < size; c++) {
      let runLen = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === grid[r - 1][c]) {
          runLen += 1;
          if (runLen === 5) score += 3;
          else if (runLen > 5) score += 1;
        } else {
          runLen = 1;
        }
      }
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) {
          score += 3;
        }
      }
    }
    // Rule 4: dark/light balance
    let dark = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) if (grid[r][c]) dark += 1;
    }
    const pct = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(pct - 50) / 5) * 10;
    return score;
  }

  function generateQrMatrix(text) {
    const bytes = utf8Encode(String(text || ''));
    const version = chooseQrVersion(bytes.length);
    const size = version * 4 + 17;
    const codewords = buildQrCodewords(bytes, version);

    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));
    const base = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        isFunc[r][c] = 1;
        base[r][c] = val ? 1 : 0;
      }
    };

    // Finder patterns + separators
    const drawFinder = (tr, tc) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const r = tr + dr, c = tc + dc;
          if (r < 0 || r >= size || c < 0 || c >= size) continue;
          const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          const dark = inside && (
            dr === 0 || dr === 6 || dc === 0 || dc === 6 ||
            (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
          );
          setFunc(r, c, dark ? 1 : 0);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
      setFunc(6, i, i % 2 === 0 ? 1 : 0);
      setFunc(i, 6, i % 2 === 0 ? 1 : 0);
    }

    // Alignment patterns
    const centers = ALIGN_POS[version] || [];
    for (let i = 0; i < centers.length; i++) {
      for (let j = 0; j < centers.length; j++) {
        const cr = centers[i], cc = centers[j];
        if (isFunc[cr][cc]) continue;
        for (let dr = -2; dr <= 2; dr++) {
          for (let dc = -2; dc <= 2; dc++) {
            const dist = Math.max(Math.abs(dr), Math.abs(dc));
            setFunc(cr + dr, cc + dc, dist !== 1 ? 1 : 0);
          }
        }
      }
    }

    // Reserve format info areas & dark module
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) {
        setFunc(8, i, 0);
        setFunc(i, 8, 0);
      }
    }
    for (let i = 0; i < 8; i++) setFunc(8, size - 1 - i, 0);
    for (let i = 0; i < 7; i++) setFunc(size - 1 - i, 8, 0);
    setFunc(size - 8, 8, 1); // Fixed dark module

    // Version info for v >= 7
    if (version >= 7) {
      const vBits = bchVersionBits(version);
      for (let i = 0; i < 18; i++) {
        const bit = (vBits >>> i) & 1;
        const r = Math.floor(i / 3);
        const c = size - 11 + (i % 3);
        setFunc(r, c, bit);
        setFunc(c, r, bit);
      }
    }

    // Place data bits in upward/downward zigzag 2-column strips
    let bitIdx = 0;
    const totalBits = codewords.length * 8;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? (size - 1 - step) : step;
        for (let dx = 0; dx < 2; dx++) {
          const c = right - dx;
          if (isFunc[r][c]) continue;
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx += 1;
          }
          base[r][c] = bit;
        }
      }
      upward = !upward;
    }

    // Evaluate masks 0..7 and choose lowest penalty
    let bestGrid = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
      const cand = Array.from({ length: size }, (_, r) => {
        const row = new Uint8Array(size);
        for (let c = 0; c < size; c++) {
          row[c] = isFunc[r][c] ? base[r][c] : (base[r][c] ^ (maskBit(mask, r, c) ? 1 : 0));
        }
        return row;
      });
      // Write format info (ECC L = 0b01)
      const fBits = bchFormatBits(0b01, mask);
      const coords1 = [
        [8, 0], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 7], [8, 8],
        [7, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [0, 8],
      ];
      for (let i = 0; i < 15; i++) {
        const b = (fBits >>> (14 - i)) & 1;
        cand[coords1[i][0]][coords1[i][1]] = b;
        if (i < 7) cand[size - 1 - i][8] = b;
        else cand[8][size - 15 + i] = b;
      }
      const sc = penaltyScore(cand, size);
      if (sc < bestScore) {
        bestScore = sc;
        bestGrid = cand;
      }
    }

    return { version, size, matrix: bestGrid };
  }

  /**
   * Render a crisp, pure local SVG QR code (zero external APIs).
   */
  function renderQrSvg(text, opts = {}) {
    const qr = generateQrMatrix(text);
    const margin = Math.max(2, Number(opts.margin ?? 4));
    const fg = /^#[0-9a-fA-F]{3,8}$/.test(String(opts.fg || '')) ? opts.fg : '#0B0F19';
    const bg = /^#[0-9a-fA-F]{3,8}$/.test(String(opts.bg || '')) ? opts.bg : '#FFFFFF';
    const total = qr.size + margin * 2;
    const pixelSize = Math.max(120, Math.min(640, Number(opts.pixelSize) || 240));

    const pathParts = [];
    for (let r = 0; r < qr.size; r++) {
      let c = 0;
      while (c < qr.size) {
        if (qr.matrix[r][c]) {
          const start = c;
          while (c < qr.size && qr.matrix[r][c]) c += 1;
          const runW = c - start;
          pathParts.push(`M${start + margin},${r + margin}h${runW}v1h-${runW}z`);
        } else {
          c += 1;
        }
      }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${total} ${total}" width="${pixelSize}" height="${pixelSize}" shape-rendering="crispEdges" role="img" aria-label="分享模板二维码"><rect width="${total}" height="${total}" fill="${bg}"/><path fill="${fg}" d="${pathParts.join('')}"/></svg>`;
    return {
      svg,
      version: qr.version,
      size: qr.size,
      moduleCount: qr.size,
    };
  }

  return {
    MAX_RAW_BYTES,
    MAX_ENCODED_CHARS,
    MAX_DECOMPRESSED_BYTES,
    stripHeavyAssetsForShare,
    sanitizeSharedProject,
    encodeProjectToHash,
    decodeHashToProject,
    extractShareToken,
    generateQrMatrix,
    renderQrSvg,
  };
});

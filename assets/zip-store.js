/* Agares Motion Skill — Zero-Backend PKZIP (STORE + CRC32) Packager for Alpha PNG Sequences
 * Zero server, zero dependencies. Works in Browser (window.AgaresZipStore) & Node.js.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.AgaresZipStore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  // Standard IEEE 802.3 CRC-32 lookup table
  const CRC_TABLE = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
    }
    CRC_TABLE[i] = c >>> 0;
  }

  function crc32(bytes) {
    const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || 0);
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < arr.length; i++) {
      crc = CRC_TABLE[(crc ^ arr[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  function encodeUtf8(str) {
    if (typeof TextEncoder !== 'undefined') {
      return new TextEncoder().encode(String(str));
    }
    const utf8 = unescape(encodeURIComponent(String(str)));
    const out = new Uint8Array(utf8.length);
    for (let i = 0; i < utf8.length; i++) out[i] = utf8.charCodeAt(i);
    return out;
  }

  function toDosDateTime(dateObj) {
    const d = dateObj instanceof Date ? dateObj : new Date();
    const year = Math.max(1980, d.getFullYear());
    const dosTime = ((d.getHours() & 0x1F) << 11) | ((d.getMinutes() & 0x3F) << 5) | ((d.getSeconds() >> 1) & 0x1F);
    const dosDate = (((year - 1980) & 0x7F) << 9) | (((d.getMonth() + 1) & 0x0F) << 5) | (d.getDate() & 0x1F);
    return { dosTime, dosDate };
  }

  function sanitizeZipEntryName(rawName, idx) {
    const cleaned = String(rawName || `file_${idx + 1}.bin`)
      .replace(/\\/g, '/')
      .replace(/^\/+/, '')
      .replace(/\.\.\//g, '')
      .replace(/[\x00-\x1f]/g, '')
      .trim();
    return cleaned || `file_${idx + 1}.bin`;
  }

  /**
   * Pack an array of `{ name: string, data: Uint8Array | ArrayBuffer | string, date?: Date }`
   * into a spec-compliant PKZIP binary Uint8Array (method 0 STORE + CRC32 + UTF-8 flag 0x0800).
   */
  function createZipBytes(entries) {
    if (!Array.isArray(entries) || entries.length === 0) {
      throw new Error('ZIP entries must be a non-empty array');
    }

    const prepared = entries.map((entry, idx) => {
      const nameStr = sanitizeZipEntryName(entry && entry.name, idx);
      const nameBytes = encodeUtf8(nameStr);
      let dataBytes;
      if (entry && entry.data instanceof Uint8Array) {
        dataBytes = entry.data;
      } else if (entry && entry.data instanceof ArrayBuffer) {
        dataBytes = new Uint8Array(entry.data);
      } else if (entry && typeof entry.data === 'string') {
        dataBytes = encodeUtf8(entry.data);
      } else {
        dataBytes = new Uint8Array(0);
      }
      const { dosTime, dosDate } = toDosDateTime(entry && entry.date);
      return {
        nameStr,
        nameBytes,
        dataBytes,
        crc: crc32(dataBytes),
        dosTime,
        dosDate,
        offset: 0,
      };
    });

    let localSize = 0;
    let centralSize = 0;
    for (const item of prepared) {
      item.offset = localSize;
      localSize += 30 + item.nameBytes.length + item.dataBytes.length;
      centralSize += 46 + item.nameBytes.length;
    }

    const totalSize = localSize + centralSize + 22;
    const out = new Uint8Array(totalSize);
    const dv = new DataView(out.buffer);
    let pos = 0;

    // 1. Local File Headers + File Data
    for (const item of prepared) {
      dv.setUint32(pos, 0x04034B50, true);      // Local file header signature
      dv.setUint16(pos + 4, 20, true);          // Version needed to extract (2.0)
      dv.setUint16(pos + 6, 0x0800, true);      // General purpose bit flag (UTF-8 filename)
      dv.setUint16(pos + 8, 0, true);           // Compression method: 0 = STORE
      dv.setUint16(pos + 10, item.dosTime, true);
      dv.setUint16(pos + 12, item.dosDate, true);
      dv.setUint32(pos + 14, item.crc, true);
      dv.setUint32(pos + 18, item.dataBytes.length, true); // Compressed size
      dv.setUint32(pos + 22, item.dataBytes.length, true); // Uncompressed size
      dv.setUint16(pos + 26, item.nameBytes.length, true); // File name length
      dv.setUint16(pos + 28, 0, true);                     // Extra field length
      pos += 30;
      out.set(item.nameBytes, pos);
      pos += item.nameBytes.length;
      out.set(item.dataBytes, pos);
      pos += item.dataBytes.length;
    }

    const centralOffset = pos;

    // 2. Central Directory File Headers
    for (const item of prepared) {
      dv.setUint32(pos, 0x02014B50, true);      // Central directory header signature
      dv.setUint16(pos + 4, 20, true);          // Version made by
      dv.setUint16(pos + 6, 20, true);          // Version needed
      dv.setUint16(pos + 8, 0x0800, true);      // UTF-8 filename flag
      dv.setUint16(pos + 10, 0, true);          // Compression method: STORE
      dv.setUint16(pos + 12, item.dosTime, true);
      dv.setUint16(pos + 14, item.dosDate, true);
      dv.setUint32(pos + 16, item.crc, true);
      dv.setUint32(pos + 20, item.dataBytes.length, true);
      dv.setUint32(pos + 24, item.dataBytes.length, true);
      dv.setUint16(pos + 28, item.nameBytes.length, true);
      dv.setUint16(pos + 30, 0, true);          // Extra length
      dv.setUint16(pos + 32, 0, true);          // Comment length
      dv.setUint16(pos + 34, 0, true);          // Disk number start
      dv.setUint16(pos + 36, 0, true);          // Internal file attrs
      dv.setUint32(pos + 38, 0, true);          // External file attrs
      dv.setUint32(pos + 42, item.offset, true); // Relative offset of local header
      pos += 46;
      out.set(item.nameBytes, pos);
      pos += item.nameBytes.length;
    }

    // 3. End of Central Directory Record (EOCD)
    dv.setUint32(pos, 0x06054B50, true);        // EOCD signature
    dv.setUint16(pos + 4, 0, true);             // Disk number
    dv.setUint16(pos + 6, 0, true);             // Central dir start disk
    dv.setUint16(pos + 8, prepared.length, true);
    dv.setUint16(pos + 10, prepared.length, true);
    dv.setUint32(pos + 12, centralSize, true);
    dv.setUint32(pos + 16, centralOffset, true);
    dv.setUint16(pos + 20, 0, true);            // ZIP comment length

    return out;
  }

  function createZipBlob(entries) {
    const bytes = createZipBytes(entries);
    if (typeof Blob !== 'undefined') {
      return new Blob([bytes], { type: 'application/zip' });
    }
    return bytes;
  }

  function buildJianyingReadme(opts = {}) {
    const fps = Number(opts.fps) || 30;
    const totalFrames = Number(opts.totalFrames) || 0;
    const width = Number(opts.width) || 1920;
    const height = Number(opts.height) || 1080;
    const title = String(opts.title || 'Agares Motion Studio');
    return [
      `=== Agares Motion Studio · 剪映 / PR / AE 100% 零黑底透明 PNG 序列导入指南 ===`,
      ``,
      `工程名称：${title}`,
      `分辨率：${width}x${height} · 帧率：${fps} fps · 总帧数：${totalFrames} 帧（32位 RGBA 原生透明通道）`,
      ``,
      `【为什么用透明 PNG 序列？】`,
      `部分剪映电脑版/手机版导入 WebM 透明视频时容易出现黑底；使用标准 RGBA PNG 序列或「绿幕 MP4 色度抠像」可 100% 彻底杜绝黑底！`,
      ``,
      `【剪映专业版（PC/Mac）3 步零黑底导入】`,
      `1. 先右键解压本 ZIP 压缩包，打开里面的 frames/ 文件夹（frame_0001.png ~ frame_${String(totalFrames).padStart(4, '0')}.png）。`,
      `2. 打开剪映专业版 → 顶部「全局设置 → 剪辑 → 默认图片时长」改为 ${(1 / fps).toFixed(3)} 秒（或 1 帧）；`,
      `   也可直接把整个 frames/ 文件夹拖入剪映媒体库 → 全选拖到主轨道上方画中画轨 → 选中全部图片右键「新建复合片段」。`,
      `3. 直接叠在你的口播/录屏实拍画面上方，100% 零黑底无损透明！`,
      ``,
      `【Premiere Pro / After Effects 1 秒导入】`,
      `- 导入文件时选中 frames/frame_0001.png，勾选左下角「图像序列（Image Sequence）」即可自动识别为 ${fps}fps 透明视频轨。`,
      ``,
      `【更省事的替代方案（手机剪映也适用）】`,
      `- 回到 Studio 点击「导出绿幕 MP4 (剪映色度抠像)」：保留完整电影拟音与配音，拖进剪映 → 抠像 → 色度抠图吸取纯绿 #00FF00 即可 1 秒去底！`,
      ``,
    ].join('\r\n');
  }

  return {
    crc32,
    createZipBytes,
    createZipBlob,
    buildJianyingReadme,
  };
});

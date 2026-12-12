/* Agares Motion Skill — Pure Offline Screen Studio Zoom Engine & Integer-Frame Karaoke Engine
 * Zero server, zero dependencies. Works in Browser (window.AgaresScreenZoom) & Node.js.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.AgaresScreenZoom = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function round3(v) {
    return Math.round(Number(v || 0) * 1000) / 1000;
  }

  /**
   * Lightly underdamped physical spring curve: starts at 0, smoothly settles to 1
   * with a crisp tactile micro-overshoot (~4%), exact boundary 0 and 1.
   */
  function springEase(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const decay = Math.exp(-6.4 * t);
    const wave = Math.cos(8.8 * t) + 0.34 * Math.sin(8.8 * t);
    return clamp(1 - decay * wave, 0, 1.06);
  }

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  /**
   * Normalize, clamp, and sort screen-zoom focal keyframes.
   */
  function normalizeZoomKeyframes(keyframes, totalDuration = 60) {
    const maxT = Math.max(0.5, Number(totalDuration) || 60);
    if (!Array.isArray(keyframes)) return [];
    return keyframes
      .filter((k) => k && typeof k === 'object' && Number.isFinite(Number(k.time)))
      .map((k, idx) => {
        const time = clamp(Number(k.time), 0, Math.max(0, maxT - 0.1));
        const x = clamp(Number(k.x ?? 0.5), 0.05, 0.95);
        const y = clamp(Number(k.y ?? 0.5), 0.05, 0.95);
        const zoom = clamp(Number(k.zoom ?? 2.1), 1.15, 3.2);
        const holdSec = clamp(Number(k.holdSec ?? 1.6), 0.35, 8.0);
        const enterSec = clamp(Number(k.enterSec ?? 0.44), 0.16, 1.2);
        const exitSec = clamp(Number(k.exitSec ?? 0.50), 0.18, 1.4);
        const lensZoom = clamp(Number(k.lensZoom ?? 2.2), 1.5, 3.2);
        const label = typeof k.label === 'string' ? k.label.trim().slice(0, 28) : `焦点 #${idx + 1}`;
        return {
          id: k.id || `kf_${idx + 1}_${Math.round(time * 100)}`,
          time: round3(time),
          x: round3(x),
          y: round3(y),
          zoom: round3(zoom),
          holdSec: round3(holdSec),
          enterSec: round3(enterSec),
          exitSec: round3(exitSec),
          lensZoom: round3(lensZoom),
          label,
        };
      })
      .sort((a, b) => a.time - b.time)
      .slice(0, 24);
  }

  /**
   * Generate 3 sensible demo keyframes across a recording duration.
   */
  function generateDemoKeyframes(durationSec = 15) {
    const dur = clamp(Number(durationSec) || 15, 3, 180);
    const hold = clamp(round3(dur * 0.11), 0.9, 2.2);
    const specs = [
      { ratio: 0.16, x: 0.34, y: 0.36, zoom: 2.05, label: '核心按钮特写' },
      { ratio: 0.48, x: 0.64, y: 0.44, zoom: 2.30, label: '参数面板推镜' },
      { ratio: 0.78, x: 0.48, y: 0.62, zoom: 1.95, label: '导出结果确认' },
    ];
    return normalizeZoomKeyframes(
      specs.map((sp, i) => ({
        id: `demo_kf_${i + 1}`,
        time: round3(dur * sp.ratio),
        x: sp.x,
        y: sp.y,
        zoom: sp.zoom,
        holdSec: hold,
        lensZoom: 2.2,
        label: sp.label,
      })),
      dur
    );
  }

  /**
   * Evaluate deterministic spring camera zoom, focal point, click ripple, and optical lens state at tSec.
   */
  function evaluateScreenZoom(tSec, rawKeyframes, totalDuration = 60) {
    const t = Math.max(0, Number(tSec) || 0);
    const kfs = normalizeZoomKeyframes(rawKeyframes, totalDuration);
    const idle = {
      zoom: 1,
      focusX: 0.5,
      focusY: 0.5,
      activeIndex: -1,
      activeKeyframe: null,
      phase: 'idle',
      rippleProgress: -1,
      rippleX: 0.5,
      rippleY: 0.5,
      lensOpacity: 0,
      lensZoom: 2.2,
    };
    if (!kfs.length) return idle;

    // Pick the latest keyframe whose start time <= t and whose window hasn't ended yet.
    let activeIdx = -1;
    for (let i = 0; i < kfs.length; i++) {
      const kf = kfs[i];
      const windowEnd = kf.time + kf.enterSec + kf.holdSec + kf.exitSec;
      if (t >= kf.time && t <= windowEnd) {
        activeIdx = i;
      }
    }
    if (activeIdx < 0) return idle;

    const kf = kfs[activeIdx];
    const local = t - kf.time;
    const rippleDur = 0.58;
    const rippleProgress = local >= 0 && local <= rippleDur ? clamp(local / rippleDur, 0, 1) : -1;

    // Check if transitioning directly from a previous overlapping keyframe
    let fromZoom = 1;
    let fromX = 0.5;
    let fromY = 0.5;
    if (activeIdx > 0) {
      const prev = kfs[activeIdx - 1];
      const prevEnd = prev.time + prev.enterSec + prev.holdSec + prev.exitSec;
      if (kf.time < prevEnd) {
        const prevAtStart = evaluateSingleKeyframe(kf.time, prev);
        fromZoom = prevAtStart.zoom;
        fromX = prevAtStart.focusX;
        fromY = prevAtStart.focusY;
      }
    }

    let zoom = 1;
    let focusX = 0.5;
    let focusY = 0.5;
    let phase = 'idle';
    let lensOpacity = 0;

    if (local < kf.enterSec) {
      phase = 'enter';
      const p = springEase(local / kf.enterSec);
      zoom = clamp(fromZoom + (kf.zoom - fromZoom) * p, 1, 3.4);
      focusX = clamp(fromX + (kf.x - fromX) * clamp(p, 0, 1), 0.05, 0.95);
      focusY = clamp(fromY + (kf.y - fromY) * clamp(p, 0, 1), 0.05, 0.95);
      lensOpacity = clamp((local - kf.enterSec * 0.25) / (kf.enterSec * 0.75), 0, 1);
    } else if (local < kf.enterSec + kf.holdSec) {
      phase = 'hold';
      // Subtle breathing settle (0.5%) so the frame feels alive without jitter
      const holdP = (local - kf.enterSec) / Math.max(0.01, kf.holdSec);
      zoom = kf.zoom + Math.sin(holdP * Math.PI) * 0.03;
      focusX = kf.x;
      focusY = kf.y;
      lensOpacity = 1;
    } else {
      phase = 'exit';
      const exitP = easeInOutCubic((local - kf.enterSec - kf.holdSec) / kf.exitSec);
      zoom = clamp(kf.zoom + (1 - kf.zoom) * exitP, 1, 3.4);
      focusX = clamp(kf.x + (0.5 - kf.x) * exitP, 0.05, 0.95);
      focusY = clamp(kf.y + (0.5 - kf.y) * exitP, 0.05, 0.95);
      lensOpacity = clamp(1 - exitP * 1.6, 0, 1);
    }

    return {
      zoom: round3(zoom),
      focusX: round3(focusX),
      focusY: round3(focusY),
      activeIndex: activeIdx,
      activeKeyframe: kf,
      phase,
      rippleProgress: rippleProgress < 0 ? -1 : round3(rippleProgress),
      rippleX: kf.x,
      rippleY: kf.y,
      lensOpacity: round3(lensOpacity),
      lensZoom: kf.lensZoom || 2.2,
    };
  }

  function evaluateSingleKeyframe(t, kf) {
    const local = t - kf.time;
    if (local <= 0) return { zoom: 1, focusX: 0.5, focusY: 0.5 };
    if (local < kf.enterSec) {
      const p = springEase(local / kf.enterSec);
      return {
        zoom: clamp(1 + (kf.zoom - 1) * p, 1, 3.4),
        focusX: clamp(0.5 + (kf.x - 0.5) * clamp(p, 0, 1), 0.05, 0.95),
        focusY: clamp(0.5 + (kf.y - 0.5) * clamp(p, 0, 1), 0.05, 0.95),
      };
    }
    if (local < kf.enterSec + kf.holdSec) {
      return { zoom: kf.zoom, focusX: kf.x, focusY: kf.y };
    }
    const exitP = easeInOutCubic((local - kf.enterSec - kf.holdSec) / kf.exitSec);
    return {
      zoom: clamp(kf.zoom + (1 - kf.zoom) * exitP, 1, 3.4),
      focusX: clamp(kf.x + (0.5 - kf.x) * exitP, 0.05, 0.95),
      focusY: clamp(kf.y + (0.5 - kf.y) * exitP, 0.05, 0.95),
    };
  }

  /**
   * Compute aspect-preserved destination frame on stage + strictly boundary-clamped source crop
   * for zoomed playback. Guarantees zero out-of-bounds crop (sx >= 0, sy >= 0, sx+sw <= videoW, sy+sh <= videoH).
   */
  function computeClampedViewport(videoW, videoH, stageW, stageH, zoom = 1, focusX = 0.5, focusY = 0.5, options = {}) {
    const vw = Math.max(1, Number(videoW) || 1920);
    const vh = Math.max(1, Number(videoH) || 1080);
    const swStage = Math.max(1, Number(stageW) || 1920);
    const shStage = Math.max(1, Number(stageH) || 1080);
    const z = clamp(Number(zoom) || 1, 1, 4);
    const fx = clamp(Number(focusX ?? 0.5), 0, 1);
    const fy = clamp(Number(focusY ?? 0.5), 0, 1);

    const padX = Math.round(swStage * clamp(Number(options.padRatio ?? 0.055), 0, 0.2));
    const padTop = Math.round(shStage * clamp(Number(options.padTopRatio ?? 0.06), 0, 0.2));
    const padBottom = Math.round(shStage * clamp(Number(options.padBottomRatio ?? (shStage > swStage ? 0.17 : 0.11)), 0, 0.3));
    const availW = Math.max(100, swStage - padX * 2);
    const availH = Math.max(100, shStage - padTop - padBottom);

    const videoRatio = vw / vh;
    const availRatio = availW / availH;
    let dstW = availW;
    let dstH = availH;
    if (videoRatio > availRatio) {
      dstW = availW;
      dstH = availW / videoRatio;
    } else {
      dstH = availH;
      dstW = availH * videoRatio;
    }
    const dstX = (swStage - dstW) / 2;
    const dstY = padTop + (availH - dstH) / 2;

    // Clamped source crop rectangle inside [0, vw] x [0, vh]
    const cropW = vw / z;
    const cropH = vh / z;
    const rawSx = fx * vw - cropW / 2;
    const rawSy = fy * vh - cropH / 2;
    const sx = clamp(rawSx, 0, Math.max(0, vw - cropW));
    const sy = clamp(rawSy, 0, Math.max(0, vh - cropH));

    // Where the focal point actually lands inside the destination frame on canvas
    const screenFocusX = dstX + ((fx * vw - sx) / Math.max(1e-6, cropW)) * dstW;
    const screenFocusY = dstY + ((fy * vh - sy) / Math.max(1e-6, cropH)) * dstH;

    return {
      sx: round3(sx),
      sy: round3(sy),
      sw: round3(cropW),
      sh: round3(cropH),
      dx: round3(dstX),
      dy: round3(dstY),
      dw: round3(dstW),
      dh: round3(dstH),
      screenFocusX: round3(clamp(screenFocusX, dstX, dstX + dstW)),
      screenFocusY: round3(clamp(screenFocusY, dstY, dstY + dstH)),
    };
  }

  /**
   * Map a normalized canvas pointer position (0..1, 0..1) into normalized video coordinates (0..1, 0..1)
   * accounting for current viewport frame & zoom crop.
   */
  function mapCanvasClickToVideoNormalized(canvasX, canvasY, viewport, videoW, videoH) {
    const vw = Math.max(1, Number(videoW) || 1920);
    const vh = Math.max(1, Number(videoH) || 1080);
    if (!viewport || viewport.dw <= 0 || viewport.dh <= 0) {
      return { x: 0.5, y: 0.5, inside: false };
    }
    const relX = (canvasX - viewport.dx) / viewport.dw;
    const relY = (canvasY - viewport.dy) / viewport.dh;
    const inside = relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1;
    const vx = (viewport.sx + clamp(relX, 0, 1) * viewport.sw) / vw;
    const vy = (viewport.sy + clamp(relY, 0, 1) * viewport.sh) / vh;
    return {
      x: round3(clamp(vx, 0.06, 0.94)),
      y: round3(clamp(vy, 0.06, 0.94)),
      inside,
    };
  }

  /**
   * Collect deterministic Whoosh + Click-Snap WebAudio cues for offline MP4 mixing.
   */
  function collectZoomSfxCues(rawKeyframes, totalDuration = 60) {
    const kfs = normalizeZoomKeyframes(rawKeyframes, totalDuration);
    const cues = [];
    kfs.forEach((kf) => {
      if (kf.time < totalDuration - 0.08) {
        cues.push({ time: round3(kf.time), kind: 'whoosh', gain: 0.95 });
        cues.push({ time: round3(Math.min(totalDuration - 0.05, kf.time + 0.04)), kind: 'snap', gain: 0.78 });
      }
      const exitAt = kf.time + kf.enterSec + kf.holdSec;
      if (exitAt < totalDuration - 0.15) {
        cues.push({ time: round3(exitAt), kind: 'whoosh', gain: 0.45 });
      }
    });
    return cues.sort((a, b) => a.time - b.time);
  }

  /* =========================================================================
   * DISCRETE INTEGER-FRAME KARAOKE SUBTITLE ENGINE (Zero Reflow Jitter)
   * ========================================================================= */

  /**
   * Split Chinese / English mixed spoken subtitle into natural spoken word tokens
   * without breaking ASCII words/numbers (e.g., H.264, Canvas2D, 30fps, 100%).
   */
  function tokenizeKaraokeText(rawText) {
    const clean = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];

    const tokens = [];
    // Extract ASCII words/numbers, CJK runs, or spaces
    const rawParts = clean.match(/[A-Za-z0-9][A-Za-z0-9._:+/%-]*|[\u4e00-\u9fff]+|[^\sA-Za-z0-9\u4e00-\u9fff]+|\s+/g) || [];
    for (const part of rawParts) {
      if (/^\s+$/.test(part)) {
        if (tokens.length && !tokens[tokens.length - 1].spaceAfter) {
          tokens[tokens.length - 1].spaceAfter = true;
        }
        continue;
      }
      if (/^[\u4e00-\u9fff]+$/.test(part)) {
        // Chunk long CJK runs into snappy 2-3 char spoken beats for lively Karaoke highlight
        if (part.length <= 3) {
          tokens.push({ text: part, spaceAfter: false });
        } else {
          let i = 0;
          while (i < part.length) {
            const rem = part.length - i;
            const step = rem === 4 ? 2 : (rem <= 3 ? rem : 2);
            tokens.push({ text: part.slice(i, i + step), spaceAfter: false });
            i += step;
          }
        }
      } else {
        tokens.push({ text: part, spaceAfter: false });
      }
    }
    return tokens;
  }

  /**
   * Assign contiguous discrete integer frame ranges [startFrame, endFrame) to every word token.
   * Guarantees:
   *  - Integer startFrame & endFrame
   *  - Zero gaps and zero overlaps across [0, totalFrames)
   *  - Monotonic progression
   */
  function buildKaraokeWordFrames(rawText, durationSec, fps = 30) {
    const safeFps = Math.max(1, Math.round(Number(fps) || 30));
    const totalFrames = Math.max(1, Math.round(Math.max(0.1, Number(durationSec) || 1) * safeFps));
    const tokens = tokenizeKaraokeText(rawText);
    if (!tokens.length) {
      return { fps: safeFps, totalFrames, words: [] };
    }

    // Reserve a tiny settle buffer (6% or max 6 frames) at end so last word stays lit cleanly
    const leadFrames = totalFrames > 10 ? 2 : 0;
    const usableFrames = Math.max(tokens.length, totalFrames - leadFrames);
    const weights = tokens.map((tk) => {
      const isAscii = /^[A-Za-z0-9._:+/%-]+$/.test(tk.text);
      const base = isAscii ? Math.max(1.6, tk.text.length * 0.45) : Math.max(1.0, tk.text.length * 1.0);
      return base + (tk.spaceAfter ? 0.35 : 0);
    });
    const weightSum = weights.reduce((a, b) => a + b, 0) || 1;

    const words = [];
    let accWeight = 0;
    let prevEnd = leadFrames;
    for (let i = 0; i < tokens.length; i++) {
      accWeight += weights[i];
      const startFrame = i === 0 ? 0 : prevEnd;
      let endFrame = i === tokens.length - 1
        ? totalFrames
        : Math.max(startFrame + 1, leadFrames + Math.round((accWeight / weightSum) * usableFrames));
      if (i < tokens.length - 1) {
        const remainingWords = tokens.length - 1 - i;
        endFrame = Math.min(endFrame, totalFrames - remainingWords);
      }
      endFrame = Math.max(startFrame + 1, endFrame);
      words.push({
        index: i,
        text: tokens[i].text,
        spaceAfter: tokens[i].spaceAfter,
        startFrame,
        endFrame,
      });
      prevEnd = endFrame;
    }

    return { fps: safeFps, totalFrames, words };
  }

  /**
   * Evaluate active word index and micro-bounce pop at exact discrete frame Math.floor(localT * fps).
   */
  function evaluateKaraokeAtTime(rawText, localT, durationSec, fps = 30) {
    const timeline = buildKaraokeWordFrames(rawText, durationSec, fps);
    const frame = clamp(Math.floor(Math.max(0, Number(localT) || 0) * timeline.fps), 0, Math.max(0, timeline.totalFrames - 1));
    let activeIndex = -1;
    let wordPop = 0;
    for (let i = 0; i < timeline.words.length; i++) {
      const w = timeline.words[i];
      if (frame >= w.startFrame && frame < w.endFrame) {
        activeIndex = i;
        const framesSinceStart = frame - w.startFrame;
        // Snappy 5-frame pop curve (discrete integer step, zero sub-frame jitter)
        const popT = clamp(framesSinceStart / 5, 0, 1);
        wordPop = round3(Math.sin(popT * Math.PI) * 0.085);
        break;
      }
    }
    if (activeIndex < 0 && timeline.words.length > 0) {
      activeIndex = timeline.words.length - 1;
    }
    return {
      frame,
      fps: timeline.fps,
      totalFrames: timeline.totalFrames,
      activeIndex,
      wordPop,
      words: timeline.words,
    };
  }

  return {
    springEase,
    easeInOutCubic,
    normalizeZoomKeyframes,
    generateDemoKeyframes,
    evaluateScreenZoom,
    computeClampedViewport,
    mapCanvasClickToVideoNormalized,
    collectZoomSfxCues,
    tokenizeKaraokeText,
    buildKaraokeWordFrames,
    evaluateKaraokeAtTime,
  };
});

/* Agares Motion Skill — Pure Offline Voice-Beat Silence Cutter & Four-Slot Smart Caster
 * Zero server, zero API key, zero dependencies. Works in Browser (window.AgaresVoiceBeat) & Node.js.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.AgaresVoiceBeat = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function round2(v) {
    return Math.round(Number(v || 0) * 100) / 100;
  }

  /**
   * Downmix a WebAudio AudioBuffer (or raw Float32Array) into mono Float32Array + sampleRate.
   */
  function mixAudioBufferToMono(audioBuffer) {
    if (!audioBuffer) {
      return { samples: new Float32Array(0), sampleRate: 44100 };
    }
    if (audioBuffer instanceof Float32Array || Array.isArray(audioBuffer)) {
      return {
        samples: audioBuffer instanceof Float32Array ? audioBuffer : Float32Array.from(audioBuffer),
        sampleRate: 44100,
      };
    }
    const numChannels = Math.max(1, Number(audioBuffer.numberOfChannels) || 1);
    const length = Math.max(0, Number(audioBuffer.length) || 0);
    const sampleRate = Math.max(8000, Number(audioBuffer.sampleRate) || 44100);
    if (numChannels === 1 && typeof audioBuffer.getChannelData === 'function') {
      return { samples: audioBuffer.getChannelData(0), sampleRate };
    }
    const mono = new Float32Array(length);
    for (let ch = 0; ch < numChannels; ch++) {
      const data = audioBuffer.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        mono[i] += data[i] / numChannels;
      }
    }
    return { samples: mono, sampleRate };
  }

  /**
   * Compute sliding-window RMS volume envelope from mono PCM samples.
   */
  function computeRmsEnvelope(samples, sampleRate, options = {}) {
    const sr = Math.max(1000, Number(sampleRate) || 44100);
    const len = samples ? samples.length : 0;
    const durationSec = len / sr;
    const windowMs = clamp(Number(options.windowMs) || 25, 10, 100);
    const hopMs = clamp(Number(options.hopMs) || 10, 5, 50);
    const winSize = Math.max(1, Math.round((windowMs / 1000) * sr));
    const hopSize = Math.max(1, Math.round((hopMs / 1000) * sr));

    const frames = [];
    let peakRms = 0;
    const allRms = [];

    if (len > 0) {
      for (let start = 0; start < len; start += hopSize) {
        const end = Math.min(len, start + winSize);
        let sumSq = 0;
        for (let i = start; i < end; i++) {
          const s = samples[i];
          sumSq += s * s;
        }
        const rms = Math.sqrt(sumSq / Math.max(1, end - start));
        if (rms > peakRms) peakRms = rms;
        allRms.push(rms);
        frames.push({
          startSec: start / sr,
          endSec: end / sr,
          midSec: (start + (end - start) * 0.5) / sr,
          rms,
          db: rms > 1e-7 ? 20 * Math.log10(rms) : -140,
        });
      }
    }

    const sortedRms = allRms.slice().sort((a, b) => a - b);
    const noiseFloorRms = sortedRms.length ? sortedRms[Math.floor(sortedRms.length * 0.15)] : 0;

    return {
      frames,
      durationSec,
      peakRms,
      noiseFloorRms,
      windowSec: winSize / sr,
      hopSec: hopSize / sr,
    };
  }

  /**
   * Downsample RMS envelope into N display bars (0..1) for compact canvas waveform rendering.
   */
  function buildWaveformBars(envelope, barCount = 120) {
    const count = Math.max(8, Math.min(400, Math.round(barCount)));
    const bars = new Array(count).fill(0);
    if (!envelope || !envelope.frames || !envelope.frames.length || envelope.peakRms <= 1e-6) {
      return bars;
    }
    const frames = envelope.frames;
    const peak = envelope.peakRms;
    for (let i = 0; i < count; i++) {
      const f0 = Math.floor((i / count) * frames.length);
      const f1 = Math.max(f0 + 1, Math.floor(((i + 1) / count) * frames.length));
      let maxVal = 0;
      for (let f = f0; f < f1 && f < frames.length; f++) {
        if (frames[f].rms > maxVal) maxVal = frames[f].rms;
      }
      bars[i] = clamp(maxVal / peak, 0, 1);
    }
    return bars;
  }

  /**
   * Find the lowest-energy frame midpoint inside [loSec, hiSec] for soft splitting long monologue runs.
   */
  function findLowestEnergySplit(frames, loSec, hiSec) {
    let bestT = (loSec + hiSec) * 0.5;
    let bestRms = Infinity;
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      if (f.midSec < loSec || f.midSec > hiSec) continue;
      if (f.rms < bestRms) {
        bestRms = f.rms;
        bestT = f.midSec;
      }
    }
    return bestT;
  }

  /**
   * Detect voice breath pauses and build exact contiguous scene segments partitioning [0, durationSec].
   *
   * Options:
   * - silenceThreshold: relative sensitivity ratio of peakRms (0.02..0.40, default 0.12)
   * - minSilenceSec: minimum pause duration to trigger a cut (0.12..1.50, default 0.35)
   * - minSceneSec: minimum duration per scene (0.8..6.0, default 2.0)
   * - maxSceneSec: maximum duration per scene before soft-dip splitting (2.5..15.0, default 6.0)
   */
  function detectVoiceSegments(samples, sampleRate, options = {}) {
    const silenceThreshold = clamp(Number(options.silenceThreshold ?? 0.12), 0.02, 0.45);
    const minSilenceSec = clamp(Number(options.minSilenceSec ?? 0.35), 0.1, 2.0);
    const minSceneSec = clamp(Number(options.minSceneSec ?? 2.0), 0.8, 8.0);
    const maxSceneSec = Math.max(minSceneSec + 0.8, clamp(Number(options.maxSceneSec ?? 6.0), 2.0, 20.0));

    const envelope = computeRmsEnvelope(samples, sampleRate, options);
    const { frames, durationSec, peakRms } = envelope;

    if (durationSec <= 0) {
      return {
        durationSec: 0,
        effectiveThreshold: 0,
        pauses: [],
        cutPoints: [],
        segments: [],
        envelope,
      };
    }

    // If audio is very short or nearly silent, handle deterministically
    if (durationSec <= minSceneSec || peakRms < 1e-5) {
      const cuts = [0];
      if (durationSec > maxSceneSec) {
        const count = Math.ceil(durationSec / maxSceneSec);
        for (let i = 1; i < count; i++) {
          cuts.push(round2((durationSec * i) / count));
        }
      }
      cuts.push(round2(durationSec));
      const segments = materializeSegments(cuts, frames, peakRms);
      return {
        durationSec: round2(durationSec),
        effectiveThreshold: 0,
        pauses: [],
        cutPoints: cuts.slice(1, -1),
        segments,
        envelope,
      };
    }

    const effectiveThreshold = Math.max(0.003, peakRms * silenceThreshold);

    // 1. Identify contiguous silent intervals >= minSilenceSec
    const pauses = [];
    let silenceStart = null;
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      const isSilent = f.rms < effectiveThreshold;
      if (isSilent) {
        if (silenceStart === null) silenceStart = f.startSec;
      } else if (silenceStart !== null) {
        const silenceEnd = f.startSec;
        const dur = silenceEnd - silenceStart;
        if (dur >= minSilenceSec) {
          pauses.push({
            startSec: silenceStart,
            endSec: silenceEnd,
            durationSec: dur,
            midSec: silenceStart + dur * 0.5,
          });
        }
        silenceStart = null;
      }
    }
    if (silenceStart !== null) {
      const dur = durationSec - silenceStart;
      if (dur >= minSilenceSec) {
        pauses.push({
          startSec: silenceStart,
          endSec: durationSec,
          durationSec: dur,
          midSec: silenceStart + dur * 0.5,
        });
      }
    }

    // 2. Filter out leading/trailing silence edges that would create tiny stub scenes
    const interiorPauses = pauses.filter(
      (p) => p.midSec >= minSceneSec * 0.65 && (durationSec - p.midSec) >= minSceneSec * 0.65
    );

    // 3. Build candidate cuts respecting minSceneSec (greedily keep stronger/longer pauses)
    const rawCuts = [0];
    for (const p of interiorPauses) {
      const prevCut = rawCuts[rawCuts.length - 1];
      const gapFromPrev = p.midSec - prevCut;
      const remToEnd = durationSec - p.midSec;
      if (gapFromPrev >= minSceneSec && remToEnd >= minSceneSec) {
        rawCuts.push(p.midSec);
      } else if (gapFromPrev < minSceneSec && rawCuts.length > 1) {
        // If current pause is significantly longer and still leaves valid gap, prefer cleaner cut
        const prevPrev = rawCuts[rawCuts.length - 2];
        if ((p.midSec - prevPrev) <= maxSceneSec && remToEnd >= minSceneSec) {
          // Keep existing cut to preserve natural start, unless new gap stays balanced
        }
      }
    }
    rawCuts.push(durationSec);

    // 4. Split any run exceeding maxSceneSec at lowest-energy dip within [minSceneSec, maxSceneSec]
    const finalCuts = [0];
    for (let i = 0; i < rawCuts.length - 1; i++) {
      let segStart = finalCuts[finalCuts.length - 1];
      const segEnd = rawCuts[i + 1];
      while ((segEnd - segStart) > maxSceneSec + 0.05) {
        const remaining = segEnd - segStart;
        const targetPieces = Math.ceil(remaining / maxSceneSec);
        const idealStep = remaining / targetPieces;
        const searchLo = segStart + Math.max(minSceneSec, idealStep * 0.68);
        const searchHi = Math.min(segEnd - minSceneSec, segStart + Math.min(maxSceneSec, idealStep * 1.32));
        let splitAt;
        if (searchHi > searchLo + 0.08) {
          splitAt = findLowestEnergySplit(frames, searchLo, searchHi);
        } else {
          splitAt = segStart + idealStep;
        }
        if (splitAt <= segStart + 0.5 || splitAt >= segEnd - 0.5) break;
        finalCuts.push(splitAt);
        segStart = splitAt;
      }
      finalCuts.push(segEnd);
    }

    // 5. Merge any accidental short tail < minSceneSec (when > 1 segment)
    const mergedCuts = [finalCuts[0]];
    for (let i = 1; i < finalCuts.length - 1; i++) {
      const prev = mergedCuts[mergedCuts.length - 1];
      const cur = finalCuts[i];
      if ((cur - prev) >= minSceneSec * 0.85) {
        mergedCuts.push(cur);
      }
    }
    if (mergedCuts.length > 1 && (durationSec - mergedCuts[mergedCuts.length - 1]) < minSceneSec * 0.75) {
      mergedCuts.pop();
    }
    mergedCuts.push(durationSec);

    const roundedCuts = mergedCuts.map((t, idx) => (idx === 0 ? 0 : idx === mergedCuts.length - 1 ? round2(durationSec) : round2(t)));
    const segments = materializeSegments(roundedCuts, frames, peakRms);

    return {
      durationSec: round2(durationSec),
      effectiveThreshold,
      pauses: interiorPauses.map((p) => ({
        startSec: round2(p.startSec),
        endSec: round2(p.endSec),
        durationSec: round2(p.durationSec),
        midSec: round2(p.midSec),
      })),
      cutPoints: roundedCuts.slice(1, -1),
      segments,
      envelope,
    };
  }

  function materializeSegments(cuts, frames, peakRms) {
    const segments = [];
    for (let i = 0; i < cuts.length - 1; i++) {
      const startSec = cuts[i];
      const endSec = cuts[i + 1];
      const durationSec = Math.max(0.8, round2(endSec - startSec));
      let segPeak = 0;
      let segSum = 0;
      let segCount = 0;
      for (let f = 0; f < frames.length; f++) {
        const fr = frames[f];
        if (fr.midSec >= startSec && fr.midSec <= endSec) {
          if (fr.rms > segPeak) segPeak = fr.rms;
          segSum += fr.rms;
          segCount += 1;
        }
      }
      const meanRms = segCount ? segSum / segCount : 0;
      const energyScore = peakRms > 1e-6 ? clamp(meanRms / peakRms, 0, 1) : 0;
      segments.push({
        index: i,
        startSec: round2(startSec),
        endSec: round2(endSec),
        durationSec,
        peakRms: segPeak,
        energyScore: round2(energyScore),
      });
    }
    return segments;
  }

  function cloneData(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  /**
   * Build four-slot (A/B/C/D) zero-adjacent-duplicate component sequence aligned to voice segments.
   */
  function autoCastFourSlotScenes(segments, catalogComponents, options = {}) {
    const comps = Array.isArray(catalogComponents) ? catalogComponents : [];
    if (!comps.length || !Array.isArray(segments) || !segments.length) {
      return [];
    }

    const skin = options.skin || 'dark-cinema';
    const preferOpeningTypes = ['hero-wall', 'chapter-slam', 'tag-cloud-question', 'kinetic-counter', 'perspective-triptych-pro'];
    const preferClosingTypes = ['cta-outro', 'quote-impact', 'hero-triptych'];

    const bySlot = { A: [], B: [], C: [], D: [] };
    for (const c of comps) {
      const s = bySlot[c.cameraSlot] ? c.cameraSlot : 'C';
      bySlot[s].push(c);
    }

    // Prioritize components that recommend the active worldview skin
    const sortByTheme = (list) => list.slice().sort((a, b) => {
      const aMatch = (a.recommendedThemes || []).includes(skin) ? 0 : 1;
      const bMatch = (b.recommendedThemes || []).includes(skin) ? 0 : 1;
      if (aMatch !== bMatch) return aMatch - bMatch;
      return String(a.id).localeCompare(String(b.id));
    });
    bySlot.A = sortByTheme(bySlot.A);
    bySlot.B = sortByTheme(bySlot.B);
    bySlot.C = sortByTheme(bySlot.C);
    bySlot.D = sortByTheme(bySlot.D);

    const n = segments.length;
    const usedTypes = new Set();
    let prevType = '';
    let prevSlot = '';
    let bcToggle = 0;

    function pickComponent(slot, preferredTypes = []) {
      const pool = bySlot[slot] && bySlot[slot].length ? bySlot[slot] : comps;
      // 1. Preferred type unused and != prevType
      for (const t of preferredTypes) {
        const hit = pool.find((c) => c.type === t && c.type !== prevType && !usedTypes.has(c.type));
        if (hit) return hit;
      }
      // 2. Unused in slot != prevType
      const unusedInSlot = pool.find((c) => !usedTypes.has(c.type) && c.type !== prevType);
      if (unusedInSlot) return unusedInSlot;
      // 3. Preferred type != prevType
      for (const t of preferredTypes) {
        const hit = pool.find((c) => c.type === t && c.type !== prevType);
        if (hit) return hit;
      }
      // 4. Any in slot != prevType
      const anyInSlot = pool.find((c) => c.type !== prevType);
      if (anyInSlot) return anyInSlot;
      // 5. Fallback to full catalog != prevType
      return comps.find((c) => c.type !== prevType) || comps[0];
    }

    const scenes = [];
    for (let i = 0; i < n; i++) {
      const seg = segments[i];
      let targetSlot = 'C';
      let preferred = [];

      if (i === 0) {
        targetSlot = 'A';
        preferred = preferOpeningTypes;
      } else if (i === n - 1 && n >= 3) {
        targetSlot = 'A';
        preferred = preferClosingTypes;
      } else {
        const isShortBurst = seg.durationSec <= 2.35;
        const isRhythmBeat = (i === Math.max(2, n - 2) && n >= 4) || (i > 1 && i % 3 === 0);
        if ((isShortBurst || isRhythmBeat) && prevSlot !== 'D' && bySlot.D.length) {
          targetSlot = 'D';
        } else {
          targetSlot = (bcToggle % 2 === 0) ? 'B' : 'C';
          bcToggle += 1;
        }
      }

      const comp = pickComponent(targetSlot, preferred);
      usedTypes.add(comp.type);
      prevType = comp.type;
      prevSlot = comp.cameraSlot || targetSlot;

      const scene = cloneData(comp.defaultData || { type: comp.type });
      scene.duration = Math.max(0.8, round2(seg.durationSec));
      scene._voiceStart = seg.startSec;
      scene._voiceEnd = seg.endSec;
      scene._cameraSlot = comp.cameraSlot || targetSlot;
      if (options.subtitlePrefix !== false) {
        const numTag = String(i + 1).padStart(2, '0');
        const rangeTag = `${seg.startSec.toFixed(1)}s-${seg.endSec.toFixed(1)}s`;
        if (Array.isArray(options.customSubtitles) && options.customSubtitles[i]) {
          scene.subtitle = options.customSubtitles[i];
        } else if (!scene.subtitle || options.annotateTimeSubtitles) {
          scene.subtitle = `第${numTag}幕 ${rangeTag} ${comp.name}`;
          scene.subtitleHighlight = `第${numTag}幕`;
        }
      }
      scenes.push(scene);
    }

    return scenes;
  }

  /**
   * Merge scene at index with its neighbor (index + 1 by default, or index - 1 if at end).
   * Preserves total timeline duration seamlessly so voice sync never drifts.
   */
  function mergeAdjacentScenes(scenes, index, direction = 'next') {
    if (!Array.isArray(scenes) || scenes.length < 2) return null;
    const i = clamp(Math.floor(index), 0, scenes.length - 1);
    const other = direction === 'prev' ? i - 1 : i + 1;
    if (other < 0 || other >= scenes.length) return null;
    const firstIdx = Math.min(i, other);
    const secondIdx = Math.max(i, other);

    const nextScenes = scenes.map((s) => cloneData(s));
    const a = nextScenes[firstIdx];
    const b = nextScenes[secondIdx];
    a.duration = round2(Math.max(0.8, Number(a.duration || 4)) + Math.max(0.8, Number(b.duration || 4)));
    if (b._voiceEnd !== undefined) a._voiceEnd = b._voiceEnd;
    if (b.subtitle && b.subtitle !== a.subtitle) {
      const combined = `${String(a.subtitle || '').trim()} ${String(b.subtitle || '').trim()}`.trim();
      if (combined.length <= 36) a.subtitle = combined;
    }
    nextScenes.splice(secondIdx, 1);
    return { scenes: nextScenes, activeIndex: firstIdx };
  }

  /**
   * Split scene at index into two scenes (default 50/50), picking a non-duplicate next component.
   * Preserves total timeline duration so voice sync stays locked.
   */
  function splitSceneAt(scenes, index, splitRatio = 0.5, catalogComponents = []) {
    if (!Array.isArray(scenes) || !scenes.length) return null;
    const i = clamp(Math.floor(index), 0, scenes.length - 1);
    const cur = scenes[i];
    const totalDur = Number(cur.duration || 4);
    if (totalDur < 1.6) return null; // Too short to split into two >=0.8s scenes

    const ratio = clamp(Number(splitRatio) || 0.5, 0.25, 0.75);
    const durA = Math.max(0.8, round2(totalDur * ratio));
    const durB = Math.max(0.8, round2(totalDur - durA));

    const nextScenes = scenes.map((s) => cloneData(s));
    const prevType = cur.type;
    const nextType = nextScenes[i + 1] ? nextScenes[i + 1].type : '';
    const comps = Array.isArray(catalogComponents) ? catalogComponents : [];
    const pick = comps.find((c) => c.type !== prevType && c.type !== nextType)
      || comps.find((c) => c.type !== prevType)
      || null;

    nextScenes[i].duration = durA;
    const second = pick ? cloneData(pick.defaultData) : cloneData(cur);
    second.duration = durB;
    if (typeof cur._voiceStart === 'number') {
      const midT = round2(cur._voiceStart + durA);
      nextScenes[i]._voiceEnd = midT;
      second._voiceStart = midT;
      second._voiceEnd = round2(cur._voiceStart + durA + durB);
    }
    nextScenes.splice(i + 1, 0, second);
    return { scenes: nextScenes, activeIndex: i + 1 };
  }

  return {
    mixAudioBufferToMono,
    computeRmsEnvelope,
    buildWaveformBars,
    detectVoiceSegments,
    autoCastFourSlotScenes,
    mergeAdjacentScenes,
    splitSceneAt,
  };
});

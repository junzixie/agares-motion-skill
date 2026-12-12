/* Agares Motion Skill — Flagship 60fps Canvas Motion Graphics Engine (v5.4)
 * 48 high-density cinematic components across 4 visual worldviews + Alpha WebM export.
 * Pure Canvas2D, zero dependencies, deterministic renderAt(tSec) + Alpha WebM export.
 */
(function (global) {
  'use strict';

  const CN_FONT = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif';
  const MONO_FONT = 'ui-monospace, Menlo, Consolas, monospace';

  const SKINS = {
    'dark-cinema': {
      name: '暗夜影院（黑金/冰蓝）',
      bg: '#07090F', bgAlt: '#101420', surface: '#121624', surface2: '#192033', border: 'rgba(245,184,61,0.34)',
      ink: '#F8FAFC', muted: '#94A3B8', accent: '#F5B83D', accent2: '#38BDF8', accentText: '#07090F',
      hlBg: '#F5B83D', hlText: '#07090F', pos: '#22C55E', neg: '#F43F5E', isLight: false, worldview: true,
    },
    'warm-editorial': {
      name: '暖纸编辑部',
      bg: '#F4EDE1', bgAlt: '#E8DEC8', surface: '#FCF9F2', surface2: '#F2E9D8', border: '#D1C3AC',
      ink: '#1A1714', muted: '#635B50', accent: '#C8402F', accent2: '#D97706', accentText: '#FFFFFF',
      hlBg: '#FDE047', hlText: '#1A1714', pos: '#15803D', neg: '#C8402F', isLight: true, worldview: true,
    },
    'swiss-white': {
      name: '瑞士白画廊',
      bg: '#FFFFFF', bgAlt: '#F4F6F8', surface: '#FFFFFF', surface2: '#F8FAFC', border: '#CBD5E1',
      ink: '#0B0F19', muted: '#475569', accent: '#0B0F19', accent2: '#E9FF26', accentText: '#E9FF26',
      hlBg: '#E9FF26', hlText: '#0B0F19', pos: '#16A34A', neg: '#E11D48', isLight: true, hairline: true, worldview: true,
    },
    'cyber-terminal': {
      name: '极客终端',
      bg: '#0A0E14', bgAlt: '#111824', surface: '#0F1622', surface2: '#152033', border: 'rgba(0,240,255,0.34)',
      ink: '#ECFDF5', muted: '#7DD3FC', accent: '#00F0FF', accent2: '#22C55E', accentText: '#061018',
      hlBg: '#00F0FF', hlText: '#061018', pos: '#22C55E', neg: '#FB7185', isLight: false, cyber: true, worldview: true,
    },
    'obsidian-dark': {
      name: '深色玻璃（暖橙）',
      bg: '#090B10', bgAlt: '#131722', surface: '#151925', surface2: '#1C2233', border: 'rgba(255,255,255,0.14)',
      ink: '#F8FAFC', muted: '#94A3B8', accent: '#FF8A3D', accent2: '#FACC15', accentText: '#090B10',
      hlBg: '#FF8A3D', hlText: '#090B10', pos: '#22C55E', neg: '#EF4444', isLight: false,
    },
    'apple-light': {
      name: '极简白',
      bg: '#F4F5F8', bgAlt: '#E6E9F0', surface: '#FFFFFF', surface2: '#F8FAFC', border: '#DCE1EC',
      ink: '#0F172A', muted: '#64748B', accent: '#2563EB', accent2: '#7C3AED', accentText: '#FFFFFF',
      hlBg: '#FFE949', hlText: '#0F172A', pos: '#16A34A', neg: '#DC2626', isLight: true,
    },
    'acid-kinetic': {
      name: '酸性青柠',
      bg: '#F3F1EA', bgAlt: '#D4FF2E', surface: '#FFFFFF', surface2: '#F9F8F3', border: '#111114',
      ink: '#111114', muted: '#52525B', accent: '#2A2CF2', accent2: '#D4FF2E', accentText: '#FFFFFF',
      hlBg: '#D4FF2E', hlText: '#111114', pos: '#16A34A', neg: '#FF2B3D', isLight: true, thick: true,
    },
    'gold-keynote': {
      name: '黑金发布会',
      bg: '#07080B', bgAlt: '#12131A', surface: '#16171F', surface2: '#1E202B', border: 'rgba(245,184,61,0.34)',
      ink: '#FAFAFA', muted: '#A1A1AA', accent: '#F5B83D', accent2: '#38BDF8', accentText: '#07080B',
      hlBg: '#F5B83D', hlText: '#07080B', pos: '#22C55E', neg: '#EF4444', isLight: false,
    },
    'warm-paper': {
      name: '暖纸经典',
      bg: '#F3EDE2', bgAlt: '#E7DEC9', surface: '#FCF9F2', surface2: '#F5EFE2', border: '#D4C8B4',
      ink: '#1B1916', muted: '#635B50', accent: '#C8402F', accent2: '#EAB308', accentText: '#FFFFFF',
      hlBg: '#FDE047', hlText: '#1B1916', pos: '#2F855A', neg: '#C8402F', isLight: true,
    },
    'tech-hud': {
      name: '极客深空',
      bg: '#070C17', bgAlt: '#0F172A', surface: '#111C30', surface2: '#172540', border: 'rgba(56,189,248,0.32)',
      ink: '#F8FAFC', muted: '#94A3B8', accent: '#38BDF8', accent2: '#A855F7', accentText: '#070C17',
      hlBg: '#FACC15', hlText: '#070C17', pos: '#34D399', neg: '#F87171', isLight: false,
    },
  };

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutExpo = (x) => { const t = clamp01(x); return t === 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  const easeOutBack = (x) => { const t = clamp01(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  const easeInOut = (x) => { const t = clamp01(x); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  class MotionStageEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: true });
      this.project = { title: '动效预览', aspectRatio: '16:9', skin: 'dark-cinema', fps: 30, transparentBg: false, scenes: [] };
      this.timeline = [];
      this.totalDuration = 4.0;
      this.sfxEnabled = true;
      this.sfxPreset = 'subtle'; // 'off' | 'subtle' | 'cinema'
      this.showSafeZone = false;
      this.transparentBg = false;
      this.greenScreenBg = false;
      this.karaokeMode = 'karaoke'; // 'karaoke' | 'standard' | 'off'
      this.screenVideo = null;
      this.screenConfig = null;
      this._lastScreenViewport = null;
      this._lastZoomKfKey = '';
      this._isExporting = false;
      this._imgCache = new Map();
      this.audioCtx = null;
      this.lastCueKey = '';
      this.playing = true;
      this.curTime = 0;
      this.lastTs = performance.now();
      this.onTick = null;
      this._raf = null;
    }

    setProject(newProj) {
      this.project = Object.assign(
        { title: '动效预览', aspectRatio: '16:9', skin: 'dark-cinema', fps: 30, scenes: [] },
        JSON.parse(JSON.stringify(newProj || {}))
      );
      if (typeof this.project.transparentBg === 'boolean') {
        this.transparentBg = this.project.transparentBg;
      }
      if (typeof this.project.greenScreenBg === 'boolean') {
        this.greenScreenBg = this.project.greenScreenBg;
      }
      if (['karaoke', 'standard', 'off'].includes(this.project.karaokeMode)) {
        this.karaokeMode = this.project.karaokeMode;
      }
      this.rebuildTimeline();
      this.curTime = 0;
      this.lastCueKey = '';
      this._lastZoomKfKey = '';
      this.renderAt(0);
    }

    setAspectRatio(ar) {
      this.project.aspectRatio = ar === '9:16' ? '9:16' : '16:9';
      this.rebuildTimeline();
      this.renderAt(this.curTime);
    }

    setSkin(skinId) {
      if (SKINS[skinId]) {
        this.project.skin = skinId;
        this.renderAt(this.curTime);
      }
    }

    setBrandAccent(hexColor) {
      const clean = typeof hexColor === 'string' && /^#[0-9a-fA-F]{6}$/.test(hexColor.trim())
        ? hexColor.trim().toUpperCase()
        : '';
      this.project.accentColor = clean;
      this.renderAt(this.curTime);
    }

    _resolveSkin(skinId, accentColor) {
      const base = SKINS[skinId] || SKINS['dark-cinema'];
      if (typeof accentColor !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(accentColor.trim())) {
        return base;
      }
      const hex = accentColor.trim().toUpperCase();
      const r = parseInt(hex.slice(1, 3), 16);
      const g = parseInt(hex.slice(3, 5), 16);
      const b = parseInt(hex.slice(5, 7), 16);
      const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
      const contrastInk = luma > 0.58 ? '#07090F' : '#FFFFFF';
      return Object.assign({}, base, {
        accent: hex,
        accentText: contrastInk,
        hlBg: hex,
        hlText: contrastInk,
        border: base.isLight ? base.border : `rgba(${r},${g},${b},0.38)`,
      });
    }

    _isSafeImageUrl(url) {
      if (typeof url !== 'string') return false;
      const s = url.trim();
      if (!s) return false;
      if (/^data:image\/(png|jpe?g|webp|gif|bmp);base64,/i.test(s)) return true;
      if (/^(blob:|https?:\/\/)/i.test(s)) return true;
      if (/^[./A-Za-z0-9_-][./A-Za-z0-9_\-%]*\.(png|jpe?g|webp|gif|bmp)(\?.*)?$/i.test(s)) return true;
      return false;
    }

    setSafeZone(enabled) {
      this.showSafeZone = !!enabled;
      this.renderAt(this.curTime);
    }

    setTransparentBg(enabled) {
      this.transparentBg = !!enabled;
      this.project.transparentBg = this.transparentBg;
      if (this.transparentBg) this.greenScreenBg = false;
      this.renderAt(this.curTime);
    }

    setGreenScreenBg(enabled) {
      this.greenScreenBg = !!enabled;
      this.project.greenScreenBg = this.greenScreenBg;
      if (this.greenScreenBg) {
        this.transparentBg = false;
        this.project.transparentBg = false;
      }
      this.renderAt(this.curTime);
    }

    setKaraokeMode(mode) {
      this.karaokeMode = ['karaoke', 'standard', 'off'].includes(mode) ? mode : 'karaoke';
      this.project.karaokeMode = this.karaokeMode;
      this.renderAt(this.curTime);
    }

    setScreenVideo(videoEl, config = {}) {
      this.screenVideo = videoEl || null;
      if (this.screenVideo) {
        const dur = Math.max(1.0, Number(config.duration || videoEl.duration || 12));
        const SZ = global.AgaresScreenZoom;
        const kfs = SZ ? SZ.normalizeZoomKeyframes(config.keyframes || [], dur) : (config.keyframes || []);
        this.screenConfig = {
          duration: dur,
          keyframes: kfs,
          showLens: config.showLens !== false,
          showRipple: config.showRipple !== false,
          lensShape: config.lensShape === 'circle' ? 'circle' : 'rounded',
          title: String(config.title || 'Screen Studio 录屏推镜'),
          subtitles: Array.isArray(config.subtitles) ? config.subtitles : [],
        };
      } else {
        this.screenConfig = null;
        this._lastScreenViewport = null;
      }
      this._lastZoomKfKey = '';
      this.rebuildTimeline();
      this.curTime = 0;
      this.renderAt(0);
    }

    updateScreenKeyframes(keyframes) {
      if (!this.screenConfig) return [];
      const SZ = global.AgaresScreenZoom;
      this.screenConfig.keyframes = SZ
        ? SZ.normalizeZoomKeyframes(keyframes || [], this.screenConfig.duration)
        : (keyframes || []);
      this.renderAt(this.curTime);
      return this.screenConfig.keyframes;
    }

    clearScreenVideo() {
      this.screenVideo = null;
      this.screenConfig = null;
      this._lastScreenViewport = null;
      this._lastZoomKfKey = '';
      this.rebuildTimeline();
      this.curTime = 0;
      this.renderAt(0);
    }

    getLastScreenViewport() {
      return this._lastScreenViewport;
    }

    drawSafeZoneOverlay(W, H, isP) {
      if (!this.showSafeZone || this._isExporting) return;
      const ctx = this.ctx;
      ctx.save();
      if (isP) {
        // 9:16 抖音/小红书遮挡参考区：顶部 150px、右侧 155px、底部 330px
        const topH = 150, rightW = 155, botH = 330;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.16)';
        ctx.fillRect(0, 0, W, topH);
        ctx.fillRect(W - rightW, topH, rightW, H - topH - botH);
        ctx.fillRect(0, H - botH, W, botH);

        ctx.strokeStyle = 'rgba(248, 113, 113, 0.92)';
        ctx.lineWidth = 3;
        ctx.setLineDash([14, 10]);
        ctx.strokeRect(24, topH, W - rightW - 24, H - topH - botH);
        ctx.setLineDash([]);

        ctx.font = `800 24px ${CN_FONT}`;
        ctx.fillStyle = '#FCA5A5';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('顶部状态/搜索栏遮挡区（150px）', W / 2, topH / 2);
        ctx.fillText('底部文案 / 字幕 / 进度条遮挡区（330px）', W / 2, H - botH / 2);
        ctx.save();
        ctx.translate(W - rightW / 2, H * 0.56);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText('右侧点赞评论栏遮挡区（155px）', 0, 0);
        ctx.restore();

        ctx.fillStyle = '#4ADE80';
        ctx.textAlign = 'left';
        ctx.fillText('✓ 9:16 安全展示区（导出时红线自动隐藏）', 44, topH + 34);
      } else {
        // 16:9 横屏 5% 边距安全参考框 + 底部字幕区
        const mx = Math.round(W * 0.05), my = Math.round(H * 0.05), botH = 128;
        ctx.fillStyle = 'rgba(239, 68, 68, 0.12)';
        ctx.fillRect(0, H - botH, W, botH);
        ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([12, 10]);
        ctx.strokeRect(mx, my, W - mx * 2, H - my - botH);
        ctx.setLineDash([]);
        ctx.font = `800 22px ${CN_FONT}`;
        ctx.fillStyle = '#4ADE80';
        ctx.textAlign = 'left';
        ctx.textBaseline = 'top';
        ctx.fillText('✓ 16:9 安全区（导出自动隐藏）', mx + 16, my + 14);
        ctx.fillStyle = '#FCA5A5';
        ctx.textAlign = 'center';
        ctx.fillText('底部字幕区参考线', W / 2, H - botH + 12);
      }
      ctx.restore();
    }

    rebuildTimeline() {
      const ar = this.project.aspectRatio === '9:16' ? '9:16' : '16:9';
      this.canvas.width = ar === '9:16' ? 1080 : 1920;
      this.canvas.height = ar === '9:16' ? 1920 : 1080;
      let cur = 0;
      this.timeline = (this.project.scenes || []).map((sc, idx) => {
        const dur = Math.max(0.8, Number(sc.duration) || 4.0);
        const item = { idx, start: cur, end: cur + dur, dur, data: sc };
        cur += dur;
        return item;
      });
      if (this.screenVideo && this.screenConfig && this.screenConfig.duration > 0) {
        this.totalDuration = Math.max(1.0, Number(this.screenConfig.duration));
      } else {
        this.totalDuration = Math.max(0.8, cur);
      }
    }

    startLoop(onTick) {
      this.onTick = onTick;
      if (this._raf) cancelAnimationFrame(this._raf);
      this.lastTs = performance.now();
      const loop = (now) => {
        const dt = Math.min(0.05, (now - this.lastTs) / 1000);
        this.lastTs = now;
        if (this.playing) {
          this.curTime += dt;
          if (this.curTime >= this.totalDuration) {
            this.curTime = 0;
            this.lastCueKey = '';
          }
        }
        this.renderAt(this.curTime);
        if (this.onTick) this.onTick(this.curTime, this.totalDuration);
        this._raf = requestAnimationFrame(loop);
      };
      this._raf = requestAnimationFrame(loop);
    }

    setSfxPreset(preset) {
      const p = ['off', 'subtle', 'cinema'].includes(preset) ? preset : 'subtle';
      this.sfxPreset = p;
      this.sfxEnabled = p !== 'off';
    }

    _makeNoiseBuffer(audioCtx, durSec = 0.36) {
      const sr = audioCtx.sampleRate || 48000;
      const len = Math.max(1, Math.floor(sr * durSec));
      const buf = audioCtx.createBuffer(1, len, sr);
      const ch = buf.getChannelData(0);
      // Deterministic PRNG pink-ish filtered noise for reproducible offline MP4 audio
      let seed = 133791;
      let b0 = 0, b1 = 0, b2 = 0;
      for (let i = 0; i < len; i++) {
        seed = (seed * 16807) % 2147483647;
        const w = (seed / 1073741823.5) - 1;
        b0 = 0.997 * b0 + w * 0.029;
        b1 = 0.985 * b1 + w * 0.032;
        b2 = 0.950 * b2 + w * 0.048;
        ch[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + w * 0.16) * 2.2));
      }
      return buf;
    }

    _scheduleSfxOnContext(audioCtx, dest, kind, atSec, gainScale = 1.0) {
      const t = Math.max(0, Number(atSec) || 0);
      const g = Math.max(0.02, gainScale);
      if (kind === 'impact') {
        // Deep cinematic sub-thump + punch transient + short air tail
        const sub = audioCtx.createOscillator();
        const subGain = audioCtx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(128, t);
        sub.frequency.exponentialRampToValueAtTime(36, t + 0.28);
        subGain.gain.setValueAtTime(0.0001, t);
        subGain.gain.linearRampToValueAtTime(0.42 * g, t + 0.008);
        subGain.gain.exponentialRampToValueAtTime(0.0008, t + 0.31);
        sub.connect(subGain); subGain.connect(dest);
        sub.start(t); sub.stop(t + 0.32);

        const punch = audioCtx.createOscillator();
        const punchGain = audioCtx.createGain();
        punch.type = 'triangle';
        punch.frequency.setValueAtTime(290, t);
        punch.frequency.exponentialRampToValueAtTime(68, t + 0.065);
        punchGain.gain.setValueAtTime(0.24 * g, t);
        punchGain.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
        punch.connect(punchGain); punchGain.connect(dest);
        punch.start(t); punch.stop(t + 0.08);
      } else if (kind === 'snap') {
        // Tight mechanical click / UI card lock-in
        const src = audioCtx.createBufferSource();
        src.buffer = this._makeNoiseBuffer(audioCtx, 0.05);
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1850, t);
        bp.Q.setValueAtTime(3.2, t);
        const ng = audioCtx.createGain();
        ng.gain.setValueAtTime(0.18 * g, t);
        ng.gain.exponentialRampToValueAtTime(0.001, t + 0.038);
        src.connect(bp); bp.connect(ng); ng.connect(dest);
        src.start(t); src.stop(t + 0.045);

        const ping = audioCtx.createOscillator();
        const pg = audioCtx.createGain();
        ping.type = 'sine';
        ping.frequency.setValueAtTime(860, t);
        ping.frequency.exponentialRampToValueAtTime(420, t + 0.045);
        pg.gain.setValueAtTime(0.10 * g, t);
        pg.gain.exponentialRampToValueAtTime(0.001, t + 0.052);
        ping.connect(pg); pg.connect(dest);
        ping.start(t); ping.stop(t + 0.055);
      } else if (kind === 'chime') {
        // Subtle closing fifth glass harmonic
        [523.25, 783.99].forEach((freq, i) => {
          const osc = audioCtx.createOscillator();
          const og = audioCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, t + i * 0.05);
          og.gain.setValueAtTime(0.0001, t + i * 0.05);
          og.gain.linearRampToValueAtTime(0.12 * g, t + i * 0.05 + 0.015);
          og.gain.exponentialRampToValueAtTime(0.0008, t + i * 0.05 + 0.44);
          osc.connect(og); og.connect(dest);
          osc.start(t + i * 0.05); osc.stop(t + i * 0.05 + 0.46);
        });
      } else {
        // Filtered pink-noise air whoosh sweep
        const src = audioCtx.createBufferSource();
        src.buffer = this._makeNoiseBuffer(audioCtx, 0.34);
        const bp = audioCtx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(1.6, t);
        bp.frequency.setValueAtTime(260, t);
        bp.frequency.exponentialRampToValueAtTime(2100, t + 0.13);
        bp.frequency.exponentialRampToValueAtTime(340, t + 0.31);
        const wg = audioCtx.createGain();
        wg.gain.setValueAtTime(0.0001, t);
        wg.gain.linearRampToValueAtTime(0.28 * g, t + 0.11);
        wg.gain.exponentialRampToValueAtTime(0.0008, t + 0.32);
        src.connect(bp); bp.connect(wg); wg.connect(dest);
        src.start(t); src.stop(t + 0.33);
      }
    }

    _classifySceneSfx(sceneType) {
      const impactSet = new Set([
        'hero-wall', 'chapter-slam', 'nuke-badge', 'stat-counter',
        'vs-split', 'quote-impact', 'metric-bar', 'price-drop', 'big-number',
        'kinetic-caption-pop', 'slot-machine-metric', 'social-follow-card', 'laptop-phone-showcase',
      ]);
      const beatSet = new Set([
        'step-cards', 'checklist-flow', 'terminal-cmd', 'sankey-flow',
        'pipeline-nodes', 'card-stack', 'chat-bubbles', 'code-diff',
        'presenter-pip', 'code-diff-morph', 'search-prompt-send', 'agent-steps-live',
        'imessage-thread', 'ink-sketch-callout', 'polaroid-fan-stack', 'cursor-click-tour',
      ]);
      return {
        entry: impactSet.has(sceneType) ? 'impact' : 'whoosh',
        hasBeats: beatSet.has(sceneType),
      };
    }

    playSynthSfx(kind) {
      if (!this.sfxEnabled || this.sfxPreset === 'off') return;
      try {
        if (!this.audioCtx) this.audioCtx = new (global.AudioContext || global.webkitAudioContext)();
        if (this.audioCtx.state === 'suspended') {
          this.audioCtx.resume().catch(() => {});
        }
        const scale = this.sfxPreset === 'cinema' ? 0.92 : 0.52;
        this._scheduleSfxOnContext(this.audioCtx, this.audioCtx.destination, kind, this.audioCtx.currentTime, scale);
      } catch (e) {}
    }

    async buildOfflineAudioTrack(voiceBuf, sfxPreset) {
      const preset = sfxPreset || this.sfxPreset || 'off';
      const wantSfx = preset !== 'off';
      if (!voiceBuf && !wantSfx) return null;
      if (typeof global.OfflineAudioContext === 'undefined') return voiceBuf || null;

      const sr = voiceBuf ? voiceBuf.sampleRate : 48000;
      const totalSamples = Math.max(1, Math.ceil(this.totalDuration * sr));
      const offline = new global.OfflineAudioContext(2, totalSamples, sr);

      // Broadcast peak limiter prevents clipping when voiceover + cinema SFX sum
      const limiter = offline.createDynamicsCompressor();
      limiter.threshold.setValueAtTime(-3.0, 0);
      limiter.knee.setValueAtTime(6.0, 0);
      limiter.ratio.setValueAtTime(12.0, 0);
      limiter.attack.setValueAtTime(0.003, 0);
      limiter.release.setValueAtTime(0.08, 0);
      limiter.connect(offline.destination);

      if (voiceBuf) {
        const vSrc = offline.createBufferSource();
        vSrc.buffer = voiceBuf;
        const vGain = offline.createGain();
        vGain.gain.setValueAtTime(1.0, 0);
        vSrc.connect(vGain);
        vGain.connect(limiter);
        vSrc.start(0);
      }

      if (wantSfx) {
        const baseScale = preset === 'cinema' ? 0.88 : 0.48;
        const duckScale = voiceBuf ? baseScale * 0.62 : baseScale;
        if (this.screenVideo && this.screenConfig && global.AgaresScreenZoom) {
          const zCues = global.AgaresScreenZoom.collectZoomSfxCues(this.screenConfig.keyframes || [], this.totalDuration);
          zCues.forEach((cue) => {
            if (cue.time < this.totalDuration - 0.05) {
              this._scheduleSfxOnContext(offline, limiter, cue.kind, cue.time, duckScale * (cue.gain || 0.85));
            }
          });
        } else {
          const tl = this.timeline || [];
          tl.forEach((item, idx) => {
            const meta = this._classifySceneSfx(item.data && item.data.type);
            const entryAt = idx === 0 ? 0.02 : item.start;
            if (entryAt < this.totalDuration - 0.1) {
              this._scheduleSfxOnContext(offline, limiter, meta.entry, entryAt, duckScale);
            }
            if (meta.hasBeats) {
              if (item.start + 0.55 < item.end - 0.2) {
                this._scheduleSfxOnContext(offline, limiter, 'snap', item.start + 0.55, duckScale * 0.85);
              }
              if (item.dur >= 3.0 && item.start + 1.15 < item.end - 0.2) {
                this._scheduleSfxOnContext(offline, limiter, 'snap', item.start + 1.15, duckScale * 0.78);
              }
            }
            if (idx === tl.length - 1 && tl.length > 1 && item.end - 0.52 > item.start + 0.4) {
              this._scheduleSfxOnContext(offline, limiter, 'chime', item.end - 0.52, duckScale * 0.85);
            }
          });
        }
      }

      return await offline.startRendering();
    }

    getUploadedImage(d) {
      const src = (d && d.screenshotUrl) || (this.project && this.project.screenshotUrl) || '';
      if (!this._isSafeImageUrl(src)) return null;
      let img = this._imgCache.get(src);
      if (!img) {
        img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => { if (!this._isExporting) this.renderAt(this.curTime); };
        img.src = src;
        this._imgCache.set(src, img);
      }
      return (img.complete && img.naturalWidth > 0) ? img : null;
    }

    async preloadProjectImages() {
      const urls = new Set();
      if (this.project && this._isSafeImageUrl(this.project.screenshotUrl)) urls.add(this.project.screenshotUrl);
      (this.project && this.project.scenes || []).forEach((s) => {
        if (s && this._isSafeImageUrl(s.screenshotUrl)) urls.add(s.screenshotUrl);
      });
      await Promise.all([...urls].map((src) => new Promise((res) => {
        let img = this._imgCache.get(src);
        if (!img) {
          img = new Image();
          img.crossOrigin = 'anonymous';
          this._imgCache.set(src, img);
          img.onload = res;
          img.onerror = res;
          img.src = src;
        } else if (img.complete) {
          res();
        } else {
          img.addEventListener('load', res, { once: true });
          img.addEventListener('error', res, { once: true });
        }
      })));
    }

    drawCoverImage(img, x, y, w, h, radius = 0) {
      const ctx = this.ctx;
      const iw = img.naturalWidth || img.width || 1;
      const ih = img.naturalHeight || img.height || 1;
      const boxRatio = w / Math.max(1, h);
      const imgRatio = iw / Math.max(1, ih);
      let sx = 0, sy = 0, sw = iw, sh = ih;
      if (imgRatio > boxRatio) {
        sw = ih * boxRatio;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / boxRatio;
        sy = (ih - sh) / 2;
      }
      ctx.save();
      if (radius > 0) {
        this.rr(x, y, w, h, radius);
        ctx.clip();
      } else {
        ctx.beginPath();
        ctx.rect(x, y, w, h);
        ctx.clip();
      }
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      ctx.restore();
      return { sx, sy, sw, sh, dx: x, dy: y, dw: w, dh: h };
    }

    rr(x, y, w, h, r) {
      const ctx = this.ctx;
      const rad = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.arcTo(x + w, y, x + w, y + h, rad);
      ctx.arcTo(x + w, y + h, x, y + h, rad);
      ctx.arcTo(x, y + h, x, y, rad);
      ctx.arcTo(x, y, x + w, y, rad);
      ctx.closePath();
    }

    drawSoftShadowCard(x, y, w, h, r, fill, stroke, lineW = 2) {
      const ctx = this.ctx;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.34)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 16;
      this.rr(x, y, w, h, r);
      ctx.fillStyle = fill;
      ctx.fill();
      ctx.restore();
      if (stroke) {
        ctx.save();
        this.rr(x, y, w, h, r);
        ctx.lineWidth = lineW;
        ctx.strokeStyle = stroke;
        ctx.stroke();
        ctx.restore();
      }
    }

    drawGridBg(W, H, skin, t) {
      if (this.transparentBg) return;
      const ctx = this.ctx;
      ctx.fillStyle = skin.bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural grid
      ctx.save();
      ctx.strokeStyle = skin.hairline
        ? 'rgba(15,23,42,0.08)'
        : skin.cyber
          ? 'rgba(0,240,255,0.07)'
          : (skin.isLight ? 'rgba(15,23,42,0.045)' : 'rgba(255,255,255,0.04)');
      ctx.lineWidth = 1;
      const step = skin.hairline ? 80 : 64;
      for (let x = 0; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.restore();

      // Soft ambient corner glow (skipped on swiss-white pure gallery)
      if (!skin.hairline) {
        const g = ctx.createRadialGradient(W * 0.2, H * 0.15, 20, W * 0.2, H * 0.15, W * 0.65);
        g.addColorStop(0, skin.cyber ? 'rgba(0,240,255,0.12)' : (skin.isLight ? 'rgba(200,64,47,0.07)' : 'rgba(245,184,61,0.11)'));
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
      }

      // Top hairline progress
      const prog = clamp01(t / this.totalDuration);
      ctx.fillStyle = skin.isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, 0, W, 6);
      ctx.fillStyle = skin.hairline ? skin.hlBg : skin.accent;
      ctx.fillRect(0, 0, W * prog, 6);
    }

    drawSubtitle(sc, localT, dur, W, H, isP, skin) {
      if (this.karaokeMode === 'off') return;
      const ctx = this.ctx;
      const sub = String((sc && sc.subtitle) || '').trim();
      if (!sub) return;
      const hl = String((sc && sc.subtitleHighlight) || '').trim();
      const alpha = clamp01(localT / 0.14) * clamp01((dur - localT) / 0.14);
      let fSize = isP ? 42 : 34;
      const centerX = isP ? W * 0.48 : W * 0.5;
      const y = isP ? H - 270 : H - 68;
      const padX = 28, padY = 15;
      const maxTextW = Math.max(240, W - 140 - padX * 2);

      // Discrete integer-frame Karaoke burn-in (zero layout reflow jitter)
      const SZ = global.AgaresScreenZoom;
      if (this.karaokeMode === 'karaoke' && SZ && typeof SZ.evaluateKaraokeAtTime === 'function') {
        const fps = Number((this.project && this.project.fps) || 30);
        const kState = SZ.evaluateKaraokeAtTime(sub, localT, dur, fps);
        if (kState.words.length > 0) {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.font = `800 ${fSize}px ${CN_FONT}`;
          const spaceWBase = ctx.measureText(' ').width;
          const measureTotal = () => {
            let sum = 0;
            for (let i = 0; i < kState.words.length; i++) {
              const w = kState.words[i];
              sum += ctx.measureText(w.text).width;
              if (w.spaceAfter && i < kState.words.length - 1) sum += spaceWBase;
            }
            return sum;
          };
          let totalW = measureTotal();
          if (totalW > maxTextW) {
            fSize = Math.max(18, Math.floor(fSize * (maxTextW / Math.max(1, totalW))));
            ctx.font = `800 ${fSize}px ${CN_FONT}`;
            totalW = measureTotal();
          }
          const spaceW = ctx.measureText(' ').width;
          // Precompute fixed slots so scaling the active token never shifts neighboring words
          const slots = [];
          let cursorX = centerX - totalW / 2;
          for (let i = 0; i < kState.words.length; i++) {
            const w = kState.words[i];
            const ww = ctx.measureText(w.text).width;
            slots.push({ word: w, x: cursorX, w: ww });
            cursorX += ww + (w.spaceAfter && i < kState.words.length - 1 ? spaceW : 0);
          }

          const bw = Math.min(W - 120, totalW + padX * 2);
          const bh = fSize + padY * 2;
          this.rr(centerX - bw / 2, y - bh / 2, bw, bh, 15);
          ctx.fillStyle = 'rgba(10, 12, 18, 0.92)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.16)';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          const hlFill = (skin && skin.hlBg) || '#FACC15';
          const hlInk = (skin && skin.hlText) || '#07090F';
          ctx.textBaseline = 'middle';
          ctx.textAlign = 'center';

          for (let i = 0; i < slots.length; i++) {
            const sl = slots[i];
            const isActive = i === kState.activeIndex;
            const isPast = i < kState.activeIndex;
            const cx = sl.x + sl.w / 2;

            if (isActive) {
              const scale = 1 + (kState.wordPop || 0);
              ctx.save();
              ctx.translate(cx, y);
              ctx.scale(scale, scale);
              const pillPadX = 8;
              const pillH = fSize + 12;
              this.rr(-sl.w / 2 - pillPadX, -pillH / 2, sl.w + pillPadX * 2, pillH, 9);
              ctx.fillStyle = hlFill;
              ctx.fill();
              ctx.fillStyle = hlInk;
              ctx.fillText(sl.word.text, 0, 1);
              ctx.restore();
            } else {
              ctx.fillStyle = isPast ? '#FFFFFF' : 'rgba(226, 232, 240, 0.66)';
              ctx.fillText(sl.word.text, cx, y);
            }
          }
          ctx.restore();
          return;
        }
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${fSize}px ${CN_FONT}`;
      let tw = ctx.measureText(sub).width;
      if (tw > maxTextW) {
        fSize = Math.max(18, Math.floor(fSize * (maxTextW / tw)));
        ctx.font = `800 ${fSize}px ${CN_FONT}`;
        tw = ctx.measureText(sub).width;
      }
      const bw = Math.min(W - 140, tw + padX * 2);
      const bh = fSize + padY * 2;
      this.rr(centerX - bw / 2, y - bh / 2, bw, bh, 14);
      ctx.fillStyle = 'rgba(10, 12, 18, 0.90)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      const startX = centerX - Math.min(tw, bw - padX * 2) / 2;
      const idx = hl ? sub.indexOf(hl) : -1;
      if (idx < 0) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(sub, startX, y, bw - padX * 2);
      } else {
        const pre = sub.slice(0, idx), mid = sub.slice(idx, idx + hl.length), post = sub.slice(idx + hl.length);
        const w1 = ctx.measureText(pre).width, w2 = ctx.measureText(mid).width;
        ctx.fillStyle = '#FFFFFF'; ctx.fillText(pre, startX, y);
        ctx.fillStyle = '#FACC15'; ctx.fillText(mid, startX + w1, y);
        ctx.fillStyle = '#FFFFFF'; ctx.fillText(post, startX + w1 + w2, y);
      }
      ctx.restore();
    }

    /* =====================================================================
     * 20 FLAGSHIP CINEMATIC MOTION COMPONENTS
     * ===================================================================== */

    // #01: 斜向卡片墙 + 巨字爆发 + 悬浮折线图 (hero-wall)
    drawHeroWall(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      if (!this.transparentBg) {
        // 1) Angled background thumbnail wall scrolling in parallax lanes
        ctx.save();
        ctx.translate(W * 0.42, H * 0.5);
        ctx.rotate(-0.18);
        const cardW = isP ? 280 : 320, cardH = isP ? 165 : 185, gap = 22;
        const palettes = [
          ['#1e293b', '#ff8a3d'], ['#1f1b38', '#a855f7'], ['#122620', '#22c55e'],
          ['#2b161b', '#f43f5e'], ['#0f2438', '#38bdf8'], ['#262012', '#f59e0b'],
        ];
        for (let row = -2; row <= 2; row++) {
          const dir = row % 2 === 0 ? 1 : -1;
          const offset = (localT * 52 * dir) % (cardW + gap);
          for (let col = -3; col <= 3; col++) {
            const cx = col * (cardW + gap) + offset;
            const cy = row * (cardH + gap);
            const pal = palettes[Math.abs(row * 5 + col * 3) % palettes.length];
            this.rr(cx, cy, cardW, cardH, 16);
            ctx.fillStyle = pal[0];
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.14)';
            ctx.lineWidth = 2;
            ctx.stroke();
            this.rr(cx + 16, cy + 16, 72, 18, 6);
            ctx.fillStyle = pal[1];
            ctx.fill();
            this.rr(cx + 16, cy + 48, cardW * 0.68, 16, 5);
            ctx.fillStyle = 'rgba(255,255,255,0.22)';
            ctx.fill();
            this.rr(cx + 16, cy + 74, cardW * 0.48, 12, 4);
            ctx.fillStyle = 'rgba(255,255,255,0.12)';
            ctx.fill();
            for (let b = 0; b < 5; b++) {
              const bh = 18 + ((Math.abs(row + col + b) * 13) % 42);
              this.rr(cx + 16 + b * 24, cy + cardH - 18 - bh, 14, bh, 4);
              ctx.fillStyle = b === 4 ? pal[1] : 'rgba(255,255,255,0.16)';
              ctx.fill();
            }
          }
        }
        ctx.restore();

        const vg = ctx.createLinearGradient(0, 0, W, 0);
        vg.addColorStop(0, 'rgba(8,10,16,0.92)');
        vg.addColorStop(0.58, 'rgba(8,10,16,0.72)');
        vg.addColorStop(1, 'rgba(8,10,16,0.45)');
        ctx.fillStyle = vg;
        ctx.fillRect(0, 0, W, H);
      } else {
        const fx = isP ? 46 : 72, fy = isP ? 185 : 130;
        const fw = isP ? W - 92 : 940, fh = isP ? 510 : 530;
        this.drawSoftShadowCard(fx, fy, fw, fh, 26, 'rgba(10,14,22,0.88)', skin.accent, 2.5);
      }

      // 2) Left hero typography
      const p1 = easeOutExpo(localT / 0.45);
      const p2 = easeOutExpo((localT - 0.16) / 0.55);
      const cnt = easeOutExpo((localT - 0.12) / 1.1);
      const lx = isP ? 76 : 110;
      const ly = isP ? 320 : 280;

      ctx.save();
      ctx.globalAlpha = p1;
      // Eyebrow pill
      const tag = d.badge || '近 30 天实测战绩';
      ctx.font = `800 ${isP ? 28 : 26}px ${CN_FONT}`;
      const tw = ctx.measureText(tag).width + 40;
      this.rr(lx, ly - 92 + (1 - p1) * 20, tw, 50, 10);
      ctx.fillStyle = skin.accent;
      ctx.fill();
      ctx.fillStyle = skin.accentText;
      ctx.textBaseline = 'middle';
      ctx.fillText(tag, lx + 20, ly - 67 + (1 - p1) * 20);

      // Giant number + unit
      const bigVal = Math.round(Number(d.bigNumber || 104) * cnt);
      ctx.font = `900 ${isP ? 156 : 168}px ${MONO_FONT}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(String(bigVal), lx, ly + 42 + (1 - p1) * 26);
      const numW = ctx.measureText(String(bigVal)).width;
      ctx.font = `900 ${isP ? 64 : 68}px ${CN_FONT}`;
      ctx.fillStyle = '#E2E8F0';
      ctx.fillText(d.bigUnit || '条视频', lx + numW + 20, ly + 62 + (1 - p1) * 26);
      ctx.restore();

      // Highlight metric line
      ctx.save();
      ctx.globalAlpha = p2;
      ctx.font = `900 ${isP ? 72 : 82}px ${CN_FONT}`;
      const subMetric = d.metricLine || '涨粉 +52,665';
      const mw = ctx.measureText(subMetric).width;
      this.rr(lx - 12, ly + 150 + (1 - p2) * 28, mw + 36, isP ? 96 : 108, 16);
      ctx.fillStyle = 'rgba(139, 92, 246, 0.92)';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'middle';
      ctx.fillText(subMetric, lx + 6, ly + (isP ? 198 : 204) + (1 - p2) * 28);

      ctx.font = `600 ${isP ? 32 : 30}px ${CN_FONT}`;
      ctx.fillStyle = '#CBD5E1';
      ctx.fillText(d.sub || 'AI 全自动批量出片 · 真实数据趋势', lx, ly + (isP ? 295 : 305));
      ctx.restore();

      // 3) Right floating crisp white analytics chart card
      const cardP = easeOutBack((localT - 0.30) / 0.55);
      const cw = isP ? W - 152 : 660;
      const ch = isP ? 460 : 470;
      const cx = isP ? 76 : W - cw - 105;
      const cy = isP ? 760 : H * 0.5 - ch / 2 - 20;

      ctx.save();
      ctx.translate(cx + cw / 2, cy + ch / 2);
      ctx.scale(0.88 + 0.12 * cardP, 0.88 + 0.12 * cardP);
      ctx.rotate(isP ? 0 : 0.03);
      ctx.translate(-cw / 2, -ch / 2);
      ctx.globalAlpha = clamp01(cardP);

      this.drawSoftShadowCard(0, 0, cw, ch, 26, '#FFFFFF', '#E2E8F0', 2);
      ctx.fillStyle = '#0F172A';
      ctx.font = `800 28px ${CN_FONT}`;
      ctx.textBaseline = 'middle';
      ctx.fillText(d.chartTitle || '账号增长曲线（30 日）', 34, 48);

      // 3 KPI pills
      const kpis = [
        { k: '总播放', v: d.kpi1 || '194 万' },
        { k: '新增赞藏', v: d.kpi2 || '5.2 万' },
        { k: '日均产出', v: d.kpi3 || '3.5 条' },
      ];
      kpis.forEach((kp, i) => {
        const kx = 34 + i * ((cw - 68) / 3);
        this.rr(kx, 86, (cw - 88) / 3, 76, 14);
        ctx.fillStyle = '#F8FAFC';
        ctx.fill();
        ctx.strokeStyle = '#E2E8F0';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#64748B';
        ctx.font = `600 18px ${CN_FONT}`;
        ctx.fillText(kp.k, kx + 16, 108);
        ctx.fillStyle = '#0F172A';
        ctx.font = `900 26px ${MONO_FONT}`;
        ctx.fillText(kp.v, kx + 16, 140);
      });

      // Animated rising curve
      const pts = [0.12, 0.18, 0.16, 0.30, 0.28, 0.45, 0.42, 0.62, 0.58, 0.78, 0.74, 0.94];
      const gx = 38, gy = 195, gw = cw - 76, gh = ch - 235;
      for (let g = 0; g < 4; g++) {
        const yline = gy + (gh / 3) * g;
        ctx.strokeStyle = '#F1F5F9';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(gx, yline); ctx.lineTo(gx + gw, yline); ctx.stroke();
      }
      const drawProg = easeOutExpo((localT - 0.5) / 1.1);
      const countPts = Math.max(2, Math.floor(pts.length * drawProg));
      ctx.beginPath();
      for (let i = 0; i < countPts; i++) {
        const px = gx + (gw / (pts.length - 1)) * i;
        const py = gy + gh - pts[i] * gh;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = '#FF7A24';
      ctx.lineWidth = 6;
      ctx.lineJoin = 'round';
      ctx.stroke();
      // Area fill
      const lastX = gx + (gw / (pts.length - 1)) * (countPts - 1);
      const lastY = gy + gh - pts[countPts - 1] * gh;
      ctx.lineTo(lastX, gy + gh);
      ctx.lineTo(gx, gy + gh);
      ctx.closePath();
      const ag = ctx.createLinearGradient(0, gy, 0, gy + gh);
      ag.addColorStop(0, 'rgba(255,122,36,0.28)');
      ag.addColorStop(1, 'rgba(255,122,36,0.0)');
      ctx.fillStyle = ag;
      ctx.fill();
      // End dot
      ctx.beginPath(); ctx.arc(lastX, lastY, 9, 0, Math.PI * 2);
      ctx.fillStyle = '#FF7A24'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#FFFFFF'; ctx.stroke();
      ctx.restore();
    }

    // #02: 章节黑栏推进 + 巨号落版揭示 (chapter-slam)
    drawChapterSlam(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      const wipe = easeOutExpo(localT / 0.55);
      const numP = easeOutBack((localT - 0.14) / 0.45);
      const txtP = easeOutExpo((localT - 0.30) / 0.48);

      const splitX = isP ? W : W * 0.34;
      const splitY = isP ? H * 0.38 : H;

      if (!this.transparentBg) {
        ctx.fillStyle = '#0A0B0F';
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        if (isP) {
          const ry = splitY + (1 - wipe) * (H - splitY);
          ctx.fillStyle = skin.isLight ? skin.bg : '#F7F7F5';
          ctx.fillRect(0, ry, W, H - ry);
        } else {
          const rx = splitX + (1 - wipe) * (W - splitX);
          ctx.fillStyle = skin.isLight ? skin.bg : '#F7F7F5';
          ctx.fillRect(rx, 0, W - rx, H);
        }
        ctx.restore();
      } else {
        const bx = isP ? 64 : 110, by = isP ? 220 : 170;
        const bw = W - bx * 2, bh = isP ? 1080 : 660;
        this.drawSoftShadowCard(bx, by, bw, bh, 26, '#F7F7F5', skin.accent, 3);
        ctx.save();
        this.rr(bx, by, isP ? bw : 430, isP ? 360 : bh, 26);
        ctx.fillStyle = '#0A0B0F';
        ctx.fill();
        ctx.restore();
      }

      // Giant Chapter Number on dark panel
      ctx.save();
      ctx.translate(isP ? W * 0.5 : splitX * 0.5, isP ? splitY * 0.52 : H * 0.46);
      ctx.scale(0.75 + 0.25 * numP, 0.75 + 0.25 * numP);
      ctx.globalAlpha = clamp01(numP);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 220 : 250}px ${MONO_FONT}`;
      ctx.fillStyle = skin.accent;
      ctx.fillText(d.chapterNo || '01', 0, 0);
      ctx.font = `800 30px ${MONO_FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.fillText(d.partLabel || 'PART 01 · 核心拆解', 0, isP ? 140 : 160);
      ctx.restore();

      // Right bright panel bold title + accent bar
      const tx = isP ? 90 : splitX + 100;
      const ty = isP ? splitY + 180 : H * 0.42;
      ctx.save();
      ctx.globalAlpha = txtP;
      this.rr(tx, ty - 110, 120, 10, 5);
      ctx.fillStyle = skin.accent;
      ctx.fill();

      ctx.font = `900 ${isP ? 92 : 108}px ${CN_FONT}`;
      ctx.fillStyle = '#0F172A';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.title || '账号起号核心引擎', tx, ty + (1 - txtP) * 36, W - tx - 80);

      ctx.font = `700 ${isP ? 38 : 38}px ${CN_FONT}`;
      ctx.fillStyle = '#475569';
      ctx.fillText(d.desc || '先定视觉风格与爆款骨架，再批量自动出片', tx, ty + 110 + (1 - txtP) * 28, W - tx - 80);

      // Tags row
      const tags = (d.tags || ['零代码上手', '60fps 动效', '实测可用']).slice(0, 3);
      let bx = tx;
      tags.forEach((tg) => {
        ctx.font = `700 24px ${CN_FONT}`;
        const bw = ctx.measureText(tg).width + 36;
        this.rr(bx, ty + 178, bw, 46, 10);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(tg, bx + 18, ty + 201);
        bx += bw + 16;
      });
      ctx.restore();
    }

    // #03: 3x3 工具/模型矩阵卡片墙聚焦 (grid-matrix)
    drawGridMatrix(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      const isLight = skin.isLight;
      if (!this.transparentBg) {
        ctx.fillStyle = skin.bg || (isLight ? '#EEF1F6' : '#0B0E16');
        ctx.fillRect(0, 0, W, H);
      } else {
        this.rr(W / 2 - 420, (isP ? 220 : 108) - 40, 840, 80, 16);
        ctx.fillStyle = isLight ? 'rgba(255,255,255,0.92)' : 'rgba(11,14,22,0.88)';
        ctx.fill();
      }

      // Header
      ctx.font = `900 ${isP ? 56 : 54}px ${CN_FONT}`;
      ctx.fillStyle = isLight ? '#0F172A' : '#F8FAFC';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.heading || '本周 AI 圈最炸的 9 个神级工具', W / 2, isP ? 220 : 108);

      const items = (d.cards && d.cards.length ? d.cards : [
        'DeepSeek V4', '豆包 Seed 2.0', 'WorkBuddy',
        'Kimi 长文本', 'Remotion 剪辑', 'OrenCut 动效',
        '即梦 CLI', 'Cursor Agent', 'Claude Code',
      ]).slice(0, 9);
      const focusIdx = Math.max(0, Math.min(8, Number(d.focusIndex ?? 4)));
      const gradients = [
        ['#1e3a8a', '#3b82f6'], ['#4c1d95', '#8b5cf6'], ['#064e3b', '#10b981'],
        ['#7c2d12', '#f97316'], ['#831843', '#ec4899'], ['#164e63', '#06b6d4'],
        ['#312e81', '#6366f1'], ['#14532d', '#22c55e'], ['#1f2937', '#f59e0b'],
      ];

      const cols = 3, rows = 3;
      const padX = isP ? 64 : 180;
      const topY = isP ? 320 : 180;
      const gap = isP ? 22 : 28;
      const cellW = (W - padX * 2 - gap * 2) / 3;
      const cellH = isP ? 260 : 210;

      const focusP = easeOutBack((localT - 0.75) / 0.55);

      items.forEach((label, idx) => {
        const r = Math.floor(idx / cols), c = idx % cols;
        const p = easeOutExpo((localT - idx * 0.055) / 0.42);
        const x = padX + c * (cellW + gap);
        const y = topY + r * (cellH + gap) + (1 - p) * 32;
        const isFocus = idx === focusIdx;
        const dim = isFocus ? 1 : (1 - 0.35 * clamp01(focusP));
        const sc = isFocus ? (1 + 0.06 * focusP) : 1;

        ctx.save();
        ctx.globalAlpha = clamp01(p) * dim;
        ctx.translate(x + cellW / 2, y + cellH / 2);
        ctx.scale(sc, sc);
        ctx.translate(-cellW / 2, -cellH / 2);

        this.drawSoftShadowCard(
          0, 0, cellW, cellH, 20,
          isLight ? '#FFFFFF' : '#151A28',
          isFocus ? skin.accent : (isLight ? '#DCE1EC' : 'rgba(255,255,255,0.12)'),
          isFocus ? 4 : 1.5
        );

        // Top mini visual banner inside card
        const grad = ctx.createLinearGradient(0, 0, cellW, cellH * 0.58);
        grad.addColorStop(0, gradients[idx % gradients.length][0]);
        grad.addColorStop(1, gradients[idx % gradients.length][1]);
        this.rr(10, 10, cellW - 20, cellH * 0.56, 13);
        ctx.fillStyle = grad;
        ctx.fill();

        // Decorative UI bar inside mini banner
        this.rr(24, 24, 52, 16, 6);
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.fill();
        ctx.font = `900 32px ${MONO_FONT}`;
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.textAlign = 'left';
        ctx.fillText(`0${idx + 1}`, 26, cellH * 0.42);

        // Card title at bottom
        ctx.font = `800 ${isP ? 26 : 26}px ${CN_FONT}`;
        ctx.fillStyle = isLight ? '#0F172A' : '#F8FAFC';
        ctx.fillText(label, 18, cellH * 0.80, cellW - 36);

        if (isFocus && focusP > 0.2) {
          this.rr(cellW - 96, 18, 78, 30, 8);
          ctx.fillStyle = skin.accent;
          ctx.fill();
          ctx.font = `800 16px ${CN_FONT}`;
          ctx.fillStyle = skin.accentText;
          ctx.textAlign = 'center';
          ctx.fillText('主推', cellW - 57, 33);
        }
        ctx.restore();
      });
      ctx.textAlign = 'left';
    }

    // #04: 巨型斜体蓝白滚数 + 荧光黄签补入 (kinetic-counter)
    drawKineticCounter(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      if (!this.transparentBg) {
        const g = ctx.createLinearGradient(0, 0, W, H);
        g.addColorStop(0, '#09152E');
        g.addColorStop(0.55, '#1D4ED8');
        g.addColorStop(1, '#38BDF8');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 3;
        for (let i = -H; i < W + H; i += 90) {
          ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - 320, H); ctx.stroke();
        }
        ctx.restore();
      } else {
        const cw = isP ? W - 110 : 1220, ch = isP ? 880 : 620;
        const cx = (W - cw) / 2, cy = H * 0.5 - ch / 2;
        const g = ctx.createLinearGradient(cx, cy, cx + cw, cy + ch);
        g.addColorStop(0, '#09152E');
        g.addColorStop(1, '#1D4ED8');
        this.drawSoftShadowCard(cx, cy, cw, ch, 30, g, '#38BDF8', 3);
      }

      const cntP = easeOutExpo((localT - 0.1) / 1.35);
      const val = Math.round(Number(d.target || 1000) * cntP);
      const numTxt = `${d.prefix || ''}${val.toLocaleString()}${d.unit || '+'}`;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Top eyebrow
      ctx.font = `800 ${isP ? 38 : 34}px ${CN_FONT}`;
      ctx.fillStyle = 'rgba(255,255,255,0.82)';
      ctx.fillText(d.eyebrow || '实测一键提效突破', W / 2, H * 0.27);

      // Giant italic shadowed number
      ctx.save();
      ctx.translate(W / 2, H * 0.48);
      ctx.transform(1, 0, -0.14, 1, 0, 0);
      ctx.shadowColor = 'rgba(0,0,0,0.35)';
      ctx.shadowBlur = 40;
      ctx.shadowOffsetY = 18;
      ctx.font = `900 ${isP ? 210 : 250}px ${MONO_FONT}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(numTxt, 0, 0, W - 140);
      ctx.restore();

      // Tilted neon-yellow punch badge slamming in
      const badgeP = easeOutBack((localT - 0.72) / 0.45);
      if (badgeP > 0.01) {
        const cap = d.caption || '0 代码 · 全程本地免费跑通';
        ctx.save();
        ctx.translate(W / 2, H * 0.68);
        ctx.rotate(-0.035);
        ctx.scale(badgeP, badgeP);
        ctx.font = `900 ${isP ? 42 : 42}px ${CN_FONT}`;
        const bw = ctx.measureText(cap).width + 72;
        this.drawSoftShadowCard(-bw / 2, -42, bw, 84, 16, '#FACC15', '#111114', 4);
        ctx.fillStyle = '#111114';
        ctx.fillText(cap, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }

    // #05: 极客成本拆解白板 + 公式大字 (cost-formula)
    drawCostFormula(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      if (!this.transparentBg) {
        ctx.fillStyle = '#F7F8FA';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = 'rgba(15,23,42,0.06)';
        ctx.lineWidth = 1;
        for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
        for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      } else {
        const cw = isP ? W - 90 : 1440, ch = isP ? 940 : 720;
        this.drawSoftShadowCard((W - cw) / 2, (H - ch) / 2 - 20, cw, ch, 28, '#F7F8FA', '#CBD5E1', 2.5);
      }

      const p1 = easeOutExpo(localT / 0.45);
      const p2 = easeOutBack((localT - 0.35) / 0.48);

      // Top dark status bar
      this.rr(W / 2 - 280, isP ? 190 : 72, 560, 56, 28);
      ctx.fillStyle = '#11141C';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.font = `800 24px ${CN_FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.topPill || '实测成本算账 · 公开透明', W / 2, isP ? 218 : 100);

      // Center huge hero price
      const cy = isP ? H * 0.42 : H * 0.44;
      ctx.save();
      ctx.globalAlpha = p1;
      ctx.font = `900 ${isP ? 160 : 196}px ${MONO_FONT}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(d.heroPrice || '¥0.41', W / 2, cy - 30);

      ctx.font = `800 ${isP ? 38 : 38}px ${CN_FONT}`;
      ctx.fillStyle = '#64748B';
      const oldTxt = d.oldCost || '传统外包剪辑一条：¥300 ~ ¥800';
      ctx.fillText(oldTxt, W / 2, cy - (isP ? 155 : 165));
      const ow = ctx.measureText(oldTxt).width;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(W / 2 - ow / 2 - 8, cy - (isP ? 155 : 165));
      ctx.lineTo(W / 2 + ow / 2 + 8, cy - (isP ? 155 : 165));
      ctx.stroke();

      // Formula breakdown pills
      const fTxt = d.formula || '文案 ¥0  +  配音 ¥0.15  +  定制插画 ¥0.26';
      ctx.font = `800 ${isP ? 32 : 34}px ${MONO_FONT}`;
      const fw = Math.min(W - 120, ctx.measureText(fTxt).width + 64);
      this.drawSoftShadowCard(W / 2 - fw / 2, cy + 88, fw, 74, 16, '#FFFFFF', '#CBD5E1', 2);
      ctx.fillStyle = '#1E293B';
      ctx.fillText(fTxt, W / 2, cy + 125, fw - 30);
      ctx.restore();

      // Bottom highlight punch pill
      ctx.save();
      ctx.translate(W / 2, cy + (isP ? 255 : 235));
      ctx.scale(p2, p2);
      const punch = d.punch || '整期做下来不到 1 块钱';
      ctx.font = `900 ${isP ? 46 : 48}px ${CN_FONT}`;
      const pw = ctx.measureText(punch).width + 76;
      this.rr(-pw / 2, -42, pw, 84, 18);
      ctx.fillStyle = '#7C3AED';
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(punch, 0, 0);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #06: 双屏斜切红绿对决 (duel-split)
    drawDuelSplit(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      const p1 = easeOutExpo(localT / 0.42);
      const p2 = easeOutExpo((localT - 0.25) / 0.48);

      if (!this.transparentBg) {
        ctx.fillStyle = '#141016';
        ctx.fillRect(0, 0, W, H);

        ctx.save();
        ctx.beginPath();
        if (isP) {
          ctx.moveTo(0, H * 0.50); ctx.lineTo(W, H * 0.44); ctx.lineTo(W, H); ctx.lineTo(0, H);
        } else {
          ctx.moveTo(W * 0.53, 0); ctx.lineTo(W, 0); ctx.lineTo(W, H); ctx.lineTo(W * 0.45, H);
        }
        ctx.closePath();
        ctx.fillStyle = '#0F1B18';
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = skin.accent;
        ctx.stroke();
        ctx.restore();
      } else {
        const bx = isP ? 56 : 72, by = isP ? 170 : 120;
        const bw = W - bx * 2, bh = isP ? 1280 : 780;
        this.drawSoftShadowCard(bx, by, bw, bh, 26, '#141016', skin.accent, 2.5);
        ctx.save();
        this.rr(bx, by, bw, bh, 26);
        ctx.clip();
        ctx.beginPath();
        if (isP) {
          ctx.moveTo(bx, H * 0.50); ctx.lineTo(bx + bw, H * 0.44); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx, by + bh);
        } else {
          ctx.moveTo(W * 0.53, by); ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(W * 0.45, by + bh);
        }
        ctx.closePath();
        ctx.fillStyle = '#0F1B18';
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = skin.accent;
        ctx.stroke();
        ctx.restore();
      }

      // VS badge at center
      const vsP = easeOutBack((localT - 0.18) / 0.4);
      ctx.save();
      ctx.translate(W * 0.49, H * 0.48);
      ctx.scale(vsP, vsP);
      ctx.beginPath(); ctx.arc(0, 0, 52, 0, Math.PI * 2);
      ctx.fillStyle = skin.accent; ctx.fill();
      ctx.font = `900 38px ${MONO_FONT}`; ctx.fillStyle = '#090B10';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('VS', 0, 2);
      ctx.restore();

      // Left items
      ctx.save();
      ctx.globalAlpha = p1 * (1 - 0.22 * easeInOut((localT - 1.1) / 0.4));
      const lx = isP ? 80 : 95, ly = isP ? 210 : 185;
      this.rr(lx, ly, 160, 46, 10);
      ctx.fillStyle = 'rgba(239,68,68,0.22)'; ctx.fill();
      ctx.font = `800 24px ${CN_FONT}`; ctx.fillStyle = '#F87171'; ctx.textBaseline = 'middle';
      ctx.fillText('✕ 翻车做法', lx + 20, ly + 23);

      ctx.font = `900 ${isP ? 52 : 54}px ${CN_FONT}`; ctx.fillStyle = '#FCA5A5';
      ctx.fillText(d.leftTitle || '普通问法直接生成', lx, ly + 100, isP ? W - 160 : W * 0.38);
      (d.leftItems || ['画面像廉价 PPT', '文字溢出遮字幕', '每次都要重调']).slice(0, 3).forEach((it, i) => {
        ctx.font = `600 ${isP ? 34 : 34}px ${CN_FONT}`; ctx.fillStyle = '#94A3B8';
        ctx.fillText(`✕  ${it}`, lx, ly + 195 + i * 74, isP ? W - 160 : W * 0.38);
      });
      ctx.restore();

      // Right items
      ctx.save();
      ctx.globalAlpha = p2;
      const rx = isP ? 80 : W * 0.56, ry = isP ? H * 0.54 : 185;
      this.rr(rx, ry, 180, 46, 10);
      ctx.fillStyle = 'rgba(34,197,94,0.22)'; ctx.fill();
      ctx.font = `800 24px ${CN_FONT}`; ctx.fillStyle = '#4ADE80'; ctx.textBaseline = 'middle';
      ctx.fillText('✓ 动效 Skill', rx + 20, ry + 23);

      ctx.font = `900 ${isP ? 52 : 54}px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.rightTitle || '组件库一键出片', rx, ry + 100, isP ? W - 160 : W * 0.38);
      (d.rightItems || ['物理弹簧丝滑曲线', '安全区自动避让', '60fps 浏览器直出']).slice(0, 3).forEach((it, i) => {
        ctx.font = `800 ${isP ? 36 : 36}px ${CN_FONT}`; ctx.fillStyle = '#E2E8F0';
        ctx.fillText(`✓  ${it}`, rx, ry + 195 + i * 74, isP ? W - 160 : W * 0.38);
      });
      ctx.restore();
    }

    // #07: 极客终端实跑 + 绿灯 PASS 印章 (terminal-hud)
    drawTerminalHud(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1480;
      const ch = isP ? 980 : 720;
      const x = (W - cw) / 2, y = (H - ch) / 2 - (isP ? 40 : 20);
      const winP = easeOutExpo(localT / 0.4);

      ctx.save();
      ctx.globalAlpha = winP;
      this.drawSoftShadowCard(x, y + (1 - winP) * 30, cw, ch, 22, '#0B1120', skin.accent, 2.5);

      // macOS window header
      ctx.fillStyle = '#141E33';
      this.rr(x, y + (1 - winP) * 30, cw, 64, 22);
      ctx.fill();
      ctx.fillRect(x, y + 40 + (1 - winP) * 30, cw, 24);
      ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
        ctx.beginPath(); ctx.arc(x + 36 + i * 28, y + 32 + (1 - winP) * 30, 9, 0, Math.PI * 2);
        ctx.fillStyle = c; ctx.fill();
      });
      ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = '#94A3B8'; ctx.textBaseline = 'middle';
      ctx.fillText(d.winTitle || 'warm-orange-skill — zsh', x + 135, y + 32 + (1 - winP) * 30);

      // Terminal lines typing in sequentially
      const lines = (d.lines && d.lines.length ? d.lines : [
        '$ skill run motion-studio --component 01 --skin obsidian',
        '▸ 正在加载 60fps 物理弹簧缓动引擎...',
        '▸ 检查抖音安全区避让 & 字幕防遮挡 ... OK',
        '▸ 渲染 1080p 动效序列帧 (120/120 frames) ... 0.8s',
        '✓ 导出完成: out/hero_hook.mp4 (零报错)',
      ]).slice(0, 6);

      lines.forEach((ln, i) => {
        const lp = clamp01((localT - 0.25 - i * 0.34) / 0.35);
        if (lp <= 0) return;
        const shown = ln.slice(0, Math.ceil(ln.length * lp));
        const ly = y + 128 + i * (isP ? 120 : 94);
        ctx.font = `700 ${isP ? 28 : 30}px ${MONO_FONT}`;
        ctx.fillStyle = ln.startsWith('$') ? '#38BDF8' : ln.startsWith('✓') ? '#4ADE80' : '#E2E8F0';
        ctx.fillText(shown, x + 44, ly, cw - 88);
      });

      // Green PASS stamp slamming in
      const stampP = easeOutBack((localT - 1.55) / 0.42);
      if (stampP > 0.01) {
        ctx.save();
        ctx.translate(x + cw - 190, y + ch - 125);
        ctx.rotate(-0.14);
        ctx.scale(stampP, stampP);
        this.rr(-130, -48, 260, 96, 14);
        ctx.fillStyle = 'rgba(34,197,94,0.16)';
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#22C55E';
        ctx.stroke();
        ctx.font = `900 42px ${MONO_FONT}`;
        ctx.fillStyle = '#4ADE80';
        ctx.textAlign = 'center';
        ctx.fillText(d.stamp || 'PASS 100%', 0, 2);
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #08: 流程打勾清单 + 红章落下 (stamp-checklist)
    drawStampChecklist(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 120 : 1240;
      const lx = (W - cw) / 2;
      const topY = isP ? 220 : 110;

      ctx.font = `900 ${isP ? 58 : 58}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.textBaseline = 'middle';
      ctx.fillText(d.heading || '一条高赞视频的 4 步自动化验收', lx, topY, cw);

      const items = (d.items && d.items.length ? d.items : [
        { title: '前 3 秒强反差大字钩子', desc: '直接抛结果，拒绝“大家好”' },
        { title: '高密度视觉卡片轮换', desc: '每 4 秒切换一种组件防审美疲劳' },
        { title: '手机端安全区自动避让', desc: '避开点赞栏与底部文案遮挡' },
        { title: '一键导出无水印高清成片', desc: '浏览器本地合成，零服务器费' },
      ]).slice(0, 4);

      const rowH = isP ? 190 : 148, gap = 22, startY = topY + 86;
      items.forEach((it, i) => {
        const p = easeOutExpo((localT - 0.12 - i * 0.28) / 0.42);
        const chk = easeOutBack((localT - 0.32 - i * 0.28) / 0.35);
        if (p <= 0.01) return;
        const ry = startY + i * (rowH + gap) + (1 - p) * 26;
        ctx.save();
        ctx.globalAlpha = p;
        this.drawSoftShadowCard(lx, ry, cw, rowH, 20, skin.surface, i === items.length - 1 ? skin.accent : skin.border, i === items.length - 1 ? 3 : 1.5);

        ctx.save();
        ctx.translate(lx + 62, ry + rowH / 2);
        ctx.scale(Math.max(0.01, chk), Math.max(0.01, chk));
        ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fillStyle = skin.pos; ctx.fill();
        ctx.font = `900 32px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
        ctx.fillText('✓', 0, 2);
        ctx.restore();

        ctx.textAlign = 'left';
        ctx.font = `800 ${isP ? 36 : 34}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText(it.title || '', lx + 118, ry + rowH * 0.36, cw - 150);
        ctx.font = `600 ${isP ? 26 : 24}px ${CN_FONT}`; ctx.fillStyle = skin.muted;
        ctx.fillText(it.desc || '', lx + 118, ry + rowH * 0.69, cw - 150);
        ctx.restore();
      });

      // Red seal stamp slamming down at bottom right
      const sealP = easeOutBack((localT - 1.45) / 0.42);
      if (sealP > 0.01) {
        ctx.save();
        ctx.translate(lx + cw - 150, startY + items.length * (rowH + gap) - 90);
        ctx.rotate(-0.18);
        ctx.scale(sealP, sealP);
        ctx.beginPath(); ctx.arc(0, 0, 86, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(220, 38, 38, 0.14)'; ctx.fill();
        ctx.lineWidth = 8; ctx.strokeStyle = '#DC2626'; ctx.stroke();
        ctx.font = `900 36px ${CN_FONT}`; ctx.fillStyle = '#DC2626'; ctx.textAlign = 'center';
        ctx.fillText(d.seal || '全绿通过', 0, 2);
        ctx.restore();
      }
      ctx.textAlign = 'left';
    }

    // #09: 立体阶梯柱状图 + 冠军光柱 (bar-race)
    drawBarRace(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1480;
      const lx = (W - cw) / 2;
      const topY = isP ? 210 : 108;

      ctx.font = `900 ${isP ? 56 : 56}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.textBaseline = 'middle';
      ctx.fillText(d.heading || '不同做片方案实测效率对比', lx, topY, cw);

      const bars = (d.bars && d.bars.length ? d.bars : [
        { label: '手搓 AE / 剪映', value: 28, unit: '分', highlight: false },
        { label: '纯 AI 裸写网页', value: 52, unit: '分', highlight: false },
        { label: '普通模板套壳', value: 68, unit: '分', highlight: false },
        { label: '暖橙动效 Skill', value: 96, unit: '分', highlight: true },
      ]).slice(0, 4);

      const maxV = Math.max(1, ...bars.map((b) => Number(b.value || 0)));
      const cardY = topY + 80;
      const cardH = isP ? 960 : 710;
      this.drawSoftShadowCard(lx, cardY, cw, cardH, 26, skin.surface, skin.border, 2);

      const chartX = lx + 60, chartY = cardY + 90, chartW = cw - 120, chartH = cardH - 210;
      for (let g = 0; g <= 4; g++) {
        const gy = chartY + (chartH / 4) * g;
        ctx.strokeStyle = skin.isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(chartX, gy); ctx.lineTo(chartX + chartW, gy); ctx.stroke();
      }

      const slotW = chartW / bars.length;
      const barW = Math.min(160, slotW * 0.54);
      bars.forEach((b, i) => {
        const p = easeOutExpo((localT - 0.15 - i * 0.18) / 0.85);
        const bh = Math.max(24, (Number(b.value || 0) / maxV) * (chartH - 40) * p);
        const bx = chartX + i * slotW + (slotW - barW) / 2;
        const by = chartY + chartH - bh;

        const grad = ctx.createLinearGradient(bx, by, bx, chartY + chartH);
        if (b.highlight) {
          grad.addColorStop(0, skin.accent);
          grad.addColorStop(1, 'rgba(255,138,61,0.35)');
        } else {
          grad.addColorStop(0, skin.isLight ? '#94A3B8' : '#475569');
          grad.addColorStop(1, skin.isLight ? '#CBD5E1' : '#1E293B');
        }
        this.rr(bx, by, barW, bh, 16);
        ctx.fillStyle = grad;
        ctx.fill();

        // Value bubble above bar
        ctx.textAlign = 'center';
        ctx.font = `900 ${isP ? 42 : 44}px ${MONO_FONT}`;
        ctx.fillStyle = b.highlight ? skin.accent : skin.ink;
        ctx.fillText(`${Math.round(Number(b.value || 0) * p)}${b.unit || ''}`, bx + barW / 2, by - 34);

        if (b.highlight && p > 0.7) {
          this.rr(bx + barW / 2 - 54, by - 96, 108, 36, 18);
          ctx.fillStyle = skin.accent;
          ctx.fill();
          ctx.font = `800 20px ${CN_FONT}`;
          ctx.fillStyle = skin.accentText;
          ctx.fillText('★ 最优', bx + barW / 2, by - 78);
        }

        // Bottom label
        ctx.font = `800 ${isP ? 26 : 28}px ${CN_FONT}`;
        ctx.fillStyle = b.highlight ? skin.ink : skin.muted;
        ctx.fillText(b.label || '', bx + barW / 2, chartY + chartH + 46, slotW - 14);
      });
      ctx.textAlign = 'left';
    }

    // #10: 3D 透视三联屏展示 (hero-triptych)
    drawHeroTriptych(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const hP = easeOutExpo(localT / 0.42);
      ctx.save();
      ctx.globalAlpha = hP;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${isP ? 28 : 26}px ${MONO_FONT}`;
      ctx.fillStyle = skin.accent2 || skin.accent;
      ctx.fillText(d.eyebrow || 'AGARES · 3D SHOWCASE', W / 2, isP ? 210 : 96);
      ctx.font = `900 ${isP ? 58 : 64}px ${CN_FONT}`;
      ctx.fillStyle = this.transparentBg ? '#FFFFFF' : skin.ink;
      ctx.fillText(d.heading || '一套 Skill 直接跑出三种大片形态', W / 2, isP ? 285 : 162, W - 120);
      ctx.restore();

      const panels = (d.panels && d.panels.length >= 3 ? d.panels : [
        { tag: '竖屏拉新', title: '45 秒快节奏爆款', stat: '完播 +62%', color: '#38BDF8' },
        { tag: '主力教学', title: '暗夜玻璃实操剧场', stat: '转粉率 3.8×', color: '#FF8A3D' },
        { tag: '数据横评', title: '高密图表对比卡', stat: '收藏率 66%', color: '#A855F7' },
      ]).slice(0, 3);

      const order = [0, 2, 1]; // draw center last on top
      order.forEach((idx) => {
        const p = panels[idx];
        const isCenter = idx === 1;
        const enter = easeOutBack((localT - (isCenter ? 0.12 : 0.28)) / 0.52);
        if (enter <= 0.01) return;

        const cw = isP ? (isCenter ? 520 : 380) : (isCenter ? 600 : 480);
        const ch = isP ? (isCenter ? 640 : 520) : (isCenter ? 540 : 450);
        const offsetX = isP ? (idx === 0 ? -240 : idx === 2 ? 240 : 0) : (idx === 0 ? -480 : idx === 2 ? 480 : 0);
        const cx = W / 2 + offsetX;
        const cy = (isP ? H * 0.56 : H * 0.57) + (isCenter ? -16 : 24) + (1 - enter) * 50;

        ctx.save();
        ctx.globalAlpha = clamp01(enter) * (isCenter ? 1 : 0.86);
        ctx.translate(cx, cy);
        ctx.rotate(idx === 0 ? -0.07 : idx === 2 ? 0.07 : 0);
        ctx.scale(0.88 + 0.12 * enter, 0.88 + 0.12 * enter);
        ctx.translate(-cw / 2, -ch / 2);

        this.drawSoftShadowCard(0, 0, cw, ch, 24, isCenter ? '#161C2C' : '#111623', isCenter ? p.color : 'rgba(255,255,255,0.16)', isCenter ? 3.5 : 1.5);

        // Top window bar
        ctx.fillStyle = 'rgba(255,255,255,0.05)';
        this.rr(0, 0, cw, 50, 24); ctx.fill();
        ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
          ctx.beginPath(); ctx.arc(26 + i * 20, 25, 6, 0, Math.PI * 2);
          ctx.fillStyle = c; ctx.fill();
        });

        // Tag pill
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `800 22px ${CN_FONT}`;
        const tw = ctx.measureText(p.tag || '').width + 30;
        this.rr(28, 76, tw, 40, 8);
        ctx.fillStyle = p.color || skin.accent; ctx.fill();
        ctx.fillStyle = '#090B10';
        ctx.fillText(p.tag || '', 43, 96);

        // Title
        ctx.font = `900 ${isCenter ? 42 : 34}px ${CN_FONT}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(p.title || '', 28, 168, cw - 56);

        // Mini visual bars inside card
        const barsY = ch - 235;
        this.rr(28, barsY, cw - 56, 118, 14);
        ctx.fillStyle = 'rgba(255,255,255,0.04)'; ctx.fill();
        for (let b = 0; b < 7; b++) {
          const bh = 24 + ((b * 19 + idx * 23) % 72);
          const bx = 46 + b * ((cw - 104) / 7);
          this.rr(bx, barsY + 104 - bh, 26, bh, 6);
          ctx.fillStyle = b === 6 ? (p.color || skin.accent) : 'rgba(255,255,255,0.18)';
          ctx.fill();
        }

        // Bottom KPI stat
        ctx.font = `900 ${isCenter ? 48 : 38}px ${MONO_FONT}`;
        ctx.fillStyle = p.color || skin.accent;
        ctx.fillText(p.stat || '', 28, ch - 56, cw - 56);
        ctx.restore();
      });
      ctx.textAlign = 'left';
    }

    // #11: 暗切亮节点架构流 (node-flow)
    drawNodeFlow(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      if (!this.transparentBg) {
        ctx.fillStyle = skin.isLight ? skin.bg : '#F6F7FA';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = 'rgba(15,23,42,0.08)';
        for (let x = 36; x < W; x += 36) {
          for (let y = 36; y < H; y += 36) {
            ctx.fillRect(x - 1, y - 1, 2, 2);
          }
        }
      } else {
        this.rr(isP ? 52 : 84, (isP ? 210 : 110) - 62, W - (isP ? 104 : 168), 124, 18);
        ctx.fillStyle = 'rgba(246,247,250,0.94)';
        ctx.fill();
      }

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const padX = isP ? 76 : 110;
      const topY = isP ? 210 : 110;
      this.rr(padX, topY - 48, 178, 38, 8);
      ctx.fillStyle = '#11141C'; ctx.fill();
      ctx.font = `800 20px ${MONO_FONT}`; ctx.fillStyle = '#FF8A3D';
      ctx.fillText(d.eyebrow || 'WORKFLOW PIPELINE', padX + 16, topY - 29);

      ctx.font = `900 ${isP ? 56 : 58}px ${CN_FONT}`;
      ctx.fillStyle = '#0F172A';
      ctx.fillText(d.heading || 'Skill 全自动出片 4 节点架构', padX, topY + 26, W - padX * 2);

      const nodes = (d.nodes && d.nodes.length ? d.nodes : [
        { step: '01', title: '输入选题', desc: '一句话或口播稿' },
        { step: '02', title: 'AI 选组件', desc: '自动读 catalog.json' },
        { step: '03', title: '实时渲染', desc: '60fps 动效+安全区' },
        { step: '04', title: '一键交付', desc: '高清成片+封面' },
      ]).slice(0, 4);

      if (isP) {
        const nw = W - padX * 2, nh = 200, gap = 68, startY = topY + 120;
        nodes.forEach((n, i) => {
          const p = easeOutExpo((localT - 0.12 - i * 0.25) / 0.42);
          const ry = startY + i * (nh + gap);
          if (i < nodes.length - 1) {
            const lineP = clamp01((localT - 0.28 - i * 0.25) / 0.35);
            ctx.strokeStyle = '#FF7A24'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(W / 2, ry + nh); ctx.lineTo(W / 2, ry + nh + gap * lineP); ctx.stroke();
          }
          ctx.save(); ctx.globalAlpha = p;
          this.drawSoftShadowCard(padX, ry + (1 - p) * 24, nw, nh, 22, '#FFFFFF', i === nodes.length - 1 ? '#FF7A24' : '#CBD5E1', i === nodes.length - 1 ? 4 : 2);
          this.rr(padX + 28, ry + 32, 72, 40, 10);
          ctx.fillStyle = i === nodes.length - 1 ? '#FF7A24' : '#0F172A'; ctx.fill();
          ctx.font = `900 24px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
          ctx.fillText(n.step || `0${i + 1}`, padX + 64, ry + 52);
          ctx.textAlign = 'left';
          ctx.font = `900 38px ${CN_FONT}`; ctx.fillStyle = '#0F172A';
          ctx.fillText(n.title || '', padX + 122, ry + 54, nw - 150);
          ctx.font = `600 28px ${CN_FONT}`; ctx.fillStyle = '#64748B';
          ctx.fillText(n.desc || '', padX + 122, ry + 126, nw - 150);
          ctx.restore();
        });
      } else {
        const gap = 58;
        const nw = (W - padX * 2 - gap * (nodes.length - 1)) / nodes.length;
        const nh = 410;
        const cy = H * 0.56 - nh / 2;
        nodes.forEach((n, i) => {
          const p = easeOutExpo((localT - 0.12 - i * 0.24) / 0.42);
          const rx = padX + i * (nw + gap);
          if (i < nodes.length - 1) {
            const lineP = clamp01((localT - 0.30 - i * 0.24) / 0.35);
            const yMid = cy + nh / 2;
            ctx.strokeStyle = '#FF7A24'; ctx.lineWidth = 6;
            ctx.beginPath(); ctx.moveTo(rx + nw, yMid); ctx.lineTo(rx + nw + gap * lineP, yMid); ctx.stroke();
            if (lineP > 0.8) {
              ctx.beginPath();
              ctx.moveTo(rx + nw + gap - 14, yMid - 12);
              ctx.lineTo(rx + nw + gap, yMid);
              ctx.lineTo(rx + nw + gap - 14, yMid + 12);
              ctx.stroke();
            }
          }
          ctx.save(); ctx.globalAlpha = p;
          this.drawSoftShadowCard(rx, cy + (1 - p) * 30, nw, nh, 24, '#FFFFFF', i === nodes.length - 1 ? '#FF7A24' : '#CBD5E1', i === nodes.length - 1 ? 4 : 2);
          this.rr(rx + 28, cy + 34, 78, 44, 12);
          ctx.fillStyle = i === nodes.length - 1 ? '#FF7A24' : '#0F172A'; ctx.fill();
          ctx.font = `900 26px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
          ctx.fillText(n.step || `0${i + 1}`, rx + 67, cy + 56);
          ctx.textAlign = 'left';
          ctx.font = `900 38px ${CN_FONT}`; ctx.fillStyle = '#0F172A';
          ctx.fillText(n.title || '', rx + 28, cy + 165, nw - 56);
          ctx.font = `600 26px ${CN_FONT}`; ctx.fillStyle = '#64748B';
          ctx.fillText(n.desc || '', rx + 28, cy + 235, nw - 56);
          // Bottom status indicator
          this.rr(rx + 28, cy + nh - 74, nw - 56, 42, 10);
          ctx.fillStyle = i === nodes.length - 1 ? 'rgba(255,122,36,0.14)' : '#F1F5F9'; ctx.fill();
          ctx.font = `700 20px ${MONO_FONT}`;
          ctx.fillStyle = i === nodes.length - 1 ? '#EA580C' : '#475569';
          ctx.fillText(i === nodes.length - 1 ? '✓ READY TO EXPORT' : '▸ AUTO STEP', rx + 44, cy + nh - 53);
          ctx.restore();
        });
      }
    }

    // #12: 双屏真聊天框对比 (chat-duel)
    drawChatDuel(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const padX = isP ? 64 : 96;
      ctx.font = `900 ${isP ? 52 : 52}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d.heading || '同一个 AI，套不套 Skill 差距有多大', W / 2, isP ? 200 : 96, W - 120);

      const drawChatPane = (x, y, w, h, title, isGood, userMsg, aiMsg, badge, delay) => {
        const p = easeOutExpo((localT - delay) / 0.42);
        const msgP = easeOutExpo((localT - delay - 0.35) / 0.45);
        ctx.save(); ctx.globalAlpha = p;
        this.drawSoftShadowCard(x, y + (1 - p) * 26, w, h, 22, isGood ? '#121D1A' : '#1A1318', isGood ? '#22C55E' : 'rgba(239,68,68,0.45)', isGood ? 3 : 2);
        // Header bar
        ctx.fillStyle = isGood ? 'rgba(34,197,94,0.14)' : 'rgba(239,68,68,0.14)';
        this.rr(x, y, w, 68, 22); ctx.fill(); ctx.fillRect(x, y + 44, w, 24);
        ctx.textAlign = 'left'; ctx.font = `800 28px ${CN_FONT}`;
        ctx.fillStyle = isGood ? '#4ADE80' : '#F87171';
        ctx.fillText(title, x + 28, y + 35);

        // User bubble (right aligned)
        const ubW = w * 0.78, ubH = 96, ubX = x + w - ubW - 26, ubY = y + 96;
        this.rr(ubX, ubY, ubW, ubH, 16);
        ctx.fillStyle = '#2563EB'; ctx.fill();
        ctx.font = `700 24px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
        ctx.fillText(userMsg, ubX + 20, ubY + 48, ubW - 40);

        // AI reply bubble
        ctx.save(); ctx.globalAlpha *= msgP;
        const abW = w - 52, abH = h - 290, abX = x + 26, abY = ubY + ubH + 26;
        this.rr(abX, abY, abW, abH, 16);
        ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1.5; ctx.stroke();

        const lines = String(aiMsg || '').split('\n');
        lines.slice(0, 5).forEach((ln, i) => {
          ctx.font = `600 25px ${CN_FONT}`;
          ctx.fillStyle = isGood ? '#F1F5F9' : '#94A3B8';
          ctx.fillText(ln, abX + 24, abY + 46 + i * 48, abW - 48);
        });

        // Verdict pill at bottom
        const bw = ctx.measureText(badge).width + 48;
        this.rr(x + w - bw - 26, y + h - 66, bw, 46, 10);
        ctx.fillStyle = isGood ? '#22C55E' : '#EF4444'; ctx.fill();
        ctx.font = `800 24px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
        ctx.fillText(badge, x + w - bw - 2, y + h - 43);
        ctx.restore();
        ctx.restore();
      };

      if (isP) {
        const pw = W - padX * 2, ph = 520;
        drawChatPane(padX, 275, pw, ph, d.leftTitle || '✕ 普通直接提问', false, d.leftUser || '帮我写个周末带娃计划', d.leftReply || '好的！请问：\n1. 您在哪个城市？\n2. 预算大概多少？\n3. 孩子几岁了？...', d.leftBadge || '反问一长串，直接废掉', 0.08);
        drawChatPane(padX, 835, pw, ph, d.rightTitle || '✓ 挂载 Skill 提问', true, d.rightUser || '套用【出行规划 Skill】杭州带 5 岁娃 500 元', d.rightReply || '08:30 动物园（门票 ¥40）\n12:00 附近简餐（¥110）\n13:30 酒店午休 1.5h\n总计 ¥340，附预约提醒', d.rightBadge || '一步到位，复制就能用', 0.35);
      } else {
        const gap = 36, pw = (W - padX * 2 - gap) / 2, ph = 720, y0 = 165;
        drawChatPane(padX, y0, pw, ph, d.leftTitle || '✕ 普通直接提问', false, d.leftUser || '帮我写个周末带娃计划', d.leftReply || '好的！请问：\n1. 您在哪个城市？\n2. 预算大概多少？\n3. 孩子几岁了？\n（通篇空洞模板）', d.leftBadge || '✕ 废话连篇', 0.08);
        drawChatPane(padX + pw + gap, y0, pw, ph, d.rightTitle || '✓ 挂载 Skill 提问', true, d.rightUser || '套用【出行 Skill】杭州 5 岁娃 500 元', d.rightReply || '08:30 动物园（门票 ¥40）\n12:00 附近简餐（¥110）\n13:30 午休 1.5 小时\n15:30 植物园草坪放电\n总花费 ¥340 · 免开车', d.rightBadge || '✓ 复制就能用', 0.35);
      }
      ctx.textAlign = 'left';
    }

    // #13: 环形仪表盘 / 评分爆表环 (ring-gauge)
    drawRingGauge(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const prog = easeOutExpo((localT - 0.12) / 1.25);
      const score = Math.round(Number(d.score || 96) * prog);
      const ratio = clamp01((Number(d.score || 96) / 100) * prog);

      const cx = isP ? W * 0.5 : W * 0.34;
      const cy = isP ? H * 0.38 : H * 0.50;
      const R = isP ? 230 : 250;
      const gaugeInk = this.transparentBg ? '#FFFFFF' : skin.ink;
      const gaugeMuted = this.transparentBg ? '#CBD5E1' : skin.muted;
      const trackCol = skin.isLight && !this.transparentBg ? 'rgba(15,23,42,0.10)' : 'rgba(255,255,255,0.10)';

      if (this.transparentBg) {
        const bw = isP ? W - 96 : 1540, bh = isP ? 1240 : 680;
        this.drawSoftShadowCard((W - bw) / 2, (H - bh) / 2 - 20, bw, bh, 28, 'rgba(10,14,22,0.88)', skin.accent, 2.5);
      }

      // Track ring
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.lineWidth = 34; ctx.strokeStyle = trackCol; ctx.stroke();

      // Active gradient arc
      ctx.beginPath();
      ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.lineWidth = 34; ctx.lineCap = 'round';
      ctx.strokeStyle = skin.hairline ? skin.hlBg : skin.accent; ctx.stroke();

      // Center big score
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 150 : 168}px ${MONO_FONT}`;
      ctx.fillStyle = gaugeInk;
      ctx.fillText(`${score}`, cx, cy - 16);
      ctx.font = `800 32px ${CN_FONT}`;
      ctx.fillStyle = skin.hairline ? skin.ink : skin.accent;
      ctx.fillText(d.unitLabel || '综合实战评分', cx, cy + 88);
      ctx.restore();

      // Right / Bottom breakdown metrics
      const mx = isP ? 90 : W * 0.58;
      const my = isP ? H * 0.62 : H * 0.28;
      const mw = isP ? W - 180 : W * 0.34;

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 48 : 50}px ${CN_FONT}`; ctx.fillStyle = gaugeInk;
      ctx.fillText(d.heading || '实测核心指标体检', mx, my, mw);

      const metrics = (d.metrics && d.metrics.length ? d.metrics : [
        { label: '零代码上手速度', val: 98 },
        { label: '画面高级感与安全区', val: 95 },
        { label: '本地导出稳定性', val: 94 },
      ]).slice(0, 3);

      metrics.forEach((m, i) => {
        const mp = easeOutExpo((localT - 0.35 - i * 0.18) / 0.8);
        const ry = my + 100 + i * 125;
        ctx.font = `700 28px ${CN_FONT}`; ctx.fillStyle = gaugeMuted;
        ctx.fillText(m.label || '', mx, ry);
        ctx.font = `900 28px ${MONO_FONT}`; ctx.fillStyle = skin.hairline ? skin.ink : skin.accent; ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(Number(m.val || 0) * mp)}%`, mx + mw, ry);
        ctx.textAlign = 'left';
        this.rr(mx, ry + 32, mw, 22, 11);
        ctx.fillStyle = trackCol; ctx.fill();
        this.rr(mx, ry + 32, Math.max(20, mw * (Number(m.val || 0) / 100) * mp), 22, 11);
        ctx.fillStyle = i === 0 ? (skin.hairline ? skin.hlBg : skin.accent) : (skin.accent2 || '#38BDF8'); ctx.fill();
      });
    }

    // #14: 空间楼层 / 路径逐层高亮定位 (layer-stack)
    drawLayerStack(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const layers = (d.layers && d.layers.length ? d.layers : [
        { code: 'L4', name: '自动化成片渲染层' },
        { code: 'L3', name: '核心 Skill 规则与分镜层' },
        { code: 'L2', name: '参考样例与素材资产层' },
        { code: 'L1', name: '底层大模型与运行环境' },
      ]).slice(0, 4);
      const focusCode = d.focusCode || 'L3';
      const darkMode = !skin.isLight || this.transparentBg;
      const hiCol = skin.hairline ? skin.hlBg : skin.accent;

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 54 : 56}px ${CN_FONT}`;
      ctx.fillStyle = darkMode ? '#FFFFFF' : skin.ink;
      ctx.fillText(d.heading || '拆穿一个好 Skill 的四层结构', isP ? 80 : 110, isP ? 210 : 108, W - 160);

      const baseX = isP ? W * 0.5 : W * 0.30;
      const baseY = isP ? H * 0.36 : H * 0.36;
      const slabW = isP ? 460 : 420, slabH = 110;
      let focusAnchor = { x: baseX + slabW / 2, y: baseY + 120 };

      for (let i = layers.length - 1; i >= 0; i--) {
        const lay = layers[i];
        const isFocus = lay.code === focusCode;
        const p = easeOutExpo((localT - (layers.length - 1 - i) * 0.16) / 0.45);
        const shiftX = isFocus ? 36 * easeOutBack((localT - 0.65) / 0.45) : 0;
        const ly = baseY + i * 115 + (1 - p) * 40;
        const lx = baseX - slabW / 2 + shiftX;

        if (isFocus) focusAnchor = { x: lx + slabW, y: ly + slabH / 2 };

        ctx.save();
        ctx.globalAlpha = clamp01(p);
        ctx.beginPath();
        ctx.moveTo(lx + 42, ly);
        ctx.lineTo(lx + slabW, ly);
        ctx.lineTo(lx + slabW - 42, ly + slabH);
        ctx.lineTo(lx, ly + slabH);
        ctx.closePath();
        ctx.fillStyle = isFocus ? (skin.isLight && !this.transparentBg ? skin.surface2 : 'rgba(245,184,61,0.22)') : (darkMode ? 'rgba(18,24,38,0.86)' : skin.surface);
        ctx.fill();
        ctx.lineWidth = isFocus ? 4 : 1.5;
        ctx.strokeStyle = isFocus ? hiCol : (darkMode ? 'rgba(255,255,255,0.22)' : skin.border);
        ctx.stroke();

        this.rr(lx + 46, ly + 32, 68, 44, 10);
        ctx.fillStyle = isFocus ? hiCol : (darkMode ? 'rgba(255,255,255,0.14)' : skin.bgAlt); ctx.fill();
        ctx.font = `900 24px ${MONO_FONT}`;
        ctx.fillStyle = isFocus ? (skin.hairline ? skin.hlText : skin.accentText) : (darkMode ? '#E2E8F0' : skin.ink);
        ctx.textAlign = 'center';
        ctx.fillText(lay.code || '', lx + 80, ly + 54);
        ctx.textAlign = 'left';
        ctx.font = `800 28px ${CN_FONT}`;
        ctx.fillStyle = isFocus ? (darkMode ? '#FFFFFF' : skin.ink) : (darkMode ? '#94A3B8' : skin.muted);
        ctx.fillText(lay.name || '', lx + 132, ly + 54, slabW - 175);
        ctx.restore();
      }

      const cardP = easeOutBack((localT - 0.72) / 0.45);
      if (cardP > 0.01) {
        const cx = isP ? 80 : W * 0.56;
        const cy = isP ? H * 0.67 : H * 0.34;
        const cw = isP ? W - 160 : 720;
        const ch = isP ? 360 : 390;

        if (!isP) {
          ctx.save();
          ctx.strokeStyle = hiCol; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(focusAnchor.x - 10, focusAnchor.y);
          ctx.lineTo(cx, cy + ch * 0.35);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = clamp01(cardP);
        this.drawSoftShadowCard(cx, cy, cw, ch, 24, darkMode ? '#16171F' : skin.surface, hiCol, 3);
        this.rr(cx + 34, cy + 34, 148, 42, 10);
        ctx.fillStyle = hiCol; ctx.fill();
        ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = skin.hairline ? skin.hlText : skin.accentText; ctx.textAlign = 'center';
        ctx.fillText(`${focusCode} 核心焦点`, cx + 108, cy + 55);
        ctx.textAlign = 'left';
        ctx.font = `900 42px ${CN_FONT}`; ctx.fillStyle = darkMode ? '#FFFFFF' : skin.ink;
        ctx.fillText(d.focusTitle || '决定成片上限的关键一层', cx + 34, cy + 130, cw - 68);
        ctx.font = `600 28px ${CN_FONT}`; ctx.fillStyle = darkMode ? '#CBD5E1' : skin.muted;
        ctx.fillText(d.focusDesc || '把所有踩坑规则和排版红线锁死在这一层，换谁来跑都稳。', cx + 34, cy + 210, cw - 68);
        ctx.restore();
      }
    }

    // #15: 全屏界面推镜 + 青色 HUD 指示线标注 (hud-callout)
    drawHudCallout(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const hudCol = skin.accent2 || skin.accent;
      const zoom = 1 + 0.08 * easeInOut(localT / 3.8);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-W / 2, -H / 2);

      const mw = isP ? W - 100 : 1540;
      const mh = isP ? 980 : 760;
      const mx = (W - mw) / 2, my = (H - mh) / 2 - 15;
      this.drawSoftShadowCard(mx, my, mw, mh, 20, '#0E1525', hudCol, 2.5);

      ctx.fillStyle = '#162036';
      this.rr(mx, my, mw, 56, 20); ctx.fill(); ctx.fillRect(mx, my + 34, mw, 22);
      ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = '#94A3B8'; ctx.textBaseline = 'middle';
      ctx.fillText(d.fileName || 'SKILL.md — Agares Motion Studio', mx + 32, my + 28);

      const shotImg = this.getUploadedImage(d);
      const hudP = easeOutExpo((localT - 0.35) / 0.45);
      let hx, hy, hw, hh;
      if (shotImg) {
        const bodyX = mx + 8, bodyY = my + 60, bodyW = mw - 16, bodyH = mh - 68;
        this.drawCoverImage(shotImg, bodyX, bodyY, bodyW, bodyH, 12);
        // Subtle dim outside focal HUD target
        ctx.save();
        ctx.fillStyle = `rgba(9, 14, 26, ${0.28 * hudP})`;
        ctx.fillRect(bodyX, bodyY, bodyW, bodyH);
        ctx.restore();
        const fx = Math.max(0.18, Math.min(0.82, Number(d.focusX ?? 0.50)));
        const fy = Math.max(0.22, Math.min(0.78, Number(d.focusY ?? 0.46)));
        hw = Math.round(bodyW * 0.44);
        hh = Math.round(bodyH * 0.24);
        hx = Math.round(bodyX + bodyW * fx - hw / 2);
        hy = Math.round(bodyY + bodyH * fy - hh / 2);
        // Crisp un-dimmed cutout of focal area
        ctx.save();
        this.rr(hx, hy, hw, hh, 12);
        ctx.clip();
        this.drawCoverImage(shotImg, bodyX, bodyY, bodyW, bodyH, 0);
        ctx.restore();
      } else {
        const rows = [
          '01  name: agares-motion-skill',
          '02  engine: deterministic-canvas-60fps',
          '03  aspect_ratio: 16:9 | 9:16',
          '04  safe_zone: auto-avoid-douyin-hud',
          '05  highlight_rule: "只改这一行就能一键换全片风格"',
          '06  export_format: alpha-webm / png (-16 LUFS)',
        ];
        const targetRow = 4;
        const rowY0 = my + 125, rowStep = isP ? 112 : 96;
        rows.forEach((ln, i) => {
          const ry = rowY0 + i * rowStep;
          ctx.font = `700 ${isP ? 26 : 30}px ${MONO_FONT}`;
          ctx.fillStyle = i === targetRow ? '#FFFFFF' : '#64748B';
          ctx.fillText(ln, mx + 44, ry, mw - 88);
        });
        hx = mx + 28; hy = rowY0 + targetRow * rowStep - 40; hw = mw - 56; hh = 80;
      }

      ctx.save();
      ctx.globalAlpha = hudP;
      this.rr(hx, hy, hw, hh, 12);
      ctx.fillStyle = shotImg ? 'rgba(56,189,248,0.08)' : 'rgba(56,189,248,0.14)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#38BDF8'; ctx.stroke();

      ctx.fillStyle = '#FACC15';
      ctx.fillRect(hx - 4, hy - 4, 18, 5);
      ctx.fillRect(hx + hw - 14, hy + hh - 1, 18, 5);

      const tipW = isP ? mw - 80 : 520;
      const tipX = isP ? mx + 40 : Math.max(mx + 24, Math.min(mx + mw - tipW - 24, hx + hw - tipW + 40));
      const tipY = hy > my + 240 ? hy - (isP ? 185 : 165) : hy + hh + 34;
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      if (tipY < hy) {
        ctx.moveTo(hx + hw * 0.62, hy);
        ctx.lineTo(hx + hw * 0.62, tipY + 130);
      } else {
        ctx.moveTo(hx + hw * 0.62, hy + hh);
        ctx.lineTo(hx + hw * 0.62, tipY);
      }
      ctx.stroke();

      this.drawSoftShadowCard(tipX, tipY, tipW, 130, 16, '#091224', '#38BDF8', 3);
      ctx.font = `800 22px ${MONO_FONT}`; ctx.fillStyle = '#38BDF8';
      ctx.fillText(d.hudTag || 'HUD · 关键实操点', tipX + 26, tipY + 38);
      ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.calloutText || '只需改这一行，全片皮肤自动同步', tipX + 26, tipY + 86, (isP ? mw - 130 : 468));
      ctx.restore();
      ctx.restore();
    }

    // #16: 网页/公告证据荧光笔划重点 + 信源印章 (evidence-highlight)
    drawEvidenceHighlight(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cardW = isP ? W - 110 : 1480;
      const cardH = isP ? 1040 : 720;
      const cx = (W - cardW) / 2;
      const cy = (H - cardH) / 2 - (isP ? 50 : 22);
      const enterP = easeOutExpo(localT / 0.45);
      const scale = 0.94 + 0.06 * enterP;

      ctx.save();
      ctx.globalAlpha = enterP;
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);

      // Document window container
      const cardFill = skin.isLight ? '#FFFFFF' : skin.surface;
      this.drawSoftShadowCard(cx, cy, cardW, cardH, 24, cardFill, skin.border, 2.5);

      // Browser chrome top bar
      const barH = 68;
      ctx.fillStyle = skin.isLight ? '#EEF2F7' : skin.surface2;
      this.rr(cx, cy, cardW, barH, 24);
      ctx.fill();
      ctx.fillRect(cx, cy + barH - 22, cardW, 22);

      const dots = ['#FF5F56', '#FFBD2E', '#27C93F'];
      dots.forEach((col, i) => {
        ctx.beginPath();
        ctx.arc(cx + 34 + i * 26, cy + barH / 2, 7.5, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
      });

      // URL pill
      const urlX = cx + 130, urlW = cardW - 166;
      this.rr(urlX, cy + 14, urlW, 40, 10);
      ctx.fillStyle = skin.isLight ? '#FFFFFF' : 'rgba(0,0,0,0.28)';
      ctx.fill();
      ctx.font = `700 20px ${MONO_FONT}`;
      ctx.fillStyle = skin.muted;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'left';
      ctx.fillText('🔒  ' + (d.source || 'github.com/junzixie/agares-motion-skill'), urlX + 18, cy + 34, urlW - 36);

      // Document heading
      const padX = isP ? 46 : 64;
      const titleY = cy + barH + (isP ? 62 : 58);
      ctx.font = `900 ${isP ? 40 : 44}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.docTitle || '官方发布日志 · 核心更新说明', cx + padX, titleY, cardW - padX * 2);

      // Divider line
      ctx.fillStyle = skin.border;
      ctx.fillRect(cx + padX, titleY + 38, cardW - padX * 2, 2);

      // Evidence lines or real uploaded webpage screenshot with highlighter sweep
      const shotImgEv = this.getUploadedImage(d);
      if (shotImgEv) {
        const imgX = cx + padX;
        const imgY = titleY + 58;
        const imgW = cardW - padX * 2;
        const imgH = cardH - (imgY - cy) - 34;
        this.drawCoverImage(shotImgEv, imgX, imgY, imgW, imgH, 14);
        const sweepP = easeOutExpo((localT - 0.65) / 0.55);
        if (sweepP > 0.01) {
          const fy = Math.max(0.2, Math.min(0.8, Number(d.focusY ?? 0.45)));
          const bandH = Math.round(imgH * 0.18);
          const bandY = Math.round(imgY + imgH * fy - bandH / 2);
          ctx.save();
          this.rr(imgX + 12, bandY, (imgW - 24) * sweepP, bandH, 10);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.36)';
          ctx.fill();
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = '#FACC15';
          ctx.stroke();
          ctx.restore();
        }
      } else {
        const lines = (Array.isArray(d.lines) && d.lines.length) ? d.lines.slice(0, 4) : [
          '新增 5 款高频刚需动效组件（全库共 20 款）',
          '支持一键粘贴 scenes.json 批量连播与整片导出',
          '内置 9:16 竖屏安全区红线，避开抖音小红书遮挡',
        ];
        const hiIdx = Math.max(0, Math.min(lines.length - 1, Number(d.highlightIndex) || 0));
        const rowY0 = titleY + (isP ? 120 : 106);
        const rowGap = isP ? 190 : 142;

        lines.forEach((txt, i) => {
          const ry = rowY0 + i * rowGap;
          const isHi = i === hiIdx;
          const rowP = easeOutExpo((localT - 0.25 - i * 0.22) / 0.4);
          const sweepP = isHi ? easeOutExpo((localT - 0.85) / 0.55) : 0;

          ctx.save();
          ctx.globalAlpha = rowP;
          const rowH = isP ? 130 : 102;
          const rx = cx + padX;
          const rw = cardW - padX * 2;

          // Subtle card backing
          this.rr(rx, ry - 20, rw, rowH, 16);
          ctx.fillStyle = isHi
            ? (skin.isLight ? 'rgba(255, 233, 73, 0.16)' : 'rgba(250, 204, 21, 0.10)')
            : (skin.isLight ? '#F8FAFC' : 'rgba(255,255,255,0.03)');
          ctx.fill();

          // Highlighter brush sweep on focus row
          if (isHi && sweepP > 0.01) {
            this.rr(rx, ry - 20, rw * sweepP, rowH, 16);
            ctx.fillStyle = skin.hlBg;
            ctx.globalAlpha = rowP * (skin.isLight ? 0.78 : 0.90);
            ctx.fill();
            ctx.globalAlpha = rowP;

            // Left accent marker bar
            this.rr(rx, ry - 20, 10, rowH, 5);
            ctx.fillStyle = skin.accent;
            ctx.fill();
          }

          // Index badge
          ctx.font = `900 ${isP ? 26 : 24}px ${MONO_FONT}`;
          ctx.fillStyle = isHi && sweepP > 0.35 ? skin.hlText : skin.accent;
          ctx.fillText(`0${i + 1}`, rx + 26, ry + rowH / 2 - 20);

          // Text
          ctx.font = `${isHi ? 900 : 700} ${isP ? 32 : 34}px ${CN_FONT}`;
          ctx.fillStyle = isHi && sweepP > 0.35 ? skin.hlText : (isHi ? skin.ink : skin.muted);
          ctx.fillText(String(txt), rx + 84, ry + rowH / 2 - 20, rw - 110);
          ctx.restore();
        });
      }

      // Official verified stamp slamming onto bottom-right
      const stP = easeOutBack((localT - 1.45) / 0.38);
      if (localT > 1.42) {
        const sx = cx + cardW - (isP ? 170 : 210);
        const sy = cy + cardH - (isP ? 120 : 106);
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(-0.14);
        ctx.scale(2.1 - 1.1 * clamp01(stP), 2.1 - 1.1 * clamp01(stP));
        ctx.globalAlpha = clamp01((localT - 1.42) / 0.16);
        this.rr(-118, -42, 236, 84, 14);
        ctx.fillStyle = 'rgba(239,68,68,0.12)';
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.strokeStyle = skin.neg;
        ctx.stroke();
        ctx.font = `900 34px ${CN_FONT}`;
        ctx.fillStyle = skin.neg;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d.stamp || '一手实测', 0, 2);
        ctx.restore();
      }
      ctx.restore();
    }

    // #17: 高饱和色卡斜扫转场 + 巨字重拍 (color-wipe)
    drawColorWipe(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      const bandColor1 = skin.accent;
      const bandColor2 = skin.hlBg;
      const slant = isP ? 220 : 340;
      const wipe1 = easeOutExpo(localT / 0.42);
      const wipe2 = easeOutExpo((localT - 0.14) / 0.48);

      if (!this.transparentBg) {
        ctx.fillStyle = '#090B10';
        ctx.fillRect(0, 0, W, H);
        ctx.save();
        ctx.beginPath();
        const x1 = -slant + (W + slant * 2) * wipe1;
        ctx.moveTo(-slant, 0);
        ctx.lineTo(x1, 0);
        ctx.lineTo(x1 - slant, H);
        ctx.lineTo(-slant * 2, H);
        ctx.closePath();
        ctx.fillStyle = bandColor1;
        ctx.fill();

        ctx.beginPath();
        const x2 = -slant + (W + slant * 2) * wipe2;
        ctx.moveTo(-slant, 0);
        ctx.lineTo(x2, 0);
        ctx.lineTo(x2 - slant, H);
        ctx.lineTo(-slant * 2, H);
        ctx.closePath();
        ctx.fillStyle = bandColor2;
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.globalAlpha = 0.08 * wipe2;
        ctx.fillStyle = '#000000';
        for (let i = -2; i < 14; i++) {
          const sx = i * 190 + ((localT * 120) % 190);
          ctx.beginPath();
          ctx.moveTo(sx, 0); ctx.lineTo(sx + 48, 0);
          ctx.lineTo(sx - 180, H); ctx.lineTo(sx - 228, H);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else {
        const rw = W * 0.88, rh = isP ? 560 : 500;
        const rx = (W - rw) / 2, ry = H * 0.5 - rh / 2;
        ctx.save();
        ctx.beginPath();
        this.rr(rx + (1 - wipe2) * 80, ry, rw * clamp01(wipe1 + 0.1), rh, 28);
        ctx.fillStyle = bandColor2;
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.strokeStyle = bandColor1;
        ctx.stroke();
        ctx.restore();
      }

      // Center kinetic typography
      const inkCol = skin.hlText || '#090B10';
      const txtP = easeOutBack((localT - 0.34) / 0.42);
      const kickP = easeOutExpo((localT - 0.25) / 0.32);

      // Kicker pill
      ctx.save();
      ctx.globalAlpha = kickP;
      const kw = isP ? 360 : 390, kh = 54;
      const ky = H * 0.5 - (isP ? 210 : 185);
      this.rr((W - kw) / 2, ky, kw, kh, 999);
      ctx.fillStyle = inkCol;
      ctx.fill();
      ctx.font = `900 24px ${MONO_FONT}`;
      ctx.fillStyle = bandColor2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.kicker || 'NEXT · 核心转折', W / 2, ky + kh / 2 + 1);
      ctx.restore();

      // Main headline slam
      ctx.save();
      ctx.translate(W / 2, H * 0.5 - (isP ? 40 : 18));
      const sc = 0.72 + 0.28 * txtP;
      ctx.scale(sc, sc);
      ctx.globalAlpha = clamp01((localT - 0.32) / 0.16);
      ctx.font = `900 ${isP ? 104 : 138}px ${CN_FONT}`;
      ctx.fillStyle = inkCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.headline || '别再手搓动画了', 0, 0, W - 120);
      ctx.restore();

      // Sub + beat tag
      const subP = easeOutExpo((localT - 0.62) / 0.36);
      ctx.save();
      ctx.globalAlpha = subP;
      ctx.font = `800 ${isP ? 34 : 38}px ${CN_FONT}`;
      ctx.fillStyle = inkCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.sub || '高饱和色卡快切 · 瞬间拉回注意力', W / 2, H * 0.5 + (isP ? 90 : 108), W - 140);

      // Corner beat tag
      const tw = 240, th = 48;
      this.rr((W - tw) / 2, H * 0.5 + (isP ? 165 : 176), tw, th, 10);
      ctx.strokeStyle = inkCol;
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = `900 22px ${MONO_FONT}`;
      ctx.fillText(d.tag || '0.8s 视觉重拍', W / 2, H * 0.5 + (isP ? 189 : 200));
      ctx.restore();
    }

    // #18: 大字金句弹性暴击 + 关键词反白高亮 (quote-impact)
    drawQuoteImpact(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const boxW = isP ? W - 110 : 1480;
      const boxH = isP ? 980 : 660;
      const bx = (W - boxW) / 2;
      const by = (H - boxH) / 2 - (isP ? 45 : 22);
      const enterP = easeOutExpo(localT / 0.42);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(bx, by, boxW, boxH, 28, skin.surface, skin.border, 2.5);

      // Giant decorative quotation mark
      ctx.font = `900 ${isP ? 320 : 380}px Georgia, serif`;
      ctx.fillStyle = skin.accent;
      ctx.globalAlpha = enterP * 0.14;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('“', bx + 36, by - 36);
      ctx.restore();

      // Eyebrow tag
      const padX = isP ? 56 : 96;
      const eyeP = easeOutExpo((localT - 0.12) / 0.32);
      ctx.save();
      ctx.globalAlpha = eyeP;
      this.rr(bx + padX, by + (isP ? 64 : 58), 320, 44, 999);
      ctx.fillStyle = skin.isLight ? 'rgba(15,23,42,0.07)' : 'rgba(255,255,255,0.08)';
      ctx.fill();
      ctx.font = `900 21px ${MONO_FONT}`;
      ctx.fillStyle = skin.accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.eyebrow || 'KEY INSIGHT · 核心观点', bx + padX + 20, by + (isP ? 86 : 80));
      ctx.restore();

      // Line 1 & Line 2
      const l1P = easeOutExpo((localT - 0.25) / 0.4);
      const l2P = easeOutExpo((localT - 0.52) / 0.4);
      const hiP = easeOutBack((localT - 0.85) / 0.42);

      const baseY = by + (isP ? 250 : 210);
      const stepY = isP ? 145 : 118;

      ctx.save();
      ctx.globalAlpha = l1P;
      ctx.font = `900 ${isP ? 64 : 74}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.line1 || '问题从来不在 AI 笨', bx + padX, baseY + (1 - l1P) * 32, boxW - padX * 2);
      ctx.restore();

      ctx.save();
      ctx.globalAlpha = l2P;
      ctx.font = `800 ${isP ? 56 : 64}px ${CN_FONT}`;
      ctx.fillStyle = skin.muted;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.line2 || '而在你没给它一套', bx + padX, baseY + stepY + (1 - l2P) * 32, boxW - padX * 2);
      ctx.restore();

      // Highlight keyword inverted block slam
      const kw = String(d.highlightWord || '锁死坐标的组件库');
      ctx.save();
      const kwY = baseY + stepY * 2 + (isP ? 26 : 16);
      ctx.font = `900 ${isP ? 70 : 84}px ${CN_FONT}`;
      const kwW = Math.min(boxW - padX * 2, ctx.measureText(kw).width + 58);
      const kwH = isP ? 116 : 124;
      ctx.translate(bx + padX + kwW / 2, kwY);
      const sc = 0.78 + 0.22 * hiP;
      ctx.scale(sc, sc);
      ctx.globalAlpha = clamp01((localT - 0.82) / 0.16);
      this.rr(-kwW / 2, -kwH / 2, kwW, kwH, 18);
      ctx.fillStyle = skin.hlBg;
      ctx.fill();
      ctx.fillStyle = skin.hlText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(kw, 0, 2, kwW - 32);
      ctx.restore();

      // Author footer
      const auP = easeOutExpo((localT - 1.25) / 0.35);
      ctx.save();
      ctx.globalAlpha = auP;
      ctx.font = `700 ${isP ? 28 : 28}px ${CN_FONT}`;
      ctx.fillStyle = skin.muted;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.author || '— Agares极客 · 实测复盘', bx + boxW - padX, by + boxH - 58);
      ctx.restore();
    }

    // #19: 4 阶段时间轴 / 演进路线图 (timeline-roadmap)
    drawTimelineRoadmap(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const headP = easeOutExpo(localT / 0.38);
      ctx.save();
      ctx.globalAlpha = headP;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${MONO_FONT}`;
      ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'ROADMAP · 演进路线', W / 2, isP ? 220 : 128);
      ctx.font = `900 ${isP ? 56 : 64}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.heading || '4 步跑通开源组件库涨粉闭环', W / 2, isP ? 295 : 198, W - 120);
      ctx.restore();

      const steps = (Array.isArray(d.steps) && d.steps.length) ? d.steps.slice(0, 4) : [
        { time: 'DAY 1', title: '15 款组件上线', desc: '在线展厅零门槛破冰' },
        { time: 'DAY 3', title: 'JSON 批量连播', desc: '打通 AI 整片工作流' },
        { time: 'DAY 7', title: '扩充至 20 款', desc: '补齐证据与金句镜头' },
        { time: 'DAY 14', title: '开源持续迭代', desc: 'Star 与铁粉滚雪球' },
      ];
      const n = steps.length;
      const lineProg = easeInOut((localT - 0.25) / 1.6);

      if (!isP) {
        // Horizontal 16:9 timeline
        const x0 = 180, x1 = W - 180, lineY = H * 0.50;
        const span = (x1 - x0) / Math.max(1, n - 1);

        // Track background + animated accent line
        ctx.fillStyle = skin.border;
        this.rr(x0, lineY - 4, x1 - x0, 8, 4); ctx.fill();
        ctx.fillStyle = skin.accent;
        this.rr(x0, lineY - 4, (x1 - x0) * lineProg, 8, 4); ctx.fill();

        steps.forEach((st, i) => {
          const nx = x0 + i * span;
          const isLast = i === n - 1;
          const p = easeOutBack((localT - 0.35 - i * 0.34) / 0.42);
          if (localT < 0.32 + i * 0.34) return;

          // Node dot + ring
          ctx.save();
          ctx.beginPath();
          ctx.arc(nx, lineY, isLast ? 24 : 18, 0, Math.PI * 2);
          ctx.fillStyle = isLast ? skin.hlBg : skin.accent;
          ctx.fill();
          ctx.lineWidth = 6;
          ctx.strokeStyle = skin.bg;
          ctx.stroke();

          // Card alternating above/below or clean below
          const cardW = 350, cardH = 220;
          const cy = i % 2 === 0 ? lineY - cardH - 52 : lineY + 52;
          const cx = Math.max(56, Math.min(W - cardW - 56, nx - cardW / 2));

          ctx.globalAlpha = clamp01(p);
          this.drawSoftShadowCard(
            cx, cy, cardW, cardH, 20,
            isLast ? skin.surface2 : skin.surface,
            isLast ? skin.accent : skin.border,
            isLast ? 3.5 : 2
          );

          // Time pill
          this.rr(cx + 24, cy + 24, 128, 36, 999);
          ctx.fillStyle = isLast ? skin.hlBg : (skin.isLight ? 'rgba(37,99,235,0.10)' : 'rgba(255,255,255,0.08)');
          ctx.fill();
          ctx.font = `900 20px ${MONO_FONT}`;
          ctx.fillStyle = isLast ? skin.hlText : skin.accent;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(st.time || `STEP ${i + 1}`, cx + 88, cy + 42);

          ctx.textAlign = 'left';
          ctx.font = `900 32px ${CN_FONT}`;
          ctx.fillStyle = skin.ink;
          ctx.fillText(st.title || '', cx + 24, cy + 108, cardW - 48);

          ctx.font = `600 23px ${CN_FONT}`;
          ctx.fillStyle = skin.muted;
          ctx.fillText(st.desc || '', cx + 24, cy + 158, cardW - 48);
          ctx.restore();
        });
      } else {
        // Vertical 9:16 timeline (respects safe zone on right & bottom)
        const lx = 112, y0 = 470, y1 = 1430;
        const span = (y1 - y0) / Math.max(1, n - 1);

        ctx.fillStyle = skin.border;
        this.rr(lx - 4, y0, 8, y1 - y0, 4); ctx.fill();
        ctx.fillStyle = skin.accent;
        this.rr(lx - 4, y0, 8, (y1 - y0) * lineProg, 4); ctx.fill();

        steps.forEach((st, i) => {
          const ny = y0 + i * span;
          const isLast = i === n - 1;
          const p = easeOutExpo((localT - 0.32 - i * 0.32) / 0.4);
          if (localT < 0.30 + i * 0.32) return;

          ctx.save();
          ctx.globalAlpha = p;
          ctx.beginPath();
          ctx.arc(lx, ny, isLast ? 22 : 16, 0, Math.PI * 2);
          ctx.fillStyle = isLast ? skin.hlBg : skin.accent;
          ctx.fill();
          ctx.lineWidth = 6;
          ctx.strokeStyle = skin.bg;
          ctx.stroke();

          const cx = lx + 44, cardW = W - cx - 175, cardH = 196;
          const cy = ny - cardH / 2;
          this.drawSoftShadowCard(
            cx + (1 - p) * 40, cy, cardW, cardH, 20,
            isLast ? skin.surface2 : skin.surface,
            isLast ? skin.accent : skin.border,
            isLast ? 3.5 : 2
          );

          this.rr(cx + 24 + (1 - p) * 40, cy + 22, 134, 36, 999);
          ctx.fillStyle = isLast ? skin.hlBg : (skin.isLight ? 'rgba(37,99,235,0.10)' : 'rgba(255,255,255,0.08)');
          ctx.fill();
          ctx.font = `900 20px ${MONO_FONT}`;
          ctx.fillStyle = isLast ? skin.hlText : skin.accent;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(st.time || `STEP ${i + 1}`, cx + 91 + (1 - p) * 40, cy + 40);

          ctx.textAlign = 'left';
          ctx.font = `900 36px ${CN_FONT}`;
          ctx.fillStyle = skin.ink;
          ctx.fillText(st.title || '', cx + 24 + (1 - p) * 40, cy + 102, cardW - 48);
          ctx.font = `600 25px ${CN_FONT}`;
          ctx.fillStyle = skin.muted;
          ctx.fillText(st.desc || '', cx + 24 + (1 - p) * 40, cy + 150, cardW - 48);
          ctx.restore();
        });
      }
    }

    // #20: 结尾资料领取 / 行动引导卡 (cta-outro)
    drawCtaOutro(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cardW = isP ? W - 120 : 1420;
      const cardH = isP ? 1060 : 690;
      const cx = (W - cardW) / 2;
      const cy = (H - cardH) / 2 - (isP ? 48 : 24);
      const enterP = easeOutExpo(localT / 0.45);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cardW, cardH, 28, skin.surface, skin.accent, 3);

      // Top pill badge
      const bw = 350, bh = 48;
      this.rr((W - bw) / 2, cy + 46, bw, bh, 999);
      ctx.fillStyle = skin.accent;
      ctx.fill();
      ctx.font = `900 24px ${CN_FONT}`;
      ctx.fillStyle = skin.accentText;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(d.badge || '开源免费 · 直接抄作业', W / 2, cy + 70);

      // Main title
      ctx.font = `900 ${isP ? 52 : 62}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.title || '20 款动效组件库已全部整理好', W / 2, cy + (isP ? 175 : 162), cardW - 96);

      // Keyword glowing callout bubble
      const kwP = easeOutBack((localT - 0.35) / 0.42);
      const pulse = 1 + 0.025 * Math.sin(localT * 6);
      const kwY = cy + (isP ? 340 : 300);
      ctx.save();
      ctx.translate(W / 2, kwY);
      ctx.scale((0.8 + 0.2 * kwP) * pulse, (0.8 + 0.2 * kwP) * pulse);
      ctx.globalAlpha = clamp01((localT - 0.32) / 0.16);
      const kwBoxW = isP ? cardW - 100 : 760, kwBoxH = isP ? 150 : 132;
      this.rr(-kwBoxW / 2, -kwBoxH / 2, kwBoxW, kwBoxH, 22);
      ctx.fillStyle = skin.hlBg;
      ctx.fill();

      ctx.font = `800 24px ${CN_FONT}`;
      ctx.fillStyle = skin.hlText;
      ctx.globalAlpha = 0.78;
      ctx.fillText(d.keywordLabel || '评论区置顶 / 回复关键词', 0, -28);
      ctx.globalAlpha = 1;
      ctx.font = `900 ${isP ? 58 : 64}px ${CN_FONT}`;
      ctx.fillText('「 ' + (d.keyword || '动效库') + ' 」', 0, 26);
      ctx.restore();

      // Perks checklist
      const perks = (Array.isArray(d.perks) && d.perks.length) ? d.perks.slice(0, 3) : [
        '20 款高密度可视化动效组件（16:9 / 9:16）',
        '支持粘贴 scenes.json 批量连播与导出 WebM',
        '内置抖音 / 小红书竖屏安全区防遮挡红线',
      ];
      const pY0 = cy + (isP ? 515 : 430);
      const pGap = isP ? 96 : 62;
      perks.forEach((pk, i) => {
        const pp = easeOutExpo((localT - 0.65 - i * 0.2) / 0.35);
        ctx.save();
        ctx.globalAlpha = pp;
        const px = cx + (isP ? 56 : 160);
        const py = pY0 + i * pGap;
        ctx.beginPath();
        ctx.arc(px + 14, py, 14, 0, Math.PI * 2);
        ctx.fillStyle = skin.pos;
        ctx.fill();
        ctx.font = `900 20px ${CN_FONT}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText('✓', px + 14, py + 1);
        ctx.textAlign = 'left';
        ctx.font = `700 ${isP ? 30 : 28}px ${CN_FONT}`;
        ctx.fillStyle = skin.ink;
        ctx.fillText(String(pk), px + 44, py + 1, cardW - (isP ? 140 : 340));
        ctx.restore();
      });

      // Bottom GitHub repo bar
      const repoP = easeOutExpo((localT - 1.15) / 0.35);
      ctx.save();
      ctx.globalAlpha = repoP;
      const rw = cardW - (isP ? 96 : 240), rh = 56;
      const ry = cy + cardH - (isP ? 96 : 78);
      this.rr((W - rw) / 2, ry, rw, rh, 12);
      ctx.fillStyle = skin.isLight ? '#EEF2F7' : 'rgba(255,255,255,0.06)';
      ctx.fill();
      ctx.font = `800 ${isP ? 22 : 24}px ${MONO_FONT}`;
      ctx.fillStyle = skin.muted;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GitHub  ·  ' + (d.repoUrl || 'github.com/junzixie/agares-motion-skill'), W / 2, ry + rh / 2);
      ctx.restore();

      ctx.restore();
    }

    /* =====================================================================
     * #21 - #36: NEW HIGH-CRAFT MOTION COMPONENTS (v3.0)
     * ===================================================================== */

    // #21: 8-bit 像素闯关进度条 (pixel-quest-bar)
    drawPixelQuestBar(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 120 : 1500;
      const ch = isP ? 960 : 680;
      const cx = (W - cw) / 2;
      const cy = (H - ch) / 2 - (isP ? 40 : 16);
      const enterP = easeOutExpo(localT / 0.4);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 24, skin.surface, skin.accent, 3);

      const pad = isP ? 44 : 64;
      this.rr(cx + pad, cy + 44, 340, 42, 8);
      ctx.fillStyle = skin.hlBg; ctx.fill();
      ctx.font = `900 20px ${MONO_FONT}`;
      ctx.fillStyle = skin.hlText;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(d.eyebrow || 'QUEST TRACKER · 通关路径', cx + pad + 170, cy + 65);

      this.rr(cx + cw - pad - 220, cy + 44, 220, 42, 8);
      ctx.fillStyle = skin.surface2; ctx.fill();
      ctx.strokeStyle = skin.accent; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = `900 22px ${MONO_FONT}`;
      ctx.fillStyle = skin.accent;
      ctx.fillText(d.totalXp || '1,260 XP', cx + cw - pad - 110, cy + 65);

      ctx.textAlign = 'left';
      ctx.font = `900 ${isP ? 46 : 54}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.heading || '4 关打通 AI 自动化出片工作流', cx + pad, cy + 136, cw - pad * 2);

      const stages = (Array.isArray(d.stages) && d.stages.length ? d.stages : [
        { label: '选题定调', xp: '+120 XP' },
        { label: '组件匹配', xp: '+260 XP' },
        { label: '透明叠帧', xp: '+380 XP' },
        { label: '成片发布', xp: '+500 XP' },
      ]).slice(0, 4);

      const activeIdx = Math.max(0, Math.min(stages.length - 1, Number(d.activeStage ?? 3)));
      const targetFrac = (activeIdx + 1) / stages.length;
      const runP = easeOutExpo((localT - 0.25) / 1.35);
      const curFrac = targetFrac * runP;

      const tx = cx + pad, tw = cw - pad * 2;
      const ty = cy + (isP ? 310 : 280), th = 58;
      ctx.fillStyle = skin.isLight ? '#E2E8F0' : '#0B101B';
      ctx.fillRect(tx, ty, tw, th);
      ctx.strokeStyle = skin.border; ctx.lineWidth = 3;
      ctx.strokeRect(tx, ty, tw, th);

      const segCount = 24;
      const segW = (tw - 16) / segCount;
      const filledSegs = Math.floor(segCount * curFrac);
      for (let s = 0; s < filledSegs; s++) {
        const sx = tx + 8 + s * segW;
        ctx.fillStyle = s % 2 === 0 ? skin.accent : (skin.accent2 || skin.hlBg);
        ctx.fillRect(sx + 2, ty + 8, segW - 4, th - 16);
      }

      const runnerX = tx + 8 + Math.max(12, (tw - 40) * curFrac);
      const bob = Math.abs(Math.sin(localT * 14)) * 8;
      const ry = ty - 52 - bob;
      ctx.fillStyle = skin.hlBg;
      ctx.fillRect(runnerX - 14, ry, 28, 22);
      ctx.fillStyle = skin.pos;
      ctx.fillRect(runnerX - 10, ry + 22, 20, 18);
      ctx.fillStyle = '#090B10';
      ctx.fillRect(runnerX + 2, ry + 6, 6, 6);

      const cardTop = ty + (isP ? 104 : 98);
      const cardGap = 18;
      if (isP) {
        const cardH = 92;
        stages.forEach((st, i) => {
          const unlocked = (i + 1) / stages.length <= curFrac + 0.05;
          const sy = cardTop + i * (cardH + cardGap);
          this.rr(tx, sy, tw, cardH, 14);
          ctx.fillStyle = unlocked ? skin.surface2 : skin.bgAlt;
          ctx.fill();
          ctx.lineWidth = unlocked ? 3 : 1.5;
          ctx.strokeStyle = unlocked ? skin.accent : skin.border;
          ctx.stroke();
          ctx.font = `900 28px ${MONO_FONT}`;
          ctx.fillStyle = unlocked ? skin.pos : skin.muted;
          ctx.fillText(unlocked ? '★' : '□', tx + 24, sy + cardH / 2);
          ctx.font = `800 30px ${CN_FONT}`;
          ctx.fillStyle = unlocked ? skin.ink : skin.muted;
          ctx.fillText(st.label || '', tx + 72, sy + cardH / 2, tw - 240);
          ctx.textAlign = 'right';
          ctx.font = `900 24px ${MONO_FONT}`;
          ctx.fillStyle = unlocked ? skin.accent : skin.muted;
          ctx.fillText(st.xp || '', tx + tw - 24, sy + cardH / 2);
          ctx.textAlign = 'left';
        });
      } else {
        const sw = (tw - cardGap * (stages.length - 1)) / stages.length;
        const sh = 188;
        stages.forEach((st, i) => {
          const unlocked = (i + 1) / stages.length <= curFrac + 0.05;
          const sx = tx + i * (sw + cardGap);
          this.rr(sx, cardTop, sw, sh, 16);
          ctx.fillStyle = unlocked ? skin.surface2 : skin.bgAlt;
          ctx.fill();
          ctx.lineWidth = unlocked ? 3 : 1.5;
          ctx.strokeStyle = unlocked ? skin.accent : skin.border;
          ctx.stroke();
          this.rr(sx + 20, cardTop + 20, 74, 34, 8);
          ctx.fillStyle = unlocked ? skin.pos : skin.border;
          ctx.fill();
          ctx.textAlign = 'center';
          ctx.font = `900 18px ${MONO_FONT}`;
          ctx.fillStyle = unlocked ? '#FFFFFF' : skin.muted;
          ctx.fillText(`LV.${i + 1}`, sx + 57, cardTop + 37);
          ctx.textAlign = 'left';
          ctx.font = `900 30px ${CN_FONT}`;
          ctx.fillStyle = unlocked ? skin.ink : skin.muted;
          ctx.fillText(st.label || '', sx + 20, cardTop + 94, sw - 40);
          ctx.font = `800 22px ${MONO_FONT}`;
          ctx.fillStyle = unlocked ? skin.accent : skin.muted;
          ctx.fillText(st.xp || '', sx + 20, cardTop + 146);
        });
      }

      const clrP = easeOutBack((localT - 1.5) / 0.4);
      if (clrP > 0.01) {
        ctx.save();
        ctx.translate(cx + cw - pad - 150, cy + ch - 68);
        ctx.rotate(-0.04);
        ctx.scale(clrP, clrP);
        this.rr(-145, -30, 290, 60, 12);
        ctx.fillStyle = skin.pos; ctx.fill();
        ctx.font = `900 26px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center';
        ctx.fillText(d.clearBadge || 'STAGE CLEAR', 0, 2);
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #22: 资金/数据流向连线图 (flow-sankey)
    drawFlowSankey(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1540;
      const ch = isP ? 1080 : 720;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 36 : 16);
      const enterP = easeOutExpo(localT / 0.42);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 26, skin.surface, skin.border, 2.5);

      const pad = isP ? 42 : 64;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 22px ${MONO_FONT}`;
      ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'CAPITAL & DATA FLOW', cx + pad, cy + 52);
      ctx.font = `900 ${isP ? 44 : 52}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.heading || '一条爆款视频的成本与流量分流账', cx + pad, cy + 106, cw - pad * 2);

      const targets = (Array.isArray(d.targets) && d.targets.length ? d.targets : [
        { label: '动效组件本地渲染', value: '¥0.00', pct: 68 },
        { label: 'AI 配音与字幕对齐', value: '¥0.35', pct: 22 },
        { label: '定制封面与素材图', value: '¥0.65', pct: 10 },
      ]).slice(0, 3);

      const flowColors = [skin.pos, skin.accent, skin.accent2 || '#A855F7'];
      const flowP = easeOutExpo((localT - 0.3) / 0.9);

      if (!isP) {
        const srcX = cx + pad, srcY = cy + ch * 0.56 - 95, srcW = 280, srcH = 190;
        const hubX = cx + cw * 0.42 - 120, hubY = cy + ch * 0.56 - 75, hubW = 240, hubH = 150;
        const tgtX = cx + cw - pad - 420, tgtW = 420, tgtH = 128, tgtGap = 28;
        const tgtY0 = cy + 185;

        ctx.save();
        ctx.globalAlpha *= flowP;
        const sx1 = srcX + srcW, sy1 = srcY + srcH / 2;
        const hx0 = hubX, hy0 = hubY + hubH / 2;
        ctx.beginPath();
        ctx.moveTo(sx1, sy1);
        ctx.bezierCurveTo(sx1 + 90, sy1, hx0 - 90, hy0, hx0, hy0);
        ctx.strokeStyle = skin.accent;
        ctx.lineWidth = 36;
        ctx.globalAlpha = 0.25 * flowP;
        ctx.stroke();
        ctx.lineWidth = 5;
        ctx.globalAlpha = 0.95 * flowP;
        ctx.stroke();

        targets.forEach((tg, i) => {
          const ty = tgtY0 + i * (tgtH + tgtGap) + tgtH / 2;
          const col = flowColors[i % flowColors.length];
          const hx1 = hubX + hubW, hy1 = hubY + hubH / 2;
          const thick = Math.max(12, Math.min(44, (Number(tg.pct || 20) / 100) * 58));

          ctx.beginPath();
          ctx.moveTo(hx1, hy1);
          ctx.bezierCurveTo(hx1 + 110, hy1, tgtX - 110, ty, tgtX, ty);
          ctx.strokeStyle = col;
          ctx.lineWidth = thick;
          ctx.globalAlpha = 0.22 * flowP;
          ctx.stroke();
          ctx.lineWidth = 4;
          ctx.globalAlpha = 0.92 * flowP;
          ctx.stroke();

          const u = ((localT * 0.7 + i * 0.28) % 1);
          const mt = 1 - u;
          const px = mt * mt * mt * hx1 + 3 * mt * mt * u * (hx1 + 110) + 3 * mt * u * u * (tgtX - 110) + u * u * u * tgtX;
          const py = mt * mt * mt * hy1 + 3 * mt * mt * u * hy1 + 3 * mt * u * u * ty + u * u * u * ty;
          ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFFFF'; ctx.fill();
        });
        ctx.restore();

        this.drawSoftShadowCard(srcX, srcY, srcW, srcH, 20, skin.surface2, skin.accent, 3);
        ctx.font = `700 22px ${CN_FONT}`; ctx.fillStyle = skin.muted;
        ctx.fillText(d.sourceLabel || '单期总投入', srcX + 26, srcY + 52);
        ctx.font = `900 58px ${MONO_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText(d.sourceValue || '¥1.00', srcX + 26, srcY + 122, srcW - 52);

        this.drawSoftShadowCard(hubX, hubY, hubW, hubH, 20, skin.accent, skin.accentText, 0);
        ctx.textAlign = 'center';
        ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = skin.accentText;
        ctx.fillText(d.hubLabel || 'Agares 引擎', hubX + hubW / 2, hubY + hubH / 2, hubW - 24);
        ctx.textAlign = 'left';

        targets.forEach((tg, i) => {
          const ty = tgtY0 + i * (tgtH + tgtGap);
          const col = flowColors[i % flowColors.length];
          this.drawSoftShadowCard(tgtX, ty, tgtW, tgtH, 18, skin.surface2, col, 2.5);
          ctx.font = `800 26px ${CN_FONT}`; ctx.fillStyle = skin.ink;
          ctx.fillText(tg.label || '', tgtX + 24, ty + 42, tgtW - 140);
          ctx.font = `900 32px ${MONO_FONT}`; ctx.fillStyle = col;
          ctx.fillText(tg.value || '', tgtX + 24, ty + 88);
          ctx.textAlign = 'right';
          ctx.font = `900 28px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
          ctx.fillText(`${tg.pct ?? 0}%`, tgtX + tgtW - 24, ty + 64);
          ctx.textAlign = 'left';
        });
      } else {
        const bx = cx + pad, bw = cw - pad * 2;
        const srcY = cy + 170, srcH = 140;
        this.drawSoftShadowCard(bx, srcY, bw, srcH, 18, skin.surface2, skin.accent, 3);
        ctx.font = `700 24px ${CN_FONT}`; ctx.fillStyle = skin.muted;
        ctx.fillText(d.sourceLabel || '单期总投入', bx + 28, srcY + 46);
        ctx.font = `900 54px ${MONO_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText(d.sourceValue || '¥1.00', bx + 28, srcY + 98);

        const hubY = srcY + srcH + 68, hubH = 92;
        ctx.strokeStyle = skin.accent; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(W / 2, srcY + srcH); ctx.lineTo(W / 2, hubY); ctx.stroke();
        this.drawSoftShadowCard(bx + 60, hubY, bw - 120, hubH, 16, skin.accent, null, 0);
        ctx.textAlign = 'center';
        ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = skin.accentText;
        ctx.fillText(d.hubLabel || 'Agares 引擎', W / 2, hubY + hubH / 2);
        ctx.textAlign = 'left';

        const tgtY0 = hubY + hubH + 74, tgtH = 132, gap = 24;
        targets.forEach((tg, i) => {
          const ty = tgtY0 + i * (tgtH + gap);
          const col = flowColors[i % flowColors.length];
          ctx.strokeStyle = col; ctx.lineWidth = 4;
          ctx.beginPath(); ctx.moveTo(W / 2, hubY + hubH); ctx.lineTo(bx + 60 + i * 80, ty); ctx.stroke();
          this.drawSoftShadowCard(bx, ty, bw, tgtH, 18, skin.surface2, col, 2.5);
          ctx.font = `800 30px ${CN_FONT}`; ctx.fillStyle = skin.ink;
          ctx.fillText(tg.label || '', bx + 26, ty + 46, bw - 170);
          ctx.font = `900 34px ${MONO_FONT}`; ctx.fillStyle = col;
          ctx.fillText(tg.value || '', bx + 26, ty + 94);
          ctx.textAlign = 'right';
          ctx.font = `900 30px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
          ctx.fillText(`${tg.pct ?? 0}%`, bx + bw - 26, ty + 66);
          ctx.textAlign = 'left';
        });
      }
      ctx.restore();
    }

    // #23: 横向排名赛跑条 (rank-race-bars)
    drawRankRaceBars(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1500;
      const ch = isP ? 1080 : 730;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 36 : 16);
      const enterP = easeOutExpo(localT / 0.4);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 26, skin.surface, skin.border, 2.5);

      const pad = isP ? 40 : 60;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'BENCHMARK · 实测横评榜', cx + pad, cy + 52);
      ctx.font = `900 ${isP ? 42 : 52}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.heading || '5 种短视频动效方案成片效率排行榜', cx + pad, cy + 106, cw - pad * 2);

      const entries = (Array.isArray(d.entries) && d.entries.length ? d.entries : [
        { name: 'Agares Motion Skill', score: 96, delta: '+340%', unit: '分' },
        { name: 'Remotion 代码工程', score: 78, delta: '+110%', unit: '分' },
        { name: 'AE 专业手搓特效', score: 62, delta: '+45%', unit: '分' },
        { name: '在线模板套壳工具', score: 49, delta: '+18%', unit: '分' },
        { name: '纯文字大模型裸写', score: 24, delta: '-30%', unit: '分' },
      ]).slice(0, 5);

      const maxScore = Math.max(1, ...entries.map((e) => Number(e.score || 0)));
      const rowY0 = cy + 178;
      const rowH = isP ? 150 : 94;
      const rowGap = isP ? 18 : 14;
      const labelW = isP ? cw - pad * 2 : 340;

      entries.forEach((ent, i) => {
        const isTop = i === 0;
        const p = easeOutExpo((localT - 0.18 - i * 0.1) / 1.1);
        const ry = rowY0 + i * (rowH + rowGap);
        const scoreVal = Math.round(Number(ent.score || 0) * p);

        if (isP) {
          this.rr(cx + pad, ry, cw - pad * 2, rowH, 16);
          ctx.fillStyle = isTop ? skin.surface2 : skin.bgAlt;
          ctx.fill();
          if (isTop) { ctx.strokeStyle = skin.accent; ctx.lineWidth = 2.5; ctx.stroke(); }

          ctx.font = `900 28px ${CN_FONT}`; ctx.fillStyle = isTop ? skin.accent : skin.ink;
          ctx.fillText(`${isTop ? '👑 ' : `#${i + 1} `}${ent.name || ''}`, cx + pad + 20, ry + 42, cw - pad * 2 - 190);
          ctx.textAlign = 'right';
          ctx.font = `900 32px ${MONO_FONT}`; ctx.fillStyle = isTop ? skin.accent : skin.ink;
          ctx.fillText(`${scoreVal}${ent.unit || ''}`, cx + cw - pad - 20, ry + 42);
          ctx.textAlign = 'left';

          const trackW = cw - pad * 2 - 40;
          this.rr(cx + pad + 20, ry + 84, trackW, 32, 10);
          ctx.fillStyle = skin.isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
          ctx.fill();
          this.rr(cx + pad + 20, ry + 84, Math.max(36, trackW * (Number(ent.score || 0) / maxScore) * p), 32, 10);
          ctx.fillStyle = isTop ? skin.accent : (skin.muted);
          ctx.fill();
        } else {
          ctx.font = `${isTop ? 900 : 700} 26px ${CN_FONT}`;
          ctx.fillStyle = isTop ? skin.ink : skin.muted;
          ctx.fillText(`${isTop ? '👑 ' : `0${i + 1} `}${ent.name || ''}`, cx + pad, ry + rowH / 2, labelW - 20);

          const trackX = cx + pad + labelW;
          const trackW = cw - pad * 2 - labelW - 220;
          this.rr(trackX, ry + 16, trackW, rowH - 32, 14);
          ctx.fillStyle = skin.isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.06)';
          ctx.fill();

          const fillW = Math.max(48, trackW * (Number(ent.score || 0) / maxScore) * p);
          const grad = ctx.createLinearGradient(trackX, ry, trackX + fillW, ry);
          if (isTop) {
            grad.addColorStop(0, skin.accent);
            grad.addColorStop(1, skin.accent2 || skin.hlBg);
          } else {
            grad.addColorStop(0, skin.isLight ? '#94A3B8' : '#334155');
            grad.addColorStop(1, skin.isLight ? '#CBD5E1' : '#475569');
          }
          this.rr(trackX, ry + 16, fillW, rowH - 32, 14);
          ctx.fillStyle = grad; ctx.fill();

          const rx = trackX + trackW + 20;
          ctx.font = `900 32px ${MONO_FONT}`;
          ctx.fillStyle = isTop ? skin.accent : skin.ink;
          ctx.fillText(`${scoreVal}${ent.unit || ''}`, rx, ry + rowH / 2);

          if (ent.delta) {
            this.rr(rx + 96, ry + 25, 104, 42, 10);
            ctx.fillStyle = String(ent.delta).startsWith('-') ? 'rgba(239,68,68,0.18)' : 'rgba(34,197,94,0.18)';
            ctx.fill();
            ctx.textAlign = 'center';
            ctx.font = `800 20px ${MONO_FONT}`;
            ctx.fillStyle = String(ent.delta).startsWith('-') ? skin.neg : skin.pos;
            ctx.fillText(ent.delta, rx + 148, ry + rowH / 2);
            ctx.textAlign = 'left';
          }
        }
      });
      ctx.restore();
    }

    // #24: 红框局部聚焦放大镜 (red-box-magnifier)
    drawRedBoxMagnifier(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 100 : 1480;
      const ch = isP ? 960 : 720;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 46 : 20);
      const enterP = easeOutExpo(localT / 0.4);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 22, skin.surface, skin.border, 2.5);

      ctx.fillStyle = skin.surface2;
      this.rr(cx, cy, cw, 62, 22); ctx.fill(); ctx.fillRect(cx, cy + 40, cw, 22);
      ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
      ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
      ctx.fillText(d.sourceUrl || 'agares-motion-skill / assets / engine.js', cx + 32, cy + 31, cw - 64);

      const pad = isP ? 36 : 56;
      const shotImgMag = this.getUploadedImage(d);
      const boxP = easeOutExpo((localT - 0.35) / 0.45);
      let focusRect = { x: cx + pad, y: cy + 190, w: cw - pad * 2, h: 86 };
      let coverMeta = null;
      const fx = Math.max(0.18, Math.min(0.82, Number(d.focusX ?? 0.46)));
      const fy = Math.max(0.20, Math.min(0.80, Number(d.focusY ?? 0.40)));

      if (shotImgMag) {
        const imgX = cx + 16, imgY = cy + 72, imgW = cw - 32, imgH = ch - 88;
        coverMeta = this.drawCoverImage(shotImgMag, imgX, imgY, imgW, imgH, 12);
        // Subtle cinematic vignette outside focus rectangle
        ctx.save();
        ctx.fillStyle = `rgba(9, 12, 20, ${0.34 * boxP})`;
        ctx.fillRect(imgX, imgY, imgW, imgH);
        ctx.restore();

        const fw = Math.round(imgW * 0.38);
        const fh = Math.round(imgH * 0.24);
        focusRect = {
          x: Math.round(imgX + imgW * fx - fw / 2),
          y: Math.round(imgY + imgH * fy - fh / 2),
          w: fw,
          h: fh,
        };
        // Un-dimmed sharp focal crop inside red rectangle
        ctx.save();
        this.rr(focusRect.x, focusRect.y, focusRect.w, focusRect.h, 12);
        ctx.clip();
        this.drawCoverImage(shotImgMag, imgX, imgY, imgW, imgH, 0);
        ctx.restore();
      } else {
        ctx.font = `900 ${isP ? 34 : 38}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText(d.docTitle || 'Alpha 透明导出关键参数', cx + pad, cy + 114, cw - pad * 2);

        const lines = (Array.isArray(d.snippetLines) && d.snippetLines.length ? d.snippetLines : [
          'const stream = canvas.captureStream(30);',
          'transparentBg: true, // 开启 Alpha 透明通道直出',
          'const mime = "video/webm;codecs=vp9";',
          'saveAs(`${name}_alpha.webm`); // 拖进剪映免抠像',
        ]).slice(0, 4);
        const focusIdx = Math.max(0, Math.min(lines.length - 1, Number(d.focusLineIndex ?? 1)));

        const y0 = cy + 190, step = isP ? 128 : 108;
        lines.forEach((ln, i) => {
          const ry = y0 + i * step;
          const isF = i === focusIdx;
          if (isF) focusRect = { x: cx + pad - 10, y: ry - 42, w: cw - pad * 2 + 20, h: 84 };
          ctx.save();
          ctx.globalAlpha = isF ? 1 : (1 - 0.52 * boxP);
          this.rr(cx + pad, ry - 36, cw - pad * 2, 72, 12);
          ctx.fillStyle = isF ? 'rgba(239,68,68,0.10)' : skin.bgAlt;
          ctx.fill();
          ctx.font = `${isF ? 800 : 600} ${isP ? 24 : 28}px ${MONO_FONT}`;
          ctx.fillStyle = isF ? skin.ink : skin.muted;
          ctx.fillText(`0${i + 1}  ${ln}`, cx + pad + 22, ry, cw - pad * 2 - 44);
          ctx.restore();
        });
      }

      if (boxP > 0.02) {
        ctx.save();
        ctx.globalAlpha = boxP;
        this.rr(focusRect.x, focusRect.y, focusRect.w * boxP, focusRect.h, 14);
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#EF4444';
        ctx.stroke();
        ctx.restore();
      }

      const magP = easeOutBack((localT - 0.72) / 0.45);
      if (magP > 0.01) {
        const mx = isP ? cx + cw * 0.5 : cx + cw - 290;
        const my = isP ? cy + ch - 210 : cy + ch - 190;
        const R = isP ? 155 : 170;

        ctx.save();
        ctx.strokeStyle = '#EF4444'; ctx.lineWidth = 4;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.moveTo(focusRect.x + focusRect.w * 0.6, focusRect.y + focusRect.h);
        ctx.lineTo(mx, my - R);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.translate(mx, my);
        ctx.scale(magP, magP);

        ctx.save();
        ctx.rotate(0.75);
        this.rr(R - 10, -14, 110, 28, 12);
        ctx.fillStyle = '#EF4444'; ctx.fill();
        ctx.restore();

        ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 28;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.fillStyle = skin.isLight ? '#FFFFFF' : '#0B1220'; ctx.fill();
        ctx.lineWidth = 8; ctx.strokeStyle = '#EF4444'; ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.save();
        ctx.beginPath(); ctx.arc(0, 0, R - 6, 0, Math.PI * 2); ctx.clip();
        if (shotImgMag && coverMeta) {
          // Real 2.2x optical magnification of the actual focal pixel crop!
          const zoomFactor = 2.2;
          const srcFocusX = coverMeta.sx + coverMeta.sw * fx;
          const srcFocusY = coverMeta.sy + coverMeta.sh * fy;
          const sampleW = (R * 2) / zoomFactor * (coverMeta.sw / coverMeta.dw);
          const sampleH = (R * 2) / zoomFactor * (coverMeta.sh / coverMeta.dh);
          ctx.drawImage(
            shotImgMag,
            srcFocusX - sampleW / 2, srcFocusY - sampleH / 2, sampleW, sampleH,
            -R, -R, R * 2, R * 2
          );
          // Subtle top glass reflection + bottom readable label strip
          const glassG = ctx.createLinearGradient(-R, -R, R * 0.4, 0);
          glassG.addColorStop(0, 'rgba(255,255,255,0.22)');
          glassG.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = glassG;
          ctx.fillRect(-R, -R, R * 2, R);

          ctx.fillStyle = 'rgba(10, 14, 24, 0.88)';
          ctx.fillRect(-R, R - 82, R * 2, 86);
          ctx.textAlign = 'center';
          ctx.font = `900 17px ${MONO_FONT}`; ctx.fillStyle = '#FACC15';
          ctx.fillText(d.lensTag || '2.2× 实拍细节放大', 0, R - 56, R * 1.15);
          ctx.font = `800 18px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
          ctx.fillText(d.lensNote || '真实界面局部锁定', 0, R - 32, R * 1.05);
        } else {
          this.rr(-R + 18, -56, R * 2 - 36, 34, 8);
          ctx.fillStyle = '#EF4444'; ctx.fill();
          ctx.textAlign = 'center';
          ctx.font = `900 18px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF';
          ctx.fillText(d.lensTag || '2.2× 局部锁定', 0, -39);
          ctx.font = `900 26px ${CN_FONT}`; ctx.fillStyle = skin.ink;
          ctx.fillText(d.lensNote || '透明背景直出免抠像', 0, 22, R * 1.75);
        }
        ctx.restore();
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #25: 双方案硬刚 VS 对决卡 (vs-clash-cards)
    drawVsClashCards(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const headP = easeOutExpo(localT / 0.35);
      ctx.save();
      ctx.globalAlpha = headP;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 46 : 54}px ${CN_FONT}`;
      ctx.fillStyle = this.transparentBg ? '#FFFFFF' : skin.ink;
      if (this.transparentBg) {
        this.rr(W / 2 - 480, (isP ? 190 : 90) - 38, 960, 76, 16);
        ctx.fillStyle = 'rgba(10,14,22,0.88)'; ctx.fill();
        ctx.fillStyle = '#FFFFFF';
      }
      ctx.fillText(d.heading || '视频叠动效，两种工作流正面硬刚', W / 2, isP ? 190 : 90, W - 120);
      ctx.restore();

      const clashP = easeOutBack((localT - 0.14) / 0.5);
      const drawSide = (isRight) => {
        const badge = isRight ? (d.rightBadge || '新方案 · Alpha 直出') : (d.leftBadge || '旧方案 · 绿幕抠像');
        const title = isRight ? (d.rightTitle || '透明 WebM 原生叠加') : (d.leftTitle || '录屏再加绿幕去背');
        const pts = (isRight ? d.rightPoints : d.leftPoints) || [];
        const verdict = isRight ? (d.rightVerdict || '✓ 零抠像一步到位') : (d.leftVerdict || '✕ 耗时翻倍画质打折');
        const col = isRight ? skin.pos : skin.neg;

        const cw = isP ? W - 130 : 660;
        const ch = isP ? 500 : 620;
        const cx = isP ? W / 2 : (isRight ? W * 0.5 + 390 : W * 0.5 - 390);
        const cy = isP ? (isRight ? 1050 : 495) : H * 0.52;
        const slideOffset = (1 - clamp01(clashP)) * (isRight ? 180 : -180);

        ctx.save();
        ctx.globalAlpha = clamp01(clashP);
        ctx.translate(cx + slideOffset, cy);
        ctx.rotate(isP ? 0 : (isRight ? 0.025 : -0.025));
        ctx.translate(-cw / 2, -ch / 2);

        this.drawSoftShadowCard(0, 0, cw, ch, 24, skin.surface, col, 3.5);
        this.rr(32, 30, 260, 42, 10);
        ctx.fillStyle = isRight ? 'rgba(34,197,94,0.18)' : 'rgba(239,68,68,0.18)';
        ctx.fill();
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `800 22px ${CN_FONT}`; ctx.fillStyle = col;
        ctx.fillText(badge, 48, 51, 228);

        ctx.font = `900 ${isP ? 40 : 44}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText(title, 32, 120, cw - 64);

        pts.slice(0, 3).forEach((pt, idx) => {
          const py = 200 + idx * (isP ? 64 : 88);
          this.rr(32, py - 24, cw - 64, isP ? 52 : 66, 12);
          ctx.fillStyle = skin.bgAlt; ctx.fill();
          ctx.font = `700 ${isP ? 26 : 28}px ${CN_FONT}`;
          ctx.fillStyle = isRight ? skin.ink : skin.muted;
          ctx.fillText(`${isRight ? '✓ ' : '✕ '}${pt}`, 52, py + (isP ? 2 : 9), cw - 104);
        });

        this.rr(32, ch - 88, cw - 64, 58, 14);
        ctx.fillStyle = col; ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = `900 26px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
        ctx.fillText(verdict, cw / 2, ch - 59, cw - 80);
        ctx.restore();
      };

      drawSide(false);
      drawSide(true);

      const vsP = easeOutBack((localT - 0.35) / 0.38);
      if (vsP > 0.01) {
        ctx.save();
        ctx.translate(W / 2, isP ? 772 : H * 0.52);
        ctx.scale(vsP, vsP);
        ctx.beginPath(); ctx.arc(0, 0, 58, 0, Math.PI * 2);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.lineWidth = 6; ctx.strokeStyle = skin.ink; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 42px ${MONO_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText('VS', 0, 2);
        ctx.restore();
      }
      ctx.textAlign = 'left';
    }

    // #26: 报错翻车弹窗 (error-crash-popup)
    drawErrorCrashPopup(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 120 : 1260;
      const ch = isP ? 760 : 540;
      const baseX = (W - cw) / 2;
      const baseY = (H - ch) / 2 - (isP ? 40 : 10);

      for (let g = 2; g >= 1; g--) {
        const gp = easeOutExpo((localT - (2 - g) * 0.14) / 0.35);
        if (gp <= 0.01) continue;
        ctx.save();
        ctx.globalAlpha = gp * 0.72;
        const ox = g * -24, oy = g * -22;
        this.drawSoftShadowCard(baseX + ox, baseY + oy, cw, ch, 20, skin.surface2, skin.neg, 2);
        ctx.fillStyle = 'rgba(239,68,68,0.22)';
        this.rr(baseX + ox, baseY + oy, cw, 52, 20); ctx.fill();
        ctx.restore();
      }

      const mainP = easeOutBack((localT - 0.25) / 0.38);
      const shake = localT > 0.35 && localT < 0.85 ? Math.sin(localT * 52) * 8 * (1 - (localT - 0.35) / 0.5) : 0;

      ctx.save();
      ctx.globalAlpha = clamp01(mainP);
      ctx.translate(shake, 0);
      this.drawSoftShadowCard(baseX, baseY, cw, ch, 22, '#140F16', '#EF4444', 3.5);

      ctx.fillStyle = '#EF4444';
      this.rr(baseX, baseY, cw, 64, 22); ctx.fill();
      ctx.fillRect(baseX, baseY + 40, cw, 24);
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 24px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`⚠  FATAL ALERT · ${d.errorCode || 'ERR_CANVAS_OVERFLOW'}`, baseX + 28, baseY + 32, cw - 60);

      const pad = 42;
      ctx.font = `900 ${isP ? 42 : 46}px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.popupTitle || '典型翻车现场 · 字幕与图标撞车', baseX + pad, baseY + 124, cw - pad * 2);

      ctx.font = `600 ${isP ? 28 : 28}px ${CN_FONT}`; ctx.fillStyle = '#FCA5A5';
      ctx.fillText(d.errorDetail || '未开启 9:16 安全区避让，底部卡片被遮挡', baseX + pad, baseY + 186, cw - pad * 2);

      this.rr(baseX + pad, baseY + 232, cw - pad * 2, isP ? 240 : 178, 14);
      ctx.fillStyle = '#090B10'; ctx.fill();
      ctx.strokeStyle = 'rgba(239,68,68,0.35)'; ctx.lineWidth = 1.5; ctx.stroke();

      const stacks = (Array.isArray(d.stackLines) && d.stackLines.length ? d.stackLines : [
        '[WARN] bottom_safe_margin = 0px (expected >= 330px)',
        '[FAIL] right_hud_collision at x=945..1080',
        '[TIP ] 打开 Studio「安全区红线」或切入透明叠加模式',
      ]).slice(0, 3);
      stacks.forEach((st, i) => {
        const sp = clamp01((localT - 0.55 - i * 0.22) / 0.3);
        ctx.save(); ctx.globalAlpha *= sp;
        ctx.font = `700 ${isP ? 22 : 23}px ${MONO_FONT}`;
        ctx.fillStyle = i === 2 ? '#4ADE80' : '#F87171';
        ctx.fillText(st, baseX + pad + 20, baseY + 276 + i * (isP ? 64 : 46), cw - pad * 2 - 40);
        ctx.restore();
      });

      const fixP = easeOutExpo((localT - 1.1) / 0.4);
      ctx.save(); ctx.globalAlpha *= fixP;
      this.rr(baseX + pad, baseY + ch - 94, cw - pad * 2 - 210, 58, 12);
      ctx.fillStyle = 'rgba(34,197,94,0.14)'; ctx.fill();
      ctx.font = `800 24px ${CN_FONT}`; ctx.fillStyle = '#4ADE80';
      ctx.fillText(`✓ ${d.fixHint || '一键开启安全区避让'}`, baseX + pad + 18, baseY + ch - 65, cw - pad * 2 - 246);

      this.rr(baseX + cw - pad - 186, baseY + ch - 94, 186, 58, 12);
      ctx.fillStyle = '#22C55E'; ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = `900 24px ${CN_FONT}`; ctx.fillStyle = '#090B10';
      ctx.fillText(d.actionLabel || '立即修复', baseX + cw - pad - 93, baseY + ch - 65);
      ctx.restore();
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #27: 步骤逐项打勾红章核验单 (audit-stamp-card)
    drawAuditStampCard(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 120 : 1260;
      const ch = isP ? 1060 : 740;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 36 : 16);
      const enterP = easeOutExpo(localT / 0.4);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 22, skin.surface, skin.border, 2.5);

      const pad = isP ? 42 : 60;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 20px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.docNo || 'AUDIT #2026-036', cx + pad, cy + 50);

      ctx.font = `900 ${isP ? 46 : 52}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.heading || '发布前 4 项动效质检清单', cx + pad, cy + 108, cw - pad * 2);

      ctx.fillStyle = skin.border;
      ctx.fillRect(cx + pad, cy + 150, cw - pad * 2, 2);

      const checks = (Array.isArray(d.checks) && d.checks.length ? d.checks : [
        { label: '01 · 四套世界观全库换肤一致', note: '色彩对比度 >= 7:1' },
        { label: '02 · Alpha 透明通道无底色残留', note: '支持剪映直接叠加' },
        { label: '03 · 9:16 抖音/小红书安全区避让', note: '顶部/右侧/底部零遮挡' },
        { label: '04 · 36 款组件与 Skill 目录对齐', note: 'AI 读取 JSON 零报错' },
      ]).slice(0, 4);

      const rowH = isP ? 168 : 112, gap = 16;
      checks.forEach((ck, i) => {
        const rp = easeOutExpo((localT - 0.18 - i * 0.26) / 0.38);
        const chk = easeOutBack((localT - 0.36 - i * 0.26) / 0.32);
        if (rp <= 0.01) return;
        const ry = cy + 180 + i * (rowH + gap) + (1 - rp) * 20;
        ctx.save(); ctx.globalAlpha *= rp;
        this.rr(cx + pad, ry, cw - pad * 2, rowH, 14);
        ctx.fillStyle = skin.bgAlt; ctx.fill();

        ctx.save();
        ctx.translate(cx + pad + 44, ry + rowH / 2);
        ctx.scale(Math.max(0.01, chk), Math.max(0.01, chk));
        ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2);
        ctx.fillStyle = skin.pos; ctx.fill();
        ctx.font = `900 26px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
        ctx.fillText('✓', 0, 2);
        ctx.restore();

        ctx.textAlign = 'left';
        ctx.font = `800 ${isP ? 32 : 30}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText(ck.label || '', cx + pad + 88, ry + rowH * 0.38, cw - pad * 2 - 120);
        ctx.font = `600 ${isP ? 24 : 22}px ${CN_FONT}`; ctx.fillStyle = skin.muted;
        ctx.fillText(ck.note || '', cx + pad + 88, ry + rowH * 0.72, cw - pad * 2 - 120);
        ctx.restore();
      });

      ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
      ctx.fillText(d.footerNote || 'Agares Motion Skill · 质检报告单', cx + pad, cy + ch - 40);

      const sealP = easeOutBack((localT - 1.45) / 0.38);
      if (sealP > 0.01) {
        ctx.save();
        ctx.translate(cx + cw - pad - 120, cy + ch - 115);
        ctx.rotate(-0.16);
        ctx.scale(2.1 - 1.1 * clamp01(sealP), 2.1 - 1.1 * clamp01(sealP));
        ctx.globalAlpha = clamp01((localT - 1.42) / 0.16);
        ctx.beginPath(); ctx.arc(0, 0, 88, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(200,64,47,0.12)'; ctx.fill();
        ctx.lineWidth = 7; ctx.strokeStyle = '#C8402F'; ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, 74, 0, Math.PI * 2);
        ctx.lineWidth = 2.5; ctx.stroke();
        ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = '#C8402F';
        ctx.textAlign = 'center';
        ctx.fillText(d.sealText || '核验通过', 0, 2);
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #28: 3D 透视三联屏 Pro (perspective-triptych-pro)
    drawPerspectiveTriptychPro(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const hP = easeOutExpo(localT / 0.38);
      ctx.save();
      ctx.globalAlpha = hP;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `800 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'FOUR CAMERA SLOTS · 3D STAGE', W / 2, isP ? 200 : 88);
      ctx.font = `900 ${isP ? 50 : 58}px ${CN_FONT}`;
      ctx.fillStyle = this.transparentBg ? '#FFFFFF' : skin.ink;
      ctx.fillText(d.heading || '一套动效库撑起整条视频四种机位', W / 2, isP ? 268 : 148, W - 120);
      ctx.restore();

      const screens = (Array.isArray(d.screens) && d.screens.length >= 3 ? d.screens : [
        { badge: 'A 情绪钩子', title: '开场拉爆完播', metric: '+68% 停留', desc: '巨字 / 三联屏 / 金句' },
        { badge: 'B/C 核心主体', title: '实操证据与对比', metric: '36 款组件', desc: '放大镜 / 赛跑 / 桑基流' },
        { badge: 'D 透明插镜', title: '0.8s 叠片神器', metric: 'Alpha 直出', desc: '滚轮 / 快讯 / 角标' },
      ]).slice(0, 3);

      const order = [0, 2, 1];
      const colors = [skin.accent2 || '#38BDF8', skin.accent, skin.pos];

      order.forEach((idx) => {
        const sc = screens[idx];
        const isCenter = idx === 1;
        const enter = easeOutBack((localT - (isCenter ? 0.12 : 0.28)) / 0.5);
        if (enter <= 0.01) return;

        const cw = isP ? (isCenter ? 540 : 380) : (isCenter ? 600 : 470);
        const ch = isP ? (isCenter ? 620 : 490) : (isCenter ? 540 : 440);
        const offsetX = isP ? (idx === 0 ? -245 : idx === 2 ? 245 : 0) : (idx === 0 ? -495 : idx === 2 ? 495 : 0);
        const cx = W / 2 + offsetX;
        const cy = (isP ? H * 0.55 : H * 0.55) + (isCenter ? -10 : 28) + (1 - enter) * 48;
        const col = colors[idx];

        ctx.save();
        ctx.globalAlpha = clamp01(enter) * (isCenter ? 1 : 0.88);
        ctx.translate(cx, cy);
        if (!isCenter) ctx.transform(1, idx === 0 ? -0.06 : 0.06, 0, 0.94, 0, 0);
        ctx.scale(0.88 + 0.12 * enter, 0.88 + 0.12 * enter);
        ctx.translate(-cw / 2, -ch / 2);

        const refG = ctx.createLinearGradient(0, ch, 0, ch + 48);
        refG.addColorStop(0, isCenter ? 'rgba(245,184,61,0.22)' : 'rgba(255,255,255,0.10)');
        refG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = refG;
        ctx.fillRect(24, ch + 6, cw - 48, 42);

        this.drawSoftShadowCard(0, 0, cw, ch, 24, skin.surface, isCenter ? col : skin.border, isCenter ? 4 : 2);

        ctx.fillStyle = skin.surface2;
        this.rr(0, 0, cw, 48, 24); ctx.fill(); ctx.fillRect(0, 26, cw, 22);
        ['#EF4444', '#F59E0B', '#22C55E'].forEach((dc, di) => {
          ctx.beginPath(); ctx.arc(26 + di * 20, 24, 6, 0, Math.PI * 2);
          ctx.fillStyle = dc; ctx.fill();
        });

        const shotImgTri = isCenter ? this.getUploadedImage(d) : null;
        if (shotImgTri) {
          this.drawCoverImage(shotImgTri, 12, 58, cw - 24, ch - 134, 12);
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          this.rr(16, ch - 68, cw - 32, 52, 10);
          ctx.fillStyle = skin.bgAlt; ctx.fill();
          ctx.font = `800 22px ${CN_FONT}`; ctx.fillStyle = skin.ink;
          ctx.fillText(sc.title || '产品真机实拍画面', 32, ch - 42, cw - 64);
        } else {
          ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
          this.rr(28, 76, 200, 38, 8);
          ctx.fillStyle = col; ctx.fill();
          ctx.font = `900 20px ${CN_FONT}`; ctx.fillStyle = skin.isLight && !isCenter ? '#FFFFFF' : '#090B10';
          ctx.fillText(sc.badge || '', 44, 95, 168);

          ctx.font = `900 ${isCenter ? 42 : 34}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
          ctx.fillText(sc.title || '', 28, 162, cw - 56);

          ctx.font = `900 ${isCenter ? 56 : 44}px ${MONO_FONT}`; ctx.fillStyle = col;
          ctx.fillText(sc.metric || '', 28, ch * 0.56, cw - 56);

          this.rr(28, ch - 98, cw - 56, 56, 12);
          ctx.fillStyle = skin.bgAlt; ctx.fill();
          ctx.font = `700 22px ${CN_FONT}`; ctx.fillStyle = skin.muted;
          ctx.fillText(sc.desc || '', 46, ch - 70, cw - 92);
        }
        ctx.restore();
      });
      ctx.textAlign = 'left';
    }

    // #29: 账单小票滚入结论 (receipt-verdict)
    drawReceiptVerdict(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const slipP = easeOutExpo(localT / 0.5);
      const shiftP = easeInOut((localT - 0.65) / 0.5);
      const verdP = easeOutBack((localT - 0.95) / 0.45);

      const rw = isP ? W - 150 : 620;
      const rh = isP ? 620 : 680;
      const rx = isP ? (W - rw) / 2 : (W / 2 - rw / 2) - shiftP * 380;
      const ry = isP ? 220 : (H - rh) / 2 - 20 + (1 - slipP) * 90;

      ctx.save();
      ctx.globalAlpha = slipP;
      this.drawSoftShadowCard(rx, ry, rw, rh, 14, '#FFFDF8', '#CBD5E1', 2);

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = '#0F172A';
      ctx.fillText(d.storeName || 'AI 团队月度制作账单', rx + rw / 2, ry + 56, rw - 60);

      ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.moveTo(rx + 36, ry + 98); ctx.lineTo(rx + rw - 36, ry + 98); ctx.stroke();
      ctx.setLineDash([]);

      const items = (Array.isArray(d.items) && d.items.length ? d.items : [
        { name: '外包 AE 动效 (4 条)', price: '¥2,400' },
        { name: '模板会员订阅费', price: '¥299' },
        { name: '云渲染算力包', price: '¥480' },
        { name: '返工修改沟通成本', price: '¥800' },
      ]).slice(0, 4);

      items.forEach((it, i) => {
        const ip = easeOutExpo((localT - 0.15 - i * 0.14) / 0.3);
        const iy = ry + 150 + i * (isP ? 88 : 96);
        ctx.save(); ctx.globalAlpha *= ip;
        ctx.textAlign = 'left';
        ctx.font = `700 26px ${CN_FONT}`; ctx.fillStyle = '#334155';
        ctx.fillText(it.name || '', rx + 40, iy, rw - 200);
        ctx.textAlign = 'right';
        ctx.font = `800 28px ${MONO_FONT}`; ctx.fillStyle = '#0F172A';
        ctx.fillText(it.price || '', rx + rw - 40, iy);
        ctx.restore();
      });

      ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(rx + 36, ry + rh - 140); ctx.lineTo(rx + rw - 36, ry + rh - 140); ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = `800 26px ${CN_FONT}`; ctx.fillStyle = '#64748B';
      ctx.fillText(d.totalLabel || '过去每月账单', rx + 40, ry + rh - 82);
      ctx.textAlign = 'right';
      ctx.font = `900 46px ${MONO_FONT}`; ctx.fillStyle = '#DC2626';
      ctx.fillText(d.totalValue || '¥3,979', rx + rw - 40, ry + rh - 82);

      if (verdP > 0.1) {
        ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(rx + rw - 210, ry + rh - 68);
        ctx.lineTo(rx + rw - 30, ry + rh - 98);
        ctx.stroke();
      }
      ctx.restore();

      if (verdP > 0.01) {
        const vw = isP ? W - 150 : 680;
        const vh = isP ? 460 : 540;
        const vx = isP ? (W - vw) / 2 : W / 2 + 120;
        const vy = isP ? 880 : H / 2 - vh / 2 - 20;

        ctx.save();
        ctx.globalAlpha = clamp01(verdP);
        ctx.translate(vx + vw / 2, vy + vh / 2);
        ctx.scale(0.84 + 0.16 * verdP, 0.84 + 0.16 * verdP);
        ctx.translate(-vw / 2, -vh / 2);

        this.drawSoftShadowCard(0, 0, vw, vh, 26, skin.surface, skin.accent, 3.5);
        this.rr(40, 42, 260, 44, 999);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 22px ${CN_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText(d.verdictTag || 'MIT 开源 · 永久免费', 170, 64, 240);

        ctx.textAlign = 'left';
        ctx.font = `900 ${isP ? 140 : 168}px ${MONO_FONT}`;
        ctx.fillStyle = skin.pos;
        ctx.fillText(d.verdictTitle || '¥0', 40, isP ? 200 : 225, vw - 80);

        ctx.font = `700 ${isP ? 30 : 32}px ${CN_FONT}`;
        ctx.fillStyle = skin.ink;
        ctx.fillText(d.verdictSub || '浏览器本地直出零订阅费', 40, vh - 96, vw - 80);
        ctx.restore();
      }
      ctx.textAlign = 'left';
    }

    // #30: 折线走势四档点亮 (price-curve-tiers)
    drawPriceCurveTiers(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1540;
      const ch = isP ? 1080 : 730;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 36 : 16);
      const enterP = easeOutExpo(localT / 0.4);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 26, skin.surface, skin.border, 2.5);

      const pad = isP ? 38 : 56;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'TIER BREAKDOWN · 阶梯回报', cx + pad, cy + 48);
      ctx.font = `900 ${isP ? 40 : 50}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.heading || '4 套视觉世界观对应的内容产出收益', cx + pad, cy + 102, cw - pad * 2);

      const tiers = (Array.isArray(d.tiers) && d.tiers.length ? d.tiers : [
        { label: 'Tier 1 · 纯文字口播', price: '1.0×', note: '基础信息传达' },
        { label: 'Tier 2 · 静态贴图配图', price: '1.8×', note: '初步缓解疲劳' },
        { label: 'Tier 3 · 单一动效模板', price: '2.9×', note: '易撞款审美疲劳' },
        { label: 'Tier 4 · 四机位动态混剪', price: '4.6×', note: 'A/B/C/D 节奏拉满' },
      ]).slice(0, 4);
      const hiIdx = Math.max(0, Math.min(tiers.length - 1, Number(d.highlightTier ?? 3)));

      const gx = cx + pad, gy = cy + 160;
      const gw = isP ? cw - pad * 2 : 660;
      const gh = isP ? 340 : ch - 210;
      this.rr(gx, gy, gw, gh, 20);
      ctx.fillStyle = skin.bgAlt; ctx.fill();

      const pts = [0.16, 0.34, 0.58, 0.92];
      const curveP = easeOutExpo((localT - 0.25) / 1.25);
      const nodeXs = pts.map((_, i) => gx + 70 + ((gw - 140) / 3) * i);
      const nodeYs = pts.map((v) => gy + gh - 50 - v * (gh - 100));

      ctx.save();
      ctx.beginPath();
      nodeXs.forEach((nx, i) => {
        const ny = nodeYs[i];
        if (i === 0) ctx.moveTo(nx, ny);
        else {
          const segP = clamp01((curveP * 3) - (i - 1));
          const px = nodeXs[i - 1] + (nx - nodeXs[i - 1]) * segP;
          const py = nodeYs[i - 1] + (ny - nodeYs[i - 1]) * segP;
          ctx.lineTo(px, py);
        }
      });
      ctx.strokeStyle = skin.hairline ? skin.ink : skin.accent;
      ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();

      nodeXs.forEach((nx, i) => {
        if (curveP * 3 < i - 0.1) return;
        const isHi = i === hiIdx;
        ctx.beginPath(); ctx.arc(nx, nodeYs[i], isHi ? 16 : 11, 0, Math.PI * 2);
        ctx.fillStyle = isHi ? skin.hlBg : skin.accent; ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = skin.surface; ctx.stroke();
      });
      ctx.restore();

      const tx = isP ? cx + pad : gx + gw + 36;
      const ty0 = isP ? gy + gh + 28 : gy;
      const tw = isP ? cw - pad * 2 : cw - pad * 2 - gw - 36;
      const th = isP ? 114 : (gh - 42) / 4;

      tiers.forEach((tr, i) => {
        const tp = easeOutExpo((localT - 0.35 - i * 0.22) / 0.38);
        const ry = ty0 + i * (th + 14);
        const isHi = i === hiIdx;
        ctx.save(); ctx.globalAlpha *= tp;
        this.rr(tx, ry, tw, th, 16);
        ctx.fillStyle = isHi ? skin.hlBg : skin.surface2;
        ctx.fill();
        ctx.lineWidth = isHi ? 3 : 1.5;
        ctx.strokeStyle = isHi ? skin.ink : skin.border;
        ctx.stroke();

        ctx.font = `900 ${isP ? 28 : 28}px ${CN_FONT}`;
        ctx.fillStyle = isHi ? skin.hlText : skin.ink;
        ctx.fillText(tr.label || '', tx + 24, ry + th * 0.36, tw - 170);
        ctx.font = `600 21px ${CN_FONT}`;
        ctx.fillStyle = isHi ? skin.hlText : skin.muted;
        ctx.fillText(tr.note || '', tx + 24, ry + th * 0.72, tw - 170);

        ctx.textAlign = 'right';
        ctx.font = `900 ${isP ? 38 : 38}px ${MONO_FONT}`;
        ctx.fillStyle = isHi ? skin.hlText : skin.accent;
        ctx.fillText(tr.price || '', tx + tw - 24, ry + th / 2);
        ctx.textAlign = 'left';
        ctx.restore();
      });
      ctx.restore();
    }

    // #31: 独立数字滚轮落版 (revenue-wheels) — D 机位 2.0s
    drawRevenueWheels(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1280;
      const ch = isP ? 640 : 480;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 40 : 16);
      const enterP = easeOutBack(localT / 0.38);

      ctx.save();
      ctx.globalAlpha = clamp01(enterP);
      this.drawSoftShadowCard(cx, cy, cw, ch, 26, skin.surface, skin.accent, 3.5);

      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'REVENUE MILESTONE', W / 2, cy + 54);

      const numStr = String(Math.max(0, Math.round(Number(d.targetNumber || 12800))));
      const digits = numStr.split('');
      const slotW = isP ? Math.min(118, (cw - 240) / digits.length) : Math.min(138, (cw - 360) / digits.length);
      const slotH = isP ? 170 : 190;
      const gap = 12;
      const totalW = digits.length * (slotW + gap) - gap;
      const startX = W / 2 - totalW / 2 - (d.prefix ? 45 : 0);
      const slotY = cy + ch * 0.48 - slotH / 2;

      if (d.prefix) {
        ctx.font = `900 ${isP ? 88 : 104}px ${MONO_FONT}`;
        ctx.fillStyle = skin.accent;
        ctx.fillText(d.prefix, startX - 46, cy + ch * 0.48);
      }

      digits.forEach((chDigit, i) => {
        const targetD = Number(chDigit) || 0;
        const lockP = easeOutExpo((localT - 0.12 - i * 0.1) / 0.9);
        const dx = startX + i * (slotW + gap);

        this.rr(dx, slotY, slotW, slotH, 16);
        ctx.fillStyle = skin.bgAlt; ctx.fill();
        ctx.strokeStyle = skin.border; ctx.lineWidth = 2; ctx.stroke();

        ctx.save();
        this.rr(dx, slotY, slotW, slotH, 16); ctx.clip();
        const spinVal = lockP < 0.99 ? ((1 - lockP) * (14 + i * 3) + targetD) : targetD;
        const digitShown = Math.floor(spinVal) % 10;
        const frac = spinVal - Math.floor(spinVal);
        ctx.font = `900 ${isP ? 108 : 124}px ${MONO_FONT}`;
        ctx.fillStyle = skin.ink;
        ctx.fillText(String(digitShown), dx + slotW / 2, slotY + slotH / 2 - frac * 42);
        ctx.restore();
      });

      const unitP = easeOutBack((localT - 0.72) / 0.35);
      if (unitP > 0.01 && d.unit) {
        ctx.save();
        ctx.translate(startX + totalW + 76, cy + ch * 0.48);
        ctx.scale(unitP, unitP);
        this.rr(-62, -30, 124, 60, 12);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.font = `900 28px ${CN_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText(d.unit, 0, 2);
        ctx.restore();
      }

      ctx.font = `700 ${isP ? 28 : 30}px ${CN_FONT}`; ctx.fillStyle = skin.muted;
      ctx.fillText(d.caption || '省下的外包动效预算', W / 2, cy + ch - 52, cw - 80);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #32: 红底快讯横条插镜 (breaking-ticker-banner) — D 机位 1.8s
    drawBreakingTickerBanner(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const slideP = easeOutExpo(localT / 0.32);
      const bw = isP ? W - 90 : 1540;
      const bh = isP ? 280 : 230;
      const bx = (W - bw) / 2 + (1 - slideP) * W * 0.4;
      const by = isP ? H * 0.58 : H * 0.56 - bh / 2;

      ctx.save();
      ctx.globalAlpha = slideP;
      this.drawSoftShadowCard(bx, by, bw, bh, 20, '#DC2626', '#FFFFFF', 3);

      const pulse = 0.55 + 0.45 * Math.sin(localT * 10);
      this.rr(bx + 32, by + 26, 290, 40, 8);
      ctx.fillStyle = '#11141C'; ctx.fill();
      ctx.beginPath(); ctx.arc(bx + 54, by + 46, 7, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(248,113,113,${pulse})`; ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 20px ${MONO_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.liveTag || 'BREAKING · 实测快讯', bx + 72, by + 46, 236);

      ctx.font = `900 ${isP ? 42 : 52}px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.headline || 'Alpha 透明通道 WebM 导出正式上线', bx + 32, by + 116, bw - 64);

      this.rr(bx + 32, by + bh - 68, bw - 64, 42, 10);
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fill();
      ctx.font = `700 ${isP ? 22 : 24}px ${CN_FONT}`; ctx.fillStyle = '#FEF08A';
      ctx.fillText(d.subTicker || '支持 4 套视觉世界观 · 直接拖入剪映叠加实拍', bx + 50, by + bh - 47, bw - 100);
      ctx.restore();
    }

    // #33: 标签矩阵散开问号 (tag-cloud-question) — A 机位
    drawTagCloudQuestion(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const tags = (Array.isArray(d.tags) && d.tags.length ? d.tags : [
        '不会 AE', '绿幕发虚', '字太丑', '没节奏', '被挡字幕', '效率太低', '风格乱', '改稿累',
      ]).slice(0, 8);

      const spreadP = easeOutExpo((localT - 0.18) / 0.75);
      const offsets = isP
        ? [[-270, -420], [260, -400], [-300, -180], [300, -160], [-280, 220], [270, 240], [-210, 430], [230, 420]]
        : [[-620, -290], [620, -290], [-710, -70], [710, -70], [-690, 160], [690, 160], [-520, 320], [520, 320]];

      tags.forEach((tg, i) => {
        const off = offsets[i % offsets.length];
        const px = W / 2 + off[0] * (0.28 + 0.72 * spreadP);
        const py = H * 0.46 + off[1] * (0.28 + 0.72 * spreadP);
        ctx.save();
        ctx.globalAlpha = clamp01(localT / 0.3) * (1 - 0.28 * spreadP);
        ctx.font = `800 ${isP ? 28 : 30}px ${CN_FONT}`;
        const tw = ctx.measureText(tg).width + 44;
        this.drawSoftShadowCard(px - tw / 2, py - 28, tw, 56, 999, skin.surface, skin.border, 2);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = skin.muted;
        ctx.fillText(tg, px, py);
        ctx.restore();
      });

      const qP = easeOutBack((localT - 0.35) / 0.5);
      if (qP > 0.01) {
        const cw = isP ? W - 150 : 940;
        const ch = isP ? 520 : 420;
        const cx = (W - cw) / 2, cy = H * 0.46 - ch / 2;
        ctx.save();
        ctx.translate(W / 2, H * 0.46);
        ctx.scale(qP, qP);
        ctx.translate(-W / 2, -H * 0.46);
        this.drawSoftShadowCard(cx, cy, cw, ch, 28, skin.surface, skin.accent, 3.5);

        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${isP ? 140 : 156}px ${MONO_FONT}`;
        ctx.fillStyle = skin.accent;
        ctx.fillText('?', W / 2, cy + 108);

        ctx.font = `900 ${isP ? 42 : 48}px ${CN_FONT}`;
        ctx.fillStyle = skin.ink;
        ctx.fillText(d.questionTitle || '为什么别人的 AI 视频看着像发布会？', W / 2, cy + (isP ? 275 : 245), cw - 72);

        ctx.font = `700 ${isP ? 26 : 28}px ${CN_FONT}`;
        ctx.fillStyle = skin.muted;
        ctx.fillText(d.questionSub || '秘诀不在软件贵 而在底层的四机位动效体系', W / 2, cy + (isP ? 360 : 325), cw - 72);
        ctx.restore();
      }
      ctx.textAlign = 'left';
    }

    // #34: 黑金 Skill 六工序名牌 (skill-badge-pipeline) — D 机位 2.0s
    drawSkillBadgePipeline(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1380;
      const ch = isP ? 680 : 470;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 40 : 16);
      const enterP = easeOutExpo(localT / 0.35);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 26, skin.surface, skin.accent, 3);

      const pad = isP ? 38 : 56;
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.brandName || 'AGARES MOTION SKILL v3.0', cx + pad, cy + 54);

      ctx.font = `900 ${isP ? 54 : 68}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.skillTitle || 'Agares 动效流水线', cx + pad, cy + 124, cw - pad * 2);

      const steps = (Array.isArray(d.steps) && d.steps.length ? d.steps : [
        '01 读口播', '02 选机位', '03 配世界观', '04 套安全区', '05 透明渲染', '06 导出成片',
      ]).slice(0, 6);

      const cols = isP ? 2 : 3;
      const gap = 16;
      const pillW = (cw - pad * 2 - gap * (cols - 1)) / cols;
      const pillH = isP ? 104 : 92;
      const y0 = cy + (isP ? 210 : 200);

      steps.forEach((st, i) => {
        const r = Math.floor(i / cols), c = i % cols;
        const lit = localT >= 0.25 + i * 0.16;
        const px = cx + pad + c * (pillW + gap);
        const py = y0 + r * (pillH + gap);

        this.rr(px, py, pillW, pillH, 14);
        ctx.fillStyle = lit ? skin.hlBg : skin.bgAlt;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = lit ? skin.accent : skin.border;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.font = `900 ${isP ? 28 : 28}px ${CN_FONT}`;
        ctx.fillStyle = lit ? skin.hlText : skin.muted;
        ctx.fillText(st, px + pillW / 2, py + pillH / 2, pillW - 24);
      });
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #35: 1.6s 核爆数据角标插镜 (kpi-flash-badge) — D 机位 1.6s
    drawKpiFlashBadge(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const popP = easeOutBack(localT / 0.34);
      const bw = isP ? W - 150 : 880;
      const bh = isP ? 440 : 380;
      const bx = (W - bw) / 2, by = (H - bh) / 2 - (isP ? 40 : 12);

      ctx.save();
      ctx.translate(W / 2, by + bh / 2);
      ctx.scale(popP, popP);
      ctx.translate(-bw / 2, -bh / 2);
      ctx.globalAlpha = clamp01(popP);

      this.drawSoftShadowCard(0, 0, bw, bh, 26, skin.surface, skin.accent, 4);

      this.rr(36, 32, 340, 42, 10);
      ctx.fillStyle = skin.accent; ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 20px ${MONO_FONT}`; ctx.fillStyle = skin.accentText;
      ctx.fillText(d.kicker || 'LIVE METRIC · 实测提速', 54, 53, 304);

      ctx.font = `900 ${isP ? 128 : 148}px ${MONO_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.valueText || '12.5×', 36, isP ? 178 : 164, bw - 72);

      ctx.font = `800 ${isP ? 32 : 34}px ${CN_FONT}`;
      ctx.fillStyle = skin.muted;
      ctx.fillText(d.label || '单期视频动效制作效率', 36, isP ? 278 : 262, bw - 72);

      this.rr(36, bh - 82, bw - 72, 50, 12);
      ctx.fillStyle = skin.hlBg; ctx.fill();
      ctx.font = `900 ${isP ? 24 : 26}px ${CN_FONT}`;
      ctx.fillStyle = skin.hlText;
      ctx.fillText(d.deltaTag || '▲ 耗时从 4 小时压到 19 分钟', 56, bh - 57, bw - 112);
      ctx.restore();
    }

    // #36: 错判划掉反杀结论 (verdict-strike-slam) — D 机位 2.0s
    drawVerdictStrikeSlam(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 110 : 1380;
      const ch = isP ? 760 : 540;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 40 : 16);
      const enterP = easeOutExpo(localT / 0.32);
      const strikeP = easeOutExpo((localT - 0.45) / 0.32);
      const truthP = easeOutBack((localT - 0.82) / 0.38);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 26, skin.surface, skin.border, 2.5);

      const pad = isP ? 38 : 60;
      const myY = cy + 44, myH = isP ? 250 : 190;
      this.rr(cx + pad, myY, cw - pad * 2, myH, 18);
      ctx.fillStyle = skin.bgAlt; ctx.fill();

      this.rr(cx + pad + 24, myY + 24, 150, 36, 8);
      ctx.fillStyle = skin.neg; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 20px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.mythLabel || '常见误区', cx + pad + 99, myY + 42);

      ctx.textAlign = 'left';
      ctx.font = `900 ${isP ? 38 : 44}px ${CN_FONT}`;
      ctx.fillStyle = strikeP > 0.5 ? skin.muted : skin.ink;
      ctx.fillText(d.mythText || '“做高级动效必须学 AE 写表达式”', cx + pad + 24, myY + myH * 0.66, cw - pad * 2 - 48);

      if (strikeP > 0.01) {
        ctx.strokeStyle = '#EF4444';
        ctx.lineWidth = 10;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + pad + 18, myY + myH * 0.72);
        ctx.lineTo(cx + pad + 18 + (cw - pad * 2 - 36) * strikeP, myY + myH * 0.56);
        ctx.stroke();
      }

      if (truthP > 0.01) {
        const ty = myY + myH + 30;
        const th = cy + ch - ty - 38;
        ctx.save();
        ctx.translate(W / 2, ty + th / 2);
        ctx.scale(0.86 + 0.14 * truthP, 0.86 + 0.14 * truthP);
        ctx.translate(-(cw - pad * 2) / 2, -th / 2);

        this.rr(0, 0, cw - pad * 2, th, 20);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.lineWidth = 3.5; ctx.strokeStyle = skin.accent; ctx.stroke();

        this.rr(28, 24, 210, 38, 8);
        ctx.fillStyle = skin.hlText; ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = `900 20px ${CN_FONT}`; ctx.fillStyle = skin.hlBg;
        ctx.fillText(d.truthBadge || '实测反杀结论', 133, 43);

        ctx.textAlign = 'left';
        ctx.font = `900 ${isP ? 42 : 48}px ${CN_FONT}`;
        ctx.fillStyle = skin.hlText;
        ctx.fillText(d.truthText || '改好字直接导出透明 WebM 叠剪映就够了', 28, th * 0.65, cw - pad * 2 - 56);
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // Helper: crisp vector mouse cursor arrow
    drawVectorCursor(x, y, scale = 1, clicked = false) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, y);
      const s = scale * (clicked ? 0.86 : 1);
      ctx.scale(s, s);
      ctx.shadowColor = 'rgba(0,0,0,0.42)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 6;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, 34);
      ctx.lineTo(9.5, 26);
      ctx.lineTo(15.5, 39);
      ctx.lineTo(21, 36.5);
      ctx.lineTo(15, 23.5);
      ctx.lineTo(26, 23.5);
      ctx.closePath();
      ctx.fillStyle = '#0F172A';
      ctx.fill();
      ctx.lineWidth = 2.6;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();
      ctx.restore();
    }

    // #37: 安全区真人画中画角标 (presenter-pip) — A 机位 4.0s
    drawPresenterPip(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const enterP = easeOutExpo(localT / 0.42);
      const padX = isP ? 66 : 96;
      const topY = isP ? 210 : 126;
      const mainW = isP ? W - padX - 180 : 1120;
      const mainH = isP ? 780 : 680;
      const mainX = padX;

      ctx.save();
      ctx.globalAlpha = enterP;
      ctx.translate((1 - enterP) * -40, 0);
      this.drawSoftShadowCard(mainX, topY, mainW, mainH, 28, skin.surface, skin.border, 2.5);

      // Role pill
      this.rr(mainX + 42, topY + 38, 290, 44, 12);
      ctx.fillStyle = skin.accent; ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 20px ${MONO_FONT}`; ctx.fillStyle = skin.accentText;
      ctx.fillText(d.roleBadge || 'AI 实战口播 · 画中画', mainX + 62, topY + 60, 250);

      // Headline
      ctx.font = `900 ${isP ? 46 : 54}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(d.headline || '为什么普通提示词做不出电影感？', mainX + 42, topY + 148, mainW - 84);

      // Divider
      ctx.fillStyle = skin.border;
      ctx.fillRect(mainX + 42, topY + 196, mainW - 84, 2);

      // Staggered bullet rows
      const pts = (Array.isArray(d.points) && d.points.length ? d.points : [
        '开场 3 秒必抛反常识数据或强反差结论',
        '每 3.5 秒切换一次机位与视觉锚点防划走',
        '安全区避让抖音右侧点赞栏与底部文案区',
      ]).slice(0, 4);
      const rowH = isP ? 142 : 122;
      pts.forEach((pt, idx) => {
        const rp = easeOutBack((localT - 0.38 - idx * 0.32) / 0.42);
        if (rp <= 0.01) return;
        const ry = topY + 230 + idx * (rowH + 18);
        ctx.save();
        ctx.globalAlpha = clamp01(rp);
        ctx.translate((1 - clamp01(rp)) * 36, 0);
        this.rr(mainX + 42, ry, mainW - 84, rowH, 18);
        ctx.fillStyle = idx === Math.min(pts.length - 1, Math.floor(Math.max(0, localT - 0.5) / 0.85))
          ? skin.surface2 : skin.bgAlt;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = skin.border; ctx.stroke();

        // Number badge
        this.rr(mainX + 64, ry + rowH / 2 - 26, 52, 52, 14);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.textAlign = 'center';
        ctx.font = `900 24px ${MONO_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText(`0${idx + 1}`, mainX + 90, ry + rowH / 2);

        ctx.textAlign = 'left';
        ctx.font = `800 ${isP ? 29 : 31}px ${CN_FONT}`;
        ctx.fillStyle = skin.ink;
        ctx.fillText(pt, mainX + 138, ry + rowH / 2, mainW - 210);
        ctx.restore();
      });
      ctx.restore();

      // Safe-zone presenter PIP avatar + audio wave ring
      const pipP = easeOutBack((localT - 0.25) / 0.48);
      const pipX = isP ? W * 0.44 : mainX + mainW + 310;
      const pipY = isP ? topY + mainH + 230 : topY + mainH * 0.46;
      const pipR = isP ? 132 : 158;

      ctx.save();
      ctx.translate(pipX, pipY);
      ctx.scale(pipP, pipP);
      ctx.globalAlpha = clamp01(pipP);

      // Pulsing acoustic rings
      for (let k = 0; k < 2; k++) {
        const wave = (localT * 0.9 + k * 0.5) % 1;
        ctx.beginPath();
        ctx.arc(0, 0, pipR + 14 + wave * 48, 0, Math.PI * 2);
        ctx.strokeStyle = skin.accent;
        ctx.globalAlpha = (1 - wave) * 0.42 * clamp01(pipP);
        ctx.lineWidth = 3.5;
        ctx.stroke();
      }
      ctx.globalAlpha = clamp01(pipP);

      // PIP circle body
      ctx.beginPath();
      ctx.arc(0, 0, pipR, 0, Math.PI * 2);
      ctx.fillStyle = skin.surface2; ctx.fill();
      ctx.lineWidth = 6; ctx.strokeStyle = skin.accent; ctx.stroke();

      const img = this.getUploadedImage(d);
      if (img) {
        this.drawCoverImage(img, -pipR + 6, -pipR + 6, (pipR - 6) * 2, (pipR - 6) * 2, pipR - 6);
      } else {
        const g = ctx.createRadialGradient(-pipR * 0.25, -pipR * 0.3, 12, 0, 0, pipR);
        g.addColorStop(0, skin.accent);
        g.addColorStop(1, skin.bgAlt);
        ctx.beginPath();
        ctx.arc(0, 0, pipR - 8, 0, Math.PI * 2);
        ctx.fillStyle = g; ctx.fill();

        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${isP ? 68 : 82}px ${MONO_FONT}`;
        ctx.fillStyle = skin.accentText;
        ctx.fillText((d.avatarLabel || 'AG').slice(0, 3), 0, -16);

        // Live 7-bar EQ inside PIP bottom
        const barW = 10, barGap = 8, nBars = 7;
        const startBx = -((nBars * barW + (nBars - 1) * barGap) / 2);
        for (let b = 0; b < nBars; b++) {
          const bh = 14 + Math.abs(Math.sin(localT * 9.5 + b * 1.15)) * 34;
          this.rr(startBx + b * (barW + barGap), 58 - bh / 2, barW, bh, 5);
          ctx.fillStyle = skin.hlBg; ctx.fill();
        }
      }

      // Speaker name badge below PIP
      const badgeW = isP ? 320 : 340, badgeH = 56;
      this.drawSoftShadowCard(-badgeW / 2, pipR - 18, badgeW, badgeH, 16, skin.hlBg, skin.accent, 2.5);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 24px ${CN_FONT}`; ctx.fillStyle = skin.hlText;
      ctx.fillText(`● ${d.speakerName || 'Agares 实测'}`, 0, pipR + 10, badgeW - 32);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #38: 爆款逐词高亮弹跳字幕卡 (kinetic-caption-pop) — D 机位 2.0s
    drawKineticCaptionPop(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const words = (Array.isArray(d.words) && d.words.length ? d.words : [
        '不要', '再手敲', '剪映', '关键帧', '直接', '一键', '出大片',
      ]).slice(0, 9);
      const hlWord = String(d.highlightWord || '').trim();
      const beatSec = Math.max(0.16, (Number(d.duration || 2.0) - 0.35) / Math.max(1, words.length));
      const activeIdx = Math.min(words.length - 1, Math.floor(localT / beatSec));

      const cardW = isP ? W - 110 : 1480;
      const cardH = isP ? 820 : 600;
      const cx = (W - cardW) / 2, cy = (H - cardH) / 2 - (isP ? 50 : 16);
      const cardP = easeOutExpo(localT / 0.24);

      ctx.save();
      ctx.globalAlpha = cardP;
      this.drawSoftShadowCard(cx, cy, cardW, cardH, 30, skin.surface, skin.border, 2.5);

      // Top kicker
      this.rr(cx + 46, cy + 38, 320, 42, 10);
      ctx.fillStyle = skin.bgAlt; ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 20px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.kicker || 'PUNCHLINE · 核心金句', cx + 66, cy + 59, 280);

      // Measure & flow word pills into centered wrapped lines
      const fontSize = isP ? 76 : 86;
      ctx.font = `900 ${fontSize}px ${CN_FONT}`;
      const padX = 28, gapX = 20, gapY = 26;
      const maxRowW = cardW - 112;
      const rows = [];
      let curRow = [], curW = 0;
      words.forEach((w, idx) => {
        const tw = ctx.measureText(w).width + padX * 2;
        if (curRow.length && curW + gapX + tw > maxRowW) {
          rows.push({ items: curRow, totalW: curW });
          curRow = [{ word: w, idx, w: tw }];
          curW = tw;
        } else {
          curRow.push({ word: w, idx, w: tw });
          curW += (curRow.length > 1 ? gapX : 0) + tw;
        }
      });
      if (curRow.length) rows.push({ items: curRow, totalW: curW });

      const pillH = fontSize + 36;
      const blockH = rows.length * pillH + (rows.length - 1) * gapY;
      const startY = cy + (cardH - blockH) / 2 + 8;

      rows.forEach((row, rIdx) => {
        let rx = cx + (cardW - row.totalW) / 2;
        const ry = startY + rIdx * (pillH + gapY);
        row.items.forEach((item) => {
          const wp = easeOutBack((localT - item.idx * beatSec * 0.72) / 0.28);
          if (wp > 0.01) {
            const isActive = item.idx === activeIdx;
            const isKey = hlWord && item.word.includes(hlWord);
            const lit = isActive || (isKey && item.idx <= activeIdx);
            ctx.save();
            ctx.translate(rx + item.w / 2, ry + pillH / 2);
            const sc = (0.75 + 0.25 * wp) * (isActive ? 1.07 : 1.0);
            ctx.scale(sc, sc);
            ctx.globalAlpha = clamp01(wp);

            this.rr(-item.w / 2, -pillH / 2, item.w, pillH, 18);
            ctx.fillStyle = lit ? skin.hlBg : skin.bgAlt;
            ctx.fill();
            ctx.lineWidth = lit ? 3.5 : 1.5;
            ctx.strokeStyle = lit ? skin.accent : skin.border;
            ctx.stroke();

            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.font = `900 ${fontSize}px ${CN_FONT}`;
            ctx.fillStyle = lit ? skin.hlText : skin.ink;
            ctx.fillText(item.word, 0, 2);
            ctx.restore();
          }
          rx += item.w + gapX;
        });
      });

      // Footnote bar
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `700 ${isP ? 24 : 25}px ${CN_FONT}`;
      ctx.fillStyle = skin.muted;
      ctx.fillText(d.footnote || '每 0.22s 踩点弹跳高亮 · 透明底直接叠原片', W / 2, cy + cardH - 46, cardW - 96);
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #39: 玻璃代码块红删绿增 Diff 形变 (code-diff-morph) — B 机位 4.2s
    drawCodeDiffMorph(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const winW = isP ? W - 96 : 1520;
      const winH = isP ? 980 : 720;
      const wx = (W - winW) / 2, wy = (H - winH) / 2 - (isP ? 40 : 18);
      const enterP = easeOutExpo(localT / 0.36);

      ctx.save();
      ctx.globalAlpha = enterP;
      ctx.translate(0, (1 - enterP) * 32);
      this.drawSoftShadowCard(wx, wy, winW, winH, 26, skin.surface, skin.border, 2.5);

      // Mac title bar
      this.rr(wx, wy, winW, 66, 26);
      ctx.fillStyle = skin.surface2; ctx.fill();
      ctx.fillRect(wx, wy + 40, winW, 26);
      ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
        ctx.beginPath(); ctx.arc(wx + 36 + i * 28, wy + 34, 8.5, 0, Math.PI * 2);
        ctx.fillStyle = c; ctx.fill();
      });
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
      ctx.fillText(d.fileName || 'motion-pipeline.ts', wx + 136, wy + 34, winW - 420);

      // Right diff pill
      this.rr(wx + winW - 256, wy + 15, 226, 36, 10);
      ctx.fillStyle = skin.accent; ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = `900 18px ${MONO_FONT}`; ctx.fillStyle = skin.accentText;
      ctx.fillText(d.badge || 'DIFF · 提速 12×', wx + winW - 143, wy + 33, 210);

      const oldLines = (Array.isArray(d.oldLines) && d.oldLines.length ? d.oldLines : [
        '- setInterval(draw, 33) // 掉帧糊屏',
        '- manualKeyframes.push(x, y) // 手调2小时',
        "- exportFormat: 'gif' // 体积暴涨失真",
      ]).slice(0, 4);
      const newLines = (Array.isArray(d.newLines) && d.newLines.length ? d.newLines : [
        '+ renderAt(frame / 60) // 60fps 确定性锁帧',
        "+ applyMotionSkill('#39', skin) // 10秒套用",
        "+ exportMP4({ codec: 'avc1', alpha: true })",
      ]).slice(0, 4);

      const pad = isP ? 32 : 48;
      const lineH = isP ? 78 : 66;
      const strikeP = easeOutExpo((localT - 0.55) / 0.45);
      let yCursor = wy + 96;

      // Old red removed block
      oldLines.forEach((ln, i) => {
        const lp = easeOutExpo((localT - 0.12 - i * 0.1) / 0.3);
        ctx.save();
        ctx.globalAlpha = lp * (1 - strikeP * 0.35);
        this.rr(wx + pad, yCursor, winW - pad * 2, lineH, 12);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.fill();
        ctx.fillStyle = '#EF4444';
        ctx.fillRect(wx + pad, yCursor, 6, lineH);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `700 ${isP ? 23 : 27}px ${MONO_FONT}`;
        ctx.fillStyle = skin.isLight ? '#991B1B' : '#FCA5A5';
        ctx.fillText(ln, wx + pad + 24, yCursor + lineH / 2, winW - pad * 2 - 44);
        if (strikeP > 0.02) {
          ctx.strokeStyle = '#EF4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(wx + pad + 22, yCursor + lineH / 2);
          ctx.lineTo(wx + pad + 22 + (winW - pad * 2 - 60) * strikeP, yCursor + lineH / 2);
          ctx.stroke();
        }
        ctx.restore();
        yCursor += lineH + 12;
      });

      yCursor += 18;

      // New green added block with sweeping sheen
      newLines.forEach((ln, i) => {
        const np = easeOutBack((localT - 1.05 - i * 0.24) / 0.42);
        if (np <= 0.01) { yCursor += lineH + 12; return; }
        ctx.save();
        ctx.globalAlpha = clamp01(np);
        ctx.translate((1 - clamp01(np)) * 42, 0);
        this.rr(wx + pad, yCursor, winW - pad * 2, lineH, 12);
        ctx.fillStyle = 'rgba(34, 197, 94, 0.18)'; ctx.fill();
        ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(34, 197, 94, 0.55)'; ctx.stroke();
        ctx.fillStyle = '#22C55E';
        ctx.fillRect(wx + pad, yCursor, 6, lineH);
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${isP ? 23 : 27}px ${MONO_FONT}`;
        ctx.fillStyle = skin.isLight ? '#166534' : '#86EFAC';
        ctx.fillText(ln, wx + pad + 24, yCursor + lineH / 2, winW - pad * 2 - 44);
        ctx.restore();
        yCursor += lineH + 12;
      });

      // Bottom summary pill
      const sumP = easeOutBack((localT - 1.9) / 0.4);
      if (sumP > 0.01) {
        const pw = winW - pad * 2, ph = 64, py = wy + winH - ph - 28;
        ctx.save();
        ctx.globalAlpha = clamp01(sumP);
        this.rr(wx + pad, py, pw, ph, 16);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${isP ? 25 : 28}px ${CN_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText(`✓ ${d.summaryPill || '3 行声明式配置替代 2 小时手工关键帧'}`, W / 2, py + ph / 2, pw - 40);
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #40: AI 搜索打字发送与流式回答 (search-prompt-send) — B 机位 4.2s
    drawSearchPromptSend(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const boxW = isP ? W - 96 : 1460;
      const bx = (W - boxW) / 2;
      const topY = isP ? 240 : 148;
      const enterP = easeOutExpo(localT / 0.34);

      ctx.save();
      ctx.globalAlpha = enterP;

      // Top badge
      this.rr(bx, topY, 310, 42, 10);
      ctx.fillStyle = skin.accent; ctx.fill();
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 19px ${MONO_FONT}`; ctx.fillStyle = skin.accentText;
      ctx.fillText(d.engineBadge || 'AI PROMPT · 实操演示', bx + 20, topY + 21, 270);

      // Search input bar
      const barY = topY + 64, barH = isP ? 128 : 112;
      this.drawSoftShadowCard(bx, barY, boxW, barH, 22, skin.surface, skin.accent, 3);

      const fullPrompt = String(d.promptText || '帮我给这段口播配齐 48 款动效里的四机位镜头并导 MP4');
      const typeP = clamp01((localT - 0.15) / 1.25);
      const shownLen = Math.floor(fullPrompt.length * typeP);
      const typedStr = fullPrompt.slice(0, shownLen);
      const blink = Math.floor(localT * 4) % 2 === 0 && localT < 1.6;

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 ${isP ? 28 : 32}px ${CN_FONT}`;
      ctx.fillStyle = skin.ink;
      ctx.fillText(typedStr + (blink ? '│' : ''), bx + 36, barY + barH / 2, boxW - 250);

      // Send button
      const btnW = 166, btnH = 66;
      const btnX = bx + boxW - btnW - 24, btnY = barY + (barH - btnH) / 2;
      const isClicking = localT >= 1.55 && localT <= 1.78;
      const sent = localT >= 1.68;

      ctx.save();
      ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
      ctx.scale(isClicking ? 0.91 : 1, isClicking ? 0.91 : 1);
      this.rr(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      ctx.fillStyle = sent ? skin.pos : skin.accent;
      ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 24px ${CN_FONT}`;
      ctx.fillStyle = sent ? '#FFFFFF' : skin.accentText;
      ctx.fillText(sent ? '已发送 ✓' : (d.sendLabel || '发送 ↵'), 0, 1);
      ctx.restore();

      // Click shockwave ring
      if (localT >= 1.6 && localT <= 2.2) {
        const rp = (localT - 1.6) / 0.6;
        ctx.beginPath();
        ctx.arc(btnX + btnW / 2, btnY + btnH / 2, 26 + rp * 74, 0, Math.PI * 2);
        ctx.strokeStyle = skin.accent;
        ctx.lineWidth = 4 * (1 - rp);
        ctx.globalAlpha = (1 - rp) * 0.75;
        ctx.stroke();
        ctx.globalAlpha = enterP;
      }

      // Streamed answer container
      const ansP = easeOutExpo((localT - 1.78) / 0.45);
      if (ansP > 0.01) {
        const ansY = barY + barH + 34;
        const answers = (Array.isArray(d.answers) && d.answers.length ? d.answers : [
          '01 自动切分口播气口与黄金 3 秒开场钩子',
          '02 锁定一套世界观并分配 A/B/C/D 零重复机位',
          '03 浏览器离线混入拟音直出 1080p H.264 成片',
        ]).slice(0, 4);
        const rowH = isP ? 124 : 108;
        const ansH = 92 + answers.length * (rowH + 18);

        ctx.save();
        ctx.globalAlpha = ansP;
        this.drawSoftShadowCard(bx, ansY, boxW, ansH, 24, skin.surface, skin.border, 2);

        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = skin.pos;
        ctx.fillText('● AI STREAM RESPONSE · 实时输出完成', bx + 36, ansY + 42);

        answers.forEach((a, i) => {
          const ip = easeOutBack((localT - 1.92 - i * 0.28) / 0.36);
          if (ip <= 0.01) return;
          const ry = ansY + 76 + i * (rowH + 18);
          ctx.save();
          ctx.globalAlpha = clamp01(ip);
          ctx.translate((1 - clamp01(ip)) * 30, 0);
          this.rr(bx + 32, ry, boxW - 64, rowH, 16);
          ctx.fillStyle = i === answers.length - 1 ? skin.hlBg : skin.bgAlt;
          ctx.fill();
          ctx.font = `800 ${isP ? 27 : 31}px ${CN_FONT}`;
          ctx.fillStyle = i === answers.length - 1 ? skin.hlText : skin.ink;
          ctx.fillText(a, bx + 60, ry + rowH / 2, boxW - 120);
          ctx.restore();
        });
        ctx.restore();
      }

      // Animated mouse cursor moving toward Send button
      if (localT >= 0.85 && localT <= 2.65) {
        const mp = easeInOut((localT - 0.85) / 0.68);
        const curX = bx + boxW * 0.45 + (btnX + btnW * 0.55 - (bx + boxW * 0.45)) * mp;
        const curY = barY + barH + 140 + (btnY + btnH * 0.58 - (barY + barH + 140)) * mp;
        const curFade = localT > 2.25 ? clamp01(1 - (localT - 2.25) / 0.4) : 1;
        ctx.save();
        ctx.globalAlpha = curFade;
        this.drawVectorCursor(curX, curY, 1.15, isClicking);
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #41: AI Agent 自主执行步骤树 (agent-steps-live) — C 机位 4.2s
    drawAgentStepsLive(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 96 : 1480;
      const ch = isP ? 1060 : 760;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 40 : 18);
      const enterP = easeOutExpo(localT / 0.35);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 28, skin.surface, skin.border, 2.5);

      // Header
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 30 : 34}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.agentTitle || 'AGARES AGENT · 自主编排执行流', cx + 44, cy + 56, cw - 300);

      const steps = (Array.isArray(d.steps) && d.steps.length ? d.steps : [
        { tool: 'read_script', desc: '拆解口播文案并识别 5 处情绪重拍', ms: '120ms' },
        { tool: 'match_motion', desc: '从 48 款动效库匹配零重复四机位', ms: '240ms' },
        { tool: 'mix_webaudio', desc: '程序化合成 Whoosh + Snap 电影拟音', ms: '310ms' },
        { tool: 'export_mp4', desc: '浏览器硬件加速直出 60fps H.264', ms: '1.8s' },
      ]).slice(0, 4);

      const doneCount = steps.filter((_, i) => localT >= 0.72 + i * 0.56).length;
      const tagW = 220;
      this.rr(cx + cw - tagW - 44, cy + 34, tagW, 44, 12);
      ctx.fillStyle = doneCount === steps.length ? skin.pos : skin.accent; ctx.fill();
      ctx.textAlign = 'center';
      ctx.font = `900 20px ${MONO_FONT}`;
      ctx.fillStyle = doneCount === steps.length ? '#FFFFFF' : skin.accentText;
      ctx.fillText(doneCount === steps.length ? (d.statusTag || '4 / 4 全部通过') : `RUNNING ${doneCount}/${steps.length}`, cx + cw - tagW / 2 - 44, cy + 56, tagW - 20);

      // Vertical spine trunk
      const spineX = cx + (isP ? 76 : 92);
      const startY = cy + 148;
      const rowH = isP ? 186 : 128;
      const gap = isP ? 24 : 20;
      const spineH = (steps.length - 1) * (rowH + gap);

      ctx.strokeStyle = skin.border;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(spineX, startY + rowH / 2); ctx.lineTo(spineX, startY + spineH + rowH / 2); ctx.stroke();

      const progressRatio = clamp01((localT - 0.3) / (steps.length * 0.56));
      ctx.strokeStyle = skin.pos;
      ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(spineX, startY + rowH / 2); ctx.lineTo(spineX, startY + rowH / 2 + spineH * progressRatio); ctx.stroke();

      steps.forEach((st, i) => {
        const appearT = 0.25 + i * 0.48;
        const doneT = 0.72 + i * 0.56;
        const ap = easeOutBack((localT - appearT) / 0.36);
        const isDone = localT >= doneT;
        const ry = startY + i * (rowH + gap);
        const nodeY = ry + rowH / 2;

        // Node circle on spine
        ctx.beginPath();
        ctx.arc(spineX, nodeY, 22, 0, Math.PI * 2);
        ctx.fillStyle = isDone ? skin.pos : (ap > 0.05 ? skin.accent : skin.bgAlt);
        ctx.fill();
        ctx.lineWidth = 4; ctx.strokeStyle = skin.surface; ctx.stroke();

        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 20px ${MONO_FONT}`;
        ctx.fillStyle = isDone ? '#FFFFFF' : skin.accentText;
        ctx.fillText(isDone ? '✓' : String(i + 1), spineX, nodeY + 1);

        if (ap <= 0.01) return;
        const cardX = spineX + 48;
        const cardW = cw - (cardX - cx) - 44;
        ctx.save();
        ctx.globalAlpha = clamp01(ap);
        ctx.translate((1 - clamp01(ap)) * 34, 0);
        this.rr(cardX, ry, cardW, rowH, 18);
        ctx.fillStyle = isDone ? skin.surface2 : skin.bgAlt;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = isDone ? skin.pos : skin.border;
        ctx.stroke();

        // Tool tag pill
        this.rr(cardX + 24, ry + 22, 236, 36, 8);
        ctx.fillStyle = isDone ? skin.hlBg : skin.accent; ctx.fill();
        ctx.textAlign = 'left';
        ctx.font = `900 19px ${MONO_FONT}`;
        ctx.fillStyle = isDone ? skin.hlText : skin.accentText;
        ctx.fillText(`⚡ ${st.tool || 'tool'}`, cardX + 38, ry + 40, 208);

        // Latency chip
        ctx.textAlign = 'right';
        ctx.font = `800 20px ${MONO_FONT}`;
        ctx.fillStyle = isDone ? skin.pos : skin.muted;
        ctx.fillText(isDone ? `PASS · ${st.ms || '120ms'}` : '执行中…', cardX + cardW - 26, ry + 40);

        // Step description
        ctx.textAlign = 'left';
        ctx.font = `800 ${isP ? 28 : 30}px ${CN_FONT}`;
        ctx.fillStyle = skin.ink;
        ctx.fillText(st.desc || '', cardX + 24, ry + rowH - (isP ? 56 : 40), cardW - 48);
        ctx.restore();
      });

      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #42: 笔记本+手机双屏联动推镜 (laptop-phone-showcase) — A 机位 4.2s
    drawLaptopPhoneShowcase(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const enterP = easeOutExpo(localT / 0.45);
      const zoomBoost = 1 + 0.045 * easeInOut((localT - 0.8) / 2.2);
      const userImg = this.getUploadedImage(d);

      // Header (extra top clearance so thumbnail badges #42 A 机位 never collide)
      ctx.save();
      ctx.globalAlpha = enterP;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 22 : 22}px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'CROSS-DEVICE SHOWCASE · 横竖双端', W / 2, isP ? 220 : 122, W - 180);
      ctx.font = `900 ${isP ? 46 : 50}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.title || '一套工程 · 电脑横屏与手机竖屏同步出片', W / 2, isP ? 288 : 178, W - 140);
      ctx.restore();

      const stageCy = isP ? H * 0.52 : H * 0.56;
      ctx.save();
      ctx.translate(W / 2, stageCy);
      ctx.scale(zoomBoost, zoomBoost);
      ctx.translate(-W / 2, -stageCy);

      // 1. Laptop mockup
      const lapP = easeOutBack((localT - 0.12) / 0.55);
      const lapW = isP ? 820 : 1000;
      const lapH = isP ? 500 : 545;
      const lapX = isP ? (W - lapW) / 2 - 40 : (W - lapW) / 2 - 140;
      const lapY = isP ? 380 : 238;

      ctx.save();
      ctx.globalAlpha = clamp01(lapP);
      ctx.translate((1 - clamp01(lapP)) * -80, 0);
      this.drawSoftShadowCard(lapX, lapY, lapW, lapH, 26, '#0F172A', skin.accent, 3.5);
      // Inner screen
      const scrX = lapX + 20, scrY = lapY + 20, scrW = lapW - 40, scrH = lapH - 44;
      if (userImg) {
        this.drawCoverImage(userImg, scrX, scrY, scrW, scrH, 14);
      } else {
        this.rr(scrX, scrY, scrW, scrH, 14);
        ctx.fillStyle = skin.surface2; ctx.fill();
        // Simulated Studio UI inside laptop
        ctx.fillStyle = skin.bgAlt;
        ctx.fillRect(scrX + 18, scrY + 18, scrW * 0.24, scrH - 36);
        this.rr(scrX + scrW * 0.27, scrY + 18, scrW * 0.71, scrH * 0.68, 12);
        ctx.fillStyle = skin.bg; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = skin.accent; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${isP ? 36 : 44}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText('16:9 电影横屏主画布', scrX + scrW * 0.625, scrY + scrH * 0.34, scrW * 0.6);
        ctx.font = `800 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
        ctx.fillText('1920 × 1080 · 60 FPS · H.264 MP4', scrX + scrW * 0.625, scrY + scrH * 0.48, scrW * 0.6);
        // Timeline strip
        this.rr(scrX + scrW * 0.27, scrY + scrH * 0.74, scrW * 0.71, scrH * 0.22, 10);
        ctx.fillStyle = skin.accent; ctx.fill();
        ctx.font = `900 20px ${CN_FONT}`; ctx.fillStyle = skin.accentText;
        ctx.fillText(d.desktopTag || '16:9 横屏 · B站 / YouTube', scrX + scrW * 0.625, scrY + scrH * 0.85, scrW * 0.64);
      }
      // Laptop aluminum base
      this.rr(lapX - 42, lapY + lapH - 4, lapW + 84, 24, 12);
      ctx.fillStyle = '#94A3B8'; ctx.fill();
      ctx.restore();

      // 2. Smartphone mockup overlapping right
      const phP = easeOutBack((localT - 0.5) / 0.55);
      const phW = isP ? 340 : 310;
      const phH = isP ? 620 : 565;
      const phX = isP ? W - phW - 86 : lapX + lapW - 85;
      const phY = isP ? 690 : 268;

      ctx.save();
      ctx.globalAlpha = clamp01(phP);
      ctx.translate((1 - clamp01(phP)) * 90, (1 - clamp01(phP)) * 40);
      this.drawSoftShadowCard(phX, phY, phW, phH, 40, '#0B0F19', skin.hlBg, 4);
      const psX = phX + 14, psY = phY + 14, psW = phW - 28, psH = phH - 28;
      if (userImg) {
        this.drawCoverImage(userImg, psX, psY, psW, psH, 28);
      } else {
        this.rr(psX, psY, psW, psH, 28);
        ctx.fillStyle = skin.bg; ctx.fill();
        // Dynamic Island notch
        this.rr(phX + phW / 2 - 46, psY + 12, 92, 22, 11);
        ctx.fillStyle = '#000000'; ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText('9:16 竖屏', phX + phW / 2, psY + psH * 0.42, psW - 28);
        ctx.font = `800 20px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
        ctx.fillText('1080 × 1920', phX + phW / 2, psY + psH * 0.52);
        this.rr(psX + 18, psY + psH - 86, psW - 36, 56, 14);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.font = `900 18px ${CN_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText(d.mobileTag || '9:16 竖屏 · 抖音 / 视频号', phX + phW / 2, psY + psH - 58, psW - 52);
      }
      ctx.restore();
      ctx.restore();

      // Feature pills along bottom
      const pills = (Array.isArray(d.pills) && d.pills.length ? d.pills : ['支持拖入真机截图', '内置安全区参考线', '60fps 弹簧推镜']).slice(0, 3);
      const pillY = isP ? 1400 : 888;
      const pGap = 20;
      const pW = isP ? (W - 140 - pGap * 2) / 3 : 320;
      const totalPW = pills.length * pW + (pills.length - 1) * pGap;
      const startPx = (W - totalPW) / 2;
      pills.forEach((pTxt, i) => {
        const pp = easeOutBack((localT - 1.1 - i * 0.18) / 0.38);
        if (pp <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = clamp01(pp);
        this.rr(startPx + i * (pW + pGap), pillY, pW, 54, 14);
        ctx.fillStyle = skin.surface; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = skin.border; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${isP ? 22 : 23}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText(`✦ ${pTxt}`, startPx + i * (pW + pGap) + pW / 2, pillY + 27, pW - 24);
        ctx.restore();
      });
      ctx.textAlign = 'left';
    }

    // #43: 手机聊天气泡流与正在输入 (imessage-thread) — B 机位 4.2s
    drawImessageThread(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 104 : 1160;
      const ch = isP ? 1120 : 770;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 40 : 16);
      const enterP = easeOutExpo(localT / 0.34);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 34, skin.surface, skin.border, 2.5);

      // Chat header bar
      this.rr(cx, cy, cw, 96, 34);
      ctx.fillStyle = skin.surface2; ctx.fill();
      ctx.fillRect(cx, cy + 56, cw, 40);

      // Contact avatar
      ctx.beginPath(); ctx.arc(cx + 62, cy + 48, 28, 0, Math.PI * 2);
      ctx.fillStyle = skin.accent; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${CN_FONT}`; ctx.fillStyle = skin.accentText;
      ctx.fillText((d.contactName || '陈').slice(0, 1), cx + 62, cy + 48);

      ctx.textAlign = 'left';
      ctx.font = `900 28px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.contactName || '剪辑总监 · 老陈', cx + 108, cy + 36, cw - 240);
      const typingNow = (localT > 1.45 && localT < 2.15);
      ctx.font = `700 20px ${CN_FONT}`; ctx.fillStyle = typingNow ? skin.pos : skin.muted;
      ctx.fillText(typingNow ? (d.statusText || '对方正在输入…') : '在线 · 实时对话实录', cx + 108, cy + 68);

      const msgs = [
        { side: 'left', text: d.msg1 || '客户临时要 5 条带数据动效的科技短视频，今晚能出吗？', at: 0.25 },
        { side: 'right', text: d.msg2 || '不用加班，我把口播塞进 Agares 动效库 10 分钟出片', at: 1.05 },
        { side: 'left', text: d.msg3 || '刚看完了！这动效质感完全不像套模板，客户直接秒过稿！', at: 2.18 },
      ];

      let yPos = cy + 132;
      const maxBubW = cw * 0.78;
      msgs.forEach((m, idx) => {
        const bubH = isP ? 148 : 118;
        if (idx === 2 && typingNow) {
          // Typing indicator bubble before msg3
          const bx = cx + 40;
          this.rr(bx, yPos, 156, 72, 24);
          ctx.fillStyle = skin.bgAlt; ctx.fill();
          ctx.lineWidth = 2; ctx.strokeStyle = skin.border; ctx.stroke();
          for (let dot = 0; dot < 3; dot++) {
            const bounce = Math.sin(localT * 10 - dot * 1.1) * 7;
            ctx.beginPath();
            ctx.arc(bx + 46 + dot * 32, yPos + 36 + bounce, 8, 0, Math.PI * 2);
            ctx.fillStyle = skin.muted; ctx.fill();
          }
          return;
        }
        const mp = easeOutBack((localT - m.at) / 0.38);
        if (mp <= 0.01) return;
        const isRight = m.side === 'right';
        const bx = isRight ? cx + cw - maxBubW - 40 : cx + 40;
        ctx.save();
        ctx.globalAlpha = clamp01(mp);
        ctx.translate(isRight ? (1 - clamp01(mp)) * 45 : (1 - clamp01(mp)) * -45, 0);

        this.rr(bx, yPos, maxBubW, bubH, 24);
        ctx.fillStyle = isRight ? skin.accent : skin.bgAlt;
        ctx.fill();
        if (!isRight) {
          ctx.lineWidth = 2; ctx.strokeStyle = skin.border; ctx.stroke();
        }

        // Wrap into max 2 crisp lines
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `800 ${isP ? 28 : 29}px ${CN_FONT}`;
        ctx.fillStyle = isRight ? skin.accentText : skin.ink;
        const txt = String(m.text || '');
        const splitAt = isP ? 16 : 22;
        if (txt.length > splitAt) {
          ctx.fillText(txt.slice(0, splitAt), bx + 28, yPos + bubH * 0.36, maxBubW - 56);
          ctx.fillText(txt.slice(splitAt), bx + 28, yPos + bubH * 0.68, maxBubW - 56);
        } else {
          ctx.fillText(txt, bx + 28, yPos + bubH / 2, maxBubW - 56);
        }
        ctx.restore();
        yPos += bubH + (isP ? 32 : 24);
      });

      // Verdict toast at bottom
      const vp = easeOutBack((localT - 2.65) / 0.4);
      if (vp > 0.01) {
        const ty = cy + ch - 104;
        ctx.save();
        ctx.globalAlpha = clamp01(vp);
        this.rr(cx + 40, ty, cw - 80, 68, 18);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.lineWidth = 2.5; ctx.strokeStyle = skin.accent; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${isP ? 26 : 28}px ${CN_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText(d.reactionBadge || '✓ 一次过稿 · 整晚省下 6 小时加班', W / 2, ty + 34, cw - 110);
        ctx.restore();
      }
      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #44: 手绘红圈与荧光笔划重点 (ink-sketch-callout) — B 机位 4.0s
    drawInkSketchCallout(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 96 : 1460;
      const ch = isP ? 880 : 660;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 40 : 14);
      const enterP = easeOutExpo(localT / 0.35);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(cx, cy, cw, ch, 26, skin.surface, skin.border, 2.5);

      // Ruled editorial paper lines
      ctx.strokeStyle = skin.isLight ? 'rgba(15,23,42,0.06)' : 'rgba(255,255,255,0.05)';
      ctx.lineWidth = 1.5;
      for (let ly = cy + 128; ly < cy + ch - 40; ly += 68) {
        ctx.beginPath(); ctx.moveTo(cx + 42, ly); ctx.lineTo(cx + cw - 42, ly); ctx.stroke();
      }

      // Top document bar
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
      ctx.fillText(d.docTitle || '2026 短视频制作效率实测 · 第 04 页', cx + 52, cy + 56, cw - 340);
      ctx.fillStyle = skin.border;
      ctx.fillRect(cx + 52, cy + 88, cw - 104, 2);

      // Line 1
      ctx.font = `700 ${isP ? 32 : 36}px ${CN_FONT}`; ctx.fillStyle = skin.muted;
      ctx.fillText(d.bodyLine1 || '传统外包一条动效周期 2–3 天，改两句文案再等半天；', cx + 56, cy + (isP ? 200 : 184), cw - 112);

      // Key phrase with highlighter sweep + hand-drawn red circle!
      const keyY = cy + (isP ? 380 : 332);
      const keyTxt = d.keyPhrase || '纯浏览器离线 10 秒套用出片';
      ctx.font = `900 ${isP ? 52 : 66}px ${CN_FONT}`;
      const kw = Math.min(cw - 140, ctx.measureText(keyTxt).width);
      const kx = cx + 60;

      // Sweeping yellow/accent highlighter
      const hlP = easeOutExpo((localT - 0.55) / 0.55);
      if (hlP > 0.01) {
        this.rr(kx - 14, keyY - (isP ? 36 : 44), (kw + 28) * hlP, isP ? 76 : 92, 14);
        ctx.fillStyle = skin.hlBg; ctx.fill();
      }

      ctx.fillStyle = hlP > 0.35 ? skin.hlText : skin.ink;
      ctx.fillText(keyTxt, kx, keyY, cw - 140);

      // Progressive hand-drawn crimson sketch ellipse around key phrase
      const circP = easeOutExpo((localT - 1.15) / 0.72);
      if (circP > 0.01) {
        ctx.save();
        ctx.strokeStyle = '#E11D48';
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        const rx = kw / 2 + 44, ry = isP ? 74 : 82;
        const ex = kx + kw / 2, ey = keyY;
        const maxAngle = Math.PI * 2.18 * circP;
        ctx.beginPath();
        const steps = 64;
        for (let s = 0; s <= steps; s++) {
          const a = -0.35 + (maxAngle * s) / steps;
          const jitter = 1 + 0.03 * Math.sin(a * 3.2);
          const px = ex + Math.cos(a) * rx * jitter;
          const py = ey + Math.sin(a) * ry * jitter;
          if (s === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Line 2
      ctx.font = `700 ${isP ? 31 : 34}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.bodyLine2 || '零安装、零水印，48 款组件全部支持透明底直接叠剪映。', cx + 56, cy + (isP ? 560 : 494), cw - 112);

      // Curved ink arrow + annotation note
      const arrP = easeOutBack((localT - 1.75) / 0.42);
      if (arrP > 0.01) {
        const ax = cx + cw - (isP ? 220 : 280), ay = cy + (isP ? 670 : 570);
        ctx.save();
        ctx.globalAlpha = clamp01(arrP);
        ctx.strokeStyle = '#E11D48'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(ax - 70, ay - 35, kx + kw * 0.68, keyY + (isP ? 78 : 88));
        ctx.stroke();
        // Arrowhead
        ctx.beginPath();
        ctx.moveTo(kx + kw * 0.68, keyY + (isP ? 78 : 88));
        ctx.lineTo(kx + kw * 0.68 + 18, keyY + (isP ? 102 : 112));
        ctx.moveTo(kx + kw * 0.68, keyY + (isP ? 78 : 88));
        ctx.lineTo(kx + kw * 0.68 + 26, keyY + (isP ? 76 : 86));
        ctx.stroke();

        ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = '#E11D48';
        ctx.fillText(d.arrowNote || '核心重点!', ax + 14, ay + 6, 200);
        ctx.restore();
      }

      // Tilted paper sticker badge at top right
      const stP = easeOutBack((localT - 0.85) / 0.45);
      if (stP > 0.01) {
        ctx.save();
        ctx.translate(cx + cw - 170, cy + 72);
        ctx.rotate(0.08);
        ctx.scale(stP, stP);
        this.drawSoftShadowCard(-136, -34, 272, 68, 14, '#EF4444', '#FFFFFF', 4);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 26px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
        ctx.fillText(d.stickerText || '实测省时 92%', 0, 1, 240);
        ctx.restore();
      }

      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #45: 拍立得卡片扇形翻涌展示 (polaroid-fan-stack) — A 机位 4.0s
    drawPolaroidFanStack(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const enterP = easeOutExpo(localT / 0.36);
      ctx.save();
      ctx.globalAlpha = enterP;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'STORY REEL · 爆款拆解', W / 2, isP ? 224 : 122, W - 180);
      ctx.font = `900 ${isP ? 46 : 50}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.heading || '一条百万播放视频背后的 3 个高光切片', W / 2, isP ? 292 : 178, W - 140);
      ctx.restore();

      const cards = (Array.isArray(d.cards) && d.cards.length ? d.cards : [
        { tag: '01 · 开场钩子', title: '前 3 秒巨字强反差', date: '00:00 — 00:03', metric: '完播 +38%' },
        { tag: '02 · 实拍实证', title: '界面放大镜甩真证据', date: '00:12 — 00:20', metric: '收藏 ×2.4' },
        { tag: '03 · 反转收口', title: '划掉旧误区砸出底价', date: '00:35 — 00:42', metric: '转化 +61%' },
      ]).slice(0, 3);

      const fanP = easeOutBack((localT - 0.25) / 0.72);
      const focusP = easeOutExpo((localT - 1.35) / 0.55);
      const accents = [skin.accent2, skin.accent, skin.pos];
      // Draw side cards first, center hero card on top
      const order = [0, 2, 1];
      const cardW = isP ? 480 : 470;
      const cardH = isP ? 560 : 590;

      order.forEach((idx) => {
        const c = cards[idx] || cards[0];
        const offset = idx - 1; // -1, 0, +1
        const tx = isP
          ? W / 2 + offset * 170 * fanP
          : W / 2 + offset * 475 * fanP;
        const ty = isP
          ? 756 + (idx === 1 ? -40 * focusP : idx === 0 ? -150 : 180)
          : 576 + Math.abs(offset) * 32 - (idx === 1 ? 24 * focusP : 0);
        const angle = offset * (isP ? 0.14 : 0.11) * fanP;
        const scale = (idx === 1 ? 1.0 + 0.06 * focusP : 0.94) * clamp01(fanP + 0.15);

        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate(angle);
        ctx.scale(scale, scale);
        ctx.globalAlpha = clamp01(fanP * 1.2);

        // Thick polaroid white/cream frame
        this.drawSoftShadowCard(-cardW / 2, -cardH / 2, cardW, cardH, 16, '#FFFDF9', idx === 1 ? skin.accent : '#D6CFC2', idx === 1 ? 4 : 2);

        // Inner photo plate
        const px = -cardW / 2 + 24, py = -cardH / 2 + 24, pw = cardW - 48, ph = cardH * 0.62;
        const grad = ctx.createLinearGradient(px, py, px + pw, py + ph);
        grad.addColorStop(0, '#0F172A');
        grad.addColorStop(1, '#1E293B');
        this.rr(px, py, pw, ph, 10);
        ctx.fillStyle = grad; ctx.fill();

        // Decorative glow & giant metric inside photo frame
        this.rr(px + 20, py + 20, 180, 36, 8);
        ctx.fillStyle = accents[idx % accents.length]; ctx.fill();
        ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.font = `900 18px ${MONO_FONT}`; ctx.fillStyle = '#07090F';
        ctx.fillText(c.tag || `0${idx + 1}`, px + 32, py + 38, 156);

        ctx.textAlign = 'center';
        ctx.font = `900 62px ${MONO_FONT}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(c.metric || '+38%', 0, py + ph * 0.56, pw - 36);

        ctx.font = `700 20px ${MONO_FONT}`;
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(c.date || '00:00', 0, py + ph - 34, pw - 36);

        // Polaroid bottom caption strip
        ctx.textAlign = 'left';
        ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = '#18181B';
        ctx.fillText(c.title || '', px + 6, py + ph + 64, pw - 12);
        ctx.font = `700 20px ${MONO_FONT}`; ctx.fillStyle = '#71717A';
        ctx.fillText(`FRAME #0${idx + 1} · VERIFIED`, px + 6, py + ph + 114, pw - 12);
        ctx.restore();
      });
      ctx.textAlign = 'left';
    }

    // #46: 博主卡片光标点击关注爆发 (social-follow-card) — D 机位 2.0s
    drawSocialFollowCard(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const cw = isP ? W - 104 : 1180;
      const ch = isP ? 540 : 450;
      const cx = (W - cw) / 2, cy = (H - ch) / 2 - (isP ? 40 : 12);
      const popP = easeOutBack(localT / 0.34);

      const clickT = 1.05;
      const isClicked = localT >= clickT;
      const isPressing = localT >= clickT - 0.1 && localT <= clickT + 0.1;

      ctx.save();
      ctx.translate(W / 2, cy + ch / 2);
      ctx.scale(0.88 + 0.12 * popP, 0.88 + 0.12 * popP);
      ctx.translate(-cw / 2, -ch / 2);
      ctx.globalAlpha = clamp01(popP);

      this.drawSoftShadowCard(0, 0, cw, ch, 30, skin.surface, isClicked ? skin.accent : skin.border, isClicked ? 3.5 : 2.5);

      // Avatar
      ctx.beginPath(); ctx.arc(76, 78, 38, 0, Math.PI * 2);
      ctx.fillStyle = skin.accent; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 30px ${MONO_FONT}`; ctx.fillStyle = skin.accentText;
      ctx.fillText('AG', 76, 79);

      // Author & handle
      ctx.textAlign = 'left';
      ctx.font = `900 32px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      ctx.fillText(d.authorName || 'Agares 实战笔记', 132, 62, cw - 390);
      ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
      ctx.fillText(d.handle || '@junzixie · MIT 开源', 132, 98, cw - 390);

      // Follow button
      const btnW = 190, btnH = 60, btnX = cw - btnW - 42, btnY = 48;
      ctx.save();
      ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
      ctx.scale(isPressing ? 0.9 : 1, isPressing ? 0.9 : 1);
      this.rr(-btnW / 2, -btnH / 2, btnW, btnH, 30);
      ctx.fillStyle = isClicked ? skin.pos : skin.accent; ctx.fill();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 24px ${CN_FONT}`;
      ctx.fillStyle = isClicked ? '#FFFFFF' : skin.accentText;
      ctx.fillText(isClicked ? (d.followAfter || '✓ 已关注') : (d.followBefore || '+ 关注'), 0, 1);
      ctx.restore();

      // Spark burst on follow click
      if (isClicked && localT < clickT + 0.65) {
        const sp = (localT - clickT) / 0.65;
        for (let k = 0; k < 10; k++) {
          const ang = (Math.PI * 2 * k) / 10;
          const dist = 28 + sp * 78;
          ctx.beginPath();
          ctx.arc(btnX + btnW / 2 + Math.cos(ang) * dist, btnY + btnH / 2 + Math.sin(ang) * dist, 5 * (1 - sp), 0, Math.PI * 2);
          ctx.fillStyle = k % 2 === 0 ? skin.hlBg : skin.pos;
          ctx.globalAlpha = (1 - sp) * clamp01(popP);
          ctx.fill();
        }
        ctx.globalAlpha = clamp01(popP);
      }

      // Post body text (2 lines max)
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 ${isP ? 32 : 36}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
      const body = String(d.postText || '把 48 款高密度短视频动效全开源了，不用装软件打开网页直接导 MP4！');
      const cut = isP ? 20 : 28;
      if (body.length > cut) {
        ctx.fillText(body.slice(0, cut), 42, 188, cw - 84);
        ctx.fillText(body.slice(cut), 42, 244, cw - 84);
      } else {
        ctx.fillText(body, 42, 212, cw - 84);
      }

      // Divider & Live Counters
      ctx.fillStyle = skin.border;
      ctx.fillRect(42, ch - 118, cw - 84, 2);

      const surge = easeOutExpo((localT - clickT) / 0.6);
      const likes = Math.round((Number(d.likesCount) || 12840) + surge * 860);
      const marks = Math.round((Number(d.bookmarksCount) || 4620) + surge * 340);

      ctx.font = `900 28px ${MONO_FONT}`;
      ctx.fillStyle = isClicked ? '#F43F5E' : skin.muted;
      ctx.fillText(`♥ ${likes.toLocaleString()}`, 46, ch - 62);
      ctx.fillStyle = isClicked ? skin.accent : skin.muted;
      ctx.fillText(`★ ${marks.toLocaleString()}`, 300, ch - 62);
      ctx.textAlign = 'right';
      ctx.fillStyle = skin.pos;
      ctx.fillText(isClicked ? '▲ 热度飙升中' : 'MIT FREE', cw - 46, ch - 62);

      // Animated vector cursor gliding to Follow button
      const curMove = easeInOut((localT - 0.25) / 0.72);
      const curX = cw * 0.48 + (btnX + btnW * 0.56 - cw * 0.48) * curMove;
      const curY = ch - 30 + (btnY + btnH * 0.62 - (ch - 30)) * curMove;
      this.drawVectorCursor(curX, curY, 1.15, isPressing);

      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #47: 老虎机三列指标高速定格 (slot-machine-metric) — D 机位 2.0s
    drawSlotMachineMetric(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const enterP = easeOutExpo(localT / 0.28);
      ctx.save();
      ctx.globalAlpha = enterP;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'PERFORMANCE SLOT · 三项核心战绩', W / 2, isP ? 280 : 168, W - 120);

      const slots = (Array.isArray(d.slots) && d.slots.length ? d.slots : [
        { label: '动效组件', value: '48 款', sub: 'MIT 免费开源' },
        { label: '导出帧率', value: '60 FPS', sub: '离线硬件加速' },
        { label: '单条成本', value: '¥0.00', sub: '浏览器零安装' },
      ]).slice(0, 3);

      const decoyPool = ['12 款', '24 款', '36 款', '24 FPS', '30 FPS', '¥299', '¥99.0', '99.9%', '10×'];
      const cols = isP ? 1 : 3;
      const gap = 26;
      const boxW = isP ? W - 140 : 476;
      const boxH = isP ? 276 : 470;
      const totalW = cols * boxW + (cols - 1) * gap;
      const startX = (W - totalW) / 2;
      const startY = isP ? 360 : 238;

      slots.forEach((sl, i) => {
        const stopAt = 0.62 + i * 0.34;
        const locked = localT >= stopAt;
        const lockBounce = locked ? easeOutBack((localT - stopAt) / 0.26) : 1;
        const bx = isP ? startX : startX + i * (boxW + gap);
        const by = isP ? startY + i * (boxH + 26) : startY;

        ctx.save();
        ctx.translate(bx + boxW / 2, by + boxH / 2);
        const sc = locked ? (0.94 + 0.06 * lockBounce) : 1;
        ctx.scale(sc, sc);
        ctx.translate(-boxW / 2, -boxH / 2);

        this.drawSoftShadowCard(0, 0, boxW, boxH, 24, skin.surface, locked ? skin.accent : skin.border, locked ? 4 : 2);

        // Top label
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 24px ${CN_FONT}`; ctx.fillStyle = skin.muted;
        ctx.fillText(sl.label || '', boxW / 2, isP ? 46 : 64, boxW - 40);

        // Clipped rolling drum viewport
        const winX = 28, winY = isP ? 82 : 126, winW = boxW - 56, winH = isP ? 116 : 194;
        this.rr(winX, winY, winW, winH, 16);
        ctx.fillStyle = locked ? skin.hlBg : skin.bgAlt; ctx.fill();

        ctx.save();
        this.rr(winX, winY, winW, winH, 16);
        ctx.clip();

        if (!locked) {
          const speed = 18;
          const phase = (localT * speed + i * 2.3);
          const idx0 = Math.floor(phase) % decoyPool.length;
          const frac = phase - Math.floor(phase);
          ctx.font = `900 ${isP ? 64 : 74}px ${MONO_FONT}`;
          ctx.fillStyle = skin.ink;
          ctx.fillText(decoyPool[idx0], boxW / 2, winY + winH / 2 - frac * winH, winW - 24);
          ctx.fillText(decoyPool[(idx0 + 1) % decoyPool.length], boxW / 2, winY + winH / 2 + (1 - frac) * winH, winW - 24);
        } else {
          ctx.font = `900 ${isP ? 68 : 78}px ${MONO_FONT}`;
          ctx.fillStyle = skin.hlText;
          ctx.fillText(sl.value || '', boxW / 2, winY + winH / 2 + 2, winW - 24);
        }
        ctx.restore();

        // Bottom sub caption
        ctx.font = `800 22px ${CN_FONT}`;
        ctx.fillStyle = locked ? skin.accent : skin.muted;
        ctx.fillText(locked ? `✓ ${sl.sub || ''}` : 'ROLLING…', boxW / 2, boxH - (isP ? 38 : 66), boxW - 44);
        ctx.restore();
      });

      ctx.restore();
      ctx.textAlign = 'left';
    }

    // #48: 模拟光标自动点击与快捷键提示 (cursor-click-tour) — B 机位 4.2s
    drawCursorClickTour(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, skin, localT);

      const winW = isP ? W - 92 : 1520;
      const winH = isP ? 940 : 730;
      const wx = (W - winW) / 2, wy = (H - winH) / 2 - (isP ? 46 : 18);
      const enterP = easeOutExpo(localT / 0.36);

      ctx.save();
      ctx.globalAlpha = enterP;
      this.drawSoftShadowCard(wx, wy, winW, winH, 26, skin.surface, skin.border, 2.5);

      // App chrome top bar
      this.rr(wx, wy, winW, 64, 26);
      ctx.fillStyle = skin.surface2; ctx.fill();
      ctx.fillRect(wx, wy + 38, winW, 26);
      ['#EF4444', '#F59E0B', '#22C55E'].forEach((c, i) => {
        ctx.beginPath(); ctx.arc(wx + 34 + i * 26, wy + 32, 8, 0, Math.PI * 2);
        ctx.fillStyle = c; ctx.fill();
      });
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `800 21px ${CN_FONT}`; ctx.fillStyle = skin.muted;
      ctx.fillText(d.windowTitle || 'Agares Motion Studio — 一键出片工作台', wx + 128, wy + 32, winW - 180);

      // App workspace area (user screenshot OR schematic software UI)
      const bodyX = wx + 24, bodyY = wy + 84, bodyW = winW - 48, bodyH = winH - 108;
      const userImg = this.getUploadedImage(d);
      if (userImg) {
        this.drawCoverImage(userImg, bodyX, bodyY, bodyW, bodyH, 16);
      } else {
        this.rr(bodyX, bodyY, bodyW, bodyH, 16);
        ctx.fillStyle = skin.bgAlt; ctx.fill();
        // Schematic sidebar + cards
        const sideW = isP ? 0 : 280;
        if (sideW > 0) {
          this.rr(bodyX + 16, bodyY + 16, sideW, bodyH - 32, 12);
          ctx.fillStyle = skin.surface; ctx.fill();
          for (let r = 0; r < 5; r++) {
            this.rr(bodyX + 32, bodyY + 38 + r * 68, sideW - 32, 46, 10);
            ctx.fillStyle = r === 1 ? skin.accent : skin.bgAlt; ctx.fill();
          }
        }
        const mainX = bodyX + sideW + (sideW ? 32 : 20);
        const mainW = bodyW - sideW - (sideW ? 48 : 40);
        this.rr(mainX, bodyY + 16, mainW, bodyH * 0.56, 14);
        ctx.fillStyle = skin.surface; ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = skin.border; ctx.stroke();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${isP ? 36 : 44}px ${CN_FONT}`; ctx.fillStyle = skin.ink;
        ctx.fillText('实时软件操作演示舞台', mainX + mainW / 2, bodyY + bodyH * 0.28, mainW - 48);
        ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = skin.muted;
        ctx.fillText('AUTO CURSOR PATH · KEYSTROKE HUD', mainX + mainW / 2, bodyY + bodyH * 0.40, mainW - 48);
      }

      // Target action button inside app
      const btnW = isP ? 360 : 390, btnH = 74;
      const btnX = wx + winW - btnW - 56, btnY = wy + winH - btnH - 126;
      const clickAt = 2.05;
      const pressing = localT >= clickAt - 0.1 && localT <= clickAt + 0.14;
      const clicked = localT >= clickAt;

      ctx.save();
      ctx.translate(btnX + btnW / 2, btnY + btnH / 2);
      ctx.scale(pressing ? 0.92 : 1, pressing ? 0.92 : 1);
      this.drawSoftShadowCard(-btnW / 2, -btnH / 2, btnW, btnH, 16, clicked ? skin.pos : skin.accent, '#FFFFFF', 2.5);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 25px ${CN_FONT}`; ctx.fillStyle = clicked ? '#FFFFFF' : skin.accentText;
      ctx.fillText(clicked ? '✓ 导出成功' : (d.clickLabel || '导出 60fps H.264 MP4'), 0, 1, btnW - 36);
      ctx.restore();

      // Click ripple rings
      if (localT >= clickAt && localT <= clickAt + 0.7) {
        const rp = (localT - clickAt) / 0.7;
        ctx.beginPath();
        ctx.arc(btnX + btnW / 2, btnY + btnH / 2, 24 + rp * 95, 0, Math.PI * 2);
        ctx.strokeStyle = skin.pos; ctx.lineWidth = 5 * (1 - rp);
        ctx.globalAlpha = (1 - rp) * 0.85; ctx.stroke();
        ctx.globalAlpha = enterP;
      }

      // Floating 3D mechanical keycap HUD (t = 0.55..1.95)
      const keyP = easeOutBack((localT - 0.55) / 0.35);
      if (keyP > 0.01) {
        const kx = wx + 56, ky = wy + winH - 196;
        const pressedKey = localT >= 0.95 && localT <= 1.28;
        ctx.save();
        ctx.globalAlpha = clamp01(keyP);
        this.drawSoftShadowCard(kx, ky, isP ? 460 : 500, 96, 18, '#0F172A', skin.accent, 2.5);
        // Keycap 1 & Keycap 2
        const drawCap = (x, y, w, lbl) => {
          const dy = pressedKey ? 4 : 0;
          this.rr(x, y + 6, w, 54, 10);
          ctx.fillStyle = '#334155'; ctx.fill();
          this.rr(x, y + dy, w, 54, 10);
          ctx.fillStyle = pressedKey ? skin.hlBg : '#F8FAFC'; ctx.fill();
          ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = '#0F172A';
          ctx.fillText(lbl, x + w / 2, y + dy + 27, w - 12);
        };
        drawCap(kx + 20, ky + 18, 74, d.shortcutKey1 || 'Ctrl');
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = '#94A3B8';
        ctx.fillText('+', kx + 108, ky + 48);
        drawCap(kx + 122, ky + 18, 56, d.shortcutKey2 || 'K');
        ctx.textAlign = 'left';
        ctx.font = `800 23px ${CN_FONT}`; ctx.fillStyle = '#F8FAFC';
        ctx.fillText(d.shortcutDesc || '唤起 48 款动效速搜', kx + 196, ky + 48, (isP ? 460 : 500) - 216);
        ctx.restore();
      }

      // Bottom completion toast
      const toastP = easeOutBack((localT - 2.3) / 0.38);
      if (toastP > 0.01) {
        const ty = wy + winH - 86;
        ctx.save();
        ctx.globalAlpha = clamp01(toastP);
        this.rr(wx + 46, ty, winW - 92, 58, 14);
        ctx.fillStyle = skin.hlBg; ctx.fill();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.font = `900 ${isP ? 24 : 26}px ${CN_FONT}`; ctx.fillStyle = skin.hlText;
        ctx.fillText(d.toastText || '✓ 已完成 1080p 60fps 离线导出 · 耗时 1.8s', W / 2, ty + 29, winW - 130);
        ctx.restore();
      }

      // Smooth curved Bezier cursor path gliding to action button
      const cp = easeInOut((localT - 1.15) / 0.85);
      const x0 = wx + winW * 0.32, y0 = wy + winH * 0.36;
      const x1 = wx + winW * 0.68, y1 = wy + winH * 0.28;
      const x2 = btnX + btnW * 0.54, y2 = btnY + btnH * 0.56;
      const u = 1 - cp;
      const curX = u * u * x0 + 2 * u * cp * x1 + cp * cp * x2;
      const curY = u * u * y0 + 2 * u * cp * y1 + cp * cp * y2;
      this.drawVectorCursor(curX, curY, 1.2, pressing);

      ctx.restore();
      ctx.textAlign = 'left';
    }

    renderScene(item, localT, W, H, skin) {
      const ctx = this.ctx;
      const d = item.data;
      const isP = H > W;
      const outFade = clamp01((item.dur - localT) / 0.16);

      ctx.save();
      ctx.globalAlpha = outFade;

      switch (d.type) {
        case 'hero-wall': this.drawHeroWall(d, localT, W, H, skin, isP); break;
        case 'chapter-slam': this.drawChapterSlam(d, localT, W, H, skin, isP); break;
        case 'grid-matrix': this.drawGridMatrix(d, localT, W, H, skin, isP); break;
        case 'kinetic-counter': this.drawKineticCounter(d, localT, W, H, skin, isP); break;
        case 'cost-formula': this.drawCostFormula(d, localT, W, H, skin, isP); break;
        case 'duel-split': this.drawDuelSplit(d, localT, W, H, skin, isP); break;
        case 'terminal-hud': this.drawTerminalHud(d, localT, W, H, skin, isP); break;
        case 'stamp-checklist': this.drawStampChecklist(d, localT, W, H, skin, isP); break;
        case 'bar-race': this.drawBarRace(d, localT, W, H, skin, isP); break;
        case 'hero-triptych': this.drawHeroTriptych(d, localT, W, H, skin, isP); break;
        case 'node-flow': this.drawNodeFlow(d, localT, W, H, skin, isP); break;
        case 'chat-duel': this.drawChatDuel(d, localT, W, H, skin, isP); break;
        case 'ring-gauge': this.drawRingGauge(d, localT, W, H, skin, isP); break;
        case 'layer-stack': this.drawLayerStack(d, localT, W, H, skin, isP); break;
        case 'hud-callout': this.drawHudCallout(d, localT, W, H, skin, isP); break;
        case 'evidence-highlight': this.drawEvidenceHighlight(d, localT, W, H, skin, isP); break;
        case 'color-wipe': this.drawColorWipe(d, localT, W, H, skin, isP); break;
        case 'quote-impact': this.drawQuoteImpact(d, localT, W, H, skin, isP); break;
        case 'timeline-roadmap': this.drawTimelineRoadmap(d, localT, W, H, skin, isP); break;
        case 'cta-outro': this.drawCtaOutro(d, localT, W, H, skin, isP); break;
        case 'pixel-quest-bar': this.drawPixelQuestBar(d, localT, W, H, skin, isP); break;
        case 'flow-sankey': this.drawFlowSankey(d, localT, W, H, skin, isP); break;
        case 'rank-race-bars': this.drawRankRaceBars(d, localT, W, H, skin, isP); break;
        case 'red-box-magnifier': this.drawRedBoxMagnifier(d, localT, W, H, skin, isP); break;
        case 'vs-clash-cards': this.drawVsClashCards(d, localT, W, H, skin, isP); break;
        case 'error-crash-popup': this.drawErrorCrashPopup(d, localT, W, H, skin, isP); break;
        case 'audit-stamp-card': this.drawAuditStampCard(d, localT, W, H, skin, isP); break;
        case 'perspective-triptych-pro': this.drawPerspectiveTriptychPro(d, localT, W, H, skin, isP); break;
        case 'receipt-verdict': this.drawReceiptVerdict(d, localT, W, H, skin, isP); break;
        case 'price-curve-tiers': this.drawPriceCurveTiers(d, localT, W, H, skin, isP); break;
        case 'revenue-wheels': this.drawRevenueWheels(d, localT, W, H, skin, isP); break;
        case 'breaking-ticker-banner': this.drawBreakingTickerBanner(d, localT, W, H, skin, isP); break;
        case 'tag-cloud-question': this.drawTagCloudQuestion(d, localT, W, H, skin, isP); break;
        case 'skill-badge-pipeline': this.drawSkillBadgePipeline(d, localT, W, H, skin, isP); break;
        case 'kpi-flash-badge': this.drawKpiFlashBadge(d, localT, W, H, skin, isP); break;
        case 'verdict-strike-slam': this.drawVerdictStrikeSlam(d, localT, W, H, skin, isP); break;
        case 'presenter-pip': this.drawPresenterPip(d, localT, W, H, skin, isP); break;
        case 'kinetic-caption-pop': this.drawKineticCaptionPop(d, localT, W, H, skin, isP); break;
        case 'code-diff-morph': this.drawCodeDiffMorph(d, localT, W, H, skin, isP); break;
        case 'search-prompt-send': this.drawSearchPromptSend(d, localT, W, H, skin, isP); break;
        case 'agent-steps-live': this.drawAgentStepsLive(d, localT, W, H, skin, isP); break;
        case 'laptop-phone-showcase': this.drawLaptopPhoneShowcase(d, localT, W, H, skin, isP); break;
        case 'imessage-thread': this.drawImessageThread(d, localT, W, H, skin, isP); break;
        case 'ink-sketch-callout': this.drawInkSketchCallout(d, localT, W, H, skin, isP); break;
        case 'polaroid-fan-stack': this.drawPolaroidFanStack(d, localT, W, H, skin, isP); break;
        case 'social-follow-card': this.drawSocialFollowCard(d, localT, W, H, skin, isP); break;
        case 'slot-machine-metric': this.drawSlotMachineMetric(d, localT, W, H, skin, isP); break;
        case 'cursor-click-tour': this.drawCursorClickTour(d, localT, W, H, skin, isP); break;
        default: this.drawHeroWall(d, localT, W, H, skin, isP); break;
      }

      ctx.restore();
      this.drawSubtitle(d, localT, item.dur, W, H, isP, skin);
      this.drawSafeZoneOverlay(W, H, isP);
    }

    drawScreenStudioFrame(tSec, W, H, skin, isP) {
      const ctx = this.ctx;
      const video = this.screenVideo;
      const cfg = this.screenConfig || {};
      const SZ = global.AgaresScreenZoom;
      if (!video || !SZ) return;

      this.drawGridBg(W, H, skin, tSec);

      const vw = video.videoWidth || 1920;
      const vh = video.videoHeight || 1080;
      const kfs = cfg.keyframes || [];
      const zState = SZ.evaluateScreenZoom(tSec, kfs, this.totalDuration);

      // Trigger real-time Whoosh + Snap when entering a zoom keyframe
      if (!this._isExporting && zState.activeIndex >= 0 && zState.phase === 'enter') {
        const key = `${zState.activeIndex}_${zState.activeKeyframe.time}`;
        if (key !== this._lastZoomKfKey) {
          this._lastZoomKfKey = key;
          this.playSynthSfx('whoosh');
          setTimeout(() => { if (!this._isExporting) this.playSynthSfx('snap'); }, 45);
        }
      } else if (zState.activeIndex < 0) {
        this._lastZoomKfKey = '';
      }

      const vp = SZ.computeClampedViewport(vw, vh, W, H, zState.zoom, zState.focusX, zState.focusY, {
        padRatio: isP ? 0.045 : 0.055,
        padTopRatio: isP ? 0.08 : 0.065,
        padBottomRatio: isP ? 0.21 : 0.125,
      });
      this._lastScreenViewport = vp;

      // Sleek Screen-Studio style rounded window frame with ambient drop shadow
      const rad = 22;
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.52)';
      ctx.shadowBlur = 46;
      ctx.shadowOffsetY = 20;
      this.rr(vp.dx, vp.dy, vp.dw, vp.dh, rad);
      ctx.fillStyle = '#090B10';
      ctx.fill();
      ctx.restore();

      ctx.save();
      this.rr(vp.dx, vp.dy, vp.dw, vp.dh, rad);
      ctx.clip();
      if (video.readyState >= 2) {
        ctx.drawImage(video, vp.sx, vp.sy, vp.sw, vp.sh, vp.dx, vp.dy, vp.dw, vp.dh);
      } else {
        ctx.fillStyle = '#111622';
        ctx.fillRect(vp.dx, vp.dy, vp.dw, vp.dh);
      }
      ctx.restore();

      // Subtle glossy window rim
      ctx.save();
      this.rr(vp.dx, vp.dy, vp.dw, vp.dh, rad);
      ctx.strokeStyle = zState.activeIndex >= 0 ? skin.accent : 'rgba(255,255,255,0.22)';
      ctx.lineWidth = zState.activeIndex >= 0 ? 3.5 : 2;
      ctx.stroke();
      ctx.restore();

      // Subtle zoom pill indicator at top-right of video frame
      if (zState.zoom > 1.03) {
        const badgeText = `ZOOM ${zState.zoom.toFixed(2)}×`;
        ctx.save();
        ctx.font = `800 20px ${MONO_FONT}`;
        const bw = ctx.measureText(badgeText).width + 28;
        const bx = vp.dx + vp.dw - bw - 18;
        const by = vp.dy + 16;
        this.rr(bx, by, bw, 36, 999);
        ctx.fillStyle = 'rgba(7, 9, 15, 0.84)';
        ctx.fill();
        ctx.strokeStyle = skin.accent;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = skin.accent;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(badgeText, bx + bw / 2, by + 19);
        ctx.restore();
      }

      // Mouse click expanding optical ripple rings
      if (cfg.showRipple !== false && zState.rippleProgress >= 0) {
        const rp = zState.rippleProgress;
        const fx = vp.screenFocusX;
        const fy = vp.screenFocusY;
        ctx.save();
        for (let ring = 0; ring < 2; ring++) {
          const rProg = clamp01((rp - ring * 0.16) / 0.84);
          if (rProg <= 0) continue;
          const radius = 14 + rProg * 96;
          ctx.beginPath();
          ctx.arc(fx, fy, radius, 0, Math.PI * 2);
          ctx.strokeStyle = skin.accent;
          ctx.globalAlpha = (1 - rProg) * (ring === 0 ? 0.92 : 0.55);
          ctx.lineWidth = Math.max(2, 7 * (1 - rProg));
          ctx.stroke();
        }
        // Center click pulse dot
        ctx.globalAlpha = clamp01(1 - rp * 0.7);
        ctx.beginPath();
        ctx.arc(fx, fy, 10, 0, Math.PI * 2);
        ctx.fillStyle = skin.accent;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#FFFFFF';
        ctx.stroke();
        ctx.restore();
      }

      // 2.2x Floating Optical Magnifier Lens (circular or rounded)
      if (cfg.showLens !== false && zState.lensOpacity > 0.02 && video.readyState >= 2) {
        const fx = vp.screenFocusX;
        const fy = vp.screenFocusY;
        const isCircle = cfg.lensShape === 'circle';
        const lensW = isP ? (isCircle ? 300 : 380) : (isCircle ? 310 : 420);
        const lensH = isCircle ? lensW : (isP ? 240 : 250);
        const offsetX = fx < W * 0.54 ? 130 : -(lensW + 130);
        const offsetY = fy < H * 0.52 ? 55 : -(lensH + 55);
        const lx = Math.max(36, Math.min(W - lensW - 36, fx + offsetX));
        const ly = Math.max(44, Math.min(H - lensH - 135, fy + offsetY));

        const lensZoom = zState.lensZoom || 2.2;
        const cropW = Math.min(vw, (lensW / vp.dw) * vw / lensZoom);
        const cropH = Math.min(vh, (lensH / vp.dh) * vh / lensZoom);
        const csx = Math.max(0, Math.min(vw - cropW, zState.focusX * vw - cropW / 2));
        const csy = Math.max(0, Math.min(vh - cropH, zState.focusY * vh - cropH / 2));

        ctx.save();
        ctx.globalAlpha = zState.lensOpacity;

        // Target reticle box on video frame
        ctx.strokeStyle = skin.accent;
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.beginPath();
        ctx.arc(fx, fy, 26, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // Leader line from focus reticle to lens border
        const anchorX = lx + lensW / 2;
        const anchorY = ly + lensH / 2;
        ctx.beginPath();
        ctx.moveTo(fx, fy);
        ctx.lineTo(anchorX, anchorY);
        ctx.strokeStyle = skin.accent;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Lens drop shadow + clipped 2.2x optical zoom frame
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.58)';
        ctx.shadowBlur = 34;
        ctx.shadowOffsetY = 14;
        if (isCircle) {
          ctx.beginPath();
          ctx.arc(anchorX, anchorY, lensW / 2, 0, Math.PI * 2);
        } else {
          this.rr(lx, ly, lensW, lensH, 20);
        }
        ctx.fillStyle = '#07090F';
        ctx.fill();
        ctx.restore();

        ctx.save();
        if (isCircle) {
          ctx.beginPath();
          ctx.arc(anchorX, anchorY, lensW / 2, 0, Math.PI * 2);
        } else {
          this.rr(lx, ly, lensW, lensH, 20);
        }
        ctx.clip();
        ctx.drawImage(video, csx, csy, cropW, cropH, lx, ly, lensW, lensH);
        // Subtle optical glass sheen
        const sheen = ctx.createLinearGradient(lx, ly, lx + lensW, ly + lensH);
        sheen.addColorStop(0, 'rgba(255,255,255,0.12)');
        sheen.addColorStop(0.45, 'rgba(255,255,255,0.0)');
        ctx.fillStyle = sheen;
        ctx.fillRect(lx, ly, lensW, lensH);
        ctx.restore();

        // Lens crisp glowing ring
        if (isCircle) {
          ctx.beginPath();
          ctx.arc(anchorX, anchorY, lensW / 2, 0, Math.PI * 2);
        } else {
          this.rr(lx, ly, lensW, lensH, 20);
        }
        ctx.strokeStyle = skin.accent;
        ctx.lineWidth = 4;
        ctx.stroke();

        // Magnifier label pill
        const tag = `${lensZoom.toFixed(1)}× 放大镜`;
        ctx.font = `800 18px ${CN_FONT}`;
        const tw = ctx.measureText(tag).width + 22;
        const tx = anchorX - tw / 2;
        const ty = ly - 16;
        this.rr(tx, ty, tw, 30, 999);
        ctx.fillStyle = skin.accent;
        ctx.fill();
        ctx.fillStyle = skin.accentText;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(tag, anchorX, ty + 15);
        ctx.restore();
      }

      // Draw active subtitle cue (from timeline scenes if synced)
      const subItem = this.timeline.find((s) => tSec >= s.start && tSec < s.end);
      if (subItem && subItem.data && subItem.data.subtitle) {
        this.drawSubtitle(subItem.data, Math.max(0, tSec - subItem.start), subItem.dur, W, H, isP, skin);
      }
      this.drawSafeZoneOverlay(W, H, isP);
    }

    renderAt(tSec) {
      const t = Math.max(0, Math.min(this.totalDuration - 0.001, Number(tSec) || 0));
      const skin = this._resolveSkin(this.project.skin, this.project.accentColor);
      const W = this.canvas.width, H = this.canvas.height;
      this.ctx.clearRect(0, 0, W, H);

      const useGreen = Boolean(this.greenScreenBg && !this.transparentBg);
      if (useGreen) {
        this.ctx.fillStyle = '#00FF00';
        this.ctx.fillRect(0, 0, W, H);
      }

      const prevTrans = this.transparentBg;
      if (useGreen) this.transparentBg = true;
      try {
        if (this.screenVideo && this.screenConfig) {
          this.drawScreenStudioFrame(t, W, H, skin, H > W);
          return;
        }
        const item = this.timeline.find((s) => t >= s.start && t < s.end) || this.timeline[this.timeline.length - 1];
        if (item) {
          const localT = Math.max(0, t - item.start);
          const cueKey = `${item.idx}`;
          if (cueKey !== this.lastCueKey) {
            this.lastCueKey = cueKey;
            const sfxMeta = this._classifySceneSfx(item.data && item.data.type);
            this.playSynthSfx(sfxMeta.entry);
          }
          this.renderScene(item, localT, W, H, skin);
        }
      } finally {
        this.transparentBg = prevTrans;
      }
    }

    _seekVideoFrame(videoEl, tSec) {
      return new Promise((resolve) => {
        if (!videoEl || !Number.isFinite(videoEl.duration)) {
          resolve();
          return;
        }
        const target = Math.max(0, Math.min(Math.max(0, videoEl.duration - 0.01), Number(tSec) || 0));
        if (Math.abs(videoEl.currentTime - target) < 0.004 && videoEl.readyState >= 2) {
          resolve();
          return;
        }
        let settled = false;
        const done = () => {
          if (settled) return;
          settled = true;
          videoEl.removeEventListener('seeked', done);
          resolve();
        };
        videoEl.addEventListener('seeked', done, { once: true });
        setTimeout(done, 180);
        try {
          videoEl.currentTime = target;
        } catch {
          done();
        }
      });
    }

    exportWebM(filenameBase, onStatus) {
      return new Promise((resolve, reject) => {
        if (!this.canvas.captureStream || !global.MediaRecorder) {
          const msg = '当前浏览器不支持 MediaRecorder，请改用新版 Chrome / Edge 导出';
          if (onStatus) onStatus(msg);
          reject(new Error(msg));
          return;
        }
        const candidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
        const mime = candidates.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
        const stream = this.canvas.captureStream(30);
        const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 7_500_000 });
        const chunks = [];
        rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        rec.onstop = () => {
          this._isExporting = false;
          this.renderAt(this.curTime);
          const blob = new Blob(chunks, { type: mime });
          const rawName = (filenameBase || this.project.title || 'agares-motion').replace(/[\\/:*?"<>|]/g, '_');
          const safeName = this.transparentBg && !rawName.endsWith('_alpha') ? `${rawName}_alpha` : rawName;
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${safeName}.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          if (onStatus) {
            onStatus(this.transparentBg
              ? `导出完成：已保存 ${safeName}.webm（含 Alpha 透明通道，可直接拖入剪映叠加）`
              : `导出完成：已保存 ${safeName}.webm`);
          }
          resolve(blob);
        };
        this._isExporting = true;
        this.curTime = 0;
        this.lastCueKey = '';
        this.playing = true;
        this.renderAt(0);
        if (onStatus) {
          onStatus(this.transparentBg
            ? `正在录制透明通道 Alpha WebM（约 ${this.totalDuration.toFixed(1)} 秒，请勿切出页面）...`
            : `正在录制导出（约 ${this.totalDuration.toFixed(1)} 秒，请勿切出页面）...`);
        }
        rec.start();
        setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, Math.ceil(this.totalDuration * 1000) + 120);
      });
    }

    async exportMP4(filenameBase, onStatus, options = {}) {
      const media = global.Mediabunny;
      if (!media || typeof global.VideoEncoder === 'undefined') {
        const msg = '当前浏览器不支持 WebCodecs H.264 编码，请使用新版桌面 Chrome / Edge 导出 MP4（或改用 WebM）';
        if (onStatus) onStatus(msg);
        throw new Error(msg);
      }

      const fps = Number(options.fps) || 30;
      const W = this.canvas.width;
      const H = this.canvas.height;
      const bitrate = H > W ? 5_200_000 : 6_800_000;
      const canAvc = await media.canEncodeVideo('avc', { width: W, height: H, bitrate });
      if (!canAvc) {
        const msg = '当前浏览器无法硬件/软件编码 H.264 MP4，请改用 Chrome / Edge 或导出 WebM';
        if (onStatus) onStatus(msg);
        throw new Error(msg);
      }

      const prevPlaying = this.playing;
      const prevTime = this.curTime;
      const prevTransparent = this.transparentBg;
      const prevGreen = this.greenScreenBg;
      const prevExporting = this._isExporting;
      const prevSfx = this.sfxEnabled;
      const useGreenScreen = Boolean(options.greenScreen);

      this.playing = false;
      this.sfxEnabled = false;
      this._isExporting = true;
      if (useGreenScreen) {
        this.transparentBg = false;
        this.greenScreenBg = true;
      } else if (prevTransparent) {
        this.transparentBg = false;
        this.greenScreenBg = false;
      }

      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const offCtx = off.getContext('2d', { alpha: false });

      const videoSource = new media.CanvasSource(off, { codec: 'avc', bitrate });
      const target = new media.BufferTarget();
      const output = new media.Output({
        format: new media.Mp4OutputFormat({ fastStart: 'in-memory' }),
        target,
      });
      output.addVideoTrack(videoSource, { frameRate: fps });

      let audioSource = null;
      let hasAudio = false;
      let audioLabel = '静音画面';
      let audioNote = '';
      const voiceBuf = options.audioBuffer || null;
      const exportSfxPreset = options.sfxPreset !== undefined ? options.sfxPreset : prevSfx ? (this.sfxPreset || 'subtle') : 'off';
      let mixedAudioBuf = null;
      if (voiceBuf || exportSfxPreset !== 'off') {
        try {
          if (onStatus) onStatus('正在离线合成帧级拟音与音轨...');
          mixedAudioBuf = await this.buildOfflineAudioTrack(voiceBuf, exportSfxPreset);
        } catch {
          mixedAudioBuf = voiceBuf || null;
        }
      }
      if (mixedAudioBuf && typeof global.AudioEncoder !== 'undefined' && media.AudioBufferSource) {
        try {
          const codec = media.getFirstEncodableAudioCodec
            ? await media.getFirstEncodableAudioCodec(['aac', 'opus'], {
                numberOfChannels: mixedAudioBuf.numberOfChannels,
                sampleRate: mixedAudioBuf.sampleRate,
                bitrate: 128_000,
              })
            : ((await media.canEncodeAudio('aac', { numberOfChannels: mixedAudioBuf.numberOfChannels, sampleRate: mixedAudioBuf.sampleRate, bitrate: 128_000 })) ? 'aac' : null);
          if (codec) {
            audioSource = new media.AudioBufferSource({ codec, bitrate: 128_000 });
            output.addAudioTrack(audioSource);
            hasAudio = true;
            if (voiceBuf && exportSfxPreset !== 'off') audioLabel = '配音 + 电影拟音混音';
            else if (voiceBuf) audioLabel = '含配音音轨';
            else audioLabel = exportSfxPreset === 'cinema' ? '含大片电影拟音 SFX' : '含商务克制拟音 SFX';
          } else {
            audioNote = '（当前浏览器不支持 AAC/Opus 音频编码，已导出无声 MP4）';
          }
        } catch {
          audioNote = '（音频编码初始化失败，已自动降级导出无声 MP4）';
        }
      } else if (mixedAudioBuf) {
        audioNote = '（当前浏览器不支持 WebCodecs AudioEncoder，已导出无声 MP4）';
      }

      const totalFrames = Math.max(1, Math.round(this.totalDuration * fps));
      try {
        await this.preloadProjectImages();
        if (onStatus) {
          const alphaTip = prevTransparent ? '（MP4 自动铺回世界观底色；需透明请用 WebM）' : '';
          onStatus(`正在离线编码 H.264 MP4（0% · 共 ${totalFrames} 帧）${alphaTip}...`);
        }
        await output.start();

        if (audioSource && mixedAudioBuf) {
          await audioSource.add(mixedAudioBuf);
          audioSource.close();
        }

        for (let frame = 0; frame < totalFrames; frame++) {
          const tSec = frame / fps;
          if (this.screenVideo) {
            await this._seekVideoFrame(this.screenVideo, tSec);
          }
          this.renderAt(tSec);
          if (useGreenScreen) {
            offCtx.fillStyle = '#00FF00';
            offCtx.fillRect(0, 0, W, H);
          }
          offCtx.drawImage(this.canvas, 0, 0, W, H);
          await videoSource.add(tSec, 1 / fps);
          if ((frame + 1) % 6 === 0 || frame + 1 === totalFrames) {
            const pct = Math.round(((frame + 1) / totalFrames) * 100);
            if (onStatus) {
              const modeTag = useGreenScreen ? '绿幕 H.264 MP4' : 'H.264 MP4';
              onStatus(`正在离线编码 ${modeTag}（${pct}% · ${frame + 1}/${totalFrames} 帧）...`);
            }
            await new Promise((r) => setTimeout(r, 0));
          }
        }
        videoSource.close();
        await output.finalize();

        const blob = new Blob([target.buffer], { type: 'video/mp4' });
        const rawSafe = (filenameBase || this.project.title || 'agares-motion').replace(/[\\/:*?"<>|]/g, '_');
        const safeName = useGreenScreen && !rawSafe.endsWith('_greenscreen') ? `${rawSafe}_greenscreen` : rawSafe;
        const filename = `${safeName}.mp4`;
        if (options.download !== false) {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = filename;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        }
        const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);
        const modeNotice = useGreenScreen
          ? ' · 剪映/CapCut 选「抠像 → 色度抠图」吸取 #00FF00 即可 1 秒零黑底去底'
          : (prevTransparent ? ' · 注：普通 MP4 不含透明通道，需零黑底叠加请用「导出透明 PNG 序列 ZIP」或「导出绿幕 MP4」' : '');
        if (onStatus) {
          onStatus(`导出完成：${filename}（${sizeMB} MB · ${hasAudio ? audioLabel : '静音画面'}）${audioNote}${modeNotice}`);
        }
        return { blob, filename, hasAudio, audioLabel, sfxPreset: exportSfxPreset, greenScreen: useGreenScreen, frames: totalFrames, sizeBytes: blob.size };
      } catch (err) {
        await output.cancel().catch(() => {});
        if (onStatus) onStatus(`MP4 导出失败：${err.message}`);
        throw err;
      } finally {
        this._isExporting = prevExporting;
        this.transparentBg = prevTransparent;
        this.greenScreenBg = prevGreen;
        this.sfxEnabled = prevSfx;
        this.curTime = prevTime;
        this.playing = prevPlaying;
        this.renderAt(prevTime);
      }
    }

    async exportAlphaPngZip(filenameBase, onStatus, options = {}) {
      const ZipStore = global.AgaresZipStore;
      if (!ZipStore || typeof ZipStore.createZipBlob !== 'function') {
        throw new Error('缺少 ZIP 打包模块 assets/zip-store.js');
      }
      const fps = Math.max(10, Math.min(30, Number(options.fps) || 24));
      const totalFrames = Math.max(1, Math.min(450, Math.round(this.totalDuration * fps)));
      const W = this.canvas.width;
      const H = this.canvas.height;

      const prevPlaying = this.playing;
      const prevTime = this.curTime;
      const prevTransparent = this.transparentBg;
      const prevGreen = this.greenScreenBg;
      const prevExporting = this._isExporting;
      const prevSfx = this.sfxEnabled;

      this.playing = false;
      this.sfxEnabled = false;
      this._isExporting = true;
      this.greenScreenBg = false;
      this.transparentBg = true;

      const canvasToPngBytes = (cv) => new Promise((resolve, reject) => {
        if (typeof cv.toBlob === 'function') {
          cv.toBlob(async (blob) => {
            if (!blob) { reject(new Error('PNG 帧编码失败')); return; }
            const arr = await blob.arrayBuffer();
            resolve(new Uint8Array(arr));
          }, 'image/png');
        } else {
          const dataUrl = cv.toDataURL('image/png');
          const b64 = dataUrl.split(',')[1] || '';
          const bin = atob(b64);
          const u8 = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
          resolve(u8);
        }
      });

      const entries = [];
      try {
        await this.preloadProjectImages();
        if (onStatus) onStatus(`正在渲染 32 位透明 PNG 序列（0% · 共 ${totalFrames} 帧 @ ${fps}fps）...`);
        for (let frame = 0; frame < totalFrames; frame++) {
          const tSec = frame / fps;
          if (this.screenVideo) {
            await this._seekVideoFrame(this.screenVideo, tSec);
          }
          this.renderAt(tSec);
          const pngBytes = await canvasToPngBytes(this.canvas);
          entries.push({
            name: `frames/frame_${String(frame + 1).padStart(4, '0')}.png`,
            data: pngBytes,
          });
          if ((frame + 1) % 6 === 0 || frame + 1 === totalFrames) {
            const pct = Math.round(((frame + 1) / totalFrames) * 100);
            if (onStatus) onStatus(`正在打包透明 PNG 序列 ZIP（${pct}% · ${frame + 1}/${totalFrames} 帧）...`);
            await new Promise((r) => setTimeout(r, 0));
          }
        }
        entries.push({
          name: 'README_剪映导入说明.txt',
          data: ZipStore.buildJianyingReadme({
            title: filenameBase || this.project.title || 'Agares_Alpha_Sequence',
            fps,
            totalFrames,
            width: W,
            height: H,
          }),
        });

        const zipBlob = ZipStore.createZipBlob(entries);
        const rawSafe = (filenameBase || this.project.title || 'agares-motion').replace(/[\\/:*?"<>|]/g, '_');
        const filename = `${rawSafe}_alpha_png_seq.zip`;
        if (options.download !== false) {
          const a = document.createElement('a');
          a.href = URL.createObjectURL(zipBlob);
          a.download = filename;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
        }
        const sizeMB = (zipBlob.size / (1024 * 1024)).toFixed(2);
        if (onStatus) {
          onStatus(`导出完成：${filename}（${sizeMB} MB · ${totalFrames} 帧 32位透明 PNG + README_剪映导入说明.txt，剪映/PR/AE 100% 零黑底）`);
        }
        return { blob: zipBlob, filename, frames: totalFrames, fps, sizeBytes: zipBlob.size };
      } finally {
        this._isExporting = prevExporting;
        this.transparentBg = prevTransparent;
        this.greenScreenBg = prevGreen;
        this.sfxEnabled = prevSfx;
        this.curTime = prevTime;
        this.playing = prevPlaying;
        this.renderAt(prevTime);
      }
    }
  }

  global.WarmOrangeEngine = { SKINS, MotionStageEngine };
})(window);

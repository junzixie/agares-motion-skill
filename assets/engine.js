/* Warm Orange Motion Skill — Flagship 60fps Canvas Motion Graphics Engine
 * 20 high-density cinematic components inspired by OrenCut / Keynote / FredTalk.
 * Pure Canvas2D, zero dependencies, deterministic renderAt(tSec) + WebM export.
 */
(function (global) {
  'use strict';

  const CN_FONT = '"PingFang SC", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif';
  const MONO_FONT = 'ui-monospace, Menlo, Consolas, monospace';

  const SKINS = {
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
      name: '暖纸编辑部',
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
      this.ctx = canvas.getContext('2d');
      this.project = { title: '动效预览', aspectRatio: '16:9', skin: 'obsidian-dark', fps: 30, scenes: [] };
      this.timeline = [];
      this.totalDuration = 4.0;
      this.sfxEnabled = false;
      this.showSafeZone = false;
      this._isExporting = false;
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
        { title: '动效预览', aspectRatio: '16:9', skin: 'obsidian-dark', fps: 30, scenes: [] },
        JSON.parse(JSON.stringify(newProj || {}))
      );
      this.rebuildTimeline();
      this.curTime = 0;
      this.lastCueKey = '';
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

    setSafeZone(enabled) {
      this.showSafeZone = !!enabled;
      this.renderAt(this.curTime);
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
        const dur = Math.max(1.5, Number(sc.duration) || 4.0);
        const item = { idx, start: cur, end: cur + dur, dur, data: sc };
        cur += dur;
        return item;
      });
      this.totalDuration = Math.max(1.5, cur);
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

    playSynthSfx(kind) {
      if (!this.sfxEnabled) return;
      try {
        if (!this.audioCtx) this.audioCtx = new (global.AudioContext || global.webkitAudioContext)();
        const now = this.audioCtx.currentTime;
        const osc = this.audioCtx.createOscillator();
        const gain = this.audioCtx.createGain();
        osc.connect(gain);
        gain.connect(this.audioCtx.destination);
        if (kind === 'impact') {
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(115, now);
          osc.frequency.exponentialRampToValueAtTime(38, now + 0.22);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.start(now); osc.stop(now + 0.25);
        } else {
          osc.type = 'sine';
          osc.frequency.setValueAtTime(160, now);
          osc.frequency.exponentialRampToValueAtTime(520, now + 0.14);
          gain.gain.setValueAtTime(0.06, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
          osc.start(now); osc.stop(now + 0.17);
        }
      } catch (e) {}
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
      const ctx = this.ctx;
      ctx.fillStyle = skin.bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle architectural grid
      ctx.save();
      ctx.strokeStyle = skin.isLight ? 'rgba(15,23,42,0.045)' : 'rgba(255,255,255,0.04)';
      ctx.lineWidth = 1;
      const step = 64;
      for (let x = 0; x < W; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      ctx.restore();

      // Soft ambient corner glow (tasteful, not neon slop)
      const g = ctx.createRadialGradient(W * 0.2, H * 0.15, 20, W * 0.2, H * 0.15, W * 0.65);
      g.addColorStop(0, skin.isLight ? 'rgba(37,99,235,0.07)' : 'rgba(255,138,61,0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Top hairline progress
      const prog = clamp01(t / this.totalDuration);
      ctx.fillStyle = skin.isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
      ctx.fillRect(0, 0, W, 6);
      ctx.fillStyle = skin.accent;
      ctx.fillRect(0, 0, W * prog, 6);
    }

    drawSubtitle(sc, localT, dur, W, H, isP) {
      const ctx = this.ctx;
      const sub = String(sc.subtitle || '').trim();
      if (!sub) return;
      const hl = String(sc.subtitleHighlight || '').trim();
      const alpha = clamp01(localT / 0.14) * clamp01((dur - localT) / 0.14);
      const fSize = isP ? 42 : 34;
      const centerX = isP ? W * 0.48 : W * 0.5;
      const y = isP ? H - 270 : H - 68;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${fSize}px ${CN_FONT}`;
      const tw = ctx.measureText(sub).width;
      const padX = 26, padY = 14;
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
          // Mini visual UI inside each background thumbnail
          this.rr(cx + 16, cy + 16, 72, 18, 6);
          ctx.fillStyle = pal[1];
          ctx.fill();
          this.rr(cx + 16, cy + 48, cardW * 0.68, 16, 5);
          ctx.fillStyle = 'rgba(255,255,255,0.22)';
          ctx.fill();
          this.rr(cx + 16, cy + 74, cardW * 0.48, 12, 4);
          ctx.fillStyle = 'rgba(255,255,255,0.12)';
          ctx.fill();
          // Mini bar chart decoration
          for (let b = 0; b < 5; b++) {
            const bh = 18 + ((Math.abs(row + col + b) * 13) % 42);
            this.rr(cx + 16 + b * 24, cy + cardH - 18 - bh, 14, bh, 4);
            ctx.fillStyle = b === 4 ? pal[1] : 'rgba(255,255,255,0.16)';
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // Dark vignette gradient to pop foreground
      const vg = ctx.createLinearGradient(0, 0, W, 0);
      vg.addColorStop(0, 'rgba(8,10,16,0.92)');
      vg.addColorStop(0.58, 'rgba(8,10,16,0.72)');
      vg.addColorStop(1, 'rgba(8,10,16,0.45)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, W, H);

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

      // Left obsidian column + right bright editorial reveal
      const splitX = isP ? W : W * 0.34;
      const splitY = isP ? H * 0.38 : H;

      ctx.fillStyle = '#0A0B0F';
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      if (isP) {
        const ry = splitY + (1 - wipe) * (H - splitY);
        ctx.fillStyle = '#F7F7F5';
        ctx.fillRect(0, ry, W, H - ry);
      } else {
        const rx = splitX + (1 - wipe) * (W - splitX);
        ctx.fillStyle = '#F7F7F5';
        ctx.fillRect(rx, 0, W - rx, H);
      }
      ctx.restore();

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
      ctx.fillStyle = isLight ? '#EEF1F6' : '#0B0E16';
      ctx.fillRect(0, 0, W, H);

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
      const g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#09152E');
      g.addColorStop(0.55, '#1D4ED8');
      g.addColorStop(1, '#38BDF8');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);

      // Diagonal speed stripes
      ctx.save();
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 3;
      for (let i = -H; i < W + H; i += 90) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i - 320, H); ctx.stroke();
      }
      ctx.restore();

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
      ctx.fillStyle = '#F7F8FA';
      ctx.fillRect(0, 0, W, H);
      // Light graph paper
      ctx.strokeStyle = 'rgba(15,23,42,0.06)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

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

      // Left dark red-tinted arena
      ctx.fillStyle = '#141016';
      ctx.fillRect(0, 0, W, H);

      // Right diagonal vibrant split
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
      this.drawGridBg(W, H, SKINS['tech-hud'], localT);

      const cw = isP ? W - 110 : 1480;
      const ch = isP ? 980 : 720;
      const x = (W - cw) / 2, y = (H - ch) / 2 - (isP ? 40 : 20);
      const winP = easeOutExpo(localT / 0.4);

      ctx.save();
      ctx.globalAlpha = winP;
      this.drawSoftShadowCard(x, y + (1 - winP) * 30, cw, ch, 22, '#0B1120', 'rgba(56,189,248,0.4)', 2.5);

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
      this.drawGridBg(W, H, SKINS['obsidian-dark'], localT);

      const hP = easeOutExpo(localT / 0.42);
      ctx.save();
      ctx.globalAlpha = hP;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `800 ${isP ? 28 : 26}px ${MONO_FONT}`;
      ctx.fillStyle = skin.accent;
      ctx.fillText(d.eyebrow || 'AGARES · 3D SHOWCASE', W / 2, isP ? 210 : 96);
      ctx.font = `900 ${isP ? 58 : 64}px ${CN_FONT}`;
      ctx.fillStyle = '#FFFFFF';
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
      // High-contrast clean light blueprint surface
      ctx.fillStyle = '#F6F7FA';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(15,23,42,0.08)';
      for (let x = 36; x < W; x += 36) {
        for (let y = 36; y < H; y += 36) {
          ctx.fillRect(x - 1, y - 1, 2, 2);
        }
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
      this.drawGridBg(W, H, SKINS['obsidian-dark'], localT);

      const prog = easeOutExpo((localT - 0.12) / 1.25);
      const score = Math.round(Number(d.score || 96) * prog);
      const ratio = clamp01((Number(d.score || 96) / 100) * prog);

      const cx = isP ? W * 0.5 : W * 0.34;
      const cy = isP ? H * 0.38 : H * 0.50;
      const R = isP ? 230 : 250;

      // Track ring
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.lineWidth = 34; ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.stroke();

      // Active gradient arc
      ctx.beginPath();
      ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
      ctx.lineWidth = 34; ctx.lineCap = 'round';
      ctx.strokeStyle = skin.accent; ctx.stroke();

      // Center big score
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 150 : 168}px ${MONO_FONT}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(`${score}`, cx, cy - 16);
      ctx.font = `800 32px ${CN_FONT}`;
      ctx.fillStyle = skin.accent;
      ctx.fillText(d.unitLabel || '综合实战评分', cx, cy + 88);
      ctx.restore();

      // Right / Bottom breakdown metrics
      const mx = isP ? 90 : W * 0.58;
      const my = isP ? H * 0.62 : H * 0.28;
      const mw = isP ? W - 180 : W * 0.34;

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 48 : 50}px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.heading || '实测核心指标体检', mx, my, mw);

      const metrics = (d.metrics && d.metrics.length ? d.metrics : [
        { label: '零代码上手速度', val: 98 },
        { label: '画面高级感与安全区', val: 95 },
        { label: '本地导出稳定性', val: 94 },
      ]).slice(0, 3);

      metrics.forEach((m, i) => {
        const mp = easeOutExpo((localT - 0.35 - i * 0.18) / 0.8);
        const ry = my + 100 + i * 125;
        ctx.font = `700 28px ${CN_FONT}`; ctx.fillStyle = '#CBD5E1';
        ctx.fillText(m.label || '', mx, ry);
        ctx.font = `900 28px ${MONO_FONT}`; ctx.fillStyle = skin.accent; ctx.textAlign = 'right';
        ctx.fillText(`${Math.round(Number(m.val || 0) * mp)}%`, mx + mw, ry);
        ctx.textAlign = 'left';
        this.rr(mx, ry + 32, mw, 22, 11);
        ctx.fillStyle = 'rgba(255,255,255,0.10)'; ctx.fill();
        this.rr(mx, ry + 32, Math.max(20, mw * (Number(m.val || 0) / 100) * mp), 22, 11);
        ctx.fillStyle = i === 0 ? skin.accent : '#38BDF8'; ctx.fill();
      });
    }

    // #14: 空间楼层 / 路径逐层高亮定位 (layer-stack)
    drawLayerStack(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, SKINS['gold-keynote'], localT);

      const layers = (d.layers && d.layers.length ? d.layers : [
        { code: 'L4', name: '自动化成片渲染层' },
        { code: 'L3', name: '核心 Skill 规则与分镜层' },
        { code: 'L2', name: '参考样例与素材资产层' },
        { code: 'L1', name: '底层大模型与运行环境' },
      ]).slice(0, 4);
      const focusCode = d.focusCode || 'L3';

      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      ctx.font = `900 ${isP ? 54 : 56}px ${CN_FONT}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(d.heading || '拆穿一个好 Skill 的四层结构', isP ? 80 : 110, isP ? 210 : 108, W - 160);

      // Left isometric stacked slabs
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
        ctx.fillStyle = isFocus ? 'rgba(245,184,61,0.22)' : 'rgba(255,255,255,0.06)';
        ctx.fill();
        ctx.lineWidth = isFocus ? 4 : 1.5;
        ctx.strokeStyle = isFocus ? '#F5B83D' : 'rgba(255,255,255,0.20)';
        ctx.stroke();

        // Layer code badge
        this.rr(lx + 46, ly + 32, 68, 44, 10);
        ctx.fillStyle = isFocus ? '#F5B83D' : 'rgba(255,255,255,0.14)'; ctx.fill();
        ctx.font = `900 24px ${MONO_FONT}`;
        ctx.fillStyle = isFocus ? '#07080B' : '#E2E8F0';
        ctx.textAlign = 'center';
        ctx.fillText(lay.code || '', lx + 80, ly + 54);
        ctx.textAlign = 'left';
        ctx.font = `800 28px ${CN_FONT}`;
        ctx.fillStyle = isFocus ? '#FFFFFF' : '#94A3B8';
        ctx.fillText(lay.name || '', lx + 132, ly + 54, slabW - 175);
        ctx.restore();
      }

      // Callout card connected to focused layer
      const cardP = easeOutBack((localT - 0.72) / 0.45);
      if (cardP > 0.01) {
        const cx = isP ? 80 : W * 0.56;
        const cy = isP ? H * 0.67 : H * 0.34;
        const cw = isP ? W - 160 : 720;
        const ch = isP ? 360 : 390;

        if (!isP) {
          ctx.save();
          ctx.strokeStyle = '#F5B83D'; ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.moveTo(focusAnchor.x - 10, focusAnchor.y);
          ctx.lineTo(cx, cy + ch * 0.35);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = clamp01(cardP);
        this.drawSoftShadowCard(cx, cy, cw, ch, 24, '#16171F', '#F5B83D', 3);
        this.rr(cx + 34, cy + 34, 128, 42, 10);
        ctx.fillStyle = '#F5B83D'; ctx.fill();
        ctx.font = `900 22px ${MONO_FONT}`; ctx.fillStyle = '#07080B'; ctx.textAlign = 'center';
        ctx.fillText(`${focusCode} 核心焦点`, cx + 98, cy + 55);
        ctx.textAlign = 'left';
        ctx.font = `900 42px ${CN_FONT}`; ctx.fillStyle = '#FFFFFF';
        ctx.fillText(d.focusTitle || '决定成片上限的关键一层', cx + 34, cy + 130, cw - 68);
        ctx.font = `600 28px ${CN_FONT}`; ctx.fillStyle = '#CBD5E1';
        ctx.fillText(d.focusDesc || '把所有踩坑规则和排版红线锁死在这一层，换谁来跑都稳。', cx + 34, cy + 210, cw - 68);
        ctx.restore();
      }
    }

    // #15: 全屏界面推镜 + 青色 HUD 指示线标注 (hud-callout)
    drawHudCallout(d, localT, W, H, skin, isP) {
      const ctx = this.ctx;
      this.drawGridBg(W, H, SKINS['tech-hud'], localT);

      const zoom = 1 + 0.08 * easeInOut(localT / 3.8);
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(zoom, zoom);
      ctx.translate(-W / 2, -H / 2);

      // Mock high-craft dark IDE / Studio window
      const mw = isP ? W - 100 : 1540;
      const mh = isP ? 980 : 760;
      const mx = (W - mw) / 2, my = (H - mh) / 2 - 15;
      this.drawSoftShadowCard(mx, my, mw, mh, 20, '#0E1525', 'rgba(148,163,184,0.28)', 2);

      // Top bar
      ctx.fillStyle = '#162036';
      this.rr(mx, my, mw, 56, 20); ctx.fill(); ctx.fillRect(mx, my + 34, mw, 22);
      ctx.font = `700 22px ${MONO_FONT}`; ctx.fillStyle = '#94A3B8'; ctx.textBaseline = 'middle';
      ctx.fillText(d.fileName || 'SKILL.md — Agares Motion Studio', mx + 32, my + 28);

      // Mock code / config rows
      const rows = [
        '01  name: agares-motion-skill',
        '02  engine: deterministic-canvas-60fps',
        '03  aspect_ratio: 16:9 | 9:16',
        '04  safe_zone: auto-avoid-douyin-hud',
        '05  highlight_rule: "只改这一行就能一键换全片风格"',
        '06  export_format: webm / mp4 (-16 LUFS)',
      ];
      const targetRow = 4;
      const rowY0 = my + 125, rowStep = isP ? 112 : 96;
      rows.forEach((ln, i) => {
        const ry = rowY0 + i * rowStep;
        ctx.font = `700 ${isP ? 26 : 30}px ${MONO_FONT}`;
        ctx.fillStyle = i === targetRow ? '#FFFFFF' : '#64748B';
        ctx.fillText(ln, mx + 44, ry, mw - 88);
      });

      // Highlight HUD box around target row
      const hudP = easeOutExpo((localT - 0.35) / 0.45);
      const hx = mx + 28, hy = rowY0 + targetRow * rowStep - 40, hw = mw - 56, hh = 80;
      ctx.save();
      ctx.globalAlpha = hudP;
      this.rr(hx, hy, hw, hh, 12);
      ctx.fillStyle = 'rgba(56,189,248,0.14)'; ctx.fill();
      ctx.lineWidth = 4; ctx.strokeStyle = '#38BDF8'; ctx.stroke();

      // Corner ticks
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(hx - 4, hy - 4, 18, 5);
      ctx.fillRect(hx + hw - 14, hy + hh - 1, 18, 5);

      // HUD Callout Leader Line + Floating Note Card
      const tipX = isP ? mx + 40 : mx + mw - 560;
      const tipY = hy - (isP ? 195 : 175);
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(hx + hw * 0.65, hy);
      ctx.lineTo(hx + hw * 0.65, tipY + 120);
      ctx.lineTo(tipX + 240, tipY + 120);
      ctx.stroke();

      this.drawSoftShadowCard(tipX, tipY, isP ? mw - 80 : 520, 130, 16, '#091224', '#38BDF8', 3);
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

      // Evidence lines with highlighter sweep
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
      // Base dark backdrop before wipe
      ctx.fillStyle = '#090B10';
      ctx.fillRect(0, 0, W, H);

      const wipe1 = easeOutExpo(localT / 0.42);
      const wipe2 = easeOutExpo((localT - 0.14) / 0.48);

      // Diagonal high-saturation wipe bands
      const bandColor1 = skin.accent;
      const bandColor2 = skin.hlBg;
      const slant = isP ? 220 : 340;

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

      // Subtle bold halftone / diagonal speed stripes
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
      ctx.fillText(d.author || '— 10号暖橙极客 · 实测复盘', bx + boxW - padX, by + boxH - 58);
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
        default: this.drawHeroWall(d, localT, W, H, skin, isP); break;
      }

      ctx.restore();
      this.drawSubtitle(d, localT, item.dur, W, H, isP);
      this.drawSafeZoneOverlay(W, H, isP);
    }

    renderAt(tSec) {
      const t = Math.max(0, Math.min(this.totalDuration - 0.001, Number(tSec) || 0));
      const skin = SKINS[this.project.skin] || SKINS['obsidian-dark'];
      const W = this.canvas.width, H = this.canvas.height;
      const item = this.timeline.find((s) => t >= s.start && t < s.end) || this.timeline[this.timeline.length - 1];
      if (item) {
        const localT = Math.max(0, t - item.start);
        const cueKey = `${item.idx}`;
        if (cueKey !== this.lastCueKey) {
          this.lastCueKey = cueKey;
          this.playSynthSfx(item.data.type === 'hero-wall' || item.data.type === 'chapter-slam' ? 'impact' : 'whoosh');
        }
        this.renderScene(item, localT, W, H, skin);
      }
    }

    exportWebM(filenameBase, onStatus) {
      return new Promise((resolve, reject) => {
        if (!this.canvas.captureStream || !global.MediaRecorder) {
          const msg = '当前浏览器不支持 MediaRecorder，请改用新版 Chrome / Edge 导出';
          if (onStatus) onStatus(msg);
          reject(new Error(msg));
          return;
        }
        const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9') ? 'video/webm;codecs=vp9' : 'video/webm';
        const stream = this.canvas.captureStream(30);
        const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 7_500_000 });
        const chunks = [];
        rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
        rec.onstop = () => {
          this._isExporting = false;
          this.renderAt(this.curTime);
          const blob = new Blob(chunks, { type: mime });
          const safeName = (filenameBase || this.project.title || 'warm-orange-motion').replace(/[\\/:*?"<>|]/g, '_');
          const a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = `${safeName}.webm`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 5000);
          if (onStatus) onStatus(`导出完成：已保存 ${safeName}.webm`);
          resolve(blob);
        };
        this._isExporting = true;
        this.curTime = 0;
        this.lastCueKey = '';
        this.playing = true;
        this.renderAt(0);
        if (onStatus) onStatus(`正在录制导出（约 ${this.totalDuration.toFixed(1)} 秒，请勿切出页面）...`);
        rec.start();
        setTimeout(() => { if (rec.state !== 'inactive') rec.stop(); }, Math.ceil(this.totalDuration * 1000) + 120);
      });
    }
  }

  global.WarmOrangeEngine = { SKINS, MotionStageEngine };
})(window);

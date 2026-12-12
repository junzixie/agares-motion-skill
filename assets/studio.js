/* Agares Motion Skill — Studio Interactive Controller (36-Component Motion Library) */
(function (global) {
  'use strict';

  const { MotionStageEngine } = global.WarmOrangeEngine;
  const VoiceBeat = global.AgaresVoiceBeat || null;
  const PresetsLib = global.AgaresPresets || null;
  const ScreenZoom = global.AgaresScreenZoom || null;
  const ShareLink = global.AgaresShareLink || null;
  const ZipStore = global.AgaresZipStore || null;

  let catalog = null;
  let engine = null;
  let mode = 'single'; // 'single' | 'reel' | 'imported'
  let activeCompId = '01';
  let activeAspect = '16:9';
  let activeSkin = 'dark-cinema';
  let activeBrandAccent = '';
  let activePresetId = '';
  let activeSlot = '';
  let activeThemeFilter = '';
  let transparentBg = false;
  let greenScreenBg = false;
  let karaokeMode = 'karaoke'; // 'karaoke' | 'standard' | 'off'
  let screenVideoEl = null;
  let screenVideoUrl = '';
  let screenVideoName = '';
  let screenKeyframes = [];
  let screenLensShape = 'rounded';
  let screenRecorder = null;
  let screenRecStream = null;
  let speechRecognition = null;
  let lastShareSvg = '';
  let compState = {};
  let importedProject = null;
  let activeSceneIdx = 0;
  let uploadedAudioBuffer = null;
  let uploadedAudioEl = null;
  let uploadedAudioName = '';
  let uploadedAudioUrl = '';
  let voiceBeatAnalysis = null;
  let uploadedScreenshotUrl = '';
  let uploadedScreenshotName = '';
  let shotFocusX = 0.46;
  let shotFocusY = 0.40;
  let sfxPreset = 'subtle'; // 'subtle' | 'cinema' | 'off'
  let isExportingVideo = false;
  let lastUndoInputEl = null;
  let lastUndoInputTs = 0;
  const AUTOSAVE_KEY = 'agares_studio_autosave_v5';
  const undoStack = [];
  let autosaveTimer = null;

  const $ = (id) => document.getElementById(id);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function sanitizeHexColor(value) {
    if (typeof value !== 'string') return '';
    const s = value.trim();
    return /^#[0-9a-fA-F]{6}$/.test(s) ? s.toUpperCase() : '';
  }
  function sanitizeImageUrl(url) {
    if (typeof url !== 'string') return '';
    const s = url.trim();
    if (!s) return '';
    if (/^data:image\/(png|jpe?g|webp|gif|bmp);base64,/i.test(s)) return s;
    if (/^(blob:|https?:\/\/)/i.test(s)) return s;
    if (/^[./A-Za-z0-9_-][./A-Za-z0-9_\-%]*\.(png|jpe?g|webp|gif|bmp)(\?.*)?$/i.test(s)) return s;
    return '';
  }

  function updateUndoUI() {
    const btn = $('undoBtn');
    if (btn) btn.disabled = undoStack.length === 0;
  }

  function pushUndo() {
    lastUndoInputEl = null;
    lastUndoInputTs = 0;
    undoStack.push({
      mode,
      activeCompId,
      activeAspect,
      activeSkin,
      activeBrandAccent,
      activePresetId,
      transparentBg,
      greenScreenBg,
      karaokeMode,
      sfxPreset,
      uploadedScreenshotUrl,
      uploadedScreenshotName,
      shotFocusX,
      shotFocusY,
      activeSceneIdx,
      importedProject: importedProject ? clone(importedProject) : null,
      activeCompData: compState[activeCompId] ? clone(compState[activeCompId]) : null,
    });
    if (undoStack.length > 30) undoStack.shift();
    updateUndoUI();
  }

  function pushUndoBurst(el) {
    const now = Date.now();
    if (el !== lastUndoInputEl || (now - lastUndoInputTs) > 900) {
      pushUndo();
    }
    lastUndoInputEl = el;
    lastUndoInputTs = now;
  }

  function scheduleAutosave() {
    clearTimeout(autosaveTimer);
    autosaveTimer = setTimeout(() => {
      const badge = $('autosaveBadge');
      try {
        const payload = {
          v: 5,
          mode,
          activeCompId,
          activeAspect,
          activeSkin,
          activeBrandAccent,
          activePresetId,
          transparentBg,
          greenScreenBg,
          karaokeMode,
          sfxPreset,
          uploadedScreenshotUrl,
          uploadedScreenshotName,
          shotFocusX,
          shotFocusY,
          activeSceneIdx,
          importedProject: importedProject ? clone(importedProject) : null,
          activeCompData: compState[activeCompId] ? clone(compState[activeCompId]) : null,
          savedAt: Date.now(),
        };
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(payload));
        if (badge) {
          badge.textContent = uploadedAudioBuffer
            ? '文字草稿已保存（配音刷新后需重导）'
            : '草稿已自动保存';
        }
      } catch {
        if (badge) badge.textContent = '截图较大未存缓存，请点右下角保存工程 .json';
      }
    }, 240);
  }

  function formatSrtTimestamp(sec) {
    const totalMs = Math.max(0, Math.round(Number(sec || 0) * 1000));
    const hrs = Math.floor(totalMs / 3600000);
    const mins = Math.floor((totalMs % 3600000) / 60000);
    const secs = Math.floor((totalMs % 60000) / 1000);
    const ms = totalMs % 1000;
    const pad2 = (n) => String(n).padStart(2, '0');
    return `${pad2(hrs)}:${pad2(mins)}:${pad2(secs)},${String(ms).padStart(3, '0')}`;
  }

  function exportSrtText() {
    const tl = (engine && engine.timeline && engine.timeline.length) ? engine.timeline : [];
    const lines = [];
    tl.forEach((item, idx) => {
      const sc = item.data || {};
      const compMeta = catalog && catalog.components ? catalog.components.find((c) => c.type === sc.type) : null;
      const text = String(sc.subtitle || sc.headline || sc.title || sc.heading || (compMeta && compMeta.name) || `第 ${idx + 1} 幕`).trim();
      lines.push(String(idx + 1));
      lines.push(`${formatSrtTimestamp(item.start)} --> ${formatSrtTimestamp(item.end)}`);
      lines.push(text);
      lines.push('');
    });
    return lines.join('\n');
  }

  function renderTimelineBar() {
    const barsEl = $('timelineBars');
    const badgeEl = $('tlSceneBadge');
    if (!barsEl || !engine) return;
    const tl = engine.timeline || [];
    const curActiveIdx = (mode === 'imported' || mode === 'reel') ? activeSceneIdx : 0;
    if (badgeEl) {
      badgeEl.textContent = `${Math.min(curActiveIdx + 1, Math.max(1, tl.length))} / ${tl.length} 幕 · ${engine.totalDuration.toFixed(1)}s`;
    }
    const slotColors = { A: '#f97316', B: '#38bdf8', C: '#a78bfa', D: '#34d399' };
    barsEl.innerHTML = '';
    tl.forEach((item, idx) => {
      const sc = item.data || {};
      const compMeta = catalog && catalog.components ? catalog.components.find((c) => c.type === sc.type) : null;
      const slot = (compMeta && compMeta.cameraSlot) || 'C';
      const label = (compMeta && compMeta.name) || sc.type || `第 ${idx + 1} 幕`;
      const blk = document.createElement('div');
      blk.className = 'tl-block' + (idx === curActiveIdx ? ' is-active' : '');
      blk.dataset.sceneIdx = String(idx);
      blk.style.flex = `${Math.max(0.8, item.dur)} 1 0%`;
      blk.style.borderLeftColor = slotColors[slot] || '#60a5fa';
      blk.title = `#${String(idx + 1).padStart(2, '0')} ${label} (${item.start.toFixed(1)}s–${item.end.toFixed(1)}s)`;
      blk.innerHTML = `
        <div class="tl-block-top"><span>#${String(idx + 1).padStart(2, '0')}</span><span>${item.dur.toFixed(1)}s</span></div>
        <div class="tl-block-name">${escapeHtml(label)}</div>
      `;
      blk.onclick = (ev) => {
        ev.stopPropagation();
        if (mode === 'imported' || mode === 'reel') {
          activeSceneIdx = idx;
          renderInspectorForm();
          updateHeader();
          seekToScene(idx);
          renderTimelineBar();
          setStatus(`时间轴已定位第 ${idx + 1} 幕（${label}）`);
        } else {
          engine.curTime = item.start + 0.1;
          engine.renderAt(engine.curTime);
        }
      };
      barsEl.appendChild(blk);
    });
  }

  function setStatus(msg) {
    const el = $('statusMsg');
    if (el) el.textContent = msg;
  }

  async function loadCatalog() {
    if (global.WARM_ORANGE_CATALOG) return clone(global.WARM_ORANGE_CATALOG);
    const res = await fetch('catalog.json');
    return await res.json();
  }

  function getComp(id) {
    return catalog.components.find((c) => c.id === id) || catalog.components[0];
  }

  function applyShotMeta(scenes) {
    return (scenes || []).map((s) => {
      const copy = clone(s);
      if (uploadedScreenshotUrl && !copy.screenshotUrl) copy.screenshotUrl = uploadedScreenshotUrl;
      if (uploadedScreenshotUrl) {
        if (copy.focusX === undefined) copy.focusX = shotFocusX;
        if (copy.focusY === undefined) copy.focusY = shotFocusY;
      }
      return copy;
    });
  }

  function buildCurrentProject() {
    if (mode === 'imported' && importedProject && Array.isArray(importedProject.scenes) && importedProject.scenes.length) {
      return {
        title: importedProject.title || 'agares_imported_scenes',
        aspectRatio: activeAspect,
        skin: activeSkin,
        accentColor: activeBrandAccent,
        transparentBg,
        greenScreenBg,
        karaokeMode,
        screenshotUrl: uploadedScreenshotUrl || sanitizeImageUrl(importedProject.screenshotUrl || ''),
        fps: 30,
        scenes: applyShotMeta(importedProject.scenes),
      };
    }
    if (mode === 'reel') {
      if (!importedProject || !Array.isArray(importedProject.scenes) || !importedProject.scenes.length) {
        const reelIds = ['01', '22', '24', '25', '35'];
        importedProject = {
          title: 'Agares Motion Studio_5幕整片样例',
          aspectRatio: activeAspect,
          skin: activeSkin,
          accentColor: activeBrandAccent,
          transparentBg,
          greenScreenBg,
          karaokeMode,
          fps: 30,
          scenes: reelIds.map((id) => clone(compState[id])),
        };
      }
      return {
        title: importedProject.title || 'Agares Motion Studio_多幕整片',
        aspectRatio: activeAspect,
        skin: activeSkin,
        accentColor: activeBrandAccent,
        transparentBg,
        greenScreenBg,
        karaokeMode,
        screenshotUrl: uploadedScreenshotUrl || sanitizeImageUrl(importedProject.screenshotUrl || ''),
        fps: 30,
        scenes: applyShotMeta(importedProject.scenes),
      };
    }
    const comp = getComp(activeCompId);
    return {
      title: `${comp.id}_${comp.type}`,
      aspectRatio: activeAspect,
      skin: activeSkin,
      accentColor: activeBrandAccent,
      transparentBg,
      greenScreenBg,
      karaokeMode,
      screenshotUrl: uploadedScreenshotUrl || '',
      fps: 30,
      scenes: applyShotMeta([compState[comp.id]]),
    };
  }

  function updateSpecPill() {
    const arDim = activeAspect === '9:16' ? '1080×1920' : '1920×1080';
    const bgTag = transparentBg ? ' · 透明 Alpha' : (greenScreenBg ? ' · 绿幕 #00FF00' : '');
    const screenTag = screenVideoEl ? ' · Screen Studio 录屏' : '';
    $('specPill').textContent = `${activeAspect} · ${arDim} · 30fps · ${engine.totalDuration.toFixed(1)}s${bgTag}${screenTag}`;
  }

  function syncEngine(resetTime = false) {
    const proj = buildCurrentProject();
    const prevT = engine.curTime;
    engine.setProject(proj);
    if (!resetTime && prevT < engine.totalDuration) {
      engine.curTime = prevT;
      engine.renderAt(prevT);
    }
    updateSpecPill();
    renderTimelineBar();
    scheduleAutosave();
  }

  function updateHeader() {
    if (screenVideoEl) {
      $('stageEyebrow').textContent = `网页版 Screen Studio · 已添加 ${screenKeyframes.length} 个推镜放大镜焦点`;
      $('stageTitle').textContent = `${screenVideoName || '本地录屏'}（点击画布添加焦点 · 离线带拟音导出 MP4）`;
      return;
    }
    if (mode === 'imported' && importedProject) {
      const n = (importedProject.scenes || []).length;
      $('stageEyebrow').textContent = `已导入 scenes.json（共 ${n} 幕连播）`;
      $('stageTitle').textContent = importedProject.title || `自定义 ${n} 幕整片项目`;
      return;
    }
    if (mode === 'reel') {
      $('stageEyebrow').textContent = '整片多幕连播模式（5 幕串联）';
      $('stageTitle').textContent = '#01 卡片墙 → #22 桑基流 → #24 红框放大镜 → #25 VS 硬刚 → #35 核爆角标';
      return;
    }
    const comp = getComp(activeCompId);
    $('stageEyebrow').textContent = `组件 #${comp.id} · ${comp.cameraSlot || 'C'} 机位 · ${comp.group}`;
    $('stageTitle').textContent = comp.title;
  }

  function updateModeButtons() {
    $('modeSingleBtn').classList.toggle('active', mode === 'single');
    $('modeReelBtn').classList.toggle('active', mode === 'reel' || mode === 'imported');
  }

  function renderSlotFilterBar() {
    const bar = $('slotFilterBar');
    if (!bar) return;
    bar.innerHTML = '';
    const opts = [
      { id: '', label: '全部' },
      { id: 'A', label: 'A 情绪' },
      { id: 'B', label: 'B 实操' },
      { id: 'C', label: 'C 架构' },
      { id: 'D', label: 'D 插镜' },
    ];
    opts.forEach((op) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'slot-pill' + (activeSlot === op.id ? ' active' : '');
      btn.textContent = op.label;
      btn.onclick = () => {
        activeSlot = op.id;
        renderSlotFilterBar();
        renderCompList();
      };
      bar.appendChild(btn);
    });
  }

  function renderCompList() {
    const q = ($('searchInput').value || '').trim().toLowerCase();
    const grp = $('groupFilter').value;
    const listEl = $('compList');
    listEl.innerHTML = '';

    const filtered = catalog.components.filter((c) => {
      if (activeSlot && c.cameraSlot !== activeSlot) return false;
      if (activeThemeFilter && !(c.recommendedThemes || []).includes(activeThemeFilter)) return false;
      if (grp && c.group !== grp) return false;
      if (!q) return true;
      return `${c.id} ${c.name || ''} ${c.title} ${c.group} ${c.desc} ${c.type} ${c.cameraSlot || ''} ${(c.recommendedThemes || []).join(' ')}`.toLowerCase().includes(q);
    });
    $('compCount').textContent = `${filtered.length} / ${catalog.components.length}`;

    filtered.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comp-item' + (mode === 'single' && c.id === activeCompId ? ' active' : '');
      const slot = c.cameraSlot || 'C';
      btn.innerHTML = `
        <div class="comp-top">
          <div class="comp-badges">
            <span class="comp-id">#${escapeHtml(c.id)}</span>
            <span class="slot-tag slot-${escapeHtml(slot)}">${escapeHtml(slot)} 机位</span>
          </div>
          <span class="comp-group">${escapeHtml(c.group)}</span>
        </div>
        <div class="comp-name">${escapeHtml(c.name || c.title)}</div>
        <div class="comp-desc">${escapeHtml(c.desc)}</div>
      `;
      btn.onclick = () => {
        pushUndo();
        mode = 'single';
        activeCompId = c.id;
        activeSkin = c.defaultSkin || activeSkin;
        updateModeButtons();
        renderCompList();
        renderSkinPicker();
        renderInspectorForm();
        updateHeader();
        syncEngine(true);
        engine.playing = true;
        setStatus(`已切换至组件 #${c.id} · ${c.name || c.title}`);
      };
      listEl.appendChild(btn);
    });
  }

  function renderSkinPicker() {
    const wrap = $('skinPicker');
    wrap.innerHTML = '';

    const renderGroup = (title, items) => {
      if (!items.length) return;
      const lbl = document.createElement('div');
      lbl.className = 'skin-section-label';
      lbl.textContent = title;
      wrap.appendChild(lbl);

      const grid = document.createElement('div');
      grid.className = 'skin-grid';
      items.forEach((sk) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'skin-chip' + (sk.id === activeSkin ? ' active' : '');
        const sw2 = sk.swatch2 ? `<span class="swatch" style="background:${escapeHtml(sk.swatch2)}"></span>` : '';
        btn.innerHTML = `<span class="swatch-pair"><span class="swatch" style="background:${escapeHtml(sk.swatch)}"></span>${sw2}</span><span>${escapeHtml(sk.name)}</span>`;
        btn.onclick = () => {
          pushUndo();
          activeSkin = sk.id;
          renderSkinPicker();
          engine.setSkin(sk.id);
          scheduleAutosave();
          setStatus(`已切换视觉世界观：${sk.name}`);
        };
        grid.appendChild(btn);
      });
      wrap.appendChild(grid);
    };

    const worldviews = catalog.skins.filter((s) => s.worldview);
    const classics = catalog.skins.filter((s) => !s.worldview);
    renderGroup('4 套视觉世界观（全库一键切换）', worldviews);
    renderGroup('兼容经典皮肤', classics);
  }

  function makeField(label, inputEl) {
    const div = document.createElement('div');
    div.className = 'field';
    const lbl = document.createElement('label');
    lbl.textContent = label;
    div.appendChild(lbl);
    div.appendChild(inputEl);
    return div;
  }

  function bindText(obj, key, isArea = false) {
    const el = document.createElement(isArea ? 'textarea' : 'input');
    if (!isArea) el.type = 'text';
    else el.rows = 3;
    el.value = obj[key] ?? '';
    el.oninput = () => { pushUndoBurst(el); obj[key] = el.value; syncEngine(false); };
    return el;
  }

  function bindNumber(obj, key, min = 0, max = 999999, step = 1) {
    const el = document.createElement('input');
    el.type = 'number';
    el.min = min; el.max = max; el.step = step;
    el.value = obj[key] ?? 0;
    el.oninput = () => { pushUndoBurst(el); obj[key] = Number(el.value); syncEngine(false); };
    return el;
  }

  function bindLinesArray(obj, key, maxCount = 9) {
    const el = document.createElement('textarea');
    el.rows = Math.min(5, maxCount);
    el.value = (obj[key] || []).join('\n');
    el.oninput = () => {
      pushUndoBurst(el);
      obj[key] = el.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, maxCount);
      syncEngine(false);
    };
    return el;
  }

  function seekToScene(idx) {
    if (!importedProject || !Array.isArray(importedProject.scenes)) return;
    let startT = 0;
    for (let i = 0; i < idx && i < importedProject.scenes.length; i++) {
      startT += Number(importedProject.scenes[i].duration || 4);
    }
    engine.curTime = Math.min(startT + 0.35, Math.max(0, engine.totalDuration - 0.05));
    engine.renderAt(engine.curTime);
  }

  function renderInspectorForm() {
    const box = $('dynamicForm');
    box.innerHTML = '';
    let d = null;

    if (mode === 'imported' || mode === 'reel') {
      if (!importedProject || !Array.isArray(importedProject.scenes) || !importedProject.scenes.length) {
        const reelIds = ['01', '22', '24', '25', '35'];
        importedProject = {
          title: 'Agares Motion Studio_5幕整片样例',
          aspectRatio: activeAspect,
          skin: activeSkin,
          transparentBg,
          fps: 30,
          scenes: reelIds.map((id) => clone(compState[id])),
        };
      }
      const scenes = importedProject.scenes;
      if (activeSceneIdx >= scenes.length) activeSceneIdx = Math.max(0, scenes.length - 1);

      const headerCard = document.createElement('div');
      headerCard.className = 'list-row';
      headerCard.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><strong style="color:#f4f6fa">多幕时间轴（共 ${scenes.length} 幕 · 点击逐幕精修）</strong><span style="font-size:11px;color:#ff8a3d">正在编辑 #${String(activeSceneIdx + 1).padStart(2, '0')}</span></div>`;

      const list = document.createElement('div');
      list.className = 'imported-list';
      list.style.marginTop = '8px';
      scenes.forEach((sc, idx) => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'imported-pill' + (idx === activeSceneIdx ? ' is-selected' : '');
        row.style.width = '100%';
        row.style.cursor = 'pointer';
        row.style.textAlign = 'left';
        const compMeta = catalog.components.find((c) => c.type === sc.type);
        const label = compMeta ? `${compMeta.name}` : (sc.type || 'unknown');
        row.innerHTML = `<span>#${String(idx + 1).padStart(2, '0')} · ${escapeHtml(label)}</span><span>${Number(sc.duration || 4).toFixed(1)}s</span>`;
        row.onclick = () => {
          activeSceneIdx = idx;
          renderInspectorForm();
          updateHeader();
          seekToScene(idx);
          setStatus(`正在编辑第 ${idx + 1} 幕（${label}），修改即时生效`);
        };
        list.appendChild(row);
      });
      headerCard.appendChild(list);

      const ops = document.createElement('div');
      ops.className = 'scene-ops-grid';
      const addBtn = document.createElement('button');
      addBtn.type = 'button'; addBtn.className = 'btn-secondary'; addBtn.textContent = '+ 加一幕';
      addBtn.onclick = () => {
        pushUndo();
        const nextComp = catalog.components[(scenes.length * 3) % catalog.components.length];
        scenes.splice(activeSceneIdx + 1, 0, clone(nextComp.defaultData));
        activeSceneIdx = activeSceneIdx + 1;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
        setStatus(`已新增第 ${activeSceneIdx + 1} 幕（${nextComp.name}）`);
      };
      const splitBtn = document.createElement('button');
      splitBtn.type = 'button'; splitBtn.className = 'btn-secondary'; splitBtn.textContent = '✂️ 拆本幕';
      splitBtn.disabled = Number(scenes[activeSceneIdx].duration || 4) < 1.6;
      splitBtn.onclick = () => {
        if (!VoiceBeat) return;
        const res = VoiceBeat.splitSceneAt(scenes, activeSceneIdx, 0.5, catalog.components);
        if (!res) {
          setStatus('当前幕时长不足 1.6 秒，无法继续拆分');
          return;
        }
        pushUndo();
        importedProject.scenes = res.scenes;
        activeSceneIdx = res.activeIndex;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
        setStatus(`已将原幕一分为二（总时长锁定不变，当前共 ${importedProject.scenes.length} 幕）`);
      };
      const mergeBtn = document.createElement('button');
      mergeBtn.type = 'button'; mergeBtn.className = 'btn-secondary';
      const mergeDir = activeSceneIdx < scenes.length - 1 ? 'next' : 'prev';
      mergeBtn.textContent = mergeDir === 'next' ? '⇄ 并入下幕' : '⇄ 并入上幕';
      mergeBtn.disabled = scenes.length <= 1;
      mergeBtn.onclick = () => {
        if (!VoiceBeat || scenes.length <= 1) return;
        const res = VoiceBeat.mergeAdjacentScenes(scenes, activeSceneIdx, mergeDir);
        if (!res) return;
        pushUndo();
        importedProject.scenes = res.scenes;
        activeSceneIdx = res.activeIndex;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
        setStatus(`已合并相邻两幕并保持音画总时长不变（剩余 ${importedProject.scenes.length} 幕）`);
      };
      const upBtn = document.createElement('button');
      upBtn.type = 'button'; upBtn.className = 'btn-secondary'; upBtn.textContent = '↑ 上移';
      upBtn.disabled = activeSceneIdx === 0;
      upBtn.onclick = () => {
        if (activeSceneIdx <= 0) return;
        pushUndo();
        const tmp = scenes[activeSceneIdx - 1];
        scenes[activeSceneIdx - 1] = scenes[activeSceneIdx];
        scenes[activeSceneIdx] = tmp;
        activeSceneIdx -= 1;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
      };
      const downBtn = document.createElement('button');
      downBtn.type = 'button'; downBtn.className = 'btn-secondary'; downBtn.textContent = '↓ 下移';
      downBtn.disabled = activeSceneIdx >= scenes.length - 1;
      downBtn.onclick = () => {
        if (activeSceneIdx >= scenes.length - 1) return;
        pushUndo();
        const tmp = scenes[activeSceneIdx + 1];
        scenes[activeSceneIdx + 1] = scenes[activeSceneIdx];
        scenes[activeSceneIdx] = tmp;
        activeSceneIdx += 1;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
      };
      const delBtn = document.createElement('button');
      delBtn.type = 'button'; delBtn.className = 'btn-secondary'; delBtn.textContent = '删本幕';
      delBtn.disabled = scenes.length <= 1;
      delBtn.onclick = () => {
        if (scenes.length <= 1) return;
        pushUndo();
        scenes.splice(activeSceneIdx, 1);
        activeSceneIdx = Math.max(0, activeSceneIdx - 1);
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
        setStatus(`已删除该幕，当前剩余 ${scenes.length} 幕`);
      };
      ops.appendChild(addBtn); ops.appendChild(splitBtn); ops.appendChild(mergeBtn);
      ops.appendChild(upBtn); ops.appendChild(downBtn); ops.appendChild(delBtn);
      headerCard.appendChild(ops);
      box.appendChild(headerCard);

      // Component switcher for current scene (preserves subtitle & duration!)
      const curScene = scenes[activeSceneIdx];
      const swSel = document.createElement('select');
      swSel.setAttribute('aria-label', '切换本幕动效组件');
      catalog.components.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `#${c.id} [${c.cameraSlot}] ${c.name}`;
        if (c.type === curScene.type) opt.selected = true;
        swSel.appendChild(opt);
      });
      swSel.onchange = () => {
        pushUndo();
        const nextComp = getComp(swSel.value);
        const replacement = clone(nextComp.defaultData);
        if (curScene.subtitle) replacement.subtitle = curScene.subtitle;
        if (curScene.subtitleHighlight) replacement.subtitleHighlight = curScene.subtitleHighlight;
        if (curScene.duration) replacement.duration = curScene.duration;
        scenes[activeSceneIdx] = replacement;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
        setStatus(`第 ${activeSceneIdx + 1} 幕已切换为 #${nextComp.id} ${nextComp.name}（保留原字幕与时长）`);
      };
      box.appendChild(makeField(`第 ${activeSceneIdx + 1} 幕动效类型（原地换镜不丢字幕）`, swSel));

      d = scenes[activeSceneIdx];
    } else {
      const comp = getComp(activeCompId);
      d = compState[comp.id];
    }

    if (d.type === 'hero-wall') {
      box.appendChild(makeField('左上角标', bindText(d, 'badge')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('主爆发数字', bindNumber(d, 'bigNumber', 1, 999999)));
      r1.appendChild(makeField('数字单位', bindText(d, 'bigUnit')));
      box.appendChild(r1);
      box.appendChild(makeField('紫色高亮战绩条', bindText(d, 'metricLine')));
      box.appendChild(makeField('底部小字说明', bindText(d, 'sub')));
      box.appendChild(makeField('右侧图表标题', bindText(d, 'chartTitle')));
      const r2 = document.createElement('div'); r2.className = 'grid-2';
      r2.appendChild(makeField('指标 1（总播放）', bindText(d, 'kpi1')));
      r2.appendChild(makeField('指标 2（新增赞藏）', bindText(d, 'kpi2')));
      box.appendChild(r2);
    } else if (d.type === 'chapter-slam') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('巨型章节号', bindText(d, 'chapterNo')));
      r1.appendChild(makeField('章节副标', bindText(d, 'partLabel')));
      box.appendChild(r1);
      box.appendChild(makeField('右侧主标题', bindText(d, 'title')));
      box.appendChild(makeField('一句话说明', bindText(d, 'desc')));
      box.appendChild(makeField('底部黑底标签（每行 1 个，最多 3 个）', bindLinesArray(d, 'tags', 3)));
    } else if (d.type === 'grid-matrix') {
      box.appendChild(makeField('顶部标题', bindText(d, 'heading')));
      box.appendChild(makeField('焦点主推序号（0~8）', bindNumber(d, 'focusIndex', 0, 8, 1)));
      box.appendChild(makeField('9 张卡片名称（每行 1 个）', bindLinesArray(d, 'cards', 9)));
    } else if (d.type === 'kinetic-counter') {
      box.appendChild(makeField('顶部眉标', bindText(d, 'eyebrow')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('目标数字', bindNumber(d, 'target', 0, 999999)));
      r1.appendChild(makeField('单位（如 % / 万 / +）', bindText(d, 'unit')));
      box.appendChild(r1);
      box.appendChild(makeField('倾斜荧光黄签文案', bindText(d, 'caption')));
    } else if (d.type === 'cost-formula') {
      box.appendChild(makeField('顶部黑胶囊文案', bindText(d, 'topPill')));
      box.appendChild(makeField('被红线划掉的旧成本', bindText(d, 'oldCost')));
      box.appendChild(makeField('中央巨型底价', bindText(d, 'heroPrice')));
      box.appendChild(makeField('成本拆解公式', bindText(d, 'formula')));
      box.appendChild(makeField('底部紫标结论', bindText(d, 'punch')));
    } else if (d.type === 'duel-split') {
      box.appendChild(makeField('左侧（翻车）主标题', bindText(d, 'leftTitle')));
      box.appendChild(makeField('左侧痛点（每行 1 条，最多 3 条）', bindLinesArray(d, 'leftItems', 3)));
      box.appendChild(makeField('右侧（推荐）主标题', bindText(d, 'rightTitle')));
      box.appendChild(makeField('右侧优势（每行 1 条，最多 3 条）', bindLinesArray(d, 'rightItems', 3)));
    } else if (d.type === 'terminal-hud') {
      box.appendChild(makeField('终端窗口标题', bindText(d, 'winTitle')));
      box.appendChild(makeField('终端输出行（每行 1 条，最多 6 行）', bindLinesArray(d, 'lines', 6)));
      box.appendChild(makeField('右下角绿灯印章', bindText(d, 'stamp')));
    } else if (d.type === 'stamp-checklist') {
      box.appendChild(makeField('顶部标题', bindText(d, 'heading')));
      const editor = document.createElement('div');
      editor.className = 'list-editor';
      (d.items || []).forEach((it, idx) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const tIn = document.createElement('input'); tIn.type = 'text'; tIn.value = it.title || ''; tIn.placeholder = `步骤 ${idx + 1}`;
        tIn.oninput = () => { it.title = tIn.value; syncEngine(false); };
        const dIn = document.createElement('input'); dIn.type = 'text'; dIn.value = it.desc || ''; dIn.placeholder = '说明';
        dIn.oninput = () => { it.desc = dIn.value; syncEngine(false); };
        card.appendChild(tIn); card.appendChild(dIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('打勾条目', editor));
      box.appendChild(makeField('红色盖印文案', bindText(d, 'seal')));
    } else if (d.type === 'bar-race') {
      box.appendChild(makeField('顶部标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.bars || []).forEach((b) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const lIn = document.createElement('input'); lIn.type = 'text'; lIn.value = b.label || '';
        lIn.oninput = () => { b.label = lIn.value; syncEngine(false); };
        const row2 = document.createElement('div'); row2.className = 'list-row-inline';
        const vIn = document.createElement('input'); vIn.type = 'number'; vIn.value = b.value || 0;
        vIn.oninput = () => { b.value = Number(vIn.value); syncEngine(false); };
        const uIn = document.createElement('input'); uIn.type = 'text'; uIn.style.width = '68px'; uIn.value = b.unit || '';
        uIn.oninput = () => { b.unit = uIn.value; syncEngine(false); };
        const hSel = document.createElement('select'); hSel.style.width = '78px';
        hSel.innerHTML = '<option value="true">冠军</option><option value="false">常规</option>';
        hSel.value = String(Boolean(b.highlight));
        hSel.onchange = () => { b.highlight = hSel.value === 'true'; syncEngine(false); };
        row2.appendChild(vIn); row2.appendChild(uIn); row2.appendChild(hSel);
        card.appendChild(lIn); card.appendChild(row2);
        editor.appendChild(card);
      });
      box.appendChild(makeField('柱状图数据', editor));
    } else if (d.type === 'hero-triptych') {
      box.appendChild(makeField('顶部英文眉标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('主标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.panels || []).forEach((p, idx) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const r1 = document.createElement('div'); r1.className = 'list-row-inline';
        const tagIn = document.createElement('input'); tagIn.type = 'text'; tagIn.style.width = '92px'; tagIn.value = p.tag || '';
        tagIn.oninput = () => { p.tag = tagIn.value; syncEngine(false); };
        const statIn = document.createElement('input'); statIn.type = 'text'; statIn.value = p.stat || '';
        statIn.oninput = () => { p.stat = statIn.value; syncEngine(false); };
        r1.appendChild(tagIn); r1.appendChild(statIn);
        const tIn = document.createElement('input'); tIn.type = 'text'; tIn.value = p.title || ''; tIn.placeholder = `第 ${idx + 1} 屏标题`;
        tIn.oninput = () => { p.title = tIn.value; syncEngine(false); };
        card.appendChild(r1); card.appendChild(tIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('三联屏内容（左 / 中 / 右）', editor));
    } else if (d.type === 'node-flow') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('架构总标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.nodes || []).forEach((n, idx) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const tIn = document.createElement('input'); tIn.type = 'text'; tIn.value = n.title || ''; tIn.placeholder = `节点 ${idx + 1} 标题`;
        tIn.oninput = () => { n.title = tIn.value; syncEngine(false); };
        const dIn = document.createElement('input'); dIn.type = 'text'; dIn.value = n.desc || ''; dIn.placeholder = '一句话说明';
        dIn.oninput = () => { n.desc = dIn.value; syncEngine(false); };
        card.appendChild(tIn); card.appendChild(dIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('4 个流程节点', editor));
    } else if (d.type === 'chat-duel') {
      box.appendChild(makeField('顶部标题', bindText(d, 'heading')));
      box.appendChild(makeField('左屏标题（翻车）', bindText(d, 'leftTitle')));
      box.appendChild(makeField('左屏用户提问', bindText(d, 'leftUser')));
      box.appendChild(makeField('左屏 AI 回复（可换行）', bindText(d, 'leftReply', true)));
      box.appendChild(makeField('左屏红色结论标', bindText(d, 'leftBadge')));
      box.appendChild(makeField('右屏标题（套 Skill）', bindText(d, 'rightTitle')));
      box.appendChild(makeField('右屏用户提问', bindText(d, 'rightUser')));
      box.appendChild(makeField('右屏 AI 回复（可换行）', bindText(d, 'rightReply', true)));
      box.appendChild(makeField('右屏绿色结论标', bindText(d, 'rightBadge')));
    } else if (d.type === 'ring-gauge') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('总评分（0~100）', bindNumber(d, 'score', 0, 100, 1)));
      r1.appendChild(makeField('圆环内说明', bindText(d, 'unitLabel')));
      box.appendChild(r1);
      box.appendChild(makeField('右侧指标标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.metrics || []).forEach((m) => {
        const card = document.createElement('div'); card.className = 'list-row-inline';
        const lIn = document.createElement('input'); lIn.type = 'text'; lIn.value = m.label || '';
        lIn.oninput = () => { m.label = lIn.value; syncEngine(false); };
        const vIn = document.createElement('input'); vIn.type = 'number'; vIn.style.width = '78px'; vIn.min = 0; vIn.max = 100; vIn.value = m.val || 0;
        vIn.oninput = () => { m.val = Number(vIn.value); syncEngine(false); };
        card.appendChild(lIn); card.appendChild(vIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('细分维度评分（%）', editor));
    } else if (d.type === 'layer-stack') {
      box.appendChild(makeField('顶部总标题', bindText(d, 'heading')));
      box.appendChild(makeField('高亮楼层代码（如 L3）', bindText(d, 'focusCode')));
      box.appendChild(makeField('焦点卡主标题', bindText(d, 'focusTitle')));
      box.appendChild(makeField('焦点卡说明', bindText(d, 'focusDesc', true)));
    } else if (d.type === 'hud-callout') {
      box.appendChild(makeField('模拟窗口标题', bindText(d, 'fileName')));
      box.appendChild(makeField('HUD 顶部角标', bindText(d, 'hudTag')));
      box.appendChild(makeField('HUD 悬浮标注文案', bindText(d, 'calloutText')));
    } else if (d.type === 'evidence-highlight') {
      box.appendChild(makeField('来源网址 / 文档出处', bindText(d, 'source')));
      box.appendChild(makeField('页面 / 公告主标题', bindText(d, 'docTitle')));
      box.appendChild(makeField('证据要点（每行 1 条，最多 4 条）', bindLinesArray(d, 'lines', 4)));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('荧光笔高亮行（0 起）', bindNumber(d, 'highlightIndex', 0, 3, 1)));
      r1.appendChild(makeField('右下角核验印章', bindText(d, 'stamp')));
      box.appendChild(r1);
    } else if (d.type === 'color-wipe') {
      box.appendChild(makeField('顶部短标（Kicker）', bindText(d, 'kicker')));
      box.appendChild(makeField('巨字核心标题', bindText(d, 'headline')));
      box.appendChild(makeField('副标题说明', bindText(d, 'sub')));
      box.appendChild(makeField('底部节奏微标', bindText(d, 'tag')));
    } else if (d.type === 'quote-impact') {
      box.appendChild(makeField('顶部标签', bindText(d, 'eyebrow')));
      box.appendChild(makeField('金句第一行', bindText(d, 'line1')));
      box.appendChild(makeField('金句第二行', bindText(d, 'line2')));
      box.appendChild(makeField('荧光反白核心词', bindText(d, 'highlightWord')));
      box.appendChild(makeField('底部署名 / 出处', bindText(d, 'author')));
    } else if (d.type === 'timeline-roadmap') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('路线图总标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.steps || []).forEach((st, idx) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const r1 = document.createElement('div'); r1.className = 'list-row-inline';
        const tmIn = document.createElement('input'); tmIn.type = 'text'; tmIn.style.width = '92px'; tmIn.value = st.time || ''; tmIn.placeholder = `阶段 ${idx + 1}`;
        tmIn.oninput = () => { st.time = tmIn.value; syncEngine(false); };
        const tIn = document.createElement('input'); tIn.type = 'text'; tIn.value = st.title || ''; tIn.placeholder = '里程碑标题';
        tIn.oninput = () => { st.title = tIn.value; syncEngine(false); };
        r1.appendChild(tmIn); r1.appendChild(tIn);
        const dIn = document.createElement('input'); dIn.type = 'text'; dIn.value = st.desc || ''; dIn.placeholder = '一句话说明';
        dIn.oninput = () => { st.desc = dIn.value; syncEngine(false); };
        card.appendChild(r1); card.appendChild(dIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('4 个演进节点', editor));
    } else if (d.type === 'cta-outro') {
      box.appendChild(makeField('顶部胶囊标', bindText(d, 'badge')));
      box.appendChild(makeField('收尾主标题', bindText(d, 'title')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('引导提示词', bindText(d, 'keywordLabel')));
      r1.appendChild(makeField('评论区关键词', bindText(d, 'keyword')));
      box.appendChild(r1);
      box.appendChild(makeField('资料亮点清单（最多 3 条）', bindLinesArray(d, 'perks', 3)));
      box.appendChild(makeField('底部开源/获取地址', bindText(d, 'repoUrl')));
    } else if (d.type === 'pixel-quest-bar') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('主标题', bindText(d, 'heading')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('已通关序号（0~3）', bindNumber(d, 'activeStage', 0, 3, 1)));
      r1.appendChild(makeField('右上角总 XP', bindText(d, 'totalXp')));
      box.appendChild(r1);
      box.appendChild(makeField('通关徽章文案', bindText(d, 'clearBadge')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.stages || []).forEach((st, idx) => {
        const card = document.createElement('div'); card.className = 'list-row-inline';
        const lIn = document.createElement('input'); lIn.type = 'text'; lIn.value = st.label || ''; lIn.placeholder = `关卡 ${idx + 1}`;
        lIn.oninput = () => { st.label = lIn.value; syncEngine(false); };
        const xIn = document.createElement('input'); xIn.type = 'text'; xIn.style.width = '104px'; xIn.value = st.xp || '';
        xIn.oninput = () => { st.xp = xIn.value; syncEngine(false); };
        card.appendChild(lIn); card.appendChild(xIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('4 关节点', editor));
    } else if (d.type === 'flow-sankey') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('流向总标题', bindText(d, 'heading')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('左侧源头标签', bindText(d, 'sourceLabel')));
      r1.appendChild(makeField('源头数值', bindText(d, 'sourceValue')));
      box.appendChild(r1);
      box.appendChild(makeField('中央调度枢纽名', bindText(d, 'hubLabel')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.targets || []).forEach((tg) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const lIn = document.createElement('input'); lIn.type = 'text'; lIn.value = tg.label || '';
        lIn.oninput = () => { tg.label = lIn.value; syncEngine(false); };
        const row2 = document.createElement('div'); row2.className = 'list-row-inline';
        const vIn = document.createElement('input'); vIn.type = 'text'; vIn.value = tg.value || '';
        vIn.oninput = () => { tg.value = vIn.value; syncEngine(false); };
        const pIn = document.createElement('input'); pIn.type = 'number'; pIn.style.width = '76px'; pIn.min = 1; pIn.max = 100; pIn.value = tg.pct || 0;
        pIn.oninput = () => { tg.pct = Number(pIn.value); syncEngine(false); };
        row2.appendChild(vIn); row2.appendChild(pIn);
        card.appendChild(lIn); card.appendChild(row2);
        editor.appendChild(card);
      });
      box.appendChild(makeField('3 条分流终点（数值 / 占比%）', editor));
    } else if (d.type === 'rank-race-bars') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('排行榜总标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.entries || []).forEach((ent) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const nIn = document.createElement('input'); nIn.type = 'text'; nIn.value = ent.name || '';
        nIn.oninput = () => { ent.name = nIn.value; syncEngine(false); };
        const row2 = document.createElement('div'); row2.className = 'list-row-inline';
        const sIn = document.createElement('input'); sIn.type = 'number'; sIn.value = ent.score || 0;
        sIn.oninput = () => { ent.score = Number(sIn.value); syncEngine(false); };
        const dIn = document.createElement('input'); dIn.type = 'text'; dIn.style.width = '88px'; dIn.value = ent.delta || '';
        dIn.oninput = () => { ent.delta = dIn.value; syncEngine(false); };
        row2.appendChild(sIn); row2.appendChild(dIn);
        card.appendChild(nIn); card.appendChild(row2);
        editor.appendChild(card);
      });
      box.appendChild(makeField('5 条赛跑数据（分值 / 增幅）', editor));
    } else if (d.type === 'red-box-magnifier') {
      box.appendChild(makeField('顶部来源路径', bindText(d, 'sourceUrl')));
      box.appendChild(makeField('界面主标题', bindText(d, 'docTitle')));
      box.appendChild(makeField('代码 / 原文行（最多 4 行）', bindLinesArray(d, 'snippetLines', 4)));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('红框锁定行（0~3）', bindNumber(d, 'focusLineIndex', 0, 3, 1)));
      r1.appendChild(makeField('放大镜角标', bindText(d, 'lensTag')));
      box.appendChild(r1);
      box.appendChild(makeField('放大镜重点说明', bindText(d, 'lensNote')));
    } else if (d.type === 'vs-clash-cards') {
      box.appendChild(makeField('顶部对决总标题', bindText(d, 'heading')));
      box.appendChild(makeField('左卡角标', bindText(d, 'leftBadge')));
      box.appendChild(makeField('左卡标题', bindText(d, 'leftTitle')));
      box.appendChild(makeField('左卡痛点（每行 1 条，最多 3 条）', bindLinesArray(d, 'leftPoints', 3)));
      box.appendChild(makeField('左卡红裁决条', bindText(d, 'leftVerdict')));
      box.appendChild(makeField('右卡角标', bindText(d, 'rightBadge')));
      box.appendChild(makeField('右卡标题', bindText(d, 'rightTitle')));
      box.appendChild(makeField('右卡优势（每行 1 条，最多 3 条）', bindLinesArray(d, 'rightPoints', 3)));
      box.appendChild(makeField('右卡绿裁决条', bindText(d, 'rightVerdict')));
    } else if (d.type === 'error-crash-popup') {
      box.appendChild(makeField('错误码', bindText(d, 'errorCode')));
      box.appendChild(makeField('报错弹窗标题', bindText(d, 'popupTitle')));
      box.appendChild(makeField('翻车详情说明', bindText(d, 'errorDetail')));
      box.appendChild(makeField('日志输出行（最多 3 行）', bindLinesArray(d, 'stackLines', 3)));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('底部修复提示', bindText(d, 'fixHint')));
      r1.appendChild(makeField('修复按钮文字', bindText(d, 'actionLabel')));
      box.appendChild(r1);
    } else if (d.type === 'audit-stamp-card') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('单号编号', bindText(d, 'docNo')));
      r1.appendChild(makeField('朱红印章文字', bindText(d, 'sealText')));
      box.appendChild(r1);
      box.appendChild(makeField('核验单主标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.checks || []).forEach((ck) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const lIn = document.createElement('input'); lIn.type = 'text'; lIn.value = ck.label || '';
        lIn.oninput = () => { ck.label = lIn.value; syncEngine(false); };
        const nIn = document.createElement('input'); nIn.type = 'text'; nIn.value = ck.note || '';
        nIn.oninput = () => { ck.note = nIn.value; syncEngine(false); };
        card.appendChild(lIn); card.appendChild(nIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('4 项打勾检查条目', editor));
      box.appendChild(makeField('底部落款', bindText(d, 'footerNote')));
    } else if (d.type === 'perspective-triptych-pro') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('主视觉总标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.screens || []).forEach((sc, idx) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const r1 = document.createElement('div'); r1.className = 'list-row-inline';
        const bIn = document.createElement('input'); bIn.type = 'text'; bIn.style.width = '112px'; bIn.value = sc.badge || '';
        bIn.oninput = () => { sc.badge = bIn.value; syncEngine(false); };
        const mIn = document.createElement('input'); mIn.type = 'text'; mIn.value = sc.metric || '';
        mIn.oninput = () => { sc.metric = mIn.value; syncEngine(false); };
        r1.appendChild(bIn); r1.appendChild(mIn);
        const tIn = document.createElement('input'); tIn.type = 'text'; tIn.value = sc.title || ''; tIn.placeholder = `屏幕 ${idx + 1} 标题`;
        tIn.oninput = () => { sc.title = tIn.value; syncEngine(false); };
        const dIn = document.createElement('input'); dIn.type = 'text'; dIn.value = sc.desc || '';
        dIn.oninput = () => { sc.desc = dIn.value; syncEngine(false); };
        card.appendChild(r1); card.appendChild(tIn); card.appendChild(dIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('三联屏内容（左 / 中 / 右）', editor));
    } else if (d.type === 'receipt-verdict') {
      box.appendChild(makeField('小票抬头名', bindText(d, 'storeName')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.items || []).forEach((it) => {
        const card = document.createElement('div'); card.className = 'list-row-inline';
        const nIn = document.createElement('input'); nIn.type = 'text'; nIn.value = it.name || '';
        nIn.oninput = () => { it.name = nIn.value; syncEngine(false); };
        const pIn = document.createElement('input'); pIn.type = 'text'; pIn.style.width = '96px'; pIn.value = it.price || '';
        pIn.oninput = () => { it.price = pIn.value; syncEngine(false); };
        card.appendChild(nIn); card.appendChild(pIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('小票账单明细', editor));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('旧总计标签', bindText(d, 'totalLabel')));
      r1.appendChild(makeField('旧总计金额', bindText(d, 'totalValue')));
      box.appendChild(r1);
      const r2 = document.createElement('div'); r2.className = 'grid-2';
      r2.appendChild(makeField('右侧巨字结论', bindText(d, 'verdictTitle')));
      r2.appendChild(makeField('结论角标', bindText(d, 'verdictTag')));
      box.appendChild(r2);
      box.appendChild(makeField('结论说明', bindText(d, 'verdictSub')));
    } else if (d.type === 'price-curve-tiers') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('主标题', bindText(d, 'heading')));
      box.appendChild(makeField('高亮档位序号（0~3）', bindNumber(d, 'highlightTier', 0, 3, 1)));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.tiers || []).forEach((tr) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const r1 = document.createElement('div'); r1.className = 'list-row-inline';
        const lIn = document.createElement('input'); lIn.type = 'text'; lIn.value = tr.label || '';
        lIn.oninput = () => { tr.label = lIn.value; syncEngine(false); };
        const pIn = document.createElement('input'); pIn.type = 'text'; pIn.style.width = '86px'; pIn.value = tr.price || '';
        pIn.oninput = () => { tr.price = pIn.value; syncEngine(false); };
        r1.appendChild(lIn); r1.appendChild(pIn);
        const nIn = document.createElement('input'); nIn.type = 'text'; nIn.value = tr.note || '';
        nIn.oninput = () => { tr.note = nIn.value; syncEngine(false); };
        card.appendChild(r1); card.appendChild(nIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('4 档曲线节点', editor));
    } else if (d.type === 'revenue-wheels') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('前缀符号', bindText(d, 'prefix')));
      r1.appendChild(makeField('滚轮目标数字', bindNumber(d, 'targetNumber', 0, 9999999, 1)));
      box.appendChild(r1);
      const r2 = document.createElement('div'); r2.className = 'grid-2';
      r2.appendChild(makeField('右侧单位胶囊', bindText(d, 'unit')));
      r2.appendChild(makeField('底部说明', bindText(d, 'caption')));
      box.appendChild(r2);
    } else if (d.type === 'breaking-ticker-banner') {
      box.appendChild(makeField('左上角 LIVE 标签', bindText(d, 'liveTag')));
      box.appendChild(makeField('快讯主标题', bindText(d, 'headline')));
      box.appendChild(makeField('底部滚动副标', bindText(d, 'subTicker')));
    } else if (d.type === 'tag-cloud-question') {
      box.appendChild(makeField('外围痛点标签（最多 8 个）', bindLinesArray(d, 'tags', 8)));
      box.appendChild(makeField('中央悬念主提问', bindText(d, 'questionTitle')));
      box.appendChild(makeField('提问副标题', bindText(d, 'questionSub')));
    } else if (d.type === 'skill-badge-pipeline') {
      box.appendChild(makeField('顶部品牌标识', bindText(d, 'brandName')));
      box.appendChild(makeField('名牌大标题', bindText(d, 'skillTitle')));
      box.appendChild(makeField('6 枚工序胶囊（每行 1 个）', bindLinesArray(d, 'steps', 6)));
    } else if (d.type === 'kpi-flash-badge') {
      box.appendChild(makeField('左上角标', bindText(d, 'kicker')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('核心数值', bindText(d, 'valueText')));
      r1.appendChild(makeField('数值说明', bindText(d, 'label')));
      box.appendChild(r1);
      box.appendChild(makeField('底部高亮增幅条', bindText(d, 'deltaTag')));
    } else if (d.type === 'verdict-strike-slam') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('误区角标', bindText(d, 'mythLabel')));
      r1.appendChild(makeField('反杀角标', bindText(d, 'truthBadge')));
      box.appendChild(r1);
      box.appendChild(makeField('被划掉的旧误区', bindText(d, 'mythText')));
      box.appendChild(makeField('高饱和反杀真结论', bindText(d, 'truthText')));
    } else if (d.type === 'presenter-pip') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('主讲人署名', bindText(d, 'speakerName')));
      r1.appendChild(makeField('角标标签', bindText(d, 'roleBadge')));
      box.appendChild(r1);
      const r2 = document.createElement('div'); r2.className = 'grid-2';
      r2.appendChild(makeField('头像字母缩写', bindText(d, 'avatarLabel')));
      r2.appendChild(makeField('核心主标题', bindText(d, 'headline')));
      box.appendChild(r2);
      box.appendChild(makeField('左侧要点（每行 1 条，最多 4 条）', bindLinesArray(d, 'points', 4)));
    } else if (d.type === 'kinetic-caption-pop') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('顶部标签', bindText(d, 'kicker')));
      r1.appendChild(makeField('常亮关键词', bindText(d, 'highlightWord')));
      box.appendChild(r1);
      box.appendChild(makeField('逐拍弹跳词组（每行 1 词，最多 9 词）', bindLinesArray(d, 'words', 9)));
      box.appendChild(makeField('底部小注', bindText(d, 'footnote')));
    } else if (d.type === 'code-diff-morph') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('代码文件名', bindText(d, 'fileName')));
      r1.appendChild(makeField('右上角标', bindText(d, 'badge')));
      box.appendChild(r1);
      box.appendChild(makeField('旧代码（红删行，每行 1 条）', bindLinesArray(d, 'oldLines', 4)));
      box.appendChild(makeField('新代码（绿增行，每行 1 条）', bindLinesArray(d, 'newLines', 4)));
      box.appendChild(makeField('底部结论胶囊', bindText(d, 'summaryPill')));
    } else if (d.type === 'search-prompt-send') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('顶部角标', bindText(d, 'engineBadge')));
      r1.appendChild(makeField('发送按钮文案', bindText(d, 'sendLabel')));
      box.appendChild(r1);
      box.appendChild(makeField('打字机输入提示词', bindText(d, 'promptText')));
      box.appendChild(makeField('流式输出结论（每行 1 条）', bindLinesArray(d, 'answers', 4)));
    } else if (d.type === 'agent-steps-live') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('流水线标题', bindText(d, 'agentTitle')));
      r1.appendChild(makeField('完成态角标', bindText(d, 'statusTag')));
      box.appendChild(r1);
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.steps || []).forEach((st) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const rTop = document.createElement('div'); rTop.className = 'list-row-inline';
        const tIn = document.createElement('input'); tIn.type = 'text'; tIn.value = st.tool || '';
        tIn.oninput = () => { st.tool = tIn.value; syncEngine(false); };
        const mIn = document.createElement('input'); mIn.type = 'text'; mIn.style.width = '84px'; mIn.value = st.ms || '';
        mIn.oninput = () => { st.ms = mIn.value; syncEngine(false); };
        rTop.appendChild(tIn); rTop.appendChild(mIn);
        const dIn = document.createElement('input'); dIn.type = 'text'; dIn.value = st.desc || '';
        dIn.oninput = () => { st.desc = dIn.value; syncEngine(false); };
        card.appendChild(rTop); card.appendChild(dIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('Agent 执行步骤（4 步）', editor));
    } else if (d.type === 'laptop-phone-showcase') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('主标题', bindText(d, 'title')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('笔记本画面签', bindText(d, 'desktopTag')));
      r1.appendChild(makeField('手机画面签', bindText(d, 'mobileTag')));
      box.appendChild(r1);
      box.appendChild(makeField('底部卖点胶囊（每行 1 个）', bindLinesArray(d, 'pills', 3)));
    } else if (d.type === 'imessage-thread') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('联系人昵称', bindText(d, 'contactName')));
      r1.appendChild(makeField('输入态提示', bindText(d, 'statusText')));
      box.appendChild(r1);
      box.appendChild(makeField('对方第 1 条消息', bindText(d, 'msg1')));
      box.appendChild(makeField('我方回复消息', bindText(d, 'msg2')));
      box.appendChild(makeField('对方反转过稿消息', bindText(d, 'msg3')));
      box.appendChild(makeField('底部战绩横幅', bindText(d, 'reactionBadge')));
    } else if (d.type === 'ink-sketch-callout') {
      box.appendChild(makeField('文档页眉标题', bindText(d, 'docTitle')));
      box.appendChild(makeField('上文背景句', bindText(d, 'bodyLine1')));
      box.appendChild(makeField('红圈 + 荧光笔核心金句', bindText(d, 'keyPhrase')));
      box.appendChild(makeField('下文补充句', bindText(d, 'bodyLine2')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('贴纸印章', bindText(d, 'stickerText')));
      r1.appendChild(makeField('箭头批注', bindText(d, 'arrowNote')));
      box.appendChild(r1);
    } else if (d.type === 'polaroid-fan-stack') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      box.appendChild(makeField('主标题', bindText(d, 'heading')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.cards || []).forEach((c) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const rTop = document.createElement('div'); rTop.className = 'list-row-inline';
        const gIn = document.createElement('input'); gIn.type = 'text'; gIn.value = c.tag || '';
        gIn.oninput = () => { c.tag = gIn.value; syncEngine(false); };
        const mIn = document.createElement('input'); mIn.type = 'text'; mIn.style.width = '110px'; mIn.value = c.metric || '';
        mIn.oninput = () => { c.metric = mIn.value; syncEngine(false); };
        rTop.appendChild(gIn); rTop.appendChild(mIn);
        const tIn = document.createElement('input'); tIn.type = 'text'; tIn.value = c.title || '';
        tIn.oninput = () => { c.title = tIn.value; syncEngine(false); };
        card.appendChild(rTop); card.appendChild(tIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('3 张拍立得切片', editor));
    } else if (d.type === 'social-follow-card') {
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('博主名称', bindText(d, 'authorName')));
      r1.appendChild(makeField('账号 Handle', bindText(d, 'handle')));
      box.appendChild(r1);
      box.appendChild(makeField('推文正文', bindText(d, 'postText')));
      const r2 = document.createElement('div'); r2.className = 'grid-2';
      r2.appendChild(makeField('点击前按钮', bindText(d, 'followBefore')));
      r2.appendChild(makeField('点击后按钮', bindText(d, 'followAfter')));
      box.appendChild(r2);
      const r3 = document.createElement('div'); r3.className = 'grid-2';
      r3.appendChild(makeField('初始点赞数', bindNumber(d, 'likesCount', 0, 9999999, 10)));
      r3.appendChild(makeField('初始收藏数', bindNumber(d, 'bookmarksCount', 0, 9999999, 10)));
      box.appendChild(r3);
    } else if (d.type === 'slot-machine-metric') {
      box.appendChild(makeField('顶部英文标', bindText(d, 'eyebrow')));
      const editor = document.createElement('div'); editor.className = 'list-editor';
      (d.slots || []).forEach((sl) => {
        const card = document.createElement('div'); card.className = 'list-row';
        const rTop = document.createElement('div'); rTop.className = 'list-row-inline';
        const lIn = document.createElement('input'); lIn.type = 'text'; lIn.value = sl.label || '';
        lIn.oninput = () => { sl.label = lIn.value; syncEngine(false); };
        const vIn = document.createElement('input'); vIn.type = 'text'; vIn.style.width = '110px'; vIn.value = sl.value || '';
        vIn.oninput = () => { sl.value = vIn.value; syncEngine(false); };
        rTop.appendChild(lIn); rTop.appendChild(vIn);
        const sIn = document.createElement('input'); sIn.type = 'text'; sIn.value = sl.sub || '';
        sIn.oninput = () => { sl.sub = sIn.value; syncEngine(false); };
        card.appendChild(rTop); card.appendChild(sIn);
        editor.appendChild(card);
      });
      box.appendChild(makeField('3 列老虎机战绩槽', editor));
    } else if (d.type === 'cursor-click-tour') {
      box.appendChild(makeField('窗口标题', bindText(d, 'windowTitle')));
      const r1 = document.createElement('div'); r1.className = 'grid-2';
      r1.appendChild(makeField('快捷键 1', bindText(d, 'shortcutKey1')));
      r1.appendChild(makeField('快捷键 2', bindText(d, 'shortcutKey2')));
      box.appendChild(r1);
      const r2 = document.createElement('div'); r2.className = 'grid-2';
      r2.appendChild(makeField('快捷键说明', bindText(d, 'shortcutDesc')));
      r2.appendChild(makeField('点击目标按钮文案', bindText(d, 'clickLabel')));
      box.appendChild(r2);
      box.appendChild(makeField('底部完成提示条', bindText(d, 'toastText')));
    }

    box.appendChild(makeField('底部短字幕（去标点，空格断句）', bindText(d, 'subtitle')));
    const rSub = document.createElement('div'); rSub.className = 'grid-2';
    rSub.appendChild(makeField('字幕黄字高亮词', bindText(d, 'subtitleHighlight')));
    rSub.appendChild(makeField('镜头时长（秒）', bindNumber(d, 'duration', 0.8, 12, 0.1)));
    box.appendChild(rSub);
  }

  async function copyText(str, okMsg) {
    try {
      await navigator.clipboard.writeText(str);
      setStatus(okMsg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = str; document.body.appendChild(ta); ta.select();
      document.execCommand('copy'); ta.remove();
      setStatus(okMsg);
    }
  }

  async function init() {
    catalog = await loadCatalog();
    catalog.components.forEach((c) => { compState[c.id] = clone(c.defaultData); });

    const groups = [...new Set(catalog.components.map((c) => c.group))];
    groups.forEach((g) => {
      const o = document.createElement('option'); o.value = g; o.textContent = g;
      $('groupFilter').appendChild(o);
    });
    if ($('themeFilter') && Array.isArray(catalog.themes)) {
      catalog.themes.forEach((th) => {
        const o = document.createElement('option'); o.value = th.id; o.textContent = th.name;
        $('themeFilter').appendChild(o);
      });
    }

    const params = new URLSearchParams(location.search);
    if (params.get('id') && compState[params.get('id')]) activeCompId = params.get('id');
    if (params.get('ar') === '9:16' || params.get('ar') === '16:9') activeAspect = params.get('ar');
    if (params.get('skin') && catalog.skins.some((s) => s.id === params.get('skin'))) activeSkin = params.get('skin');
    else activeSkin = getComp(activeCompId).defaultSkin || 'dark-cinema';
    if (params.get('transparent') === '1' || params.get('transparent') === 'true') transparentBg = true;

    $('arSelect').value = activeAspect;

    engine = new MotionStageEngine($('stage'));
    const transparentBtn = $('transparentBtn');
    const greenScreenBtn = $('greenScreenBtn');
    const karaokeBtn = $('karaokeBtn');

    const syncKaraokeUI = () => {
      engine.setKaraokeMode(karaokeMode);
      if (karaokeBtn) {
        const map = { karaoke: '🎤 字幕：逐词', standard: '🎤 字幕：标准', off: '🎤 字幕：关' };
        karaokeBtn.textContent = map[karaokeMode] || '🎤 字幕：逐词';
        karaokeBtn.classList.toggle('is-on', karaokeMode !== 'off');
      }
    };

    const syncGreenScreenUI = () => {
      engine.setGreenScreenBg(greenScreenBg);
      $('stage').classList.toggle('is-greenscreen', greenScreenBg);
      if (greenScreenBtn) {
        greenScreenBtn.textContent = greenScreenBg ? '🟩 绿幕：开' : '🟩 绿幕：关';
        greenScreenBtn.classList.toggle('is-on', greenScreenBg);
      }
      updateSpecPill();
    };

    const syncTransparentUI = () => {
      if (transparentBg && greenScreenBg) {
        greenScreenBg = false;
        $('stage').classList.remove('is-greenscreen');
        if (greenScreenBtn) {
          greenScreenBtn.textContent = '🟩 绿幕：关';
          greenScreenBtn.classList.remove('is-on');
        }
      }
      engine.setTransparentBg(transparentBg);
      $('stage').classList.toggle('is-transparent', transparentBg);
      if (transparentBtn) {
        transparentBtn.textContent = transparentBg ? '🏁 透明底：开' : '🏁 透明底：关';
        transparentBtn.classList.toggle('is-on', transparentBg);
      }
      const expWebmBtn = $('exportBtn');
      if (expWebmBtn) {
        expWebmBtn.textContent = transparentBg ? '导出透明 WebM (Alpha)' : '导出透明 WebM';
      }
      updateSpecPill();
    };

    renderSlotFilterBar();
    renderCompList();
    renderSkinPicker();
    renderInspectorForm();
    updateHeader();
    syncEngine(true);
    syncTransparentUI();
    syncGreenScreenUI();
    syncKaraokeUI();

    function renderPresetBar() {
      const bar = $('presetBar');
      if (!bar || !PresetsLib || !Array.isArray(PresetsLib.TOPIC_PRESETS)) return;
      bar.innerHTML = '';
      PresetsLib.TOPIC_PRESETS.forEach((preset) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'preset-chip' + (activePresetId === preset.id ? ' active' : '');
        btn.textContent = preset.label;
        btn.title = preset.desc;
        btn.onclick = () => applyTopicPreset(preset.id);
        bar.appendChild(btn);
      });
    }

    function applyTopicPreset(presetId) {
      if (!PresetsLib) return false;
      const preset = PresetsLib.getPresetById(presetId);
      if (!preset || !preset.project) return false;
      pushUndo();
      activePresetId = preset.id;
      const proj = clone(preset.project);
      if (proj.sfxPreset) {
        sfxPreset = proj.sfxPreset;
        syncSfxUI();
      }
      importScenesJson(proj);
      renderPresetBar();
      engine.curTime = 0;
      engine.lastCueKey = '';
      engine.playing = true;
      if ($('playBtn')) $('playBtn').textContent = '⏸ 暂停';
      setStatus(`已载入一键预设「${preset.label}」（${proj.scenes.length} 幕连播 + 电影拟音，右侧可直接改字换品牌色）`);
      return true;
    }

    function renderBrandAccentUI() {
      const picker = $('brandAccentPicker');
      const bar = $('brandSwatchBar');
      const resetBtn = $('resetBrandAccentBtn');
      const currentSkinObj = catalog && catalog.skins ? catalog.skins.find((s) => s.id === activeSkin) : null;
      const fallbackHex = (currentSkinObj && sanitizeHexColor(currentSkinObj.swatch)) || '#FF8A3D';
      if (picker) picker.value = activeBrandAccent || fallbackHex;
      if (resetBtn) resetBtn.disabled = !activeBrandAccent;
      if (!bar || !PresetsLib || !Array.isArray(PresetsLib.BRAND_ACCENT_SWATCHES)) return;
      bar.innerHTML = '';
      PresetsLib.BRAND_ACCENT_SWATCHES.forEach((sw) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'brand-swatch-btn' + (activeBrandAccent === sw.hex.toUpperCase() ? ' active' : '');
        btn.style.background = sw.hex;
        btn.title = `品牌主题色：${sw.name} (${sw.hex})`;
        btn.setAttribute('aria-label', `品牌主题色 ${sw.name}`);
        btn.onclick = () => setBrandAccent(sw.hex);
        bar.appendChild(btn);
      });
    }

    function setBrandAccent(hexColor, recordUndo = true) {
      const clean = sanitizeHexColor(hexColor);
      if (recordUndo) pushUndo();
      activeBrandAccent = clean;
      if (importedProject) importedProject.accentColor = clean;
      if (engine && typeof engine.setBrandAccent === 'function') {
        engine.setBrandAccent(clean);
      }
      renderBrandAccentUI();
      scheduleAutosave();
      setStatus(clean ? `已套用品牌主题色 ${clean}（实时覆盖全片高亮与标签色）` : '已恢复当前视觉世界观默认配色');
      return clean;
    }

    if ($('brandAccentPicker')) {
      $('brandAccentPicker').oninput = (e) => setBrandAccent(e.target.value, false);
      $('brandAccentPicker').onchange = (e) => setBrandAccent(e.target.value, true);
    }
    if ($('resetBrandAccentBtn')) {
      $('resetBrandAccentBtn').onclick = () => setBrandAccent('', true);
    }
    renderPresetBar();
    renderBrandAccentUI();

    engine.startLoop((cur, total) => {
      const pct = total > 0 ? Math.max(0, Math.min(100, (cur / total) * 100)) : 0;
      $('scrubber').value = Math.round(pct * 10);
      $('clockTxt').textContent = `${cur.toFixed(2)}s / ${total.toFixed(2)}s`;
      const ph = $('timelinePlayhead');
      if (ph) ph.style.left = `${pct.toFixed(2)}%`;
      const barsEl = $('timelineBars');
      if (barsEl && engine.timeline.length) {
        const playingItem = engine.timeline.find((s) => cur >= s.start && cur < s.end) || engine.timeline[engine.timeline.length - 1];
        const pIdx = playingItem ? playingItem.idx : 0;
        Array.from(barsEl.children).forEach((el, i) => el.classList.toggle('is-playing', i === pIdx));
      }
      if (uploadedAudioEl && engine.playing && !engine._isExporting) {
        if (cur < uploadedAudioEl.duration) {
          if (uploadedAudioEl.paused) uploadedAudioEl.play().catch(() => {});
          if (Math.abs(uploadedAudioEl.currentTime - cur) > 0.35) uploadedAudioEl.currentTime = cur;
        } else if (!uploadedAudioEl.paused) {
          uploadedAudioEl.pause();
        }
      } else if (uploadedAudioEl && !engine.playing && !uploadedAudioEl.paused) {
        uploadedAudioEl.pause();
      }
      if (screenVideoEl && !engine._isExporting && Number.isFinite(screenVideoEl.duration)) {
        if (engine.playing) {
          if (screenVideoEl.paused && cur < screenVideoEl.duration - 0.04) {
            screenVideoEl.play().catch(() => {});
          }
          if (Math.abs(screenVideoEl.currentTime - cur) > 0.28) {
            try { screenVideoEl.currentTime = Math.min(cur, Math.max(0, screenVideoEl.duration - 0.02)); } catch {}
          }
        } else {
          if (!screenVideoEl.paused) screenVideoEl.pause();
          if (Math.abs(screenVideoEl.currentTime - cur) > 0.04) {
            try { screenVideoEl.currentTime = Math.min(cur, Math.max(0, screenVideoEl.duration - 0.02)); } catch {}
          }
        }
      }
    });

    function parseSrtTime(tStr) {
      const m = String(tStr || '').trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
      if (!m) return 0;
      return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]) + Number(m[4]) / 1000;
    }

    function wordSafeTitle(str, maxLen = 18) {
      const s = String(str || '').trim();
      if (!s) return '';
      const firstClause = s.split(/\s+/)[0] || s;
      if (firstClause.length <= maxLen) return firstClause;
      let cut = s.slice(0, maxLen);
      // Avoid slicing in the middle of an ASCII word/version like Chrome, Canvas2D, H.264, SRT
      if (/[A-Za-z0-9.]$/.test(cut) && /^[A-Za-z0-9.]/.test(s.slice(maxLen))) {
        const tailMatch = s.slice(maxLen).match(/^[A-Za-z0-9._+-]{1,8}/);
        if (tailMatch && (cut.length + tailMatch[0].length) <= maxLen + 6) {
          cut += tailMatch[0];
        } else {
          cut = cut.replace(/\s*[A-Za-z0-9._+-]+$/, '').trim() || cut;
        }
      }
      return cut;
    }

    function cleanSpokenSubtitle(raw) {
      return String(raw || '')
        .replace(/[，。！？、；：“”‘’（）!?;:]+/g, ' ')
        .replace(/,(?!\d)/g, ' ')
        .replace(/\.(?![0-9A-Za-z])/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }

    function buildScenesFromSubtitleCues(cues, titleText) {
      const slotCycle = ['01', '24', '25', '35', '29', '20', '08', '16', '22', '32'];
      const picked = [];
      const maxCues = Math.min(60, Math.max(1, cues.length));
      for (let i = 0; i < maxCues; i++) {
        const cue = cues[i];
        const compId = slotCycle[i % slotCycle.length];
        const base = clone(compState[compId]);
        const cleanText = cleanSpokenSubtitle(cue.text);
        base.subtitle = cleanText;
        const words = cleanText.split(' ').filter((w) => w.length >= 2);
        base.subtitleHighlight = wordSafeTitle(words[0] || cleanText, 6);
        base.duration = Math.max(1.8, Math.min(6.0, Number(cue.duration) || 3.6));
        const headTitle = wordSafeTitle(cleanText, 18);
        if (base.title !== undefined) base.title = headTitle || base.title;
        if (base.heading !== undefined) base.heading = headTitle || base.heading;
        if (base.headline !== undefined) base.headline = headTitle || base.headline;
        picked.push(base);
      }
      return {
        title: titleText || `SRT_自动配镜_${picked.length}幕`,
        aspectRatio: activeAspect,
        skin: activeSkin,
        transparentBg,
        fps: 30,
        scenes: picked,
      };
    }

    function parseSrtToScenes(srtText, fileName) {
      const blocks = String(srtText || '').replace(/\r/g, '').trim().split(/\n\s*\n/);
      const rawCues = [];
      for (const b of blocks) {
        const lines = b.split('\n').map((s) => s.trim()).filter(Boolean);
        const timeIdx = lines.findIndex((ln) => ln.includes('-->'));
        if (timeIdx >= 0) {
          const [sStr, eStr] = lines[timeIdx].split('-->');
          const start = parseSrtTime(sStr);
          const end = parseSrtTime(eStr);
          const text = lines.slice(timeIdx + 1).filter((ln) => !/^\d+$/.test(ln) && !ln.includes('-->')).join(' ').trim();
          if (text) rawCues.push({ start, end, duration: Math.max(1.8, end - start), text });
        }
      }
      if (!rawCues.length) {
        const plainLines = String(srtText || '')
          .split(/\r?\n/)
          .map((s) => s.trim())
          .filter((s) => s.length >= 2 && !/^\d+$/.test(s) && !/\d+:\d+:\d+[,.]\d+\s*-->/.test(s));
        plainLines.forEach((ln) => rawCues.push({ duration: Math.max(2.2, Math.min(5.0, ln.length / 4.2)), text: ln }));
      }
      if (!rawCues.length) throw new Error('该字幕文件内没有有效台词文本，请检查 SRT 或逐行文案内容');
      // Only merge very short (<1.6s) adjacent cues when total count exceeds 24, never discard lines
      const grouped = [];
      for (const c of rawCues) {
        const prev = grouped[grouped.length - 1];
        if (rawCues.length > 18 && prev && prev.duration < 1.9 && (prev.text.length + c.text.length) <= 28) {
          prev.duration += c.duration;
          prev.text = `${prev.text} ${c.text}`;
        } else {
          grouped.push({ duration: c.duration, text: c.text });
        }
      }
      return buildScenesFromSubtitleCues(grouped, (fileName || 'SRT_字幕自动配镜').replace(/\.[^.]+$/, ''));
    }

    function getVoiceCutOptions() {
      const thrVal = $('voiceThresholdRange') ? Number($('voiceThresholdRange').value) / 100 : 0.12;
      const silVal = $('voiceSilenceRange') ? Number($('voiceSilenceRange').value) / 100 : 0.35;
      const minDur = $('voiceMinDurInput') ? Number($('voiceMinDurInput').value) : 2.0;
      const maxDur = $('voiceMaxDurInput') ? Number($('voiceMaxDurInput').value) : 6.0;
      return {
        silenceThreshold: Math.max(0.02, Math.min(0.45, thrVal || 0.12)),
        minSilenceSec: Math.max(0.1, Math.min(2.0, silVal || 0.35)),
        minSceneSec: Math.max(0.8, Math.min(6.0, minDur || 2.0)),
        maxSceneSec: Math.max(2.5, Math.min(15.0, maxDur || 6.0)),
      };
    }

    function drawVoiceWavePreview(analysis) {
      const canvas = $('voiceWaveCanvas');
      if (!canvas || !canvas.getContext) return;
      const ctx = canvas.getContext('2d');
      const W = canvas.width;
      const H = canvas.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0a0c10';
      ctx.fillRect(0, 0, W, H);

      if (!analysis || !analysis.envelope || !analysis.durationSec || !VoiceBeat) {
        ctx.fillStyle = '#64748b';
        ctx.font = '11px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('导入干声 WAV / MP3 后显示能量波形与自动切点', W / 2, H / 2);
        return;
      }

      const bars = VoiceBeat.buildWaveformBars(analysis.envelope, 96);
      const barW = W / bars.length;
      const midY = H / 2;
      const thrRatio = analysis.envelope.peakRms > 1e-6
        ? Math.min(1, analysis.effectiveThreshold / analysis.envelope.peakRms)
        : 0;

      // Draw silence threshold band
      const thrH = Math.max(2, thrRatio * (H * 0.44));
      ctx.fillStyle = 'rgba(255, 138, 61, 0.08)';
      ctx.fillRect(0, midY - thrH, W, thrH * 2);

      // Draw amplitude bars
      for (let i = 0; i < bars.length; i++) {
        const val = bars[i];
        const h = Math.max(2, val * (H * 0.84));
        const x = i * barW;
        ctx.fillStyle = val < thrRatio ? 'rgba(148, 163, 184, 0.32)' : '#38bdf8';
        ctx.fillRect(x + 0.5, midY - h / 2, Math.max(1, barW - 1), h);
      }

      // Draw orange cut-point vertical lines
      ctx.strokeStyle = '#ff8a3d';
      ctx.lineWidth = 1.5;
      (analysis.cutPoints || []).forEach((cutSec) => {
        const x = Math.round((cutSec / analysis.durationSec) * W) + 0.5;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      });
    }

    function refreshVoiceCutPreview() {
      const opts = getVoiceCutOptions();
      if ($('voiceThresholdVal')) $('voiceThresholdVal').textContent = `${Math.round(opts.silenceThreshold * 100)}%`;
      if ($('voiceSilenceVal')) $('voiceSilenceVal').textContent = `${opts.minSilenceSec.toFixed(2)}s`;
      const btn = $('autoVoiceCutBtn');
      const badge = $('voiceCutPreview');

      if (!uploadedAudioBuffer || !VoiceBeat) {
        voiceBeatAnalysis = null;
        if (btn) btn.disabled = true;
        if (badge) badge.textContent = '待导入干声';
        drawVoiceWavePreview(null);
        return null;
      }

      const { samples, sampleRate } = VoiceBeat.mixAudioBufferToMono(uploadedAudioBuffer);
      voiceBeatAnalysis = VoiceBeat.detectVoiceSegments(samples, sampleRate, opts);
      if (btn) btn.disabled = !voiceBeatAnalysis.segments.length;
      if (badge) {
        badge.textContent = `预计 ${voiceBeatAnalysis.segments.length} 幕 · ${voiceBeatAnalysis.pauses.length} 处气口`;
      }
      drawVoiceWavePreview(voiceBeatAnalysis);
      return voiceBeatAnalysis;
    }

    function runVoiceAutoCut(customOpts) {
      if (!uploadedAudioBuffer || !VoiceBeat) {
        setStatus('请先导入一段口播干声 WAV / MP3 / M4A，再点击自动语音切幕配镜');
        return null;
      }
      const opts = Object.assign(getVoiceCutOptions(), customOpts || {});
      const { samples, sampleRate } = VoiceBeat.mixAudioBufferToMono(uploadedAudioBuffer);
      const analysis = VoiceBeat.detectVoiceSegments(samples, sampleRate, opts);
      voiceBeatAnalysis = analysis;
      drawVoiceWavePreview(analysis);
      if (!analysis.segments.length) {
        setStatus('未检测到有效音频时长，请更换清晰的口播音频文件');
        return null;
      }

      const scenes = VoiceBeat.autoCastFourSlotScenes(analysis.segments, catalog.components, {
        skin: activeSkin,
        annotateTimeSubtitles: true,
      });
      const baseTitle = (uploadedAudioName || '干声自动卡点').replace(/\.[^.]+$/, '');
      const proj = {
        title: `${baseTitle}_语音自动切幕_${scenes.length}幕`,
        aspectRatio: activeAspect,
        skin: activeSkin,
        accentColor: activeBrandAccent,
        transparentBg,
        fps: 30,
        scenes,
      };
      pushUndo();
      activePresetId = '';
      renderPresetBar();
      importScenesJson(proj);
      engine.curTime = 0;
      engine.lastCueKey = '';
      engine.playing = true;
      if ($('playBtn')) $('playBtn').textContent = '⏸ 暂停';
      if (uploadedAudioEl) {
        uploadedAudioEl.currentTime = 0;
        uploadedAudioEl.play().catch(() => {});
      }
      setStatus(`🎙️ 已按语音气口自动切出 ${scenes.length} 幕（识别 ${analysis.pauses.length} 处停顿 · 四机位零重复配镜 · 总长 ${analysis.durationSec.toFixed(1)}s）`);
      return proj;
    }

    ['voiceThresholdRange', 'voiceSilenceRange', 'voiceMinDurInput', 'voiceMaxDurInput'].forEach((id) => {
      const el = $(id);
      if (el) el.oninput = refreshVoiceCutPreview;
    });
    if ($('autoVoiceCutBtn')) {
      $('autoVoiceCutBtn').onclick = () => runVoiceAutoCut();
    }

    const updateAudioUI = () => {
      const line = $('audioStatusLine');
      const clr = $('clearAudioBtn');
      if (!line) return;
      const span = line.querySelector('span');
      if (uploadedAudioBuffer) {
        if (span) span.textContent = `已载入干声：${uploadedAudioName}（${uploadedAudioBuffer.duration.toFixed(1)}s · 导出 MP4 自动混音）`;
        if (clr) clr.hidden = false;
      } else {
        if (span) span.textContent = '未导入配音（拖入 WAV/MP3 可自动识别停顿切幕 + MP4 混音）';
        if (clr) clr.hidden = true;
      }
      refreshVoiceCutPreview();
    };
    refreshVoiceCutPreview();

    // v5.1 Real product screenshot upload, drag-drop onto canvas, and focal sliders
    const SHOT_COMPAT_IDS = ['15', '16', '24', '28'];
    const syncShotUI = () => {
      const line = $('shotStatusLine');
      const clr = $('clearShotBtn');
      const sliders = $('focusSlidersWrap');
      if (line) {
        line.textContent = uploadedScreenshotUrl
          ? `已载入实拍图：${uploadedScreenshotName || '自定义产品截图'}（#15/#16/#24 放大镜/#28 自动套用）`
          : '支持直接把软件/网页截图拖进中间画布，自动套入 2.2× 放大镜与 3D 窗口';
        line.style.color = uploadedScreenshotUrl ? '#6ee7b7' : '#8b95a7';
      }
      if (clr) clr.hidden = !uploadedScreenshotUrl;
      if (sliders) sliders.hidden = !uploadedScreenshotUrl;
      if ($('focusXRange')) $('focusXRange').value = String(Math.round(shotFocusX * 100));
      if ($('focusYRange')) $('focusYRange').value = String(Math.round(shotFocusY * 100));
      if ($('focusXVal')) $('focusXVal').textContent = `${Math.round(shotFocusX * 100)}%`;
      if ($('focusYVal')) $('focusYVal').textContent = `${Math.round(shotFocusY * 100)}%`;
    };

    const compressImageFile = (file) => new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('图片读取失败'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('无法解码图片格式'));
        img.onload = () => {
          const maxDim = 1600;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            const sc = maxDim / Math.max(w, h);
            w = Math.round(w * sc);
            h = Math.round(h * sc);
          }
          const c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          resolve(c.toDataURL('image/jpeg', 0.88));
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });

    const applyUploadedScreenshot = (dataUrl, name, autoJump = true) => {
      pushUndo();
      uploadedScreenshotUrl = dataUrl || '';
      uploadedScreenshotName = name || '产品实拍图';
      if (autoJump && mode === 'single' && !SHOT_COMPAT_IDS.includes(activeCompId)) {
        activeCompId = '24'; // Auto-jump to #24 Red-Box Magnifier so user sees instant 2.2x optical zoom!
        renderCompList();
        renderInspectorForm();
        updateHeader();
      }
      syncShotUI();
      syncEngine(false);
      if (uploadedScreenshotUrl) {
        setStatus(`已嵌入产品实拍图「${uploadedScreenshotName}」——拖右侧焦点滑块可精确定位 2.2× 放大镜区域`);
      }
    };

    if ($('uploadShotBtn') && $('shotFileInput')) {
      $('uploadShotBtn').onclick = () => $('shotFileInput').click();
      $('shotFileInput').onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          const url = await compressImageFile(file);
          applyUploadedScreenshot(url, file.name, true);
        } catch (err) {
          setStatus(`截图导入失败：${err.message}`);
        } finally {
          e.target.value = '';
        }
      };
    }
    if ($('clearShotBtn')) {
      $('clearShotBtn').onclick = () => {
        pushUndo();
        uploadedScreenshotUrl = '';
        uploadedScreenshotName = '';
        syncShotUI();
        syncEngine(false);
        setStatus('已清除实拍截图，恢复组件默认矢量界面');
      };
    }
    const updateFocusFromSliders = () => {
      shotFocusX = Number($('focusXRange').value) / 100;
      shotFocusY = Number($('focusYRange').value) / 100;
      if ($('focusXVal')) $('focusXVal').textContent = `${Math.round(shotFocusX * 100)}%`;
      if ($('focusYVal')) $('focusYVal').textContent = `${Math.round(shotFocusY * 100)}%`;
      if (mode === 'single' && compState[activeCompId]) {
        compState[activeCompId].focusX = shotFocusX;
        compState[activeCompId].focusY = shotFocusY;
      } else if (importedProject && importedProject.scenes && importedProject.scenes[activeSceneIdx]) {
        importedProject.scenes[activeSceneIdx].focusX = shotFocusX;
        importedProject.scenes[activeSceneIdx].focusY = shotFocusY;
      }
      syncEngine(false);
    };
    if ($('focusXRange')) $('focusXRange').oninput = updateFocusFromSliders;
    if ($('focusYRange')) $('focusYRange').oninput = updateFocusFromSliders;

    const importAudioFile = async (file) => {
      setStatus(`正在解码配音文件：${file.name}...`);
      const arr = await file.arrayBuffer();
      const AC = global.AudioContext || global.webkitAudioContext;
      const actx = new AC();
      try {
        uploadedAudioBuffer = await actx.decodeAudioData(arr.slice(0));
      } finally {
        actx.close().catch(() => {});
      }
      if (uploadedAudioUrl) URL.revokeObjectURL(uploadedAudioUrl);
      uploadedAudioUrl = URL.createObjectURL(file);
      if (uploadedAudioEl) { uploadedAudioEl.pause(); }
      uploadedAudioEl = new Audio(uploadedAudioUrl);
      uploadedAudioName = file.name;
      updateAudioUI();
      scheduleAutosave();
      setStatus(`配音已就绪：${file.name}（${uploadedAudioBuffer.duration.toFixed(1)}s），预览与导出 MP4 自动混音（注：刷新页面后需重新导入音频）`);
    };

    const importSrtFile = async (file) => {
      const txt = await file.text();
      pushUndo();
      const proj = parseSrtToScenes(txt, file.name);
      karaokeMode = 'karaoke';
      syncKaraokeUI();
      importScenesJson(proj);
      setStatus(`已根据字幕 ${file.name} 自动切出 ${proj.scenes.length} 幕动效并开启逐词 Karaoke 字幕烧录！`);
    };

    /* === S3: Web Screen Studio (Local MP4/WebM drop, getDisplayMedia recording, click-to-zoom) === */
    const getZoomControlValues = () => ({
      zoom: $('zoomScaleRange') ? Number($('zoomScaleRange').value) / 10 : 2.2,
      holdSec: $('zoomHoldRange') ? Number($('zoomHoldRange').value) / 10 : 1.6,
    });

    const renderZoomKeyframesUI = () => {
      const list = $('zoomKfList');
      const panel = $('screenZoomPanel');
      const statusEl = $('screenVideoStatus');
      const stageEl = $('stage');
      if (panel) panel.hidden = !screenVideoEl;
      if (stageEl) stageEl.classList.toggle('is-screen-pick', Boolean(screenVideoEl));
      if (statusEl) {
        if (screenVideoEl) {
          const dur = Number.isFinite(screenVideoEl.duration) ? screenVideoEl.duration.toFixed(1) : '?';
          statusEl.textContent = `🎬 已载入录屏：${screenVideoName || '本地录屏'}（${dur}s · ${screenKeyframes.length} 个焦点）— 直接点中间画布即可在当前秒打点放大镜！`;
          statusEl.style.color = '#6ee7b7';
        } else {
          statusEl.textContent = '拖入 15–60 秒本地录屏（或点一键录屏），在中间画布任意位置点击即可添加 2.2× 弹簧推镜与点击涟漪（带 Whoosh 拟音）';
          statusEl.style.color = '#8b95a7';
        }
      }
      if (!list) return;
      list.innerHTML = '';
      if (!screenKeyframes.length) {
        const empty = document.createElement('div');
        empty.style.fontSize = '11px';
        empty.style.color = '#8b95a7';
        empty.textContent = '暂无放大镜焦点：点击中间画布或点「一键生成演示焦点」';
        list.appendChild(empty);
        return;
      }
      screenKeyframes.forEach((kf, idx) => {
        const row = document.createElement('div');
        row.className = 'zoom-kf-item';
        const jumpBtn = document.createElement('button');
        jumpBtn.type = 'button';
        jumpBtn.className = 'zoom-kf-jump';
        jumpBtn.textContent = `#${idx + 1} ${kf.time.toFixed(2)}s · ${kf.zoom.toFixed(1)}× (${Math.round(kf.x * 100)}%,${Math.round(kf.y * 100)}%)`;
        jumpBtn.onclick = () => {
          engine.curTime = Math.min(engine.totalDuration - 0.05, kf.time + 0.15);
          if (screenVideoEl) { try { screenVideoEl.currentTime = engine.curTime; } catch {} }
          engine.renderAt(engine.curTime);
          setStatus(`已定位到第 ${idx + 1} 个推镜焦点（${kf.time.toFixed(2)}s · ${kf.zoom.toFixed(1)}×）`);
        };
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'zoom-kf-del';
        delBtn.textContent = '删';
        delBtn.onclick = () => {
          screenKeyframes.splice(idx, 1);
          screenKeyframes = engine.updateScreenKeyframes(screenKeyframes);
          renderZoomKeyframesUI();
          updateHeader();
          setStatus(`已删除焦点 #${idx + 1}（剩余 ${screenKeyframes.length} 个）`);
        };
        row.appendChild(jumpBtn);
        row.appendChild(delBtn);
        list.appendChild(row);
      });
    };

    const loadScreenVideoBlob = (blobOrFile, name) => new Promise((resolve, reject) => {
      const objUrl = URL.createObjectURL(blobOrFile);
      const vid = document.createElement('video');
      vid.muted = true;
      vid.playsInline = true;
      vid.preload = 'auto';
      vid.src = objUrl;
      const cleanupErr = (msg) => {
        URL.revokeObjectURL(objUrl);
        reject(new Error(msg));
      };
      vid.onerror = () => cleanupErr('无法解码该录屏视频，请换用标准 MP4 (H.264) 或 WebM 格式');
      vid.onloadedmetadata = () => {
        if (screenVideoEl) { try { screenVideoEl.pause(); } catch {} }
        if (screenVideoUrl) URL.revokeObjectURL(screenVideoUrl);
        screenVideoEl = vid;
        screenVideoUrl = objUrl;
        screenVideoName = name || 'screen-recording.mp4';
        const dur = Number.isFinite(vid.duration) && vid.duration > 0.4 ? Math.min(180, vid.duration) : 12;
        screenKeyframes = ScreenZoom ? ScreenZoom.generateDemoKeyframes(dur) : [];
        engine.setScreenVideo(vid, {
          duration: dur,
          keyframes: screenKeyframes,
          lensShape: screenLensShape,
          showLens: true,
          showRipple: true,
          title: screenVideoName,
        });
        engine.playing = true;
        if ($('playBtn')) $('playBtn').textContent = '⏸ 暂停';
        vid.play().catch(() => {});
        renderZoomKeyframesUI();
        updateHeader();
        updateSpecPill();
        setStatus(`🎬 已载入录屏「${screenVideoName}」（${dur.toFixed(1)}s），已自动生成 3 个弹簧放大镜焦点，点中间画布可继续打点！`);
        resolve({ duration: dur, keyframes: screenKeyframes });
      };
    });

    const clearScreenVideoMode = () => {
      if (screenVideoEl) { try { screenVideoEl.pause(); } catch {} }
      if (screenVideoUrl) { URL.revokeObjectURL(screenVideoUrl); screenVideoUrl = ''; }
      screenVideoEl = null;
      screenVideoName = '';
      screenKeyframes = [];
      engine.clearScreenVideo();
      renderZoomKeyframesUI();
      updateHeader();
      updateSpecPill();
      setStatus('已退出 Screen Studio 录屏模式，恢复 36 款组件舞台');
    };

    if ($('uploadVideoBtn') && $('videoFileInput')) {
      $('uploadVideoBtn').onclick = () => $('videoFileInput').click();
      $('videoFileInput').onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          await loadScreenVideoBlob(file, file.name);
        } catch (err) {
          setStatus(`录屏导入失败：${err.message}`);
        } finally {
          e.target.value = '';
        }
      };
    }

    if ($('recordScreenBtn')) {
      $('recordScreenBtn').onclick = async () => {
        const btn = $('recordScreenBtn');
        if (screenRecorder && screenRecorder.state === 'recording') {
          screenRecorder.stop();
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getDisplayMedia || typeof global.MediaRecorder === 'undefined') {
          setStatus('当前环境不支持浏览器一键录屏（getDisplayMedia），可直接把本地 MP4/WebM 录屏拖进中间画布');
          return;
        }
        try {
          screenRecStream = await navigator.mediaDevices.getDisplayMedia({
            video: { frameRate: 30 },
            audio: false,
          });
          const mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';
          const chunks = [];
          screenRecorder = new MediaRecorder(screenRecStream, { mimeType: mime, videoBitsPerSecond: 6_000_000 });
          screenRecorder.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
          screenRecorder.onstop = async () => {
            if (screenRecStream) {
              screenRecStream.getTracks().forEach((tr) => tr.stop());
              screenRecStream = null;
            }
            btn.textContent = '🔴 浏览器一键录屏';
            if (chunks.length) {
              const blob = new Blob(chunks, { type: mime });
              try {
                await loadScreenVideoBlob(blob, `浏览器录屏_${new Date().toTimeString().slice(0, 8).replace(/:/g, '')}.webm`);
              } catch (err) {
                setStatus(`录屏载入失败：${err.message}`);
              }
            }
          };
          const vTrack = screenRecStream.getVideoTracks()[0];
          if (vTrack) {
            vTrack.addEventListener('ended', () => {
              if (screenRecorder && screenRecorder.state === 'recording') screenRecorder.stop();
            });
          }
          screenRecorder.start();
          btn.textContent = '⏹ 停止录屏并载入';
          setStatus('🔴 正在录制屏幕... 演示完点击「停止录屏并载入」或浏览器共享停止条，将自动进入弹簧放大镜模式');
        } catch (err) {
          setStatus(`已取消录屏或未授权屏幕捕获：${err.message || '用户取消'}`);
        }
      };
    }

    if ($('zoomScaleRange')) {
      $('zoomScaleRange').oninput = () => {
        const { zoom } = getZoomControlValues();
        if ($('zoomScaleVal')) $('zoomScaleVal').textContent = `${zoom.toFixed(1)}×`;
      };
    }
    if ($('zoomHoldRange')) {
      $('zoomHoldRange').oninput = () => {
        const { holdSec } = getZoomControlValues();
        if ($('zoomHoldVal')) $('zoomHoldVal').textContent = `${holdSec.toFixed(1)}s`;
      };
    }
    if ($('autoDemoZoomBtn')) {
      $('autoDemoZoomBtn').onclick = () => {
        if (!screenVideoEl || !ScreenZoom) return;
        screenKeyframes = ScreenZoom.generateDemoKeyframes(engine.totalDuration);
        screenKeyframes = engine.updateScreenKeyframes(screenKeyframes);
        renderZoomKeyframesUI();
        updateHeader();
        setStatus(`✨ 已自动生成 ${screenKeyframes.length} 个弹簧放大镜演示焦点（带 Whoosh 拟音）`);
      };
    }
    if ($('lensShapeBtn')) {
      $('lensShapeBtn').onclick = () => {
        screenLensShape = screenLensShape === 'rounded' ? 'circle' : 'rounded';
        $('lensShapeBtn').textContent = screenLensShape === 'circle' ? '🔍 镜框：圆形' : '🔍 镜框：圆角';
        if (engine.screenConfig) {
          engine.screenConfig.lensShape = screenLensShape;
          engine.renderAt(engine.curTime);
        }
      };
    }
    if ($('clearZoomKfsBtn')) {
      $('clearZoomKfsBtn').onclick = () => {
        screenKeyframes = [];
        engine.updateScreenKeyframes([]);
        renderZoomKeyframesUI();
        updateHeader();
        setStatus('已清空全部推镜焦点，点击中间画布可重新打点');
      };
    }
    if ($('clearVideoBtn')) {
      $('clearVideoBtn').onclick = clearScreenVideoMode;
    }

    // Click directly on center #stage canvas to add a zoom keyframe in Screen Studio mode
    const stageCanvas = $('stage');
    if (stageCanvas) {
      stageCanvas.addEventListener('click', (ev) => {
        if (!screenVideoEl || !ScreenZoom) return;
        const rect = stageCanvas.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const canvasX = ((ev.clientX - rect.left) / rect.width) * stageCanvas.width;
        const canvasY = ((ev.clientY - rect.top) / rect.height) * stageCanvas.height;
        const vp = engine.getLastScreenViewport();
        const mapped = ScreenZoom.mapCanvasClickToVideoNormalized(
          canvasX,
          canvasY,
          vp,
          screenVideoEl.videoWidth || 1920,
          screenVideoEl.videoHeight || 1080
        );
        const { zoom, holdSec } = getZoomControlValues();
        const kf = {
          time: Math.max(0, Math.min(engine.totalDuration - 0.3, engine.curTime)),
          x: mapped.x,
          y: mapped.y,
          zoom,
          holdSec,
          lensZoom: Math.max(2.0, Math.min(2.8, zoom)),
        };
        screenKeyframes.push(kf);
        screenKeyframes = engine.updateScreenKeyframes(screenKeyframes);
        engine.playSynthSfx('whoosh');
        renderZoomKeyframesUI();
        updateHeader();
        setStatus(`🎯 已在 ${kf.time.toFixed(2)}s 添加 ${zoom.toFixed(1)}× 弹簧焦点（${Math.round(mapped.x * 100)}%, ${Math.round(mapped.y * 100)}%），共 ${screenKeyframes.length} 个`);
      });
    }
    renderZoomKeyframesUI();

    /* === S3: Optional Browser Web Speech local dictation (100% zero-error offline fallback) === */
    if ($('webSpeechBtn')) {
      $('webSpeechBtn').onclick = () => {
        const SR = global.SpeechRecognition || global.webkitSpeechRecognition;
        const btn = $('webSpeechBtn');
        if (speechRecognition) {
          try { speechRecognition.stop(); } catch {}
          speechRecognition = null;
          btn.textContent = '🗣️ 本地浏览器听写字幕';
          return;
        }
        if (!SR) {
          setStatus('当前浏览器未开放 Web Speech 听写接口（离线推荐：直接导入 .srt / 逐行台词，或从 checker.html 一键带字幕送入，100% 离线零报错）');
          return;
        }
        try {
          const rec = new SR();
          rec.lang = 'zh-CN';
          rec.interimResults = false;
          rec.continuous = false;
          rec.onresult = (event) => {
            const transcript = event.results && event.results[0] && event.results[0][0] ? event.results[0][0].transcript : '';
            if (transcript && transcript.trim()) {
              const clean = cleanSpokenSubtitle(transcript);
              if (mode === 'single' && compState[activeCompId]) {
                compState[activeCompId].subtitle = clean;
              } else if (importedProject && importedProject.scenes && importedProject.scenes[activeSceneIdx]) {
                importedProject.scenes[activeSceneIdx].subtitle = clean;
              }
              karaokeMode = 'karaoke';
              syncKaraokeUI();
              renderInspectorForm();
              syncEngine(false);
              setStatus(`🗣️ 已听写写入当前幕逐词字幕：「${clean}」`);
            }
          };
          rec.onerror = () => {
            setStatus('语音听写未联网或无麦克风权限——离线环境下请直接点击「导入 SRT/台词逐词卡点」或使用 checker.html');
          };
          rec.onend = () => {
            speechRecognition = null;
            btn.textContent = '🗣️ 本地浏览器听写字幕';
          };
          speechRecognition = rec;
          btn.textContent = '⏹ 停止听写...';
          rec.start();
          setStatus('🗣️ 正在听写当前幕台词，说完自动转为逐词 Karaoke 字幕...');
        } catch {
          speechRecognition = null;
          btn.textContent = '🗣️ 本地浏览器听写字幕';
          setStatus('离线环境下请直接导入 SRT/台词或从 checker.html 一键送入逐词字幕');
        }
      };
    }

    /* === S3: Zero-Backend Shareable Template Link (#s=...) + Local Pure-SVG QR === */
    const shareModal = $('shareModal');
    const closeShareModal = () => {
      if (!shareModal) return;
      shareModal.hidden = true;
      shareModal.setAttribute('aria-hidden', 'true');
    };
    const buildShareUrl = async () => {
      if (!ShareLink) throw new Error('分享模块 assets/share-link.js 未加载');
      const proj = buildCurrentProject();
      proj.sfxPreset = sfxPreset;
      const encoded = await ShareLink.encodeProjectToHash(proj);
      const baseHref = (global.location && global.location.href ? global.location.href : 'studio.html').split('#')[0];
      const fullUrl = `${baseHref}${encoded.hash}`;
      return { ...encoded, fullUrl };
    };
    const openShareModal = async () => {
      if (!shareModal) return;
      try {
        const res = await buildShareUrl();
        if ($('shareUrlInput')) $('shareUrlInput').value = res.fullUrl;
        if ($('shareStatsLine')) {
          $('shareStatsLine').textContent = `✓ deflate-raw 压缩完成：原 ${res.rawBytes} B → ${res.compressedBytes} B（链接共 ${res.fullUrl.length} 字符，100% 离线零后端）`;
        }
        if ($('shareNoticeLine')) {
          $('shareNoticeLine').textContent = res.strippedCount > 0
            ? `提示：已自动剥离 ${res.strippedCount} 处本地图片/音频二进制数据（对方打开后可贴入自己的产品截图）`
            : '已包含全部多幕文案、画幅、世界观、品牌主题色与逐词字幕配置。';
        }
        const qrBox = $('shareQrBox');
        if (qrBox) {
          try {
            const qr = ShareLink.renderQrSvg(res.fullUrl, { pixelSize: 208, margin: 3 });
            lastShareSvg = qr.svg;
            qrBox.innerHTML = qr.svg;
          } catch (qrErr) {
            lastShareSvg = '';
            qrBox.textContent = `链接较长暂跳过二维码：${qrErr.message}`;
          }
        }
        shareModal.hidden = false;
        shareModal.setAttribute('aria-hidden', 'false');
      } catch (err) {
        setStatus(`生成分享链接失败：${err.message}`);
      }
    };
    if ($('shareTemplateBtn')) $('shareTemplateBtn').onclick = openShareModal;
    if ($('shareTemplateFootBtn')) $('shareTemplateFootBtn').onclick = openShareModal;
    if ($('closeShareModalBtn')) $('closeShareModalBtn').onclick = closeShareModal;
    if (shareModal) shareModal.onclick = (e) => { if (e.target === shareModal) closeShareModal(); };
    if ($('copyShareUrlBtn')) {
      $('copyShareUrlBtn').onclick = () => {
        const val = $('shareUrlInput') ? $('shareUrlInput').value : '';
        if (val) copyText(val, '✓ 已复制模板分享链接！发给好友打开即可直接改字换色出片');
      };
    }
    if ($('openShareUrlBtn')) {
      $('openShareUrlBtn').onclick = () => {
        const val = $('shareUrlInput') ? $('shareUrlInput').value : '';
        const idx = val.indexOf('#');
        if (idx >= 0 && global.history && global.history.replaceState) {
          global.history.replaceState(null, '', val.slice(idx));
          setStatus('已将 #s=... 模板哈希写入当前浏览器地址栏，直接收藏或复制地址栏即可分享');
        }
      };
    }
    if ($('downloadShareQrBtn')) {
      $('downloadShareQrBtn').onclick = () => {
        if (!lastShareSvg) return;
        const blob = new Blob([lastShareSvg], { type: 'image/svg+xml;charset=utf-8' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'agares_template_qr.svg';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
        setStatus('已下载本地纯矢量二维码：agares_template_qr.svg');
      };
    }
    if ($('dismissShareBannerBtn') && $('shareLoadedBanner')) {
      $('dismissShareBannerBtn').onclick = () => { $('shareLoadedBanner').hidden = true; };
    }

    const loadFromShareHash = async (hashStr) => {
      if (!ShareLink) return false;
      const token = ShareLink.extractShareToken(hashStr);
      if (!token) return false;
      const decoded = await ShareLink.decodeHashToProject(hashStr);
      if (decoded.sfxPreset) { sfxPreset = decoded.sfxPreset; syncSfxUI(); }
      if (decoded.karaokeMode) { karaokeMode = decoded.karaokeMode; syncKaraokeUI(); }
      importScenesJson(decoded);
      const banner = $('shareLoadedBanner');
      if (banner) {
        banner.hidden = false;
        const txt = $('shareLoadedText');
        if (txt) txt.textContent = `🔗 已载入分享模板「${decoded.title || '多幕模板'}」（共 ${decoded.scenes.length} 幕），直接改字换色即可出片！`;
      }
      setStatus(`🔗 已载入分享模板（共 ${decoded.scenes.length} 幕），直接改字换色即可出片`);
      return true;
    };

    const importProjectFile = async (file) => {
      const txt = await file.text();
      pushUndo();
      let parsed = null;
      try {
        parsed = JSON.parse(txt);
      } catch {
        throw new Error('文件内容不是有效的 JSON 工程格式');
      }
      if (parsed && parsed.sfxPreset) { sfxPreset = parsed.sfxPreset; syncSfxUI(); }
      importScenesJson(parsed);
      setStatus(`已恢复工程文件：${file.name}（共 ${parsed.scenes ? parsed.scenes.length : 1} 幕）`);
    };

    const stageWrap = document.querySelector('.stage-wrap');
    if (stageWrap) {
      stageWrap.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        stageWrap.classList.add('is-dragover');
      });
      stageWrap.addEventListener('dragleave', () => stageWrap.classList.remove('is-dragover'));
      stageWrap.addEventListener('drop', async (ev) => {
        ev.preventDefault();
        stageWrap.classList.remove('is-dragover');
        const file = ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files[0];
        if (!file) return;
        const fname = (file.name || '').toLowerCase();
        const ftype = (file.type || '').toLowerCase();
        if (ftype.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(fname)) {
          try {
            await loadScreenVideoBlob(file, file.name);
          } catch (err) {
            setStatus(`拖入录屏失败：${err.message}`);
          }
        } else if (ftype.startsWith('image/') || /\.(png|jpe?g|webp|gif|bmp)$/i.test(fname)) {
          try {
            const url = await compressImageFile(file);
            applyUploadedScreenshot(url, file.name, true);
          } catch (err) {
            setStatus(`拖入图片失败：${err.message}`);
          }
        } else if (ftype.startsWith('audio/') || /\.(mp3|wav|m4a|aac|ogg|flac)$/i.test(fname)) {
          try {
            await importAudioFile(file);
          } catch {
            setStatus('拖入配音失败：无法识别该音频文件，请换用标准 MP3 或 WAV 格式');
          }
        } else if (/\.(srt|txt)$/i.test(fname)) {
          try {
            await importSrtFile(file);
          } catch (err) {
            setStatus(`拖入字幕失败：${err.message}`);
          }
        } else if (/\.json$/i.test(fname)) {
          try {
            await importProjectFile(file);
          } catch (err) {
            setStatus(`拖入工程失败：${err.message}`);
          }
        } else {
          setStatus(`暂不支持「${file.name}」格式（支持直接拖入 MP4/WebM 录屏、PNG/JPG 截图、MP3/WAV 配音、SRT 字幕或 .json 工程）`);
        }
      });
    }
    syncShotUI();

    // v5.1 Dismissible 3-second onboarding strip
    const onboardBar = $('studioOnboard');
    if (onboardBar) {
      try {
        if (localStorage.getItem('agares_studio_onboard_seen') === '1') onboardBar.hidden = true;
      } catch {}
      const dismissBtn = $('dismissStudioOnboard');
      if (dismissBtn) {
        dismissBtn.onclick = () => {
          onboardBar.hidden = true;
          try { localStorage.setItem('agares_studio_onboard_seen', '1'); } catch {}
        };
      }
    }

    if ($('uploadAudioBtn') && $('audioFileInput')) {
      $('uploadAudioBtn').onclick = () => $('audioFileInput').click();
      $('audioFileInput').onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          await importAudioFile(file);
        } catch {
          setStatus('配音导入失败：无法识别该音频文件，请换用标准 MP3 或 WAV 格式配音');
        } finally {
          e.target.value = '';
        }
      };
    }

    if ($('clearAudioBtn')) {
      $('clearAudioBtn').onclick = () => {
        if (uploadedAudioEl) { uploadedAudioEl.pause(); uploadedAudioEl = null; }
        if (uploadedAudioUrl) { URL.revokeObjectURL(uploadedAudioUrl); uploadedAudioUrl = ''; }
        uploadedAudioBuffer = null;
        uploadedAudioName = '';
        updateAudioUI();
        scheduleAutosave();
        setStatus('已移除导入配音');
      };
    }

    if ($('importSrtBtn') && $('srtFileInput')) {
      $('importSrtBtn').onclick = () => $('srtFileInput').click();
      $('srtFileInput').onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          await importSrtFile(file);
        } catch (err) {
          setStatus(`SRT 导入失败：${err.message}`);
        } finally {
          e.target.value = '';
        }
      };
    }

    $('searchInput').oninput = renderCompList;
    $('groupFilter').onchange = renderCompList;
    if ($('themeFilter')) {
      $('themeFilter').onchange = (e) => {
        activeThemeFilter = e.target.value;
        renderCompList();
      };
    }

    $('modeSingleBtn').onclick = () => {
      pushUndo();
      mode = 'single'; updateModeButtons(); renderCompList(); renderInspectorForm(); updateHeader(); syncEngine(true);
    };
    $('modeReelBtn').onclick = () => {
      pushUndo();
      mode = 'reel'; updateModeButtons(); renderCompList(); renderInspectorForm(); updateHeader(); syncEngine(true);
      setStatus('已切换至 5 幕整片连播模式');
    };

    $('arSelect').onchange = (e) => { pushUndo(); activeAspect = e.target.value; syncEngine(false); setStatus(`已切换画幅：${activeAspect}`); };
    $('playBtn').onclick = () => {
      engine.playing = !engine.playing;
      $('playBtn').textContent = engine.playing ? '⏸ 暂停' : '▶ 播放';
      if (uploadedAudioEl) {
        if (engine.playing && engine.curTime < uploadedAudioEl.duration) {
          uploadedAudioEl.currentTime = engine.curTime;
          uploadedAudioEl.play().catch(() => {});
        } else {
          uploadedAudioEl.pause();
        }
      }
    };
    $('replayBtn').onclick = () => {
      engine.curTime = 0; engine.lastCueKey = ''; engine.playing = true; $('playBtn').textContent = '⏸ 暂停';
      if (uploadedAudioEl) { uploadedAudioEl.currentTime = 0; uploadedAudioEl.play().catch(() => {}); }
    };
    const syncSfxUI = () => {
      engine.setSfxPreset(sfxPreset);
      const btn = $('sfxBtn');
      if (!btn) return;
      const map = { subtle: '🔈 拟音：商务', cinema: '🔊 拟音：大片', off: '🔇 拟音：关' };
      btn.textContent = map[sfxPreset] || '🔈 拟音：商务';
      btn.classList.toggle('is-on', sfxPreset !== 'off');
    };
    syncSfxUI();
    $('sfxBtn').onclick = () => {
      const order = ['subtle', 'cinema', 'off'];
      sfxPreset = order[(order.indexOf(sfxPreset) + 1) % order.length];
      syncSfxUI();
      if (sfxPreset !== 'off') engine.playSynthSfx(sfxPreset === 'cinema' ? 'impact' : 'whoosh');
      scheduleAutosave();
      setStatus(sfxPreset === 'cinema'
        ? '已切换至「大片电影拟音」：预览与导出 H.264 MP4 自动帧级混入低频重击与气浪转场'
        : (sfxPreset === 'subtle' ? '已切换至「商务克制拟音」：轻柔转场拟音，导出 MP4 自动避让人声混音' : '已关闭内置拟音（仅导出纯画面或导入配音）'));
    };

    const tlTrack = $('timelineTrack');
    if (tlTrack) {
      let draggingTl = false;
      const scrubTrack = (clientX) => {
        const rect = tlTrack.getBoundingClientRect();
        const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
        engine.playing = false;
        $('playBtn').textContent = '▶ 播放';
        engine.curTime = ratio * engine.totalDuration;
        engine.renderAt(engine.curTime);
      };
      tlTrack.addEventListener('pointerdown', (ev) => {
        if (ev.target && ev.target.closest && ev.target.closest('.tl-block')) return;
        draggingTl = true;
        scrubTrack(ev.clientX);
      });
      window.addEventListener('pointermove', (ev) => { if (draggingTl) scrubTrack(ev.clientX); });
      window.addEventListener('pointerup', () => { draggingTl = false; });
    }

    function performUndo() {
      if (!undoStack.length) return false;
      const snap = undoStack.pop();
      mode = snap.mode;
      activeCompId = snap.activeCompId;
      activeAspect = snap.activeAspect;
      activeSkin = snap.activeSkin;
      transparentBg = snap.transparentBg;
      if (typeof snap.greenScreenBg === 'boolean') { greenScreenBg = snap.greenScreenBg; syncGreenScreenUI(); }
      if (snap.karaokeMode) { karaokeMode = snap.karaokeMode; syncKaraokeUI(); }
      if (snap.sfxPreset) { sfxPreset = snap.sfxPreset; syncSfxUI(); }
      if (snap.uploadedScreenshotUrl !== undefined) {
        uploadedScreenshotUrl = snap.uploadedScreenshotUrl;
        uploadedScreenshotName = snap.uploadedScreenshotName || '';
        if (typeof snap.shotFocusX === 'number') shotFocusX = snap.shotFocusX;
        if (typeof snap.shotFocusY === 'number') shotFocusY = snap.shotFocusY;
        syncShotUI();
      }
      if (snap.activeBrandAccent !== undefined) {
        activeBrandAccent = sanitizeHexColor(snap.activeBrandAccent);
        renderBrandAccentUI();
      }
      if (snap.activePresetId !== undefined) {
        activePresetId = snap.activePresetId || '';
        renderPresetBar();
      }
      activeSceneIdx = snap.activeSceneIdx;
      importedProject = snap.importedProject;
      if (snap.activeCompData) compState[activeCompId] = snap.activeCompData;
      $('arSelect').value = activeAspect;
      syncTransparentUI();
      updateModeButtons(); renderCompList(); renderSkinPicker(); renderInspectorForm(); updateHeader(); syncEngine(false);
      updateUndoUI();
      setStatus('已撤销上一步编辑操作');
      return true;
    }
    if ($('undoBtn')) $('undoBtn').onclick = performUndo;

    window.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (undoStack.length) { e.preventDefault(); performUndo(); }
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        $('playBtn').click();
      } else if (e.key === 'ArrowLeft' && (mode === 'imported' || mode === 'reel') && importedProject && importedProject.scenes.length) {
        e.preventDefault();
        activeSceneIdx = Math.max(0, activeSceneIdx - 1);
        renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx); renderTimelineBar();
      } else if (e.key === 'ArrowRight' && (mode === 'imported' || mode === 'reel') && importedProject && importedProject.scenes.length) {
        e.preventDefault();
        activeSceneIdx = Math.min(importedProject.scenes.length - 1, activeSceneIdx + 1);
        renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx); renderTimelineBar();
      }
    });
    if (transparentBtn) {
      transparentBtn.onclick = () => {
        pushUndo();
        transparentBg = !transparentBg;
        syncTransparentUI();
        setStatus(transparentBg
          ? '已开启 Alpha 透明背景（预览棋盘格；可导出透明 PNG 序列 ZIP 或透明 WebM 叠剪映）'
          : '已关闭透明背景，恢复世界观画布底色');
      };
    }
    if (greenScreenBtn) {
      greenScreenBtn.onclick = () => {
        pushUndo();
        greenScreenBg = !greenScreenBg;
        if (greenScreenBg && transparentBg) {
          transparentBg = false;
          syncTransparentUI();
        }
        syncGreenScreenUI();
        setStatus(greenScreenBg
          ? '已开启纯绿幕预览（#00FF00）：点右下角「导出绿幕 MP4」拖进剪映色度抠像 1 秒去底'
          : '已关闭绿幕预览，恢复世界观画布底色');
      };
    }
    if (karaokeBtn) {
      karaokeBtn.onclick = () => {
        const order = ['karaoke', 'standard', 'off'];
        karaokeMode = order[(order.indexOf(karaokeMode) + 1) % order.length];
        syncKaraokeUI();
        scheduleAutosave();
        setStatus(karaokeMode === 'karaoke'
          ? '已开启「逐词 Karaoke 字幕烧录」：离散整数帧高亮微弹，杜绝排版抖动'
          : (karaokeMode === 'standard' ? '已切换至「标准关键词高亮字幕」' : '已关闭画面内字幕烧录（仍可单独导出 .srt 字幕文件）'));
      };
    }
    const safeZoneBtn = $('safeZoneBtn');
    if (safeZoneBtn) {
      safeZoneBtn.onclick = () => {
        const next = !engine.showSafeZone;
        engine.setSafeZone(next);
        safeZoneBtn.textContent = next ? '📐 安全区：开' : '📐 安全区：关';
        safeZoneBtn.classList.toggle('is-on', next);
        setStatus(next ? '已开启安全区红线参考（导出视频和 PNG 时自动隐藏）' : '已关闭安全区红线参考');
      };
    }
    $('scrubber').oninput = (e) => { engine.playing = false; $('playBtn').textContent = '▶ 播放'; engine.curTime = (Number(e.target.value) / 1000) * engine.totalDuration; };

    function importScenesJson(raw) {
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      let proj = null;
      if (Array.isArray(parsed)) {
        proj = { title: `自定义_${parsed.length}幕连播`, aspectRatio: activeAspect, skin: activeSkin, scenes: parsed };
      } else if (parsed && Array.isArray(parsed.scenes)) {
        proj = parsed;
      } else {
        throw new Error('JSON 必须包含 scenes 数组（或本身就是场景数组）');
      }
      if (!proj.scenes.length) throw new Error('scenes 数组不能为空');
      if (proj.aspectRatio === '9:16' || proj.aspectRatio === '16:9') {
        activeAspect = proj.aspectRatio;
        $('arSelect').value = activeAspect;
      }
      if (proj.skin && catalog.skins.some((s) => s.id === proj.skin)) {
        activeSkin = proj.skin;
        renderSkinPicker();
      }
      activeBrandAccent = sanitizeHexColor(proj.accentColor || '');
      renderBrandAccentUI();
      if (typeof proj.transparentBg === 'boolean') {
        transparentBg = proj.transparentBg;
        syncTransparentUI();
      }
      if (typeof proj.greenScreenBg === 'boolean') {
        greenScreenBg = proj.greenScreenBg;
        syncGreenScreenUI();
      }
      if (['karaoke', 'standard', 'off'].includes(proj.karaokeMode)) {
        karaokeMode = proj.karaokeMode;
        syncKaraokeUI();
      }
      const sanitizedProj = clone(proj);
      sanitizedProj.accentColor = activeBrandAccent;
      if (sanitizedProj.screenshotUrl) {
        sanitizedProj.screenshotUrl = sanitizeImageUrl(sanitizedProj.screenshotUrl);
      }
      sanitizedProj.scenes = sanitizedProj.scenes.map((sc) => {
        const nextSc = (sc && typeof sc === 'object') ? sc : { type: 'hero-wall' };
        if (nextSc.screenshotUrl) nextSc.screenshotUrl = sanitizeImageUrl(nextSc.screenshotUrl);
        return nextSc;
      });
      importedProject = sanitizedProj;
      activeSceneIdx = 0;
      mode = 'imported';
      updateModeButtons(); renderCompList(); renderInspectorForm(); updateHeader(); syncEngine(true);
      setStatus(`已成功导入 ${sanitizedProj.scenes.length} 幕，点击右侧任意一幕可单独改字/换组件/合并拆分/调时长，或直接导出 MP4`);
      return sanitizedProj;
    }

    const modal = $('jsonModal');
    const openModal = () => {
      if (!modal) return;
      $('jsonModalErr').textContent = '';
      modal.hidden = false;
      modal.setAttribute('aria-hidden', 'false');
      $('jsonModalInput').focus();
    };
    const closeModal = () => {
      if (!modal) return;
      modal.hidden = true;
      modal.setAttribute('aria-hidden', 'true');
    };
    if ($('importJsonBtn')) $('importJsonBtn').onclick = openModal;
    if ($('closeModalBtn')) $('closeModalBtn').onclick = closeModal;
    if ($('cancelModalBtn')) $('cancelModalBtn').onclick = closeModal;
    if (modal) modal.onclick = (e) => { if (e.target === modal) closeModal(); };
    if ($('fillDemoJsonBtn')) {
      $('fillDemoJsonBtn').onclick = () => {
        const sampleIds = ['01', '22', '24', '25', '35'];
        const sample = {
          title: 'Agares_5幕导入示例',
          aspectRatio: activeAspect,
          skin: activeSkin,
          transparentBg,
          fps: 30,
          scenes: sampleIds.map((id) => clone(compState[id])),
        };
        $('jsonModalInput').value = JSON.stringify(sample, null, 2);
        $('jsonModalErr').textContent = '';
      };
    }
    if ($('applyJsonBtn')) {
      $('applyJsonBtn').onclick = () => {
        const raw = $('jsonModalInput').value.trim();
        if (!raw) {
          $('jsonModalErr').textContent = '请先粘贴 JSON 内容，或点击左下角「填入 5 幕示例 JSON」体验';
          return;
        }
        try {
          const parsed = JSON.parse(raw);
          pushUndo();
          importScenesJson(parsed);
          closeModal();
        } catch (err) {
          const isSyntax = err instanceof SyntaxError;
          $('jsonModalErr').textContent = isSyntax
            ? 'JSON 格式不完整（请检查括号、引号或末尾多余逗号，也可点左下角填入示例对照）'
            : `导入失败：${err.message}`;
        }
      };
    }

    $('resetBtn').onclick = () => {
      pushUndo();
      if (mode === 'imported' || mode === 'reel') {
        if (importedProject && importedProject.scenes && importedProject.scenes[activeSceneIdx]) {
          const curType = importedProject.scenes[activeSceneIdx].type;
          const meta = catalog.components.find((c) => c.type === curType) || getComp(activeCompId);
          importedProject.scenes[activeSceneIdx] = clone(meta.defaultData);
          renderInspectorForm(); syncEngine(false);
          setStatus(`已恢复第 ${activeSceneIdx + 1} 幕默认内容（可点 ↶ 撤销 或按 Ctrl+Z 找回）`);
          return;
        }
      }
      const comp = getComp(activeCompId);
      compState[comp.id] = clone(comp.defaultData);
      renderInspectorForm(); syncEngine(true);
      setStatus(`已恢复组件 #${comp.id} 默认示例（可点 ↶ 撤销 或按 Ctrl+Z 找回刚才的修改）`);
    };

    const setExportButtonsDisabled = (disabled) => {
      isExportingVideo = disabled;
      if ($('exportMp4Btn')) $('exportMp4Btn').disabled = disabled;
      if ($('exportGreenMp4Btn')) $('exportGreenMp4Btn').disabled = disabled;
      if ($('exportAlphaZipBtn')) $('exportAlphaZipBtn').disabled = disabled;
      if ($('exportBtn')) $('exportBtn').disabled = disabled;
    };

    const getCurrentExportBaseName = () => (
      screenVideoEl
        ? `${(screenVideoName || 'screen_studio').replace(/\.[^.]+$/, '')}_zoom`
        : (mode === 'imported'
          ? (importedProject && importedProject.title ? importedProject.title : 'agares_imported_reel')
          : (mode === 'reel' ? 'agares_5scenes_reel' : `agares_${activeCompId}_${getComp(activeCompId).type}`))
    );

    const exportMp4Btn = $('exportMp4Btn');
    if (exportMp4Btn) {
      exportMp4Btn.onclick = async () => {
        if (isExportingVideo) return;
        setExportButtonsDisabled(true);
        try {
          await engine.exportMP4(getCurrentExportBaseName(), setStatus, { audioBuffer: uploadedAudioBuffer, sfxPreset, greenScreen: false });
        } catch (err) {
          setStatus(err.message);
        } finally {
          setExportButtonsDisabled(false);
        }
      };
    }

    const exportGreenMp4Btn = $('exportGreenMp4Btn');
    if (exportGreenMp4Btn) {
      exportGreenMp4Btn.onclick = async () => {
        if (isExportingVideo) return;
        setExportButtonsDisabled(true);
        try {
          await engine.exportMP4(getCurrentExportBaseName(), setStatus, { audioBuffer: uploadedAudioBuffer, sfxPreset, greenScreen: true });
        } catch (err) {
          setStatus(err.message);
        } finally {
          setExportButtonsDisabled(false);
        }
      };
    }

    const exportAlphaZipBtn = $('exportAlphaZipBtn');
    if (exportAlphaZipBtn) {
      exportAlphaZipBtn.onclick = async () => {
        if (isExportingVideo) return;
        setExportButtonsDisabled(true);
        try {
          await engine.exportAlphaPngZip(getCurrentExportBaseName(), setStatus, { fps: 24 });
        } catch (err) {
          setStatus(`透明 PNG 序列 ZIP 导出失败：${err.message}`);
        } finally {
          setExportButtonsDisabled(false);
        }
      };
    }

    $('exportBtn').onclick = async () => {
      if (isExportingVideo) return;
      setExportButtonsDisabled(true);
      const autoTurnedOnAlpha = !transparentBg;
      if (autoTurnedOnAlpha) {
        transparentBg = true;
        syncTransparentUI();
      }
      try {
        const name = mode === 'imported'
          ? (importedProject && importedProject.title ? importedProject.title : 'agares_imported_reel')
          : (mode === 'reel' ? 'agares_5scenes_reel' : `agares_${activeCompId}_${getComp(activeCompId).type}`);
        await engine.exportWebM(name, setStatus);
      } catch (err) {
        setStatus(err.message);
      } finally {
        setExportButtonsDisabled(false);
      }
    };

    const exportPngBtn = $('exportPngBtn');
    if (exportPngBtn) {
      exportPngBtn.onclick = () => {
        const baseName = mode === 'single' ? `agares_${activeCompId}_${getComp(activeCompId).type}` : 'agares_frame';
        const name = transparentBg ? `${baseName}_alpha` : baseName;
        const prevExp = engine._isExporting;
        engine._isExporting = true;
        engine.renderAt(engine.curTime);
        const dataUrl = $('stage').toDataURL('image/png');
        engine._isExporting = prevExp;
        engine.renderAt(engine.curTime);
        const a = document.createElement('a');
        a.href = dataUrl;
        a.download = `${name}.png`;
        a.click();
        setStatus(transparentBg
          ? `已保存透明通道 PNG：${name}.png（含 Alpha 透明背景，可直接做贴片）`
          : `已保存当前帧高清 PNG：${name}.png（可直接做封面或图文卡，已自动隐藏红线）`);
      };
    }

    if ($('exportSrtBtn')) {
      $('exportSrtBtn').onclick = () => {
        const srt = exportSrtText();
        const blob = new Blob([srt], { type: 'text/plain;charset=utf-8' });
        const name = (buildCurrentProject().title || 'agares_subtitles').replace(/[\\/:*?"<>|]/g, '_');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${name}.srt`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        setStatus(`已导出剪映精确字幕：${name}.srt（共 ${engine.timeline.length} 条时间轴字幕）`);
      };
    }

    if ($('saveProjBtn')) {
      $('saveProjBtn').onclick = () => {
        const proj = buildCurrentProject();
        proj.sfxPreset = sfxPreset;
        const blob = new Blob([JSON.stringify(proj, null, 2)], { type: 'application/json;charset=utf-8' });
        const name = (proj.title || 'agares_project').replace(/[\\/:*?"<>|]/g, '_');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `${name}.agares.json`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 2000);
        setStatus(`已保存工程文件：${name}.agares.json（随时可在任意电脑打开继续编辑）`);
      };
    }

    if ($('loadProjBtn') && $('projFileInput')) {
      $('loadProjBtn').onclick = () => $('projFileInput').click();
      $('projFileInput').onchange = async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          await importProjectFile(file);
        } catch (err) {
          setStatus(`工程文件读取失败：${err.message}`);
        } finally {
          e.target.value = '';
        }
      };
    }

    $('copyJsonBtn').onclick = () => copyText(JSON.stringify(buildCurrentProject(), null, 2), '已复制 scenes.json');
    $('copyAiBtn').onclick = () => {
      const comp = getComp(activeCompId);
      copyText(
        `请使用 Agares Skill 组件动效库的 #${comp.id}（${comp.name || comp.title}，type="${comp.type}"，${comp.cameraSlot} 机位），画幅 ${activeAspect}，世界观 ${activeSkin}${transparentBg ? '，开启 transparentBg: true' : ''}，把文案改成我的主题并输出标准 scenes.json。`,
        '已复制给豆包 / Codex / Claude / Antigravity 的调用指令'
      );
    };

    global.warmOrangeStudio = {
      escapeHtml,
      getCatalog: () => clone(catalog),
      selectComponent: (id) => {
        if (!compState[id]) return false;
        mode = 'single'; activeCompId = id; activePresetId = '';
        activeSkin = getComp(id).defaultSkin || activeSkin;
        updateModeButtons(); renderPresetBar(); renderCompList(); renderSkinPicker(); renderBrandAccentUI(); renderInspectorForm(); updateHeader(); syncEngine(true);
        return true;
      },
      setSkin: (skinId) => {
        if (!catalog.skins.some((s) => s.id === skinId)) return false;
        activeSkin = skinId;
        renderSkinPicker();
        renderBrandAccentUI();
        engine.setSkin(skinId);
        return true;
      },
      setBrandAccent: (hexColor) => setBrandAccent(hexColor, true),
      applyPreset: (presetId) => applyTopicPreset(presetId),
      runVoiceAutoCut,
      mergeScene: (idx, dir = 'next') => {
        if (!VoiceBeat || !importedProject || !Array.isArray(importedProject.scenes)) return false;
        const res = VoiceBeat.mergeAdjacentScenes(importedProject.scenes, idx ?? activeSceneIdx, dir);
        if (!res) return false;
        pushUndo();
        importedProject.scenes = res.scenes;
        activeSceneIdx = res.activeIndex;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
        return true;
      },
      splitScene: (idx, ratio = 0.5) => {
        if (!VoiceBeat || !importedProject || !Array.isArray(importedProject.scenes)) return false;
        const res = VoiceBeat.splitSceneAt(importedProject.scenes, idx ?? activeSceneIdx, ratio, catalog.components);
        if (!res) return false;
        pushUndo();
        importedProject.scenes = res.scenes;
        activeSceneIdx = res.activeIndex;
        syncEngine(false); renderInspectorForm(); updateHeader(); seekToScene(activeSceneIdx);
        return true;
      },
      setTransparentBg: (on) => {
        transparentBg = !!on;
        syncTransparentUI();
        return transparentBg;
      },
      setGreenScreenBg: (on) => {
        greenScreenBg = !!on;
        if (greenScreenBg && transparentBg) { transparentBg = false; syncTransparentUI(); }
        syncGreenScreenUI();
        return greenScreenBg;
      },
      setKaraokeMode: (m) => {
        karaokeMode = ['karaoke', 'standard', 'off'].includes(m) ? m : 'karaoke';
        syncKaraokeUI();
        return karaokeMode;
      },
      generateShareLink: buildShareUrl,
      loadFromShareHash,
      setScreenZoomKeyframes: (kfs) => {
        screenKeyframes = ScreenZoom ? ScreenZoom.normalizeZoomKeyframes(kfs || [], engine.totalDuration) : (kfs || []);
        if (engine.screenConfig) engine.updateScreenKeyframes(screenKeyframes);
        renderZoomKeyframesUI();
        return screenKeyframes;
      },
      updateInputs: (patch) => { Object.assign(compState[activeCompId], patch || {}); renderInspectorForm(); syncEngine(true); },
      importScenesJson,
      setSafeZone: (on) => {
        engine.setSafeZone(!!on);
        if (safeZoneBtn) {
          safeZoneBtn.textContent = engine.showSafeZone ? '📐 安全区：开' : '📐 安全区：关';
          safeZoneBtn.classList.toggle('is-on', engine.showSafeZone);
        }
      },
      getProjectJson: () => buildCurrentProject(),
      selectScene: (idx) => {
        if (!importedProject || !importedProject.scenes || !importedProject.scenes[idx]) return false;
        activeSceneIdx = idx;
        renderInspectorForm(); updateHeader(); seekToScene(idx); renderTimelineBar();
        return true;
      },
      setSfxPreset: (p) => { sfxPreset = ['off', 'subtle', 'cinema'].includes(p) ? p : 'subtle'; syncSfxUI(); return sfxPreset; },
      setScreenshotDataUrl: (dataUrl, fx, fy, name = 'product-shot.png') => {
        if (typeof fx === 'number') shotFocusX = fx;
        if (typeof fy === 'number') shotFocusY = fy;
        applyUploadedScreenshot(dataUrl, name, false);
        return Boolean(uploadedScreenshotUrl);
      },
      exportSrtText,
      undo: performUndo,
      exportWebM: (name) => engine.exportWebM(name, setStatus),
      exportMP4: (name, opts) => engine.exportMP4(name, setStatus, { audioBuffer: uploadedAudioBuffer, sfxPreset, ...(opts || {}) }),
      exportGreenScreenMP4: (name, opts) => engine.exportMP4(name, setStatus, { audioBuffer: uploadedAudioBuffer, sfxPreset, greenScreen: true, ...(opts || {}) }),
      exportAlphaPngZip: (name, opts) => engine.exportAlphaPngZip(name, setStatus, opts || {}),
    };

    // Priority 1: Share link hash (#s=...) auto-unpack & load
    let loadedFromShare = false;
    if (global.location && global.location.hash && ShareLink && ShareLink.extractShareToken(global.location.hash)) {
      try {
        loadedFromShare = await loadFromShareHash(global.location.hash);
      } catch (err) {
        setStatus(`分享链接解析失败（已拦截非法或损坏数据）：${err.message}`);
      }
    }
    window.addEventListener('hashchange', () => {
      if (global.location && global.location.hash && ShareLink && ShareLink.extractShareToken(global.location.hash)) {
        loadFromShareHash(global.location.hash).catch((err) => {
          setStatus(`分享链接解析失败：${err.message}`);
        });
      }
    });

    if (!loadedFromShare && params.get('preset') && PresetsLib && PresetsLib.getPresetById(params.get('preset'))) {
      applyTopicPreset(params.get('preset'));
    }

    // Auto-load scenes sent from checker.html ("一键切幕送入 Studio") OR restore localStorage draft
    let loadedFromChecker = false;
    try {
      const pendingRaw = !loadedFromShare ? localStorage.getItem('agares_pending_scenes') : null;
      if (pendingRaw && (params.get('from') === 'checker' || !params.get('id'))) {
        localStorage.removeItem('agares_pending_scenes');
        const pendingObj = JSON.parse(pendingRaw);
        if (pendingObj && Array.isArray(pendingObj.scenes) && pendingObj.scenes.length) {
          const built = buildScenesFromSubtitleCues(pendingObj.scenes, pendingObj.title || '口播体检自动配片');
          if (pendingObj.aspectRatio === '9:16' || pendingObj.aspectRatio === '16:9') built.aspectRatio = pendingObj.aspectRatio;
          if (pendingObj.skin) built.skin = pendingObj.skin;
          built.karaokeMode = pendingObj.karaokeMode || 'karaoke';
          importScenesJson(built);
          loadedFromChecker = true;
          setStatus(`🚀 已载入口播体检切分的 ${built.scenes.length} 幕分镜并默认开启逐词 Karaoke 字幕烧录！`);
        }
      }
    } catch {}

    if (!loadedFromShare && !loadedFromChecker && !params.get('id') && !params.get('from') && !params.get('preset')) {
      try {
        const draftRaw = localStorage.getItem(AUTOSAVE_KEY);
        if (draftRaw) {
          const d = JSON.parse(draftRaw);
          if (d && d.v === 5) {
            if (d.sfxPreset) { sfxPreset = d.sfxPreset; syncSfxUI(); }
            if (d.uploadedScreenshotUrl) {
              uploadedScreenshotUrl = sanitizeImageUrl(d.uploadedScreenshotUrl);
              uploadedScreenshotName = d.uploadedScreenshotName || '已存实拍截图';
              if (typeof d.shotFocusX === 'number') shotFocusX = d.shotFocusX;
              if (typeof d.shotFocusY === 'number') shotFocusY = d.shotFocusY;
              syncShotUI();
            }
            if (d.activeAspect === '9:16' || d.activeAspect === '16:9') { activeAspect = d.activeAspect; $('arSelect').value = activeAspect; }
            if (d.activeSkin && catalog.skins.some((s) => s.id === d.activeSkin)) activeSkin = d.activeSkin;
            if (d.activeBrandAccent) activeBrandAccent = sanitizeHexColor(d.activeBrandAccent);
            if (d.activePresetId) activePresetId = String(d.activePresetId);
            if (typeof d.transparentBg === 'boolean') { transparentBg = d.transparentBg; syncTransparentUI(); }
            if (typeof d.greenScreenBg === 'boolean') { greenScreenBg = d.greenScreenBg; syncGreenScreenUI(); }
            if (['karaoke', 'standard', 'off'].includes(d.karaokeMode)) { karaokeMode = d.karaokeMode; syncKaraokeUI(); }
            if ((d.mode === 'imported' || d.mode === 'reel') && d.importedProject && Array.isArray(d.importedProject.scenes) && d.importedProject.scenes.length) {
              importedProject = d.importedProject;
              activeSceneIdx = Math.min(d.activeSceneIdx || 0, importedProject.scenes.length - 1);
              mode = d.mode;
              updateModeButtons(); renderPresetBar(); renderCompList(); renderSkinPicker(); renderBrandAccentUI(); renderInspectorForm(); updateHeader(); syncEngine(false);
              setStatus(`已自动恢复上次编辑草稿（共 ${importedProject.scenes.length} 幕）`);
            } else if (d.activeCompId && compState[d.activeCompId]) {
              activeCompId = d.activeCompId;
              if (d.activeCompData) compState[activeCompId] = d.activeCompData;
              renderPresetBar(); renderCompList(); renderSkinPicker(); renderBrandAccentUI(); renderInspectorForm(); updateHeader(); syncEngine(false);
            }
          }
        }
      } catch {}
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);

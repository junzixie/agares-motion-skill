/* Warm Orange Motion Skill — Studio Interactive Controller (Pure 9-Component Motion Library) */
(function (global) {
  'use strict';

  const { MotionStageEngine } = global.WarmOrangeEngine;

  let catalog = null;
  let engine = null;
  let mode = 'single'; // 'single' | 'reel'
  let activeCompId = '01';
  let activeAspect = '16:9';
  let activeSkin = 'obsidian-dark';
  let compState = {};

  const $ = (id) => document.getElementById(id);
  const clone = (o) => JSON.parse(JSON.stringify(o));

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

  function buildCurrentProject() {
    if (mode === 'reel') {
      const reelIds = ['01', '02', '05', '06', '08'];
      return {
        title: 'Agares Skill 组件动效库_5幕整片样例',
        aspectRatio: activeAspect,
        skin: activeSkin,
        fps: 30,
        scenes: reelIds.map((id) => clone(compState[id])),
      };
    }
    const comp = getComp(activeCompId);
    return {
      title: `${comp.id}_${comp.type}`,
      aspectRatio: activeAspect,
      skin: activeSkin,
      fps: 30,
      scenes: [clone(compState[comp.id])],
    };
  }

  function syncEngine(resetTime = false) {
    const proj = buildCurrentProject();
    const prevT = engine.curTime;
    engine.setProject(proj);
    if (!resetTime && prevT < engine.totalDuration) {
      engine.curTime = prevT;
      engine.renderAt(prevT);
    }
    const arDim = activeAspect === '9:16' ? '1080×1920' : '1920×1080';
    $('specPill').textContent = `${activeAspect} · ${arDim} · 30fps · ${engine.totalDuration.toFixed(1)}s`;
  }

  function updateHeader() {
    if (mode === 'reel') {
      $('stageEyebrow').textContent = '整片多幕连播模式（5 幕串联）';
      $('stageTitle').textContent = '#01 卡片墙 → #02 章节 → #05 成本 → #06 对决 → #08 红章验收';
      return;
    }
    const comp = getComp(activeCompId);
    $('stageEyebrow').textContent = `组件 #${comp.id} · ${comp.group}`;
    $('stageTitle').textContent = comp.title;
  }

  function updateModeButtons() {
    $('modeSingleBtn').classList.toggle('active', mode === 'single');
    $('modeReelBtn').classList.toggle('active', mode === 'reel');
  }

  function renderCompList() {
    const q = ($('searchInput').value || '').trim().toLowerCase();
    const grp = $('groupFilter').value;
    const listEl = $('compList');
    listEl.innerHTML = '';

    const filtered = catalog.components.filter((c) => {
      if (grp && c.group !== grp) return false;
      if (!q) return true;
      return `${c.id} ${c.title} ${c.group} ${c.desc} ${c.type}`.toLowerCase().includes(q);
    });
    $('compCount').textContent = `${filtered.length} / ${catalog.components.length}`;

    filtered.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'comp-item' + (mode === 'single' && c.id === activeCompId ? ' active' : '');
      btn.innerHTML = `
        <div class="comp-top">
          <span class="comp-id">#${c.id}</span>
          <span class="comp-group">${c.group}</span>
        </div>
        <div class="comp-name">${c.title}</div>
        <div class="comp-desc">${c.desc}</div>
      `;
      btn.onclick = () => {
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
        setStatus(`已切换至组件 #${c.id} · ${c.title}`);
      };
      listEl.appendChild(btn);
    });
  }

  function renderSkinPicker() {
    const wrap = $('skinPicker');
    wrap.innerHTML = '';
    catalog.skins.forEach((sk) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'skin-chip' + (sk.id === activeSkin ? ' active' : '');
      btn.innerHTML = `<span class="swatch" style="background:${sk.swatch}"></span><span>${sk.name}</span>`;
      btn.onclick = () => {
        activeSkin = sk.id;
        renderSkinPicker();
        engine.setSkin(sk.id);
        setStatus(`已切换皮肤：${sk.name}`);
      };
      wrap.appendChild(btn);
    });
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
    el.oninput = () => { obj[key] = el.value; syncEngine(false); };
    return el;
  }

  function bindNumber(obj, key, min = 0, max = 999999, step = 1) {
    const el = document.createElement('input');
    el.type = 'number';
    el.min = min; el.max = max; el.step = step;
    el.value = obj[key] ?? 0;
    el.oninput = () => { obj[key] = Number(el.value); syncEngine(false); };
    return el;
  }

  function bindLinesArray(obj, key, maxCount = 9) {
    const el = document.createElement('textarea');
    el.rows = Math.min(5, maxCount);
    el.value = (obj[key] || []).join('\n');
    el.oninput = () => {
      obj[key] = el.value.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).slice(0, maxCount);
      syncEngine(false);
    };
    return el;
  }

  function renderInspectorForm() {
    const box = $('dynamicForm');
    box.innerHTML = '';
    if (mode === 'reel') {
      const note = document.createElement('div');
      note.className = 'list-row';
      note.innerHTML = '<div style="font-weight:700;color:#f4f6fa">整片连播模式</div><div style="color:#8b95a7;line-height:1.5">串联 #01、#02、#05、#06、#08 五个动效组件。切回「单组件编辑」修改任意文案后，这里会自动同步。</div>';
      box.appendChild(note);
      return;
    }

    const comp = getComp(activeCompId);
    const d = compState[comp.id];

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
    }

    box.appendChild(makeField('底部短字幕（去标点，空格断句）', bindText(d, 'subtitle')));
    const rSub = document.createElement('div'); rSub.className = 'grid-2';
    rSub.appendChild(makeField('字幕黄字高亮词', bindText(d, 'subtitleHighlight')));
    rSub.appendChild(makeField('镜头时长（秒）', bindNumber(d, 'duration', 1.8, 10, 0.2)));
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

    const params = new URLSearchParams(location.search);
    if (params.get('id') && compState[params.get('id')]) activeCompId = params.get('id');
    if (params.get('ar') === '9:16' || params.get('ar') === '16:9') activeAspect = params.get('ar');
    if (params.get('skin') && catalog.skins.some((s) => s.id === params.get('skin'))) activeSkin = params.get('skin');
    else activeSkin = getComp(activeCompId).defaultSkin || 'obsidian-dark';

    $('arSelect').value = activeAspect;

    engine = new MotionStageEngine($('stage'));
    renderCompList();
    renderSkinPicker();
    renderInspectorForm();
    updateHeader();
    syncEngine(true);

    engine.startLoop((cur, total) => {
      $('scrubber').value = Math.round((cur / total) * 1000);
      $('clockTxt').textContent = `${cur.toFixed(2)}s / ${total.toFixed(2)}s`;
    });

    $('searchInput').oninput = renderCompList;
    $('groupFilter').onchange = renderCompList;

    $('modeSingleBtn').onclick = () => {
      mode = 'single'; updateModeButtons(); renderCompList(); renderInspectorForm(); updateHeader(); syncEngine(true);
    };
    $('modeReelBtn').onclick = () => {
      mode = 'reel'; updateModeButtons(); renderCompList(); renderInspectorForm(); updateHeader(); syncEngine(true);
      setStatus('已切换至 5 幕整片连播模式');
    };

    $('arSelect').onchange = (e) => { activeAspect = e.target.value; syncEngine(false); setStatus(`已切换画幅：${activeAspect}`); };
    $('playBtn').onclick = () => { engine.playing = !engine.playing; $('playBtn').textContent = engine.playing ? '⏸ 暂停' : '▶ 播放'; };
    $('replayBtn').onclick = () => { engine.curTime = 0; engine.lastCueKey = ''; engine.playing = true; $('playBtn').textContent = '⏸ 暂停'; };
    $('sfxBtn').onclick = () => { engine.sfxEnabled = !engine.sfxEnabled; $('sfxBtn').textContent = engine.sfxEnabled ? '🔊 音效：开' : '🔇 音效：关'; };
    $('scrubber').oninput = (e) => { engine.playing = false; $('playBtn').textContent = '▶ 播放'; engine.curTime = (Number(e.target.value) / 1000) * engine.totalDuration; };

    $('resetBtn').onclick = () => {
      const comp = getComp(activeCompId);
      compState[comp.id] = clone(comp.defaultData);
      renderInspectorForm(); syncEngine(true); setStatus(`已恢复组件 #${comp.id} 默认示例`);
    };

    $('exportBtn').onclick = async () => {
      try {
        const name = mode === 'reel' ? 'agares_5scenes_reel' : `agares_${activeCompId}_${getComp(activeCompId).type}`;
        await engine.exportWebM(name, setStatus);
      } catch (err) { setStatus(err.message); }
    };

    const exportPngBtn = $('exportPngBtn');
    if (exportPngBtn) {
      exportPngBtn.onclick = () => {
        const name = mode === 'reel' ? 'agares_frame' : `agares_${activeCompId}_${getComp(activeCompId).type}`;
        const a = document.createElement('a');
        a.href = $('stage').toDataURL('image/png');
        a.download = `${name}.png`;
        a.click();
        setStatus(`已保存当前帧高清 PNG：${name}.png（可直接做封面或图文卡）`);
      };
    }

    $('copyJsonBtn').onclick = () => copyText(JSON.stringify(buildCurrentProject(), null, 2), '已复制 scenes.json');
    $('copyAiBtn').onclick = () => {
      const comp = getComp(activeCompId);
      copyText(
        `请使用Agares Skill 组件动效库 的 #${comp.id}（${comp.title}，type="${comp.type}"），画幅 ${activeAspect}，皮肤 ${activeSkin}，把文案改成我的主题并输出标准 scenes.json。`,
        '已复制给豆包 / WorkBuddy / Codex 的调用指令'
      );
    };

    global.warmOrangeStudio = {
      getCatalog: () => clone(catalog),
      selectComponent: (id) => {
        if (!compState[id]) return false;
        mode = 'single'; activeCompId = id;
        updateModeButtons(); renderCompList(); renderInspectorForm(); updateHeader(); syncEngine(true);
        return true;
      },
      updateInputs: (patch) => { Object.assign(compState[activeCompId], patch || {}); renderInspectorForm(); syncEngine(true); },
      getProjectJson: () => buildCurrentProject(),
      exportWebM: (name) => engine.exportWebM(name, setStatus),
    };
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);

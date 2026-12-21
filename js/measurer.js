(function () {
  'use strict';

  var MARGIN = 1.1;

  var state = {
    L: 10, W: 8, h1: 2.7, h2: 2.7,
    exts: [],
    corners: 0,
    deco: { pilaster: 0, zamok: 0, friz: 0 },
    walls: [],
    selected: null,
    modalWall: null
  };

  function num(v, def) {
    var n = parseFloat(String(v).replace(',', '.'));
    return isFinite(n) && n > 0 ? n : def;
  }

  function fmt(n) {
    return n.toLocaleString('ru-RU', { maximumFractionDigits: 1, minimumFractionDigits: 1 });
  }

  // ===== geometry =====

  function sides() {
    return [
      { id: 'A', p: [0, state.W], d: [1, 0], n: [0, 1], len: state.L },
      { id: 'B', p: [state.L, 0], d: [0, 1], n: [1, 0], len: state.W },
      { id: 'C', p: [state.L, 0], d: [-1, 0], n: [0, -1], len: state.L },
      { id: 'D', p: [0, state.W], d: [0, -1], n: [-1, 0], len: state.W }
    ];
  }

  function sidePoint(side, t, off) {
    return [side.p[0] + side.d[0] * t + side.n[0] * (off || 0), side.p[1] + side.d[1] * t + side.n[1] * (off || 0)];
  }

  function buildWalls(preserve) {
    var H = state.h1 + state.h2;
    var walls = [];
    var letter = 69; // E onwards for annex walls

    function w(id, label, a, b, h, dashed) {
      var old = preserve && preserve[id];
      var len = Math.sqrt(Math.pow(b[0] - a[0], 2) + Math.pow(b[1] - a[1], 2));
      walls.push({
        id: id, label: label, x1: a[0], y1: a[1], x2: b[0], y2: b[1],
        len: len, height: old ? old.height : h,
        openings: old ? old.openings : [], dashed: !!dashed
      });
    }

    var byWall = {};
    state.exts.forEach(function (ext, i) {
      (byWall[ext.wall] = byWall[ext.wall] || []).push({ ext: ext, idx: i });
    });

    sides().forEach(function (side) {
      var list = (byWall[side.id] || []).slice().sort(function (a, b) { return a.ext.along - b.ext.along; });
      // order intervals by center
      list.forEach(function (item) { item.t1 = Math.max(0, side.len / 2 - item.ext.along / 2); item.t2 = Math.min(side.len, side.len / 2 + item.ext.along / 2); });
      list.sort(function (a, b) { return a.t1 - b.t1; });

      var t = 0;
      list.forEach(function (item) {
        if (item.t1 > t) w(side.id + ':' + t, side.id, sidePoint(side, t), sidePoint(side, item.t1), H);
        // main wall above the annex
        w(side.id + ':m' + item.idx, side.id, sidePoint(side, item.t1), sidePoint(side, item.t2), Math.max(0, H - item.ext.h), true);
        // annex walls
        var pOut1 = sidePoint(side, item.t1, item.ext.depth);
        var pOut2 = sidePoint(side, item.t2, item.ext.depth);
        w('x' + item.idx + 'a', String.fromCharCode(letter++), sidePoint(side, item.t1), pOut1, item.ext.h);
        w('x' + item.idx + 'b', String.fromCharCode(letter++), pOut1, pOut2, item.ext.h);
        w('x' + item.idx + 'c', String.fromCharCode(letter++), pOut2, sidePoint(side, item.t2), item.ext.h);
        t = item.t2;
      });
      if (t < side.len) w(side.id + ':' + t, side.id, sidePoint(side, t), sidePoint(side, side.len), H);
    });
    return walls;
  }

  function wallById(id) {
    return state.walls.find(function (w) { return w.id === id; });
  }

  function preserveMap() {
    var map = {};
    state.walls.forEach(function (wall) { map[wall.id] = wall; });
    return map;
  }

  function outlinePolygons() {
    var polys = [[[0, 0], [state.L, 0], [state.L, state.W], [0, state.W]]];
    state.exts.forEach(function (ext) {
      var side = sides().find(function (s) { return s.id === ext.wall; });
      if (!side) return;
      var t1 = Math.max(0, side.len / 2 - ext.along / 2);
      var t2 = Math.min(side.len, side.len / 2 + ext.along / 2);
      polys.push([sidePoint(side, t1), sidePoint(side, t1, ext.depth), sidePoint(side, t2, ext.depth), sidePoint(side, t2)]);
    });
    return polys;
  }

  // ===== elements =====

  var paramsEl = document.getElementById('shape-params');
  var extListEl = document.getElementById('ext-list');
  var addExtBtn = document.getElementById('add-ext');
  var planEl = document.getElementById('plan-svg');
  var openingsEl = document.getElementById('openings-list');
  var toolsEl = document.getElementById('tool-panel');
  var resultEl = document.getElementById('measure-result');
  var toCalcBtn = document.getElementById('to-calculator');

  var modalEl = document.getElementById('wall-modal');
  var modalTitle = document.getElementById('wall-modal-title');
  var modalH = document.getElementById('wall-modal-height');
  var modalOpenings = document.getElementById('wall-modal-openings');
  var modalType = document.getElementById('wall-modal-type');
  var modalW = document.getElementById('wall-modal-width');
  var modalH2 = document.getElementById('wall-modal-height2');

  // ===== rendering =====

  function renderParams() {
    function field(label, id, value) {
      return '<div class="form-group" style="margin-bottom:0;"><label class="form-label" for="' + id + '">' + label + '</label>' +
        '<input type="number" id="' + id + '" class="form-input" data-param="' + id.slice(6) + '" value="' + value + '" step="0.1" min="0.1" inputmode="decimal"></div>';
    }
    paramsEl.innerHTML =
      field('Длина дома, м', 'param-L', state.L) +
      field('Ширина дома, м', 'param-W', state.W) +
      field('Высота 1 этажа, м', 'param-h1', state.h1) +
      field('Высота 2 этажа, м', 'param-h2', state.h2);
  }

  function renderExts() {
    var html = '';
    state.exts.forEach(function (ext, i) {
      var opts = '';
      ['A', 'B', 'C', 'D'].forEach(function (s) {
        opts += '<option value="' + s + '"' + (ext.wall === s ? ' selected' : '') + '>стена ' + s + '</option>';
      });
      function numField(f, label, value) {
        return '<label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--color-text-secondary);">' + label +
          '<input type="number" class="form-input" style="width:76px;" data-ext="' + i + '" data-ext-field="' + f + '" value="' + value + '" step="0.1" min="0.1" inputmode="decimal"></label>';
      }
      html += '<div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;border:1px solid var(--color-divider);border-radius:10px;padding:10px 12px;">' +
        '<select class="form-input" style="width:auto;" data-ext="' + i + '" data-ext-field="wall" aria-label="Стена пристройки">' + opts + '</select>' +
        numField('along', 'по стене, м', ext.along) +
        numField('depth', 'выступ, м', ext.depth) +
        numField('h', 'высота, м', ext.h) +
        '<button type="button" class="opening-remove" data-ext-remove="' + i + '" aria-label="Удалить пристройку" style="margin-left:auto;">×</button></div>';
    });
    extListEl.innerHTML = html;
  }

  function renderPlan() {
    var polys = outlinePolygons();
    var minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    polys.forEach(function (poly) {
      poly.forEach(function (p) {
        minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]);
        minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]);
      });
    });
    var pad = 1.4;
    planEl.setAttribute('viewBox', (minX - pad) + ' ' + (minY - pad) + ' ' + (maxX - minX + pad * 2) + ' ' + (maxY - minY + pad * 2));

    var svg = polys.map(function (poly) {
      return '<polygon points="' + poly.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') + '" fill="#E8EFEF" stroke="none"/>';
    }).join('');
    state.walls.forEach(function (wall) {
      var selected = wall.id === state.selected;
      var midX = (wall.x1 + wall.x2) / 2;
      var midY = (wall.y1 + wall.y2) / 2;
      var len = wall.len || 1;
      var offX = -(wall.y2 - wall.y1) / len * 0.7;
      var offY = (wall.x2 - wall.x1) / len * 0.7;
      svg += '<line class="plan-wall' + (selected ? ' plan-wall-selected' : '') + (wall.dashed ? ' plan-wall-dashed' : '') + '" data-wall="' + wall.id + '"' +
        ' x1="' + wall.x1 + '" y1="' + wall.y1 + '" x2="' + wall.x2 + '" y2="' + wall.y2 + '"/>';
      svg += '<text class="plan-label" x="' + (midX + offX) + '" y="' + (midY + offY) + '" text-anchor="middle">' + wall.label + ' · ' + fmt(wall.len) + ' м</text>';
      if (wall.openings.length) {
        svg += '<circle class="plan-badge" cx="' + (midX - offX) + '" cy="' + (midY - offY) + '" r="0.42"/>' +
          '<text class="plan-badge-text" x="' + (midX - offX) + '" y="' + (midY - offY + 0.15) + '" text-anchor="middle">' + wall.openings.length + '</text>';
      }
    });
    planEl.innerHTML = svg;
  }

  function renderOpenings() {
    var all = [];
    state.walls.forEach(function (wall) {
      wall.openings.forEach(function (op, idx) { all.push({ wall: wall, idx: idx, op: op }); });
    });
    if (!all.length) {
      openingsEl.innerHTML = '<span style="font-size:14px;color:var(--color-text-tertiary);">Проёмов пока нет. Нажмите на стену на схеме и добавьте окно или дверь.</span>';
      return;
    }
    var html = '';
    all.forEach(function (item) {
      html += '<div class="opening-row">' +
        '<span class="opening-type">' + (item.op.type === 'door' ? 'Дверь' : 'Окно') + '</span> ' +
        item.op.w + ' × ' + item.op.h + ' м · стена ' + item.wall.label +
        '<button type="button" class="opening-remove" data-opening-remove="' + item.wall.id + ':' + item.idx + '" aria-label="Удалить проём">×</button></div>';
    });
    openingsEl.innerHTML = html;
  }

  function renderTools() {
    function chip(label, key) {
      return '<div class="tool-chip"><span>' + label + '</span><button type="button" data-deco-minus="' + key + '" aria-label="Меньше">−</button><b>' + state.deco[key] + '</b><button type="button" data-deco-plus="' + key + '" aria-label="Больше">+</button></div>';
    }
    toolsEl.innerHTML =
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<button type="button" class="btn btn-secondary btn-sm" data-add-opening="window">+ Окно</button>' +
        '<button type="button" class="btn btn-secondary btn-sm" data-add-opening="door">+ Дверь</button>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;align-items:flex-start;">' +
        '<div class="tool-chip"><span>Углы</span><button type="button" data-corner-minus aria-label="Меньше">−</button><b>' + state.corners + '</b><button type="button" data-corner-plus aria-label="Больше">+</button></div>' +
        chip('Пилястры', 'pilaster') + chip('Замки', 'zamok') + chip('Фризы', 'friz') +
      '</div>';
  }

  function calc() {
    var gross = 0, openingsArea = 0, openingsCount = 0;
    state.walls.forEach(function (wall) {
      gross += wall.len * wall.height;
      wall.openings.forEach(function (op) { openingsArea += op.w * op.h; openingsCount++; });
    });
    var net = Math.max(0, gross - openingsArea);
    return { gross: gross, openingsArea: openingsArea, net: net, withMargin: net * MARGIN, openingsCount: openingsCount };
  }

  function updateResult() {
    var r = calc();
    var values = [
      fmt(r.gross) + ' м²',
      '− ' + fmt(r.openingsArea) + ' м² (' + r.openingsCount + ' шт.)',
      fmt(r.net) + ' м²',
      fmt(r.withMargin) + ' м²'
    ];
    resultEl.querySelectorAll('.total-line').forEach(function (line, i) {
      if (values[i]) line.querySelector('.total-value').textContent = values[i];
    });
    toCalcBtn.disabled = r.net < 1;
  }

  function rebuild(preserve) {
    state.walls = buildWalls(preserve ? preserveMap() : null);
    if (!state.walls.some(function (wall) { return wall.id === state.selected; })) {
      state.selected = state.walls.length ? state.walls[0].id : null;
    }
    renderPlan();
    renderOpenings();
    updateResult();
  }

  // ===== wall modal =====

  function renderModal() {
    var wall = wallById(state.modalWall);
    if (!wall) return;
    modalTitle.textContent = 'Стена ' + wall.label + ' · ' + fmt(wall.len) + ' м';
    modalH.value = wall.height;
    var html = '';
    wall.openings.forEach(function (op, idx) {
      html += '<div class="opening-row">' +
        '<span class="opening-type">' + (op.type === 'door' ? 'Дверь' : 'Окно') + '</span> ' + op.w + ' × ' + op.h + ' м' +
        '<button type="button" class="opening-remove" data-modal-remove="' + idx + '" aria-label="Удалить проём">×</button></div>';
    });
    modalOpenings.innerHTML = html || '<span style="font-size:13px;color:var(--color-text-tertiary);">Проёмов нет</span>';
  }

  function openWallModal(id, type) {
    if (!id) return;
    state.modalWall = id;
    state.selected = id;
    if (type) modalType.value = type;
    renderPlan();
    renderModal();
    modalEl.classList.add('open');
    modalEl.setAttribute('aria-hidden', 'false');
  }

  function closeWallModal() {
    state.modalWall = null;
    modalEl.classList.remove('open');
    modalEl.setAttribute('aria-hidden', 'true');
  }

  modalEl.addEventListener('click', function (e) {
    if (e.target === modalEl || e.target.closest('[data-modal-close]')) { closeWallModal(); return; }
    var rm = e.target.closest('[data-modal-remove]');
    if (rm) {
      var wall = wallById(state.modalWall);
      if (wall) wall.openings.splice(Number(rm.dataset.modalRemove), 1);
      renderPlan(); renderOpenings(); renderModal(); updateResult();
    }
  });

  modalH.addEventListener('input', function () {
    var wall = wallById(state.modalWall);
    if (!wall) return;
    wall.height = num(modalH.value, wall.height);
    updateResult();
  });

  document.getElementById('wall-modal-add').addEventListener('click', function () {
    var wall = wallById(state.modalWall);
    if (!wall) return;
    wall.openings.push({ type: modalType.value, w: num(modalW.value, 0), h: num(modalH2.value, 0) });
    renderPlan(); renderOpenings(); renderModal(); updateResult();
  });

  // ===== events =====

  paramsEl.addEventListener('input', function (e) {
    var input = e.target.closest('[data-param]');
    if (!input) return;
    var key = input.dataset.param;
    state[key] = num(input.value, state[key]);
    if (key === 'W') state.exts.forEach(function (x) { x.along = Math.min(x.along, state.W - 0.5); });
    if (key === 'L') state.exts.forEach(function (x) { if (x.wall === 'A' || x.wall === 'C') x.along = Math.min(x.along, state.L - 0.5); });
    rebuild(true);
  });

  extListEl.addEventListener('input', function (e) {
    var input = e.target.closest('[data-ext-field]');
    if (!input) return;
    var ext = state.exts[Number(input.dataset.ext)];
    if (!ext) return;
    var field = input.dataset.extField;
    if (field === 'wall') { ext.wall = input.value; }
    else { ext[field] = num(input.value, ext[field]); }
    rebuild(true);
  });

  extListEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-ext-remove]');
    if (!btn) return;
    state.exts.splice(Number(btn.dataset.extRemove), 1);
    state.corners = 4 + 2 * state.exts.length;
    renderExts();
    rebuild(false);
  });

  addExtBtn.addEventListener('click', function () {
    state.exts.push({ wall: 'A', along: 3, depth: 2.5, h: state.h1 });
    state.corners = 4 + 2 * state.exts.length;
    renderExts();
    rebuild(true);
  });

  planEl.addEventListener('click', function (e) {
    var line = e.target.closest('[data-wall]');
    if (line) openWallModal(line.dataset.wall);
  });

  openingsEl.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-opening-remove]');
    if (!btn) return;
    var parts = btn.dataset.openingRemove.split(':');
    var wall = wallById(parts[0]);
    if (wall) wall.openings.splice(Number(parts[1]), 1);
    renderPlan(); renderOpenings(); updateResult();
  });

  toolsEl.addEventListener('click', function (e) {
    var t = e.target;
    var addOpening = t.closest('[data-add-opening]');
    if (addOpening) { openWallModal(state.selected || state.walls[0].id, addOpening.dataset.addOpening); return; }
    if (t.closest('[data-corner-plus]')) { state.corners++; renderTools(); return; }
    if (t.closest('[data-corner-minus]')) { state.corners = Math.max(0, state.corners - 1); renderTools(); return; }
    var plus = t.closest('[data-deco-plus]');
    if (plus) { state.deco[plus.dataset.decoPlus]++; renderTools(); return; }
    var minus = t.closest('[data-deco-minus]');
    if (minus) { state.deco[minus.dataset.decoMinus] = Math.max(0, state.deco[minus.dataset.decoMinus] - 1); renderTools(); return; }
  });

  toCalcBtn.addEventListener('click', function () {
    var r = calc();
    try {
      localStorage.setItem('calculatorState', JSON.stringify({
        product: 'thermopanels',
        area: Math.round(r.net * 10) / 10,
        corners: state.corners,
        slopes: r.openingsCount,
        services: []
      }));
    } catch (err) { /* storage unavailable */ }
    window.location.href = 'calculator.html';
  });

  // ===== init =====
  renderParams();
  renderExts();
  renderTools();
  rebuild(false);
})();
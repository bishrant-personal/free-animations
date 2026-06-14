/*!
 * config-panel.js — shared configuration panel for free-animations artifacts
 * Designed/Developed by Bishrant Tandukar — https://bishrant.com
 *
 * A self-contained, dependency-free control panel that gives every artifact the
 * same look, styling and interactions (scrub-to-adjust numbers, click-to-edit
 * values, palette swatches, shape pickers, a download button). It injects its
 * own scoped CSS (all classes prefixed `cfg-`) so it never clashes with a host
 * page, and builds itself from a declarative field schema — add fields as each
 * artifact needs them.
 *
 * Usage:
 *   <script src="https://cdn.jsdelivr.net/gh/bishrant-personal/free-animations@main/config-panel.js"></script>
 *   const panel = ConfigPanel.create({
 *     mount: document.body,                 // where to append (default: body)
 *     fields: [
 *       { type:'text',   key:'text', label:'Enter Text', value:'HELLO', maxLength:30 },
 *       { type:'number', key:'size', label:'Dot size', min:1, max:14, step:0.05, decimals:2, value:4 },
 *       { type:'number', key:'angle', label:'Direction', min:0, max:360, step:1, decimals:0, suffix:'°', value:45 },
 *       { type:'palette', key:'palette', label:'Palette', value:0, options:[
 *           { name:'Amber', swatch:'linear-gradient(135deg,#f5b042,#f2882a)', value:{hueStart:25,hueRange:35} },
 *       ]},
 *       { type:'shape', key:'shape', label:'Shape', value:'round', options:[
 *           { id:'round', preview:'round', name:'Rounded' },
 *           { id:'square', preview:'square', name:'Square' },
 *       ]},
 *     ],
 *     download: { label:'Download Animation', onClick: (config) => {...} },
 *     onChange: (key, value, config) => {...},   // fired on every change
 *   });
 *   // panel.config  -> live values   |  panel.set(key,value)  |  panel.destroy()
 */
(function (global) {
  'use strict';

  var CSS = [
    '.cfg-panel{--cfg-card:#ece3d8;--cfg-card-edge:#d8cdbf;--cfg-row:#ddd2c4;--cfg-row-hover:#cfc3b3;--cfg-ink:#3a352f;--cfg-ink-soft:#76685a;--cfg-ink-mute:#9b8f80;',
    'width:244px;flex-shrink:0;padding:18px 14px;display:flex;flex-direction:column;gap:8px;box-sizing:border-box;',
    "font-family:'Inter',-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;-webkit-font-smoothing:antialiased;}",
    '@property --cfg-fill{syntax:"<percentage>";inherits:false;initial-value:0%;}',
    '.cfg-panel *{box-sizing:border-box;}',
    '.cfg-card{width:100%;background:linear-gradient(180deg,var(--cfg-card) 0%,var(--cfg-card-edge) 100%);border-radius:18px;padding:9px;position:relative;',
    'box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 -1px 0 rgba(0,0,0,.04) inset,0 30px 60px -20px rgba(0,0,0,.7),0 12px 24px -12px rgba(0,0,0,.5);}',
    '.cfg-card>*:first-child{margin-top:0;}',
    '.cfg-row{display:flex;align-items:center;justify-content:space-between;padding:8px 11px;border-radius:9px;margin-top:4px;user-select:none;position:relative;overflow:hidden;isolation:isolate;background:var(--cfg-row);transition:--cfg-fill 220ms cubic-bezier(.4,0,.2,1);}',
    '.cfg-row.cfg-scrubbable{cursor:ew-resize;background:linear-gradient(to right,var(--cfg-ink) 0%,var(--cfg-ink) var(--cfg-fill,0%),var(--cfg-row) var(--cfg-fill,0%),var(--cfg-row) 100%);}',
    '.cfg-row.cfg-scrubbable:hover{background:linear-gradient(to right,#2b2622 0%,#2b2622 var(--cfg-fill,0%),var(--cfg-row-hover) var(--cfg-fill,0%),var(--cfg-row-hover) 100%);}',
    '.cfg-row.cfg-scrubbing{transition:none;}',
    '.cfg-row.cfg-text-row{flex-direction:column;align-items:stretch;gap:3px;padding:7px 12px;background:#c6b9a7;cursor:text;}',
    '.cfg-row.cfg-text-row:hover{background:#bdb09d;}',
    '.cfg-row.cfg-text-row .cfg-label{font-size:9.5px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;color:var(--cfg-ink-soft);}',
    '.cfg-row.cfg-text-row .cfg-value{font-size:16px;font-weight:700;text-align:left;margin:0 -6px;padding:2px 6px;color:var(--cfg-ink);white-space:normal;overflow-wrap:anywhere;line-height:1.25;}',
    '.cfg-label,.cfg-value{position:relative;z-index:1;font-family:inherit;font-size:11px;letter-spacing:-.01em;color:#fff;mix-blend-mode:difference;}',
    '.cfg-label{font-weight:600;}',
    '.cfg-value{font-weight:500;font-variant-numeric:tabular-nums;padding:3px 7px;margin:-3px -7px;border-radius:4px;cursor:text;min-width:20px;text-align:right;outline:none;transition:background 120ms ease;}',
    '.cfg-value:hover{background:rgba(255,255,255,.18);}',
    '.cfg-value[contenteditable="true"]{background:#fff;color:var(--cfg-ink);mix-blend-mode:normal;box-shadow:0 0 0 2px rgba(58,53,47,.35);cursor:text;}',
    '.cfg-section{margin-top:8px;padding:10px 11px;border-radius:9px;background:var(--cfg-row);display:flex;flex-direction:column;gap:10px;}',
    '.cfg-section-label{font-family:inherit;font-size:11px;font-weight:600;color:var(--cfg-ink);letter-spacing:-.01em;}',
    '.cfg-swatch-list{display:flex;gap:15px 13px;flex-wrap:wrap;}',
    '.cfg-swatch{width:22px;height:22px;border-radius:50%;border:none;cursor:pointer;padding:0;position:relative;background-clip:padding-box;box-shadow:0 0 0 2px var(--cfg-card),0 2px 6px -2px rgba(0,0,0,.25);transition:transform 160ms cubic-bezier(.34,1.6,.64,1),box-shadow 160ms ease;}',
    '.cfg-swatch:hover{transform:scale(1.12);}',
    '.cfg-swatch.active{transform:scale(1.08);box-shadow:0 0 0 2px var(--cfg-card),0 0 0 3px var(--cfg-ink),0 4px 10px -2px rgba(0,0,0,.3);}',
    '.cfg-shape-list{display:flex;gap:16px;flex-wrap:wrap;}',
    '.cfg-shape-btn{width:26px;height:26px;border-radius:7px;border:none;cursor:pointer;padding:0;background:rgba(58,53,47,.06);display:grid;place-items:center;box-shadow:inset 0 0 0 1px rgba(58,53,47,.08);transition:transform 160ms cubic-bezier(.34,1.6,.64,1),box-shadow 160ms ease,background 160ms ease;position:relative;}',
    '.cfg-shape-btn:hover{transform:translateY(-1px) scale(1.06);background:rgba(58,53,47,.13);box-shadow:inset 0 0 0 1px rgba(58,53,47,.20),0 3px 8px -3px rgba(0,0,0,.35);}',
    '.cfg-shape-btn:hover .cfg-shape-preview{background:#1f1b17;transform:scale(1.08);}',
    '.cfg-shape-btn.cfg-diamond-btn:hover .cfg-shape-preview{transform:rotate(45deg) scale(1.08);}',
    '.cfg-shape-btn.active{transform:scale(1.04);background:var(--cfg-card);box-shadow:0 0 0 2px var(--cfg-card),0 0 0 3px var(--cfg-ink);}',
    '.cfg-shape-preview{width:12px;height:12px;background:var(--cfg-ink);display:block;transition:background 160ms ease,transform 160ms ease;}',
    '.cfg-shape-preview.round{border-radius:50%;}',
    '.cfg-shape-preview.square{border-radius:2px;}',
    '.cfg-shape-preview.diamond{transform:rotate(45deg);border-radius:1px;width:9px;height:9px;}',
    '.cfg-shape-preview.hexagon{clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%);}',
    '.cfg-shape-preview.triangle{clip-path:polygon(50% 4%,96% 92%,4% 92%);border-radius:1px;}',
    '.cfg-shape-preview.star{clip-path:polygon(50% 2%,61% 35%,96% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,4% 35%,39% 35%);}',
    '.cfg-swatch::after,.cfg-shape-btn::after{content:attr(data-tip);position:absolute;bottom:calc(100% + 7px);left:50%;transform:translateX(-50%) translateY(3px);font-family:inherit;font-size:10px;font-weight:500;letter-spacing:-.01em;color:#f3ece1;background:#2b2622;padding:4px 8px;border-radius:7px;box-shadow:0 6px 16px -6px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.12);opacity:0;pointer-events:none;white-space:nowrap;transition:opacity 140ms ease,transform 140ms ease;z-index:30;}',
    '.cfg-swatch[data-tip]:hover::after,.cfg-shape-btn[data-tip]:hover::after{opacity:1;transform:translateX(-50%) translateY(0);}',
    '.cfg-download{width:100%;margin-top:20px;padding:11px 12px;border-radius:11px;background:linear-gradient(180deg,#2a2520 0%,#1a1714 60%,#100e0c 100%);color:#f1e9dd;border:none;cursor:pointer;font-family:inherit;font-size:12px;font-weight:500;letter-spacing:-.01em;display:flex;align-items:center;justify-content:center;gap:7px;box-shadow:0 1px 0 rgba(255,255,255,.07) inset,0 8px 18px -8px rgba(0,0,0,.6),0 3px 8px -4px rgba(0,0,0,.5);transition:filter 140ms ease,transform 90ms ease,box-shadow 140ms ease;}',
    '.cfg-download:hover{filter:brightness(1.22);transform:translateY(-1px);}',
    '.cfg-download:active{transform:translateY(0) scale(.98);}',
    '.cfg-download svg{display:block;}'
  ].join('');

  var stylesInjected = false;
  function injectStyles() {
    if (stylesInjected || document.getElementById('cfg-panel-styles')) { stylesInjected = true; return; }
    var s = document.createElement('style');
    s.id = 'cfg-panel-styles';
    s.textContent = CSS;
    document.head.appendChild(s);
    stylesInjected = true;
  }

  function el(tag, cls) { var e = document.createElement(tag); if (cls) e.className = cls; return e; }

  function selectAll(node) {
    var r = document.createRange(); r.selectNodeContents(node);
    var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
  }

  // ── click-to-edit on a value span (shared by text & number fields) ──
  function makeEditable(valueEl, field, opts) {
    var isNum = field.type === 'number';
    valueEl.addEventListener('mousedown', function (e) { e.stopPropagation(); });
    valueEl.addEventListener('click', function (e) {
      e.stopPropagation();
      if (valueEl.contentEditable === 'true') return;
      valueEl.textContent = isNum ? Number(opts.get()).toFixed(field.decimals || 0) : String(opts.get());
      valueEl.contentEditable = 'true';
      valueEl.spellcheck = false;
      valueEl.focus();
      selectAll(valueEl);
    });
    function commit() {
      if (valueEl.contentEditable !== 'true') return;
      var text = valueEl.textContent.trim();
      valueEl.contentEditable = 'false';
      if (isNum) {
        var v = parseFloat(text);
        if (!isNaN(v)) { v = Math.max(field.min, Math.min(field.max, v)); opts.set(v); }
      } else if (text.length > 0) {
        var nv = (field.uppercase === false ? text : text.toUpperCase());
        if (field.maxLength) nv = nv.slice(0, field.maxLength);
        opts.set(nv);
      }
      opts.format();
    }
    valueEl.addEventListener('blur', commit);
    valueEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); valueEl.blur(); }
      else if (e.key === 'Escape') { e.preventDefault(); valueEl.contentEditable = 'false'; opts.format(); valueEl.blur(); }
      else if (isNum) {
        var ok = /[0-9.\-]/, ctrl = ['Backspace','Delete','ArrowLeft','ArrowRight','Tab','Home','End'];
        if (e.key.length === 1 && !ok.test(e.key) && ctrl.indexOf(e.key) < 0) e.preventDefault();
      } else if (field.maxLength) {
        var sel = window.getSelection();
        var hasSel = sel && sel.toString().length > 0;
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && valueEl.textContent.length >= field.maxLength && !hasSel) e.preventDefault();
      }
    });
    if (!isNum && field.maxLength) {
      valueEl.addEventListener('input', function () {
        if (valueEl.textContent.length > field.maxLength) {
          valueEl.textContent = valueEl.textContent.slice(0, field.maxLength);
          var r = document.createRange(); r.selectNodeContents(valueEl); r.collapse(false);
          var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        }
      });
    }
  }

  function create(opts) {
    injectStyles();
    var fields = opts.fields || [];
    var config = {};
    var emit = function (key, val) { if (opts.onChange) opts.onChange(key, val, config); };

    var aside = el('aside', 'cfg-panel');
    var card = el('div', 'cfg-card');
    aside.appendChild(card);

    fields.forEach(function (field) {
      if (field.type === 'text') {
        config[field.key] = field.value != null ? field.value : '';
        var row = el('div', 'cfg-row cfg-text-row');
        var lbl = el('span', 'cfg-label'); lbl.textContent = field.label || field.key;
        var val = el('span', 'cfg-value'); val.textContent = config[field.key];
        row.appendChild(lbl); row.appendChild(val);
        makeEditable(val, field, {
          get: function () { return config[field.key]; },
          set: function (v) { config[field.key] = v; emit(field.key, v); },
          format: function () { if (val.contentEditable !== 'true') val.textContent = config[field.key]; }
        });
        row.addEventListener('click', function (e) {
          if (e.target === val || val.contains(e.target)) return;
          if (val.contentEditable !== 'true') val.click();
        });
        card.appendChild(row);

      } else if (field.type === 'number') {
        config[field.key] = field.value != null ? field.value : field.min;
        var nrow = el('div', 'cfg-row cfg-scrubbable');
        var nlbl = el('span', 'cfg-label'); nlbl.textContent = field.label || field.key;
        var nval = el('span', 'cfg-value');
        nrow.appendChild(nlbl); nrow.appendChild(nval);
        var dec = field.decimals || 0, suf = field.suffix || '';
        var format = function () {
          if (nval.contentEditable === 'true') return;
          nval.textContent = Number(config[field.key]).toFixed(dec) + suf;
          var pct = ((config[field.key] - field.min) / (field.max - field.min)) * 100;
          nrow.style.setProperty('--cfg-fill', pct + '%');
        };
        var setVal = function (v) { config[field.key] = parseFloat(Number(v).toFixed(6)); format(); emit(field.key, config[field.key]); };
        // scrub
        var dragging = false, startX = 0, startVal = 0;
        nrow.addEventListener('mousedown', function (e) {
          if (nval.contentEditable === 'true') return;
          dragging = true; startX = e.clientX; startVal = config[field.key];
          nrow.classList.add('cfg-scrubbing'); document.body.style.cursor = 'ew-resize'; e.preventDefault();
        });
        window.addEventListener('mousemove', function (e) {
          if (!dragging) return;
          var mult = field.step * (e.shiftKey ? 0.25 : 1);
          var v = startVal + (e.clientX - startX) * mult;
          v = Math.max(field.min, Math.min(field.max, Math.round(v / field.step) * field.step));
          setVal(v);
        });
        window.addEventListener('mouseup', function () {
          if (!dragging) return; dragging = false; nrow.classList.remove('cfg-scrubbing'); document.body.style.cursor = '';
        });
        makeEditable(nval, field, { get: function () { return config[field.key]; }, set: function (v) { config[field.key] = v; emit(field.key, v); }, format: format });
        card.appendChild(nrow);
        format();

      } else if (field.type === 'palette') {
        var pi = field.value != null ? field.value : 0;
        config[field.key] = field.options[pi] ? field.options[pi].value : null;
        var psec = el('div', 'cfg-section');
        var plab = el('span', 'cfg-section-label'); plab.textContent = field.label || 'Palette';
        var plist = el('div', 'cfg-swatch-list');
        psec.appendChild(plab); psec.appendChild(plist);
        field.options.forEach(function (opt, i) {
          var b = el('button', 'cfg-swatch' + (i === pi ? ' active' : ''));
          b.type = 'button';
          if (opt.name) { b.setAttribute('data-tip', opt.name); b.setAttribute('aria-label', opt.name); }
          if (opt.swatch) b.style.background = opt.swatch;
          b.addEventListener('click', function () {
            plist.querySelectorAll('.cfg-swatch').forEach(function (x) { x.classList.remove('active'); });
            b.classList.add('active');
            config[field.key] = opt.value;
            emit(field.key, opt.value);
          });
          plist.appendChild(b);
        });
        card.appendChild(psec);

      } else if (field.type === 'shape') {
        config[field.key] = field.value != null ? field.value : (field.options[0] && field.options[0].id);
        var ssec = el('div', 'cfg-section');
        var slab = el('span', 'cfg-section-label'); slab.textContent = field.label || 'Shape';
        var slist = el('div', 'cfg-shape-list');
        ssec.appendChild(slab); ssec.appendChild(slist);
        field.options.forEach(function (opt) {
          var active = opt.id === config[field.key];
          var b = el('button', 'cfg-shape-btn' + (opt.preview === 'diamond' ? ' cfg-diamond-btn' : '') + (active ? ' active' : ''));
          b.type = 'button';
          if (opt.name) { b.setAttribute('data-tip', opt.name); b.setAttribute('aria-label', opt.name); }
          var pv = el('span', 'cfg-shape-preview ' + (opt.preview || 'round'));
          b.appendChild(pv);
          b.addEventListener('click', function () {
            slist.querySelectorAll('.cfg-shape-btn').forEach(function (x) { x.classList.remove('active'); });
            b.classList.add('active');
            config[field.key] = opt.id;
            emit(field.key, opt.id);
          });
          slist.appendChild(b);
        });
        card.appendChild(ssec);
      }
    });

    if (opts.download) {
      var btn = el('button', 'cfg-download'); btn.type = 'button';
      btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0l-5-5m5 5l5-5"/><path d="M4 19h16"/></svg><span class="cfg-dl-label"></span>';
      var dlLabel = btn.querySelector('.cfg-dl-label');
      dlLabel.textContent = opts.download.label || 'Download';
      btn.addEventListener('click', function () {
        if (btn.dataset.busy) return;
        try {
          if (opts.download.onClick) opts.download.onClick(config, { setLabel: function (t) { dlLabel.textContent = t; } });
        } catch (e) { dlLabel.textContent = 'Failed – try again'; setTimeout(function () { dlLabel.textContent = opts.download.label || 'Download'; }, 2000); }
      });
      card.appendChild(btn);
    }

    (opts.mount || document.body).appendChild(aside);

    return {
      el: aside,
      config: config,
      set: function (key, value) {
        config[key] = value;
        emit(key, value);
      },
      destroy: function () { if (aside.parentNode) aside.parentNode.removeChild(aside); }
    };
  }

  global.ConfigPanel = { create: create };
})(typeof window !== 'undefined' ? window : this);

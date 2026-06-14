# Config Panel — design & implementation spec

A reference for building the configuration panel used by interactive artifacts in
this repo (e.g. the Pixelated Text Generator). **When an artifact needs a
configuration UI, follow this exact design, styling and interaction spec** so
every artifact feels consistent. Copy the CSS/JS below and keep only the fields
the artifact actually needs.

> This is a spec, not a dependency. Each artifact stays a single self-contained
> HTML file — paste the relevant pieces inline.

---

## 1. Layout & structure

```
<aside class="panel">           ← fixed-width column, vertically centered
  <div class="card">            ← cream rounded card, soft shadow
    <div class="row text-row">  ← stacked text field (the "title" input)
    <div class="row scrubbable"> … one per numeric control
    <div class="palette-bar">   ← Palette section (swatches)
    <div class="palette-bar">   ← Shape section (pickers)
    <button class="download-btn">
  </div>
</aside>
```

- Panel sits beside the canvas: `body { display:flex }`, canvas area is `flex:1`,
  panel is `width:244px; flex-shrink:0`.
- Everything lives inside one **card**; the download button is the last child of
  the card (not a separate floating element).

---

## 2. Design tokens

```css
--bg:#0c0a09; --card:#ece3d8; --card-edge:#d8cdbf;
--row:#ddd2c4; --row-hover:#cfc3b3; --row-active:#c2b6a4;
--ink:#3a352f; --ink-soft:#76685a; --ink-mute:#9b8f80;
```

- Cream card on a dark page. Text uses `mix-blend-mode: difference` on the
  scrub rows so it auto-contrasts against the slider fill.
- Font: **Inter** (400–700). Pixel/identity headers may use a display face.

---

## 3. Canonical CSS

```css
.panel { width:244px; flex-shrink:0; padding:18px 14px; display:flex;
  flex-direction:column; gap:8px; font-family:'Inter',sans-serif; }

.card { width:100%; background:linear-gradient(180deg,var(--card),var(--card-edge));
  border-radius:18px; padding:9px; position:relative;
  box-shadow:0 1px 0 rgba(255,255,255,.5) inset,0 -1px 0 rgba(0,0,0,.04) inset,
             0 30px 60px -20px rgba(0,0,0,.7),0 12px 24px -12px rgba(0,0,0,.5); }
.card > *:first-child { margin-top:0; }

/* animatable slider fill */
@property --fill { syntax:'<percentage>'; inherits:false; initial-value:0%; }

.row { display:flex; align-items:center; justify-content:space-between;
  padding:8px 11px; border-radius:9px; margin-top:4px; user-select:none;
  position:relative; overflow:hidden; isolation:isolate; background:var(--row);
  transition:--fill 220ms cubic-bezier(.4,0,.2,1); }

/* numeric row: the whole row IS the slider (dark fill from the left) */
.row.scrubbable { cursor:ew-resize; background:linear-gradient(to right,
  var(--ink) 0%,var(--ink) var(--fill,0%),var(--row) var(--fill,0%),var(--row) 100%); }
.row.scrubbable:hover { background:linear-gradient(to right,
  #2b2622 0%,#2b2622 var(--fill,0%),var(--row-hover) var(--fill,0%),var(--row-hover) 100%); }
.row.scrubbing { transition:none; }

/* text row: stacked, taller, darker shade, muted label + prominent word */
.row.text-row { flex-direction:column; align-items:stretch; gap:3px;
  padding:7px 12px; background:#c6b9a7; cursor:text; }
.row.text-row:hover { background:#bdb09d; }
.row.text-row .label { font-size:9.5px; font-weight:600; text-transform:uppercase;
  letter-spacing:.06em; color:var(--ink-soft); }
.row.text-row .value { font-size:16px; font-weight:700; text-align:left; margin:0 -6px;
  padding:2px 6px; color:var(--ink); white-space:normal; overflow-wrap:anywhere; line-height:1.25; }

.label,.value { position:relative; z-index:1; font-size:11px; letter-spacing:-.01em;
  color:#fff; mix-blend-mode:difference; }
.label { font-weight:600; }
.value { font-weight:500; font-variant-numeric:tabular-nums; padding:3px 7px; margin:-3px -7px;
  border-radius:4px; cursor:text; min-width:20px; text-align:right; outline:none; transition:background 120ms ease; }
.value:hover { background:rgba(255,255,255,.18); }
.value[contenteditable="true"] { background:#fff; color:var(--ink); mix-blend-mode:normal;
  box-shadow:0 0 0 2px rgba(58,53,47,.35); }

/* Palette / Shape sections */
.palette-bar { margin-top:8px; padding:10px 11px; border-radius:9px; background:var(--row);
  display:flex; flex-direction:column; gap:10px; }
.palette-bar-label { font-size:11px; font-weight:600; color:var(--ink); letter-spacing:-.01em; }

.swatch-list { display:flex; gap:15px 13px; flex-wrap:wrap; }
.swatch { width:22px; height:22px; border-radius:50%; border:none; cursor:pointer; padding:0;
  position:relative; background-clip:padding-box;
  box-shadow:0 0 0 2px var(--card),0 2px 6px -2px rgba(0,0,0,.25);
  transition:transform 160ms cubic-bezier(.34,1.6,.64,1),box-shadow 160ms ease; }
.swatch:hover { transform:scale(1.12); }
.swatch.active { transform:scale(1.08);
  box-shadow:0 0 0 2px var(--card),0 0 0 3px var(--ink),0 4px 10px -2px rgba(0,0,0,.3); }

.shape-list { display:flex; gap:16px; flex-wrap:wrap; }
.shape-btn { width:26px; height:26px; border-radius:7px; border:none; cursor:pointer; padding:0;
  background:rgba(58,53,47,.06); display:grid; place-items:center;
  box-shadow:inset 0 0 0 1px rgba(58,53,47,.08);
  transition:transform 160ms cubic-bezier(.34,1.6,.64,1),box-shadow 160ms ease,background 160ms ease;
  position:relative; }
.shape-btn:hover { transform:translateY(-1px) scale(1.06); background:rgba(58,53,47,.13);
  box-shadow:inset 0 0 0 1px rgba(58,53,47,.20),0 3px 8px -3px rgba(0,0,0,.35); }
.shape-btn:hover .shape-preview { background:#1f1b17; transform:scale(1.08); }
.shape-btn.diamond-btn:hover .shape-preview { transform:rotate(45deg) scale(1.08); }
.shape-btn.active { transform:scale(1.04); background:var(--card);
  box-shadow:0 0 0 2px var(--card),0 0 0 3px var(--ink); }
.shape-preview { width:12px; height:12px; background:var(--ink); display:block;
  transition:background 160ms ease,transform 160ms ease; }
.shape-preview.round   { border-radius:50%; }
.shape-preview.square  { border-radius:2px; }
.shape-preview.diamond { transform:rotate(45deg); border-radius:1px; width:9px; height:9px; }
.shape-preview.hexagon { clip-path:polygon(25% 4%,75% 4%,100% 50%,75% 96%,25% 96%,0 50%); }

/* clean pill tooltip (use data-tip, NOT title — title shows the ugly native tooltip) */
.swatch::after,.shape-btn::after { content:attr(data-tip); position:absolute;
  bottom:calc(100% + 7px); left:50%; transform:translateX(-50%) translateY(3px);
  font-size:10px; font-weight:500; color:#f3ece1; background:#2b2622; padding:4px 8px;
  border-radius:7px; box-shadow:0 6px 16px -6px rgba(0,0,0,.55),0 0 0 1px rgba(0,0,0,.12);
  opacity:0; pointer-events:none; white-space:nowrap;
  transition:opacity 140ms ease,transform 140ms ease; z-index:30; }
.swatch:hover::after,.shape-btn:hover::after { opacity:1; transform:translateX(-50%) translateY(0); }

/* download button — dark CTA, title-case label, download icon, 20px top gap */
.download-btn { width:100%; margin-top:20px; padding:11px 12px; border-radius:11px;
  background:linear-gradient(180deg,#2a2520,#1a1714 60%,#100e0c); color:#f1e9dd;
  border:none; cursor:pointer; font-size:12px; font-weight:500; letter-spacing:-.01em;
  display:flex; align-items:center; justify-content:center; gap:7px;
  box-shadow:0 1px 0 rgba(255,255,255,.07) inset,0 8px 18px -8px rgba(0,0,0,.6),0 3px 8px -4px rgba(0,0,0,.5);
  transition:filter 140ms ease,transform 90ms ease,box-shadow 140ms ease; }
.download-btn:hover { filter:brightness(1.22); transform:translateY(-1px); }
.download-btn:active { transform:translateY(0) scale(.98); }
```

---

## 4. Interactions (required behaviours)

**Numeric rows — scrub to adjust:** the whole row is a horizontal slider. On
`mousedown` start a drag; on `mousemove` change the value by `dx * step`
(`× 0.25` when Shift is held); clamp to `[min,max]` and snap to `step`. Update
the `--fill` percentage so the dark fill reflects the value. Add/remove the
`scrubbing` class to disable the fill transition while dragging.

**Any value — click to edit:** clicking the value span makes it
`contenteditable`, selects all, strips the suffix. Commit on blur / Enter,
cancel on Escape. Numbers: restrict keys to `[0-9.\-]` and clamp on commit.

**Text field:** stacked layout, label "ENTER TEXT" (uppercase, muted), word
below in 16px. **Cap length (e.g. 30 chars)** via a keydown guard + an `input`
trim + a `slice` on commit. Let it wrap to a second line (never truncate).

**Palette swatches:** build each swatch's background as a gradient across the
palette so it previews the colours. Click → set `active`, apply the palette,
re-render. Tooltip via `data-tip`.

**Shape pickers:** square chips with a tiny shape preview. Click → set `active`,
switch the drawing primitive. Hover lifts the chip and darkens the glyph.

**Download:** builds a **minimal standalone HTML** containing only the artifact
(canvas + animation + baked config) — no panel, no controls. Label shows
"Preparing…" → "Downloaded!". Title-case the label; include a download arrow icon.

---

## 5. Field-building pattern (JS sketch)

Keep a single `config` object. Each control reads/writes `config[key]` and calls
the artifact's `render`/`rebuild` on change.

```js
const config = { text:'HELLO', size:4, density:9, palette:{…}, shape:'round' };

// numeric row
row.addEventListener('mousedown', startScrub);          // drag → config[key]
value.addEventListener('click', makeEditable);          // type → config[key]
function setFill(row,key,min,max){ row.style.setProperty('--fill',
  ((config[key]-min)/(max-min)*100)+'%'); }

// palette
swatch.addEventListener('click', () => { Object.assign(config, swatch.dataset…); rebuild(); });
// shape
shapeBtn.addEventListener('click', () => { config.shape = shapeBtn.dataset.shape; });
```

See `pixelated-text-generator.html` in this repo for the complete, working
implementation of every pattern above.

---

## 6. Spacing checklist (so it never feels cramped)

- Panel width **244px**; card padding **9px**; rows padding **8px 11px**.
- Swatch grid gap **15px (row) / 13px (col)**; shape gap **16px**.
- Palette & Shape sections: `margin-top:8px; padding:10px 11px; gap:10px`.
- Download button: `margin-top:20px`.

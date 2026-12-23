import os, re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
def rep0(s,a,b):
    assert s.count(a)==1,a; return s.replace(a,b)
o=open('graPawl.html',encoding='utf-8').read()
def cut(a,b): i=o.index(a); return o[i:o.index(b,i)]
js=''.join(open(f,encoding='utf-8').read() for f in ('g1.js','g2.js','level.js','g3.js','foes.js','bossart.js','boss.js','gfx.js','swords.js','g4.js','looks.js','gear.js','flood.js','editor.js','fast.js','touch.js'))
js=js.replace('@@LEVELS@@',cut('const LEVELS','const state =').strip()).replace('@@STATE@@',cut('const state =','try {').strip())
for a,(n,t) in {"Strażnik Mchu": ["Mszarnik", "Zarośnięty Stróż"], "Władca Magmy": ["Ignaroth", "Serce Żużlu"], "Rycerz Deszczu": ["Lamentor", "Rycerz Wiecznej Ulewy"], "Kryształowy Goliat": ["Szronogrom", "Kryształowy Kolos"], "Matka Pająków": ["Nićmora", "Matka Tkaczy"], "Widmo Głębin": ["Topielnik", "Szept z Głębin"], "Władca Grzybni": ["Błyskomór", "Władca Gwiezdnej Grzybni"], "Popielny Tyran": ["Popiołomir", "Tyran Zgliszcz"], "Pradawny Król": ["Wszebór Pusty", "Pierwszy Król Podziemi"]}.items(): js=rep0(js,'bossName: "'+a+'"','bossName: "'+n+'", bossTitle: "'+t+'"')
ui=cut('function updateUI()','populateLevelSelect();\ninitLevel(state.levelIdx);\nfunction loop')
def rep(s,a,b):
    assert s.count(a)==1,(s.count(a),a); return s.replace(a,b)
ui=rep(ui,'function showModal(id) {','function showModal(id) {\n  if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();   // żeby Spacja nie klikała przycisków\n  keys.left = keys.right = keys.down = false;')
ui=rep(ui,'    paused = false;\n    return;','    paused = false;\n    audioMix();\n    return;')
ui=rep(ui,'  paused = true;\n','  paused = true;\n  audioMix();\n')
# dźwięk zakupów
for a in ('state.swordLevel++;','state.enchant = type;','state.skills[key] = true;'): ui=rep(ui,a,a+'\n    play("buy");')
i=ui.index('document.getElementById("optWeather").onclick'); j=ui.index('window.addEventListener("keydown"')
ui=ui[:i]+'''const OPTS = { optWeather: "weather", optShake: "shake", optFx: "fx", optMusic: "music", optSfx: "sfx", optDebug: "debug", optLight: "bright" };
function syncSettings() {
  for (const id in OPTS) { const on = state.settings[OPTS[id]]; document.getElementById(id).textContent = id === "optLight" ? (on ? "Jaśniej" : "Standard") : (on ? "Włączone" : "Wyłączone"); }
}
for (const id in OPTS) document.getElementById(id).onclick = () => { state.settings[OPTS[id]] = !state.settings[OPTS[id]]; syncSettings(); audioMix(); saveGame(); };
document.addEventListener("pointerdown", audioStart);      // przeglądarka pozwala na dźwięk dopiero po kliknięciu
document.addEventListener("click", e => { if (e.target.closest("button")) play("click"); });

'''+ui[j:]
ui=rep(ui,'window.addEventListener("keydown", (e) => {','window.addEventListener("keydown", (e) => {\n  if (e.ctrlKey || e.metaKey || e.altKey) return;\n  audioStart();')
ui=rep(ui,'    triggerJump();','    if (!e.repeat) triggerJump();')
ui=rep(ui,'triggerDash();\n  if (e.code === "KeyZ"','triggerDash();\n  if (e.repeat) return;\n  if (e.code === "KeyZ"')
for k,m in (('C','forge'),('V','skills'),('I','inv')): ui=rep(ui,f'if (e.code === "Key{k}") showModal',f'if (e.code === "Key{k}" && canOpen) showModal')
ui=rep(ui,'  if (e.button === 0) triggerAttack();','  if (e.button === 0 && !interact()) triggerAttack();')
ui=rep(ui,'  if (e.code === "KeyZ" ||','  if (e.code === "KeyE") interact();\n  if (e.code === "KeyZ" ||')
ui=rep(ui,'  if (e.code === "KeyC"','  if (e.code === "F3") { e.preventDefault(); state.settings.debug = !state.settings.debug; syncSettings(); saveGame(); }\n  if (e.code === "F4") { e.preventDefault(); state.settings.hitbox = !state.settings.hitbox; if (state.settings.hitbox) state.settings.debug = true; syncSettings(); saveGame(); }\n  if (e.code === "KeyM") { state.settings.music = !state.settings.music; syncSettings(); audioMix(); saveGame(); }\n  const canOpen = activeModal !== "startModal" && activeModal !== "settingsModal";\n  if (e.code === "KeyC"')
ui=rep(ui,'    if (activeModal && activeModal !== "startModal") showModal(null);','    if (activeModal === "settingsModal") showModal(prevModal);\n    else if (activeModal && activeModal !== "startModal") showModal(null);')
a=ui.index('    const list = ['); b=ui.index('  } else if (tab === "inv")'); ui=ui[:a]+open('skills_drawer.js',encoding='utf-8').read()+ui[b:]
ui=rep(ui,'  if (e.code === "Escape") {','  if (activeModal === "skills" && skillKey(e.code)) e.preventDefault();\n  if (e.code === "Escape") {')
a=ui.index('    const cost = state.swordLevel * 12;'); b=ui.index('  } else if (tab === "skills")'); ui=ui[:a]+open('forge_drawer.js',encoding='utf-8').read()+ui[b:]
a=ui.index('    box.innerHTML = `\n      <div class="modal-header">\n        <h2>🗡'); b=ui.index('  }\n}\n\nwindow.upgradeSword'); ui=ui[:a]+open('inv_drawer.js',encoding='utf-8').read()+ui[b:]
ui=rep(ui,'    document.getElementById(id).classList.remove("hidden");','    if (id === "startModal") chapterSync();\n    if (id === "pauseModal") pauseInfo();\n    document.getElementById(id).classList.remove("hidden");')
ui=rep(ui,'const on = state.settings[OPTS[id]]; document','const on = state.settings[OPTS[id]]; document.getElementById(id).classList.toggle("on", on); document')
ui=rep(ui,'  initLevel(parseInt(document','  newRun(parseInt(document')
ui=rep(ui,'  populateLevelSelect();\n  initLevel(0);','  populateLevelSelect();\n  newRun(0);')
ui=rep(ui,'state.skills = { doubleJump: false, soulWave: false, masterDash: false, extraMask: false, soulHeal: false };','state.skills = {};')
ui=rep(ui,'  document.getElementById("uiCoins").textContent = state.coins;','  document.getElementById("uiCoins").textContent = state.coins;\n  document.getElementById("uiName").textContent = curL().name.split(". ")[1];\n  document.getElementById("uiDiff").textContent = D().name; document.getElementById("uiDiff").style.color = D().c;')
ui=rep(ui,'      player.maxHp = 7;','      player.maxHp = maxMasks();')
assert ui.count('activeModal === "inv")) {')==1 and ui.count('id === "skills" || id === "inv") {')==1
ui=ui.replace('activeModal === "inv")) {','activeModal === "inv" || activeModal === "look")) {').replace('id === "skills" || id === "inv") {','id === "skills" || id === "inv" || id === "look") {')
ui=rep(ui,'  } else if (tab === "inv") {','  } else if (tab === "look") {\n    renderLook(box);\n  } else if (tab === "inv") {')
ui=rep(ui,'activeModal !== "startModal" && activeModal !== "settingsModal"','activeModal !== "startModal" && activeModal !== "settingsModal" && activeModal !== "look"')
ui=rep(ui,'    if (activeModal === "settingsModal") showModal(prevModal);','    if (activeModal === "look") closeLook();\n    else if (activeModal === "settingsModal") showModal(prevModal);')
ui=rep(ui,'    if (id === "pauseModal") pauseInfo();','    if (id === "pauseModal") pauseInfo();\n    if (id === "mapsModal") renderMaps();\n    if (id === "mapWinModal") renderMapWin();\n    if (id === "editorModal") renderEditor();')
ui=rep(ui,'  activeModal = id;','  activeModal = id;\n  document.body.classList.toggle("editing", id === "editorModal"); document.body.classList.toggle("playing", !id); if (MOBILE && TOUCH.started) touchClear(); document.getElementById("playEdit").hidden = !(custom && !id);')
ui=rep(ui,'  if (e.ctrlKey || e.metaKey || e.altKey) return;','  if (/INPUT|TEXTAREA/.test(e.target.tagName)) return;\n  if (editorKey(e)) { e.preventDefault(); return; }\n  if (e.ctrlKey || e.metaKey || e.altKey) return;')
ui=rep(ui,'&& activeModal !== "look";','&& activeModal !== "look" && activeModal !== "mapsModal";')
ui=rep(ui,'  showModal(null);\n};\ndocument.getElementById("btnNewGame")','  showModal(null);\n};\ndocument.getElementById("btnNewGame")')
ui=rep(ui,'`${state.levelIdx + 1}/${LEVELS.length}`','custom ? "MAPA" : `${state.levelIdx + 1}/${LEVELS.length}`')
js+='''
// wersja PC / mobilna: index.html wybiera ją sam według urządzenia, tu można to zmienić ręcznie
document.getElementById("verInfo").textContent = "Wersja gry: " + (MOBILE ? "mobilna" : "komputerowa");
document.getElementById("optVersion").textContent = MOBILE ? "Przełącz na PC" : "Przełącz na mobilną";
document.getElementById("optVersion").onclick = () => { location.href = "index.html?v=" + (MOBILE ? "pc" : "mobile"); };
'''
js+=open('g5.js',encoding='utf-8').read()+open('menu.js',encoding='utf-8').read()+ui+'''window.addEventListener("blur", () => { keys.left = keys.right = keys.down = false; });

syncSettings();
populateLevelSelect();
menuSetup();
editorSetup();
chapterSync();
if (MOBILE) W = viewW();
buildView();
const begin = () => { newRun(state.levelIdx); if (MOBILE) { touchSetup(); TOUCH.started = true; document.getElementById("loading").remove(); } requestAnimationFrame(t => { last = t; loop(t); }); };
// stałe 60 kroków na sekundę, więc gra ma to samo tempo na każdym monitorze
let last = 0, acc = 0;
function loop(now) {
  requestAnimationFrame(loop);                       // najpierw zamawiamy kolejną klatkę: nawet błąd nie zatrzyma gry
  try { frame(now); } catch (e) { acc = 0; showError(e); }
}
function frame(now) {
  const gap = now - last; acc += Math.min(MOBILE ? 50 : 100, gap); last = now;
  let n = 0; const a = performance.now();
  while (acc >= 1000 / 60 - 0.5 && n++ < (MOBILE ? 3 : 6)) { update(); ambient(); acc -= 1000 / 60; }
  if (!n) return; if (MOBILE && quality() > 2 && (QA.skip = !QA.skip)) return;      // najniższa jakość: rysujemy co drugą klatkę
  const b = performance.now(); draw(); menuDraw(); const c = performance.now(); debugTick(now, b - a, c - b); qualityTick(c - a, gap);
}
if (MOBILE) preload(begin); else begin();
'''
h=o[:o.index('<script>')]
h=rep(h,'''          <button class="stone-btn" id="btnCloseSettings">✕</button>
        </div>''','''          <button class="stone-btn" id="btnCloseSettings">✕</button>
        </div>
        <div class="setting-item">
          <span id="verInfo">Wersja gry:</span>
          <button class="stone-btn" id="optVersion">Przełącz</button>
        </div>''')
h=rep(h,'''          <button class="stone-btn" id="optShake">Włączone</button>
        </div>''','''          <button class="stone-btn" id="optShake">Włączone</button>
        </div>
        <div class="setting-item">
          <span>Efekty grafiki (światło, AO, bloom):</span>
          <button class="stone-btn" id="optFx">Włączone</button>
        </div>
        <div class="setting-item">
          <span>Muzyka 8-bit [M]:</span>
          <button class="stone-btn" id="optMusic">Włączone</button>
        </div>
        <div class="setting-item">
          <span>Dźwięki 8-bit:</span>
          <button class="stone-btn" id="optSfx">Włączone</button>
        </div>''')
h=rep(h,'</style>',"""
  #skillCanvas { width: auto; height: clamp(190px, calc(100vh - 330px), 380px); max-width: 100%; max-height: none; aspect-ratio: 320 / 190; align-self: center; object-fit: fill; border: 2px solid #35403a; box-shadow: none; flex-shrink: 0; }
  .skill-info { display: flex; align-items: center; justify-content: space-between; gap: 12px; background: #111513; border: 1px solid #323d37; padding: 10px 12px; }
  .skill-info.owned { border-color: #e8a92e; }
  .skill-info h3 { font-size: 15px; color: #f0fdf4; } .skill-info p { font-size: 12px; color: #a8b3ad; margin-top: 3px; }
  .skill-info .stone-btn { flex-shrink: 0; min-width: 190px; padding: 9px; }
  #drawerContent { max-width: 720px; gap: 8px; } .purse { margin-left: auto; margin-right: 12px; color: #ffe27a; font-size: 14px; font-weight: bold; white-space: nowrap; }
  .branches { display: flex; justify-content: space-around; font-size: 12px; font-weight: bold; letter-spacing: 2px; width: min(100%, 640px); align-self: center; } .row h3 small { font-size: 10px; margin-left: 6px; }
  .blade-sm { flex: 0 0 150px !important; } .blade-sm .px { width: 100%; } .stats { display: flex; flex-wrap: wrap; gap: 2px 16px; font-size: 12px; color: #a8b3ad; margin-top: 4px; } .stats b { color: #f0fdf4; } .stats .plus { color: var(--ac); }
  .runes { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; } .runes .card { align-items: center; text-align: center; } .runes .card p { justify-content: center; } #forgeCanvas { height: clamp(104px, calc(100vh - 480px), 234px); width: auto; max-width: 100%; align-self: center; aspect-ratio: 300 / 104; }
  .look { display: flex; gap: 12px; align-items: center; } .look > div:first-child { flex: 0 0 150px; text-align: center; } .look h3, .sect { color: #f3ead2; font-size: 14px; } #lookCanvas { width: 144px; height: 168px; max-width: none; max-height: none; box-shadow: none; border: 2px solid var(--acMid); }
  .skins { flex: 1; display: grid; grid-template-columns: repeat(5, 1fr); gap: 5px; } .motifs { display: grid; grid-template-columns: repeat(7, 1fr); gap: 5px; }
  .skin { font: inherit; color: #dfe9e3; cursor: pointer; display: flex; flex-direction: column; align-items: center; gap: 2px; min-width: 0; border: 8px solid transparent; border-image: var(--fCard) 15 fill / 8px round; background: none; padding: 0; } .skin b { font-size: 11px; } .skin small { font-size: 10px; color: #a8b3ad; } .skin > .px { margin-top: -6px; }
  .skin:hover, .skin:focus-visible { border-image-source: var(--fHot); outline: none; } .skin.equipped { border-image-source: var(--fGold); } .skin.locked > .px { filter: brightness(0.55); } .skin:disabled { cursor: default; border-image-source: var(--fCard); } .sw { display: flex; margin: 3px 0; } .sw i { width: 16px; height: 20px; }
  .duo { display: flex; gap: 8px; width: 100%; max-width: 420px; align-self: center; } .duo .menu-btn { flex: 1; min-width: 0; } .duo .menu-btn::before { display: none; }
  #editorModal { background: none; pointer-events: none; display: flex; flex-direction: column; justify-content: space-between; align-items: stretch; padding: 6px; overflow: hidden; } #editorModal.hidden { display: none; }
  #edTop, #edPanel, #edBottom { pointer-events: auto; } #edTop { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; background: rgba(5,8,11,0.8); padding: 4px; } #edWins { margin-left: auto; color: #ffe27a; font-size: 12px; font-weight: bold; }
  #edName, #codeTxt { font: inherit; font-size: 13px; color: #f3ead2; background: #0a1014; border: 2px solid var(--acMid); padding: 6px 8px; user-select: text; min-width: 0; } #edName { width: 170px; font-weight: bold; } #codeTxt { width: 100%; resize: none; font-size: 11px; } #edName:focus, #codeTxt:focus { outline: 2px solid var(--ac); }
  #edPanel { position: absolute; top: 56px; left: 6px; max-width: min(640px, 96%); background: rgba(5,8,11,0.94); border: 2px solid var(--acMid); padding: 8px; z-index: 2; } #edPanel div { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-bottom: 5px; } #edPanel b { width: 90px; font-size: 12px; color: var(--ac); }
  #edBottom { background: rgba(5,8,11,0.8); padding: 4px; margin-top: auto; } #edMini { display: block; width: 100%; height: 26px; max-width: none; max-height: none; box-shadow: none; object-fit: fill; cursor: pointer; } #edOpts, #edTools { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px; margin-top: 4px; } #edOpts .px { width: 24px; } .tool { min-height: 46px; } .tool .px { width: 30px; } #edHint { text-align: center; font-size: 12px; color: #cfdad4; margin-top: 4px; }
  body.editing #stage-wrap { align-items: flex-start; padding-top: 50px; } body.editing #gameCanvas { cursor: crosshair; flex: none; height: auto; aspect-ratio: 16 / 9; width: min(100%, calc((100vh - 218px) * 1.7777)); max-width: none; max-height: none; } body.editing .hud-actions, body.editing #controls-hint, body.editing #top-bar { display: none; } #playEdit { position: absolute; top: 8px; right: 8px; z-index: 20; } .maprow { display: flex; gap: 6px; flex-wrap: wrap; } .maplist { display: flex; flex-direction: column; gap: 6px; } .maplist .row .stone-btn { min-width: 64px; } .tdot { width: 14px; height: 14px; border: 2px solid #05070b; } .mw { font-size: 13px; color: #cfdad4; text-align: center; line-height: 1.6; } .plus { color: var(--ac); }
  .stamps { display: flex; justify-content: center; gap: 14px; } .stamps i { filter: grayscale(1) brightness(0.35); } .stamps i.on { filter: none; } #codeBox { display: flex; flex-direction: column; gap: 6px; } #codeBox h3 { font-size: 13px; color: #f3ead2; } #codeErr { color: #ff9a9a; font-size: 12px; }
  #debugHud { position: absolute; top: 6px; right: 6px; z-index: 60; pointer-events: none; background: rgba(4,7,10,0.82); border: 1px solid #3f7a5e; padding: 6px 9px; font: 11px/1.35 'Courier New', monospace; color: #dfe9e3; text-align: left; max-width: calc(100% - 12px); }
  #debugHud b { color: var(--ac); } #debugHud i { color: #8fa39b; font-style: normal; margin-left: 8px; } #debugHud th { text-align: left; font-weight: normal; color: #8fa39b; padding-right: 10px; } #debugHud td { white-space: pre; } [hidden] { display: none !important; }
  #diffName { flex: 1; border: 8px solid transparent; border-image: var(--fCard) 15 fill / 8px round; font-size: 15px; font-weight: bold; } #diffName em { display: block; font-size: 11px; font-style: normal; font-weight: normal; color: #a8b3ad; }
  /* Menu w pixel arcie */
  .px { image-rendering: pixelated; vertical-align: middle; flex-shrink: 0; height: auto; }
  .stone-modal { border: 18px solid transparent; border-image: var(--fWin) 18 fill / 18px round; background: none; box-shadow: none; border-radius: 0; padding: 12px 14px; filter: drop-shadow(0 10px 24px #000); }
  .stone-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: 9px solid transparent; border-image: var(--fBtn) 15 fill / 9px round; background: none; box-shadow: none; border-radius: 0; padding: 0 5px; min-height: 34px; color: #dfe9e3; }
  .stone-btn:hover, .stone-btn:focus-visible, .stone-btn.active-tab, .stone-btn.on { border-image-source: var(--fHot); background: none; color: var(--ac2); outline: none; box-shadow: none; }
  .stone-btn:disabled { color: #7d8a86; cursor: default; border-image-source: var(--fCard); } .card.equipped .stone-btn:disabled, .row.equipped .stone-btn:disabled { color: #ffe27a; }
  .stone-btn kbd { font: inherit; font-size: 10px; color: #8fa39b; } .stone-btn kbd::before { content: "["; } .stone-btn kbd::after { content: "]"; }
  .hud-actions .stone-btn { padding: 0 3px; min-height: 32px; border-width: 7px; border-image-width: 7px; }
  .modal-header { border-bottom: 2px solid #2c3638; } .modal-header h2 { display: flex; align-items: center; gap: 10px; font-size: 20px; color: #f3ead2; }
  .scene { width: 100%; height: auto; max-width: none; max-height: none; box-shadow: none; border: 2px solid #35403a; flex-shrink: 0; }
  .card, .row { border: 10px solid transparent; border-image: var(--fCard) 15 fill / 10px round; background: none; padding: 2px 4px; }
  .card.owned { border-color: transparent; } .card.equipped, .row.equipped { border-image-source: var(--fGold); background: none; } .card.locked { opacity: 0.8; }
  .look { align-items: flex-start; } .look-r { flex: 1; min-width: 0; } .tabs { display: flex; gap: 6px; margin-bottom: 6px; } .tabs .stone-btn { flex: 1; } .tabs .stone-btn.on { border-image-source: var(--fGold); color: #ffe9a0; }
  .gear-head { display: flex; gap: 8px; align-items: center; margin: 8px 0 4px; font-size: 11px; color: #a8b3ad; } .gear-head span { flex: 1; } .gear-name { font: inherit; font-size: 13px; color: #f3ead2; background: #0e1315; border: 2px solid #3c4a4a; padding: 4px 6px; width: 140px; }
  .gear-row { border-top: 1px solid #26302f; padding: 5px 0; } .gear-row h4 { margin: 0 0 3px; font-size: 12px; color: #f3ead2; } .gear-items { display: flex; flex-wrap: nowrap; gap: 5px; overflow-x: auto; -webkit-overflow-scrolling: touch; padding-bottom: 4px; scrollbar-width: thin; }
  .chip { font: inherit; color: #dfe9e3; background: #141b1d; border: 2px solid #2c3638; padding: 4px 3px 3px; cursor: pointer; display: inline-flex; flex-direction: column; align-items: center; justify-content: center; gap: 2px; flex: 0 0 72px; min-height: 64px; } .chip small { font-size: 9px; line-height: 1.15; text-align: center; } .chip .px { image-rendering: pixelated; } .chip.on { border-color: #ffe27a; color: #ffe9a0; } .chip.locked { opacity: 0.45; cursor: default; }
  .gear-col { display: flex; gap: 10px; align-items: center; margin-top: 4px; font-size: 11px; color: #a8b3ad; flex-wrap: wrap; } .gear-col input[type=color] { width: 34px; height: 22px; padding: 0; border: 2px solid #3c4a4a; background: none; vertical-align: middle; } .hood input { vertical-align: middle; }
  .card p.perk { color: #ffe9a0; justify-content: flex-start; font-size: 11px; line-height: 1.3; }
  .card h3, .row h3 { font-size: 14px; } .card p, .row p { font-size: 12px; color: #a8b3ad; display: flex; justify-content: space-between; align-items: center; }
  .card .blade { text-align: center; } .card .blade .px { width: 100%; max-width: 216px; }
  .row { display: flex; align-items: center; gap: 12px; } .row > div { flex: 1; } .row .stone-btn { min-width: 140px; } .poor { color: #ff8a96; }
  .pbar { display: inline-flex; gap: 3px; } .pbar i { width: 14px; height: 8px; background: #05070b; border: 1px solid #343a48; } .pbar i.on { background: var(--ac); border-color: var(--ac2); }
  .setting-item { border: 8px solid transparent; border-image: var(--fCard) 15 fill / 8px round; background: none; padding: 0 6px; } .setting-item .stone-btn { min-width: 118px; }
  #startModal { background: linear-gradient(90deg, rgba(3,5,8,0.25), rgba(3,5,8,0.72) 30%, rgba(3,5,8,0.72) 70%, rgba(3,5,8,0.25)); }
  .title-box { margin: auto; width: 100%; max-width: 460px; display: flex; flex-direction: column; gap: 8px; text-align: center; }
  #logoCanvas { width: 100%; height: auto; max-width: none; max-height: none; box-shadow: none; } .sub { color: #a7cfc0; font-size: 13px; letter-spacing: 3px; margin: -4px 0 6px; text-shadow: 2px 2px 0 #000; }
  .menu-btn { position: relative; width: 100%; max-width: 340px; align-self: center; min-height: 46px; font-size: 16px; gap: 12px; border-width: 12px; border-image-width: 12px; }
  .menu-btn:hover::before, .menu-btn:focus-visible::before { content: "\\25B6"; position: absolute; left: -34px; color: #ffe27a; text-shadow: 2px 2px 0 #000; } 
  .chapter { display: flex; align-items: center; gap: 8px; max-width: 420px; width: 100%; align-self: center; } .chapter .stone-btn { font-size: 18px; min-width: 44px; min-height: 44px; }
  #chapterName { flex: 1; border: 10px solid transparent; border-image: var(--fCard) 15 fill / 10px round; color: #f3ead2; font-size: 16px; font-weight: bold; } #chapterName small, #chapterName em { display: block; font-size: 11px; font-style: normal; font-weight: normal; color: var(--ac); } #chapterName em { color: #c9a08f; }
  #levelSelect { display: none; } #pauseInfo { display: flex; flex-wrap: wrap; justify-content: center; gap: 6px 18px; font-size: 13px; color: #cfdad4; } #pauseInfo b { width: 100%; color: #f3ead2; font-size: 16px; }
  @media (max-width: 1180px) { .hud-actions kbd { display: none; } } @media (max-width: 760px) { .hud-actions span { display: none; } }
  @media (max-height: 640px) { .menu-btn { min-height: 38px; font-size: 14px; border-width: 9px; border-image-width: 9px; } #logoCanvas { width: 78%; align-self: center; } .title-box { gap: 5px; } }

  /* Nakładka menu nigdy nie wychodzi poza okno gry */
  #top-bar { position: relative; z-index: 50; min-height: 44px; gap: 10px; white-space: nowrap; }
  #controls-hint { position: relative; z-index: 50; white-space: nowrap; overflow: hidden; }
  #stage-wrap { z-index: 1; isolation: isolate; min-height: 0; }
  .modal-overlay { padding: 10px; overflow: auto; }
  .stone-modal { margin: auto; max-height: 100%; overflow-y: auto; scrollbar-width: thin; scrollbar-color: #526158 #111513; }
  @media (max-width: 1180px) { .stone-btn { font-size: 11px; } .hud-actions { gap: 4px; } .hud-actions .stone-btn { padding: 5px 7px; } .hud-stats { gap: 5px; } .stat-pill { padding: 4px 6px; } }
  @media (max-width: 1040px) { .hud-stats { display: none; } #top-bar { justify-content: center; } #controls-hint { gap: 10px; font-size: 10px; } }
  @media (max-width: 760px) { .hud-actions .stone-btn { font-size: 9px; padding: 5px 4px; } #controls-hint { display: none; } }
</style>""")
a=h.index('    <!-- Menu Startowe PC -->'); b=h.index('    <!-- Okno Ustawień -->'); h=h[:a]+'''    <!-- Menu startowe -->
    <div id="startModal" class="modal-overlay">
      <div class="title-box">
        <canvas id="logoCanvas" width="300" height="116" role="img" aria-label="Książę Podziemi"></canvas>
        <button class="stone-btn menu-btn" data-icon="play" id="btnContinue"><span>Graj</span></button>
        <div class="chapter"><button class="stone-btn" id="chPrev" aria-label="Poprzedni rozdział">◀</button><div id="chapterName"></div><button class="stone-btn" id="chNext" aria-label="Następny rozdział">▶</button></div>
        <select id="levelSelect"></select>
        <button class="stone-btn menu-btn" data-icon="sword" id="btnNewGame"><span>Nowa gra</span></button>
        <button class="stone-btn menu-btn" data-icon="map" id="btnMaps"><span>Kreator map</span></button>
        <div class="duo"><button class="stone-btn menu-btn" data-icon="crown" id="btnLook"><span>Wygląd</span></button><button class="stone-btn menu-btn" data-icon="gear" id="btnStartSettings"><span>Ustawienia</span></button></div>
      </div>
    </div>

    <!-- Kreator map -->
    <button class="stone-btn" id="playEdit" hidden>Edytuj [Tab]</button>
    <div id="mapsModal" class="modal-overlay hidden"><div class="stone-modal" id="mapsBox" style="max-width:720px;"></div></div>
    <div id="mapWinModal" class="modal-overlay hidden"><div class="stone-modal" id="mapWinBox" style="max-width:440px; text-align:center;"></div></div>
    <div id="editorModal" class="modal-overlay hidden">
      <div id="edTop"></div><div id="edPanel" hidden></div>
      <div id="edBottom"><canvas id="edMini" width="900" height="34" aria-label="Mini mapa"></canvas><div id="edOpts"></div><div id="edTools"></div><p id="edHint"></p></div>
    </div>

    <!-- Menu pauzy -->
    <div id="pauseModal" class="modal-overlay hidden">
      <div class="stone-modal" style="max-width:420px; text-align:center;">
        <div class="modal-header" style="justify-content:center;"><h2>Gra wstrzymana</h2></div>
        <div id="pauseInfo"></div>
        <button class="stone-btn menu-btn" data-icon="play" id="btnResume"><span>Wznów</span></button>
        <button class="stone-btn menu-btn" data-icon="map" id="btnBackEdit" hidden><span>Wróć do edycji [Tab]</span></button>
        <button class="stone-btn menu-btn" data-icon="gear" id="btnPauseSettings"><span>Ustawienia</span></button>
        <button class="stone-btn menu-btn" data-icon="door" id="btnMainMenu"><span>Menu główne</span></button>
      </div>
    </div>

'''+h[b:]
h=rep(h,'<div class="stat-pill"><span>POZIOM:</span><strong id="uiLevel">1/18</strong></div>','<div class="stat-pill"><span>ROZDZIAŁ</span><strong id="uiLevel">1/18</strong></div><div class="stat-pill"><strong id="uiName"></strong></div><div class="stat-pill"><strong id="uiDiff"></strong></div>')
h=h.replace('<div class="stat-pill"><span>MASKI:','<div class="stat-pill" hidden><span>MASKI:').replace('<div class="stat-pill"><span>DUSZA:','<div class="stat-pill" hidden><span>DUSZA:').replace('<div class="stat-pill"><span>MONETY:','<div class="stat-pill" hidden><span>MONETY:')
h=rep(h,'    <canvas id="gameCanvas" width="480" height="270"></canvas>','    <canvas id="gameCanvas" width="480" height="270"></canvas>\n    <div id="debugHud" hidden></div>')
h=rep(h,'          <button class="stone-btn" id="optSfx">Włączone</button>\n        </div>','          <button class="stone-btn" id="optSfx">Włączone</button>\n        </div>\n        <div class="setting-item">\n          <span>Panel debug [F3]:</span>\n          <button class="stone-btn" id="optDebug">Wyłączone</button>\n        </div>')
h=rep(h,'<select id="levelSelect"></select>','<select id="levelSelect"></select>\n        <div class="chapter diff"><button class="stone-btn" id="dfPrev" aria-label="Łatwiej">◀</button><div id="diffName"></div><button class="stone-btn" id="dfNext" aria-label="Trudniej">▶</button></div>')
h=rep(h,'<b>S + Atak</b> w powietrzu: Pogo od pił','<b>Atak przy spadaniu</b> Pogo')
h=rep(h,'<h2>⚙ USTAWIENIA GRY</h2>','<h2 data-icon="gear">Ustawienia</h2>')
h=rep(h,'background: rgba(5, 8, 6, 0.88);','background: radial-gradient(circle, rgba(5,8,10,0.55), rgba(3,5,8,0.9));')
h=rep(h,'<b>Shift / K / PPM</b> Zryw (Dash)</span>','<b>Shift / K / PPM</b> Zryw (Dash)</span>\n    <span><b>M</b> Muzyka</span>')
h=rep(h,'<b>M</b> Muzyka</span>','<b>LPM / E</b> Wejdź do portalu</span>\n    <span><b>M</b> Muzyka</span>')
h=h.replace('color: #a7f3d0','color: var(--ac)').replace('color: #6ee7b7','color: var(--ac)')
open('niski_krol_v2.html','w',encoding='utf-8').write(h+'<script>\n'+js+'</script>\n</body>\n</html>\n')
open('x.js','w').write(js)

# ---------- WERSJA MOBILNA ----------
import subprocess, sys
if 'mobile' in sys.argv:
    s=open('niski_krol_v2.html',encoding='utf-8').read(); m=rep(s,'/*@M*/false/*@*/','true')
    m=rep(m,'<meta name="viewport" content="width=device-width, initial-scale=1.0">','<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">\n<meta name="theme-color" content="#05080a">')
    m=m.replace('(Edycja PC)','(Mobile)')
    m=rep(m,'</style>',open('mobile.css',encoding='utf-8').read()+'</style>',) if m.count('</style>')==1 else m
    m=rep(m,'    <!-- Kreator map -->','    <div id="touch"><div id="stick"><div id="knob"></div></div><div class="tb" data-a="atk" data-i="sword"></div><div class="tb" data-a="jump" data-i="up"></div><div class="tb" data-a="dash" data-i="dash"></div></div><button id="tPause" aria-label="Pauza"></button>\n    <div id="topDrawer"><div id="tdPanel"><button class="stone-btn" data-icon="anvil" id="pForge"><span>Kuźnia</span></button><button class="stone-btn" data-icon="tree" id="pSkills"><span>Skille</span></button><button class="stone-btn" data-icon="sword" id="pInv"><span>Ekwipunek</span></button><button class="stone-btn" data-icon="crown" id="pLook"><span>Wygląd</span></button><button id="tdHandle" aria-label="Pokaż lub schowaj pasek" aria-expanded="false"><i></i></button></div></div>\n    <div id="rotate" hidden><b>Obróć telefon</b><span>Gra działa w poziomie</span></div><div id="loading"><b>KSIĄŻĘ PODZIEMI</b><span>Rzeźbienie jaskini...</span><i><u id="loadBar"></u></i></div>\n    <!-- Kreator map -->')
    m=rep(m,'        <button class="stone-btn menu-btn" data-icon="map" id="btnBackEdit"','        <button class="stone-btn menu-btn" data-icon="redo" id="pRestart"><span>Restart</span></button>\n        <button class="stone-btn menu-btn" data-icon="map" id="btnBackEdit"')
    row=lambda n,i:f'        <div class="setting-item"><span>{n}</span><button class="stone-btn" id="{i}"></button></div>\n'
    k=m.index('        <div class="setting-item">'); m=m[:k]+row('Przyciski na ekranie:','optAlpha')+row('Wielkość przycisków:','optSize')+row('Drążek:','optLefty')+row('Jakość grafiki:','optQ')+m[k:]
    m=rep(m,'document.getElementById("tPause").onclick = () => showModal("pauseModal");','document.getElementById("tPause").onclick = () => showModal("pauseModal");\n  const TD = document.getElementById("topDrawer"), tdBtn = document.getElementById("tdHandle"); let tdY = null; const tdSet = o => { TD.classList.toggle("open", o); tdBtn.setAttribute("aria-expanded", o); }; tdBtn.addEventListener("pointerdown", e => { audioStart(); tdY = e.clientY; try { tdBtn.setPointerCapture(e.pointerId); } catch (x) {} }); tdBtn.addEventListener("pointermove", e => { if (tdY === null) return; const dy = e.clientY - tdY; if (!TD.classList.contains("open") && dy > 22) { tdSet(true); tdY = null; } else if (TD.classList.contains("open") && dy < -22) { tdSet(false); tdY = null; } }); const tdEnd = () => { tdY = null; }; tdBtn.addEventListener("pointerup", tdEnd); tdBtn.addEventListener("pointercancel", tdEnd); ["pForge", "pSkills", "pInv"].forEach(i => document.getElementById(i).addEventListener("click", () => TD.classList.remove("open")));')
    m=rep(m,'document.body.classList.toggle("playing", !id);','document.body.classList.toggle("playing", !id); document.getElementById("topDrawer").classList.remove("open");')
    i=m.index('<script>')+8; j=m.rindex('</script>'); open('mob.js','w',encoding='utf-8').write(m[i:j])
    js2=subprocess.run(['npx','--yes','esbuild','mob.js','--minify-whitespace','--minify-syntax','--charset=utf8','--target=es2019'],capture_output=True,text=True,check=True).stdout
    open('graPawl_mobile.html','w',encoding='utf-8').write(re.sub(r'\n\s+','\n',m[:i])+js2.replace('</script','<\\/script')+m[j:])

# publikacja (Netlify serwuje katalog główny repo):
#   index.html  - rozdzielacz: wybiera wersję według urządzenia
#   mobile.html - wersja na telefony i tablety
#   pc.html     - wersja na komputer
if 'publish' in sys.argv:
    import shutil
    shutil.copy('launcher.html', '../index.html'); shutil.copy('graPawl_mobile.html', '../mobile.html'); shutil.copy('niski_krol_v2.html', '../pc.html')
    print('PUBLISH: index.html (rozdzielacz), mobile.html, pc.html')

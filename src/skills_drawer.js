    const s = SKILLS[skillSel], owned = !!state.skills[s.key], open = skillOpen(s), can = open && !owned && state.coins >= s.cost, B = BRANCH[s.b];
    box.innerHTML = `
      <div class="modal-header"><h2>${icon("tree", 30)} Drzewko umiejętności</h2><span class="purse">${price(state.coins, true)} · ${SKILLS.filter(k => state.skills[k.key]).length}/${SKILLS.length}</span><button class="stone-btn" onclick="showModal(null)">✕ [ESC]</button></div>
      <canvas id="skillCanvas" width="320" height="190" aria-label="Drzewko umiejętności"></canvas>
      <div class="branches">${BRANCH.map(b => `<span style="color:${b.c}">${b.name}</span>`).join("")}</div>
      <div class="row ${owned ? "equipped" : ""}">${pxImg(pxURL("sk_" + s.key, 20, 20, 3, () => SKILL_ICON[s.key]), 44)}<div><h3>${s.name} <small style="color:${B.c}">${B.name}</small></h3><p>${s.desc}</p></div>
        <button class="stone-btn" onclick="buySkill('${s.key}', ${s.cost})" ${can ? "" : "disabled"}>${owned ? "✓ Masz" : !open ? icon("lock", 18) + " Najpierw: " + skillBy(s.need).name : can ? "Odblokuj " + price(s.cost, true) : "Brakuje " + price(s.cost - state.coins, false)}</button></div>`;
    const cv = document.getElementById("skillCanvas"), at = e => { const b = cv.getBoundingClientRect(), x = (e.clientX - b.left - cv.clientLeft) / cv.clientWidth * 320, y = (e.clientY - b.top - cv.clientTop) / cv.clientHeight * 190; let n = -1, m = 17; SKILLS.forEach((k, i) => { const d = Math.hypot(k.x - x, k.y - y); if (d < m) { m = d; n = i; } }); return n; };
    cv.onclick = e => { const i = at(e); if (i >= 0 && i !== skillSel) { skillSel = i; play("click"); renderDrawerModal("skills"); } }; cv.onmousemove = e => { cv.style.cursor = at(e) >= 0 ? "pointer" : "default"; };
    drawSkillTree();

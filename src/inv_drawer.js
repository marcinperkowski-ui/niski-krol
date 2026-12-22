    box.innerHTML = `
      <div class="modal-header"><h2>${icon("sword", 30)} Ekwipunek</h2><button class="stone-btn" onclick="showModal(null)">✕ [ESC]</button></div>
      <div class="grid-cards">
        ${state.swords.map(sw => { const eq = state.equippedSword === sw.id; return `
          <div class="card ${eq ? "equipped" : sw.owned ? "owned" : "locked"}">
            <div class="blade">${swordImg(sw)}</div>
            <h3>${sw.owned ? sw.name : "Nieznany miecz"}</h3>
            ${sw.owned ? `<p>Obrażenia ${bar(sw.dmg, 7)}</p><p>Zasięg ${bar(Math.round((sw.range - 22) / 4), 6)}</p><p>Odrzut ${bar(clamp(Math.round(SWORD_KB[sw.id] * 2), 1, 5), 5)}</p>${sw.desc ? `<p class="perk">${sw.desc}</p>` : ""}` : sw.boss ? `<p>Wypada z bossa:</p><p><b>${sw.boss}</b></p>` : `<p>Ukryty w którejś z beczek.</p><p>Rozbijaj je mieczem!</p>`}
            <button class="stone-btn" onclick="equipSword('${sw.id}')" ${!sw.owned || eq ? "disabled" : ""}>${!sw.owned ? icon("lock", 18) + " Zablokowany" : eq ? "Założony" : "Załóż"}</button>
          </div>`; }).join("")}
      </div>`;

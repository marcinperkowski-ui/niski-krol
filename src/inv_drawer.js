    box.innerHTML = `
      <div class="modal-header"><h2>${icon("sword", 30)} Ekwipunek</h2><button class="stone-btn" onclick="showModal(null)">✕ [ESC]</button></div>
      <div class="grid-cards">
        ${state.swords.map(sw => { const eq = state.equippedSword === sw.id; return `
          <div class="card ${eq ? "equipped" : sw.owned ? "owned" : "locked"}">
            <div class="blade">${swordImg(sw)}</div>
            <h3>${sw.owned ? sw.name : "Nieznany miecz"}</h3>
            ${sw.owned ? `<p>Obrażenia ${bar(sw.dmg, 4)}</p><p>Zasięg ${bar(Math.round((sw.range - 22) / 4), 4)}</p><p>Odrzut ${bar({ crystal: 1, rusty: 2, emerald: 3, crimson: 4 }[sw.id], 4)}</p>` : `<p>Ukryty w którejś z beczek.</p><p>Rozbijaj je mieczem!</p>`}
            <button class="stone-btn" onclick="equipSword('${sw.id}')" ${!sw.owned || eq ? "disabled" : ""}>${!sw.owned ? icon("lock", 18) + " Zablokowany" : eq ? "Założony" : "Załóż"}</button>
          </div>`; }).join("")}
      </div>`;

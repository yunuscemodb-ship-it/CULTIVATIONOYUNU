let activeTab = "techniques";

function renderLogs() {
    const el = document.getElementById("event-log");
    if (!el) return;
    el.innerHTML = state.logs.map(l => `<div class="log-entry ${l.type}">[${l.time}] ${l.msg}</div>`).join("");
}

function updateTopBar() {
    const realm = GAME_DATA.realms[state.realmIdx] || GAME_DATA.realms[GAME_DATA.realms.length - 1];
    const req = getReqQi();
    const pct = Math.min(100, (state.qi / req) * 100);

    document.getElementById("realm-name").textContent = realm.name;
    document.getElementById("realm-stage").textContent = `${state.stage}. Aşama`;
    document.getElementById("qi-bar-fill").style.width = `${pct}%`;
    document.getElementById("qi-bar-text").textContent = `${formatNum(state.qi)} / ${formatNum(req)} Qi`;

    document.getElementById("click-qi-val").textContent = formatNum(getClickQi());
    const btBtn = document.getElementById("btn-breakthrough");
    btBtn.disabled = state.qi < req;
    document.getElementById("bt-chance").textContent = Math.round(getBreakthroughChance() * 100);

    const qiRate = getQiPerSec();
    const sectRates = getSectRates();

    document.getElementById("res-qi").textContent = formatNum(state.qi);
    document.getElementById("rate-qi").textContent = `+${formatNum(qiRate)}/sn`;
    document.getElementById("res-stones").textContent = formatNum(state.stones);
    document.getElementById("rate-stones").textContent = `+${formatNum(sectRates.stoneSec)}/sn`;
    document.getElementById("res-herbs").textContent = formatNum(state.herbs);
    document.getElementById("rate-herbs").textContent = `+${formatNum(sectRates.herbSec)}/sn`;
    document.getElementById("res-dao").textContent = formatNum(state.dao);
    document.getElementById("rate-dao").textContent = `x${getDaoMultiplier().toFixed(2)}`;
}

function renderTab() {
    const container = document.getElementById("tab-content");
    if (!container) return;

    if (activeTab === "techniques") {
        let html = `<div class="section-title">Gelişim Teknikleri (Ruh Taşı ile Geliştir)</div><div class="item-grid">`;
        GAME_DATA.techniques.forEach(t => {
            const lvl = state.techniques[t.id] || 0;
            const cost = Math.floor(t.baseCost * Math.pow(t.costMult, lvl));
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${t.name}</span><span>Sv. ${lvl}</span></div>
                        <div class="card-desc">${t.desc}</div>
                        <div class="card-stats">+${formatNum(t.qiPerSec)} Temel Qi/sn | +${formatNum(t.clickBonus)} Tıklama</div>
                    </div>
                    <button class="btn btn-jade" onclick="buyTechnique('${t.id}'); renderTab();" ${state.stones < cost ? "disabled" : ""}>
                        Geliştir (${formatNum(cost)} Ruh Taşı)
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "meridians") {
        let html = `<div class="section-title">Meridyen ve Akupunktur Noktaları</div><div class="item-grid">`;
        GAME_DATA.meridians.forEach(m => {
            const lvl = state.meridians[m.id] || 0;
            const reqQi = Math.floor(m.costQi * Math.pow(1.6, lvl));
            const reqStones = Math.floor(m.costStones * Math.pow(1.5, lvl));
            const isMax = lvl >= m.max;
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${m.name}</span><span>${lvl}/${m.max}</span></div>
                        <div class="card-desc">${m.desc}</div>
                    </div>
                    <button class="btn btn-gold" onclick="upgradeMeridian('${m.id}'); renderTab();" ${isMax || state.qi < reqQi || state.stones < reqStones ? "disabled" : ""}>
                        ${isMax ? "Tamamlandı" : `Aç (${formatNum(reqQi)} Qi, ${formatNum(reqStones)} Taş)`}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "alchemy") {
        const discount = state.artifacts["a2"] ? 0.75 : 1;
        let html = `<div class="section-title">Simya Ocağı (Aktif Atılım İksiri Bonusu: +%${Math.round(state.btPillBonus * 100)})</div><div class="item-grid">`;
        GAME_DATA.pills.forEach(p => {
            const hCost = Math.floor(p.herbCost * discount);
            const sCost = Math.floor(p.stoneCost * discount);
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${p.name}</span></div>
                        <div class="card-desc">${p.desc}</div>
                    </div>
                    <button class="btn btn-jade" onclick="brewPill('${p.id}'); renderTab();" ${state.herbs < hCost || state.stones < sCost ? "disabled" : ""}>
                        Üret & İç (${formatNum(hCost)} Ot, ${formatNum(sCost)} Taş)
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "combat") {
        const power = getCombatPower();
        let html = `<div class="section-title">Savaş & Ruhani Diyar Keşfi (Savaş Gücün: ${formatNum(power)})</div><div class="item-grid">`;
        GAME_DATA.enemies.forEach((e, idx) => {
            const canWin = power >= e.powerReq;
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${e.name}</span><span>Güç: ${formatNum(e.powerReq)}</span></div>
                        <div class="card-stats">Ödül: +${formatNum(e.stoneReward)} Ruh Taşı, +${formatNum(e.herbReward)} Ruh Otu</div>
                    </div>
                    <button class="btn ${canWin ? "btn-crimson" : "btn-mini"}" onclick="fightEnemy(${idx})">
                        ${canWin ? "Meydan Oku" : "Güç Yetersiz"}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "artifacts") {
        let html = `<div class="section-title">Kadim Ruhani Eserler (Kalıcı Yadigarlar)</div><div class="item-grid">`;
        GAME_DATA.artifacts.forEach(a => {
            const owned = !!state.artifacts[a.id];
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${a.name}</span><span>${owned ? "Mühürlü" : ""}</span></div>
                        <div class="card-desc">${a.desc}</div>
                    </div>
                    <button class="btn btn-gold" onclick="buyArtifact('${a.id}'); renderTab();" ${owned || state.stones < a.stoneCost ? "disabled" : ""}>
                        ${owned ? "Sahipsin" : `Mühürle (${formatNum(a.stoneCost)} Ruh Taşı)`}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "sect") {
        let html = `<div class="section-title">Ölümsüz Tarikat Yönetimi</div><div class="item-grid">`;
        GAME_DATA.sectUpgrades.forEach(s => {
            const lvl = state.sect[s.id] || 0;
            const cost = Math.floor(s.baseCost * Math.pow(s.costMult, lvl));
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${s.name}</span><span>Sv. ${lvl}</span></div>
                        <div class="card-desc">${s.desc}</div>
                        <div class="card-stats">+${s.stoneSec} Taş/sn | +${s.herbSec} Ot/sn</div>
                    </div>
                    <button class="btn btn-jade" onclick="buySectUpgrade('${s.id}'); renderTab();" ${state.stones < cost ? "disabled" : ""}>
                        İnşa Et (${formatNum(cost)} Ruh Taşı)
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "cosmos") {
        let html = `<div class="section-title">Evrensel Yasalar (Dao İdraki ile Kavra)</div><div class="item-grid">`;
        GAME_DATA.laws.forEach(l => {
            const lvl = state.laws[l.id] || 0;
            const cost = l.daoCost * (lvl + 1);
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${l.name}</span><span>Sv. ${lvl}</span></div>
                        <div class="card-desc">${l.desc}</div>
                    </div>
                    <button class="btn btn-celestial" onclick="upgradeLaw('${l.id}'); renderTab();" ${state.dao < cost ? "disabled" : ""}>
                        Kavrayış (${cost} Dao İdraki)
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "rebirth") {
        const gain = getRebirthDaoGain();
        container.innerHTML = `
            <div class="section-title">Samsara ve Reenkarnasyon</div>
            <div class="card">
                <div class="card-desc">
                    Altın Çekirdek alemine ulaştıktan sonra fiziksel bedenini feda ederek yeniden doğabilirsin.
                    Qi, Ruh Taşı, Teknikler ve Tarikat sıfırlanır; ancak <strong>Dao İdraki</strong>, <strong>Kadim Eserler</strong>, <strong>Evrensel Yasalar</strong> ve <strong>Kalıcı İksir Bonusları</strong> korunur.
                </div>
                <div class="card-stats">Kazanılacak Dao İdraki: +${gain} (Mevcut Çarpan: x${getDaoMultiplier().toFixed(2)})</div>
                <button class="btn btn-gold" onclick="performRebirth(); renderTab();" ${gain <= 0 ? "disabled" : ""}>
                    ${gain > 0 ? `Reenkarne Ol (+${gain} Dao İdraki)` : "Altın Çekirdek Alemine Ulaşmalısın"}
                </button>
            </div>`;
    } else if (activeTab === "settings") {
        container.innerHTML = `
            <div class="section-title">Kayıt Yönetimi (Dışa / İçe Aktar)</div>
            <div class="card">
                <div class="card-desc">Oyun her 10 saniyede bir otomatik kaydedilir. Yedek almak için kodu kopyalayabilirsin.</div>
                <textarea id="save-box" rows="4" style="width:100%; background:#070a0f; color:#e2e8f0; border:1px solid #2a364a; border-radius:6px; padding:8px; font-size:0.75rem;"></textarea>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="btn btn-jade" onclick="saveGame(); document.getElementById('save-box').value = exportSaveString(); addLog('Kayıt kodu oluşturuldu.', 'good');">Dışa Aktar</button>
                    <button class="btn btn-gold" onclick="if(importSaveString(document.getElementById('save-box').value)) renderTab();">İçe Aktar</button>
                    <button class="btn btn-crimson" onclick="if(confirm('Tüm ilerlemen silinecek, emin misin?')) hardReset();">Sıfırla</button>
                </div>
            </div>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadGame();
    renderLogs();
    renderTab();
    updateTopBar();

    document.getElementById("btn-cultivate").addEventListener("click", () => {
        manualCultivate();
        updateTopBar();
    });

    document.getElementById("btn-breakthrough").addEventListener("click", () => {
        attemptBreakthrough();
        updateTopBar();
        renderTab();
    });

    document.getElementById("btn-clear-log").addEventListener("click", () => {
        state.logs = [];
        renderLogs();
    });

    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", () => {
            document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeTab = btn.dataset.tab;
            renderTab();
        });
    });

    let lastFrame = Date.now();
    setInterval(() => {
        const now = Date.now();
        const dt = (now - lastFrame) / 1000;
        lastFrame = now;

        const qiGain = getQiPerSec() * dt;
        const rates = getSectRates();
        state.qi += qiGain;
        state.totalQiEarned += qiGain;
        state.stones += rates.stoneSec * dt;
        state.herbs += rates.herbSec * dt;

        updateTopBar();
    }, 100);

    setInterval(() => {
        renderTab();
    }, 1000);

    setInterval(() => {
        saveGame();
    }, 10000);
});

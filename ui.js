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
    document.getElementById("top-power").textContent = formatNum(getCombatPower());
    document.getElementById("top-combo").textContent = `x${getAchievementMultiplier().toFixed(2)}`;
    document.getElementById("top-ach").textContent = `${Object.keys(state.unlockedAchievements).length}/${GAME_DATA.achievements.length}`;

    document.getElementById("qi-bar-fill").style.width = `${pct}%`;
    document.getElementById("qi-bar-text").textContent = `${formatNum(state.qi)} / ${formatNum(req)} Qi (%${pct.toFixed(1)})`;

    document.getElementById("click-qi-val").textContent = formatNum(getClickQi());
    const btBtn = document.getElementById("btn-breakthrough");
    btBtn.disabled = state.qi < req;
    document.getElementById("bt-chance").textContent = Math.round(getBreakthroughChance() * 100);

    const qiRate = getQiPerSec();
    const rates = getPassiveRates();

    document.getElementById("res-qi").textContent = formatNum(state.qi);
    document.getElementById("rate-qi").textContent = `+${formatNum(qiRate)}/sn`;
    document.getElementById("res-stones").textContent = formatNum(state.stones);
    document.getElementById("rate-stones").textContent = `+${formatNum(rates.stoneSec)}/sn`;
    document.getElementById("res-herbs").textContent = formatNum(state.herbs);
    document.getElementById("rate-herbs").textContent = `+${formatNum(rates.herbSec)}/sn`;
    document.getElementById("res-essence").textContent = formatNum(state.essence);
    document.getElementById("res-stardust").textContent = formatNum(state.stardust);
    document.getElementById("rate-stardust").textContent = `+${formatNum(rates.starSec)}/sn`;
    document.getElementById("res-dao").textContent = formatNum(state.dao);
    document.getElementById("rate-dao").textContent = `x${getDaoMultiplier().toFixed(2)}`;
}

function renderTab() {
    const container = document.getElementById("tab-content");
    if (!container) return;

    if (activeTab === "techniques") {
        let html = `<div class="section-header"><span class="section-title">📜 Gelişim Teknikleri</span><span class="section-sub">Pasif ve Manuel Qi Akışını Güçlendir</span></div><div class="item-grid">`;
        GAME_DATA.techniques.forEach(t => {
            const lvl = state.techniques[t.id] || 0;
            const cost = Math.floor(t.baseCost * Math.pow(t.costMult, lvl));
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${t.name}</span><span class="lvl-tag">Sv. ${lvl}</span></div>
                        <div class="card-desc">${t.desc}</div>
                        <div class="card-stats">+${formatNum(t.qiPerSec)} Qi/sn | +${formatNum(t.clickBonus)} Tıklama</div>
                    </div>
                    <button class="btn btn-jade" onclick="buyTechnique('${t.id}'); renderTab();" ${state.stones < cost ? "disabled" : ""}>
                        Geliştir (${formatNum(cost)} Ruh Taşı)
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "meridians") {
        let html = `<div class="section-header"><span class="section-title">🧬 Meridyen ve Akupunktur Kanalları</span><span class="section-sub">Qi ve Ruh Taşı ile Damarlarını Aç</span></div><div class="item-grid">`;
        GAME_DATA.meridians.forEach(m => {
            const lvl = state.meridians[m.id] || 0;
            const reqQi = Math.floor(m.costQi * Math.pow(1.6, lvl));
            const reqStones = Math.floor(m.costStones * Math.pow(1.5, lvl));
            const isMax = lvl >= m.max;
            html += `
                <div class="card ${isMax ? 'owned-card' : ''}">
                    <div>
                        <div class="card-header"><span>${m.name}</span><span class="lvl-tag">${lvl}/${m.max}</span></div>
                        <div class="card-desc">${m.desc}</div>
                    </div>
                    <button class="btn btn-gold" onclick="upgradeMeridian('${m.id}'); renderTab();" ${isMax || state.qi < reqQi || state.stones < reqStones ? "disabled" : ""}>
                        ${isMax ? "Tamamlandı" : `Aç (${formatNum(reqQi)} Qi, ${formatNum(reqStones)} Taş)`}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "abode") {
        let html = `<div class="section-header"><span class="section-title">🏯 Ölümsüz Mağara Konutu</span><span class="section-sub">Kendi Ruhani Dağını İnşa Et</span></div><div class="item-grid">`;
        GAME_DATA.abodeUpgrades.forEach(a => {
            const lvl = state.abode[a.id] || 0;
            const cost = Math.floor(a.baseCost * Math.pow(a.costMult, lvl));
            const isMax = lvl >= a.max;
            html += `
                <div class="card ${isMax ? 'owned-card' : ''}">
                    <div>
                        <div class="card-header"><span>${a.name}</span><span class="lvl-tag">${lvl}/${a.max}</span></div>
                        <div class="card-desc">${a.desc}</div>
                    </div>
                    <button class="btn btn-celestial" onclick="upgradeAbode('${a.id}'); renderTab();" ${isMax || state.stones < cost ? "disabled" : ""}>
                        ${isMax ? "Maksimum" : `Yükselt (${formatNum(cost)} Ruh Taşı)`}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "alchemy") {
        const discount = state.artifacts["a2"] ? 0.75 : 1;
        let html = `<div class="section-header"><span class="section-title">⚗️ Simya Ocağı</span><span class="section-sub">Aktif Atılım İksiri Bonusu: +%${Math.round(state.btPillBonus * 100)}</span></div><div class="item-grid">`;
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
        let html = `
            <div class="combat-banner">
                <div>
                    <div class="section-title">⚔️ Canavar Avı ve Ruhani Diyar Keşfi</div>
                    <div class="card-desc">Düşmanları yenerek Ruh Taşı, Ruh Otu ve Canavar Özü topla. Otomatik avlanmayı açabilirsin!</div>
                </div>
                <div class="mini-pill">Savaş Gücün: <strong style="color:var(--gold)">${formatNum(power)}</strong></div>
            </div>
            <div class="item-grid">`;
        GAME_DATA.enemies.forEach((e, idx) => {
            const canWin = power >= e.powerReq;
            const isAuto = state.autoBattleIdx === idx;
            html += `
                <div class="card ${isAuto ? 'owned-card' : ''}">
                    <div>
                        <div class="card-header"><span>${e.name}</span><span class="lvl-tag">Güç: ${formatNum(e.powerReq)}</span></div>
                        <div class="card-stats">Ganimet: +${formatNum(e.stoneReward)} Taş | +${formatNum(e.herbReward)} Ot | +${e.essenceReward} Öz</div>
                    </div>
                    <div style="display:grid; grid-template-columns: 1fr 1fr; gap:6px;">
                        <button class="btn ${canWin ? 'btn-crimson' : 'btn-mini'}" onclick="fightEnemy(${idx})" ${!canWin ? 'disabled' : ''}>
                            ${canWin ? "Saldır" : "Güç Yetersiz"}
                        </button>
                        <button class="btn ${isAuto ? 'btn-gold' : 'btn-mini'}" onclick="toggleAutoBattle(${idx}); renderTab();" ${!canWin ? 'disabled' : ''}>
                            ${isAuto ? "Oto: AÇIK" : "Oto Av"}
                        </button>
                    </div>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "artifacts") {
        let html = `<div class="section-header"><span class="section-title">🗡️ Kadim Ruhani Eserler</span><span class="section-sub">Reenkarnasyonda Bile Silinmeyen Kalıcı Yadigarlar</span></div><div class="item-grid">`;
        GAME_DATA.artifacts.forEach(a => {
            const owned = !!state.artifacts[a.id];
            html += `
                <div class="card ${owned ? 'owned-card' : ''}">
                    <div>
                        <div class="card-header"><span>${a.name}</span><span class="lvl-tag">${owned ? "Mühürlü" : "Eşsiz"}</span></div>
                        <div class="card-desc">${a.desc}</div>
                    </div>
                    <button class="btn btn-gold" onclick="buyArtifact('${a.id}'); renderTab();" ${owned || state.stones < a.stoneCost ? "disabled" : ""}>
                        ${owned ? "Sahipsin" : `Mühürle (${formatNum(a.stoneCost)} Ruh Taşı)`}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "beast") {
        const maxStage = GAME_DATA.beastStages.length;
        const curStage = state.beastLevel;
        const essCost = (curStage + 1) * 15;
        const currentName = curStage === 0 ? "Henüz Uyanmadı" : GAME_DATA.beastStages[curStage - 1].name;
        const currentBonus = curStage === 0 ? "Yok" : GAME_DATA.beastStages[curStage - 1].bonusDesc;
        const nextStageObj = GAME_DATA.beastStages[curStage];
        container.innerHTML = `
            <div class="section-header"><span class="section-title">🐉 Koruyucu Ruh Canavarı</span><span class="section-sub">Canavar Özü ile Evrimleştir</span></div>
            <div class="card owned-card">
                <div class="card-header"><span>Mevcut Form: ${currentName}</span><span class="lvl-tag">Aşama ${curStage}/${maxStage}</span></div>
                <div class="card-stats">Aktif Bereket: ${currentBonus}</div>
                <div class="card-desc">${nextStageObj ? `Sonraki Evrim: <strong>${nextStageObj.name}</strong> (${nextStageObj.bonusDesc})` : "Ruh Canavarın zirve formuna ulaştı!"}</div>
                <button class="btn btn-crimson" onclick="feedBeast(); renderTab();" ${curStage >= maxStage || state.essence < essCost ? "disabled" : ""}>
                    ${curStage >= maxStage ? "Maksimum Evrim" : `Canavar Özüyle Besle (${essCost} Öz)`}
                </button>
            </div>`;
    } else if (activeTab === "sect") {
        let html = `<div class="section-header"><span class="section-title">🏛️ Ölümsüz Tarikat Yönetimi</span><span class="section-sub">Müritler Senin İçin Kaynak Toplar</span></div><div class="item-grid">`;
        GAME_DATA.sectUpgrades.forEach(s => {
            const lvl = state.sect[s.id] || 0;
            const cost = Math.floor(s.baseCost * Math.pow(s.costMult, lvl));
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${s.name}</span><span class="lvl-tag">Sv. ${lvl}</span></div>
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
    } else if (activeTab === "auction") {
        let html = `<div class="section-header"><span class="section-title">⚖️ Göksel Müzayede Evi</span><span class="section-sub">Nadir Kalıcı Hazineler</span></div><div class="item-grid">`;
        GAME_DATA.auctionItems.forEach(item => {
            const bought = !!state.auctionBought[item.id];
            html += `
                <div class="card ${bought ? 'owned-card' : ''}">
                    <div>
                        <div class="card-header"><span>${item.name}</span><span class="lvl-tag">${bought ? "Satın Alındı" : "Nadir"}</span></div>
                        <div class="card-desc">${item.desc}</div>
                    </div>
                    <button class="btn btn-gold" onclick="buyAuctionItem('${item.id}'); renderTab();" ${bought || state.stones < item.stoneCost || state.essence < item.essenceCost ? "disabled" : ""}>
                        ${bought ? "Envanterde" : `Satın Al (${formatNum(item.stoneCost)} Taş, ${item.essenceCost} Öz)`}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "stars") {
        let html = `<div class="section-header"><span class="section-title">🌌 Kozmik Yıldız Haritası</span><span class="section-sub">Yıldız Tozu ile Takımyıldızları Aydınlat</span></div><div class="item-grid">`;
        GAME_DATA.constellations.forEach(c => {
            const lvl = state.stars[c.id] || 0;
            const cost = Math.floor(c.starCost * Math.pow(1.4, lvl));
            const isMax = lvl >= c.max;
            html += `
                <div class="card ${isMax ? 'owned-card' : ''}">
                    <div>
                        <div class="card-header"><span>${c.name}</span><span class="lvl-tag">${lvl}/${c.max}</span></div>
                        <div class="card-desc">${c.desc}</div>
                    </div>
                    <button class="btn btn-purple" onclick="upgradeConstellation('${c.id}'); renderTab();" ${isMax || state.stardust < cost ? "disabled" : ""}>
                        ${isMax ? "Aydınlandı" : `Yıldız Yak (${formatNum(cost)} Yıldız Tozu)`}
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "laws") {
        let html = `<div class="section-header"><span class="section-title">🔥 Evrensel Dao Yasaları</span><span class="section-sub">Dao İdraki ile Evrenin Kurallarını Yönet</span></div><div class="item-grid">`;
        GAME_DATA.laws.forEach(l => {
            const lvl = state.laws[l.id] || 0;
            const cost = l.daoCost * (lvl + 1);
            html += `
                <div class="card">
                    <div>
                        <div class="card-header"><span>${l.name}</span><span class="lvl-tag">Sv. ${lvl}</span></div>
                        <div class="card-desc">${l.desc}</div>
                    </div>
                    <button class="btn btn-celestial" onclick="upgradeLaw('${l.id}'); renderTab();" ${state.dao < cost ? "disabled" : ""}>
                        Kavrayış (${cost} Dao İdraki)
                    </button>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "achievements") {
        let html = `<div class="section-header"><span class="section-title">🏆 Ölümsüzlük Başarımları</span><span class="section-sub">Her Başarım Tüm Üretimi Kalıcı +%5 Artırır</span></div><div class="item-grid">`;
        GAME_DATA.achievements.forEach(ach => {
            const done = !!state.unlockedAchievements[ach.id];
            html += `
                <div class="card ${done ? 'owned-card' : ''}">
                    <div class="card-header"><span>${done ? "✅" : "🔒"} ${ach.name}</span><span class="lvl-tag">${done ? "+%5 Aktif" : "Kilitli"}</span></div>
                    <div class="card-desc">${ach.desc}</div>
                </div>`;
        });
        html += `</div>`;
        container.innerHTML = html;
    } else if (activeTab === "rebirth") {
        const gain = getRebirthDaoGain();
        container.innerHTML = `
            <div class="section-header"><span class="section-title">♻️ Samsara ve Reenkarnasyon</span><span class="section-sub">Toplam Reenkarnasyon: ${state.rebirthCount}</span></div>
            <div class="card">
                <div class="card-desc">
                    Altın Çekirdek alemine ulaştıktan sonra fiziksel bedenini feda ederek yeniden doğabilirsin.
                    Qi, Ruh Taşı, Teknikler, Meridyenler, Mağara Konutu ve Tarikat sıfırlanır; ancak <strong>Dao İdraki</strong>, <strong>Kadim Eserler</strong>, <strong>Evrensel Yasalar</strong>, <strong>Yıldız Haritası</strong>, <strong>Ruh Canavarı</strong> ve <strong>Başarımlar</strong> korunur.
                </div>
                <div class="card-stats">Kazanılacak Dao İdraki: +${gain} (Mevcut Çarpan: x${getDaoMultiplier().toFixed(2)})</div>
                <button class="btn btn-gold" onclick="performRebirth(); renderTab();" ${gain <= 0 ? "disabled" : ""}>
                    ${gain > 0 ? `Reenkarne Ol (+${gain} Dao İdraki)` : "Altın Çekirdek Alemine Ulaşmalısın"}
                </button>
            </div>`;
    } else if (activeTab === "settings") {
        container.innerHTML = `
            <div class="section-header"><span class="section-title">💾 Kayıt Yönetimi</span><span class="section-sub">Otomatik Kayıt Aktif</span></div>
            <div class="card">
                <div class="card-desc">Oyun her 10 saniyede bir tarayıcıya kaydedilir. Yedek almak veya başka cihaza aktarmak için kodu kullan.</div>
                <textarea id="save-box" rows="4" style="width:100%; background:#06080d; color:#f1f5f9; border:1px solid #263248; border-radius:8px; padding:8px; font-size:0.75rem;"></textarea>
                <div style="display:flex; gap:8px; flex-wrap:wrap;">
                    <button class="btn btn-jade" onclick="saveGame(); document.getElementById('save-box').value = exportSaveString(); addLog('Kayıt kodu oluşturuldu.', 'good');">Dışa Aktar</button>
                    <button class="btn btn-gold" onclick="if(importSaveString(document.getElementById('save-box').value)) renderTab();">İçe Aktar</button>
                    <button class="btn btn-crimson" onclick="if(confirm('Tüm ilerlemen silinecek, emin misin?')) hardReset();">Oyunu Sıfırla</button>
                </div>
            </div>`;
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadGame();
    checkAchievements();
    renderLogs();
    renderTab();
    updateTopBar();

    document.getElementById("btn-cultivate").addEventListener("click", () => {
        manualCultivate();
        updateTopBar();
    });

    document.getElementById("btn-breakthrough").addEventListener("click", () => {
        attemptBreakthrough();
        checkAchievements();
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
        const rates = getPassiveRates();
        state.qi += qiGain;
        state.totalQiEarned += qiGain;
        state.stones += rates.stoneSec * dt;
        state.herbs += rates.herbSec * dt;
        state.stardust += rates.starSec * dt;

        updateTopBar();
    }, 100);

    setInterval(() => {
        if (state.autoBattleIdx >= 0) {
            fightEnemy(state.autoBattleIdx, true);
        }
        checkAchievements();
        renderTab();
    }, 1000);

    setInterval(() => {
        saveGame();
    }, 10000);
});

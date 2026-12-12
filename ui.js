let activeTab = "techniques";

function renderLogs() {
    const el = document.getElementById("event-log");
    if (el) el.innerHTML = state.logs.map(l => `<div class="log-item ${l.type}">[${l.time}] ${l.msg}</div>`).join("");
}

function updateTopBar() {
    const realm = GAME_DATA.realms[state.realmIdx] || GAME_DATA.realms[GAME_DATA.realms.length - 1];
    const req = getReqQi();
    const pct = Math.min(100, (state.qi / req) * 100);
    const elObj = GAME_DATA.elements.find(e => e.id === state.element) || GAME_DATA.elements[0];
    const stObj = getStanceObj();
    const blCount = Object.keys(state.bloodlines).length;

    document.getElementById("realm-name").textContent = realm.name;
    document.getElementById("realm-stage").textContent = `${state.stage}. Aşama`;
    document.getElementById("element-badge").textContent = elObj.name.split(" ")[0] + " " + elObj.name.split(" ")[1];
    document.getElementById("top-power").textContent = formatNum(getCombatPower());
    document.getElementById("top-stance").textContent = stObj.name.split(" ")[1];
    document.getElementById("top-bloodline").textContent = blCount > 0 ? `${blCount} Soy Aktif` : "Ölümlü";
    document.getElementById("top-ach-mult").textContent = `x${getAchMultiplier().toFixed(2)}`;
    document.getElementById("top-ach").textContent = `${Object.keys(state.unlockedAchievements).length}/${GAME_DATA.achievements.length}`;

    document.getElementById("qi-bar-fill").style.width = `${pct}%`;
    document.getElementById("qi-bar-text").textContent = `${formatNum(state.qi)} / ${formatNum(req)} Qi (%${pct.toFixed(1)})`;

    document.getElementById("click-qi-val").textContent = formatNum(getClickQi());
    document.getElementById("btn-breakthrough").disabled = state.qi < req;
    document.getElementById("bt-chance").textContent = Math.round(getBreakthroughChance() * 100);

    const rates = getPassiveRates();
    document.getElementById("res-qi").textContent = formatNum(state.qi);
    document.getElementById("rate-qi").textContent = `+${formatNum(getQiPerSec())}/sn`;
    document.getElementById("res-stones").textContent = formatNum(state.stones);
    document.getElementById("rate-stones").textContent = `+${formatNum(rates.stoneSec)}/sn`;
    document.getElementById("res-herbs").textContent = formatNum(state.herbs);
    document.getElementById("rate-herbs").textContent = `+${formatNum(rates.herbSec)}/sn`;
    document.getElementById("res-essence").textContent = formatNum(state.essence);
    document.getElementById("res-stardust").textContent = formatNum(state.stardust);
    document.getElementById("rate-stardust").textContent = `+${formatNum(rates.starSec)}/sn`;
    document.getElementById("res-origin").textContent = formatNum(state.origin);
    document.getElementById("rate-origin").textContent = `+${formatNum(rates.originSec)}/sn`;
    document.getElementById("res-dao").textContent = formatNum(state.dao);
    document.getElementById("rate-dao").textContent = `x${getDaoMultiplier().toFixed(2)}`;
}

function renderTab() {
    const c = document.getElementById("tab-content");
    if (!c) return;

    if (activeTab === "techniques") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">📜 Gelişim Teknikleri & Elementel Rezonans</span><span class="sec-sub">Aktif Elementini Seç ve Tekniklerini Yükselt</span></div>
        <div class="stance-row">` + GAME_DATA.elements.map(el => `
            <button class="btn ${state.element === el.id ? "btn-gold" : "btn-ghost"}" onclick="setElement('${el.id}'); renderTab(); updateTopBar();">
                <span>${el.name}</span><span class="btn-sub">${el.desc}</span>
            </button>`).join("") + `</div>
        <div class="grid-cards">` + GAME_DATA.techniques.map(t => {
            const lvl = state.techniques[t.id] || 0;
            const cost = Math.floor(t.baseCost * Math.pow(t.costMult, lvl));
            return `<div class="card"><div><div class="card-top"><span>${t.name}</span><span class="tag">Sv. ${lvl}</span></div><div class="card-desc">${t.desc}</div><div class="card-stat">+${formatNum(t.qiPerSec)} Qi/sn | +${formatNum(t.clickBonus)} Tıklama</div></div><button class="btn btn-jade" onclick="buyTechnique('${t.id}'); renderTab();" ${state.stones < cost ? "disabled" : ""}>Geliştir (${formatNum(cost)} Ruh Taşı)</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "meridians") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🧬 Meridyenler</span><span class="sec-sub">Qi ve Ruh Taşı ile Kanalları Aç</span></div><div class="grid-cards">` +
        GAME_DATA.meridians.map(m => {
            const lvl = state.meridians[m.id] || 0;
            const rq = Math.floor(m.costQi * Math.pow(1.6, lvl));
            const rs = Math.floor(m.costStones * Math.pow(1.5, lvl));
            const max = lvl >= m.max;
            return `<div class="card ${max ? "owned" : ""}"><div><div class="card-top"><span>${m.name}</span><span class="tag">${lvl}/${m.max}</span></div><div class="card-desc">${m.desc}</div></div><button class="btn btn-gold" onclick="upgradeMeridian('${m.id}'); renderTab();" ${max || state.qi < rq || state.stones < rs ? "disabled" : ""}>${max ? "Tamamlandı" : `Aç (${formatNum(rq)} Qi, ${formatNum(rs)} Taş)`}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "bloodline") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🩸 Kalıtsal Kan Soyları</span><span class="sec-sub">Reenkarnasyonda Silinmeyen Kadim Soy Güçleri</span></div><div class="grid-cards">` +
        GAME_DATA.bloodlines.map(b => {
            const own = !!state.bloodlines[b.id];
            return `<div class="card ${own ? "owned gold-border" : ""}"><div><div class="card-top"><span>${b.name}</span><span class="tag">${own ? "Uyandı" : "Kalıtsal"}</span></div><div class="card-desc">${b.desc}</div></div><button class="btn btn-crimson" onclick="awakenBloodline('${b.id}'); renderTab(); updateTopBar();" ${own || state.essence < b.essenceCost || state.stones < b.stoneCost ? "disabled" : ""}>${own ? "Kan Soyu Aktif" : `Uyandır (${b.essenceCost} Öz, ${formatNum(b.stoneCost)} Taş)`}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "abode") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🏯 Ölümsüz Mağara Konutu</span><span class="sec-sub">Ruhani Dağını İnşa Et</span></div><div class="grid-cards">` +
        GAME_DATA.abodeUpgrades.map(a => {
            const lvl = state.abode[a.id] || 0;
            const cost = Math.floor(a.baseCost * Math.pow(a.costMult, lvl));
            const max = lvl >= a.max;
            return `<div class="card ${max ? "owned" : ""}"><div><div class="card-top"><span>${a.name}</span><span class="tag">${lvl}/${a.max}</span></div><div class="card-desc">${a.desc}</div></div><button class="btn btn-celestial" onclick="upgradeAbode('${a.id}'); renderTab();" ${max || state.stones < cost ? "disabled" : ""}>${max ? "Maksimum" : `Yükselt (${formatNum(cost)} Ruh Taşı)`}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "alchemy") {
        const disc = state.artifacts["a2"] ? 0.75 : 1;
        c.innerHTML = `<div class="sec-head"><span class="sec-title">⚗️ Simya Ocağı</span><span class="sec-sub">Aktif Atılım Bonusu: +%${Math.round(state.btPillBonus * 100)}</span></div><div class="grid-cards">` +
        GAME_DATA.pills.map(p => {
            const hc = Math.floor(p.herbCost * disc), sc = Math.floor(p.stoneCost * disc);
            return `<div class="card"><div><div class="card-top"><span>${p.name}</span></div><div class="card-desc">${p.desc}</div></div><button class="btn btn-jade" onclick="brewPill('${p.id}'); renderTab();" ${state.herbs < hc || state.stones < sc ? "disabled" : ""}>Üret & İç (${formatNum(hc)} Ot, ${formatNum(sc)} Taş)</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "combat") {
        const pwr = getCombatPower();
        c.innerHTML = `<div class="banner-box"><div><div class="sec-title">⚔️ Savaş Duruşları ve Canavar Avı</div><div class="card-desc">Duruma göre savaş duruşunu değiştir ve diyar canavarlarını avla.</div></div><div class="pill gold-pill">Savaş Gücün: <strong style="color:var(--gold)">${formatNum(pwr)}</strong></div></div>
        <div class="stance-row">` + GAME_DATA.stances.map(st => `
            <button class="btn ${state.stance === st.id ? "btn-crimson" : "btn-ghost"}" onclick="setStance('${st.id}'); renderTab(); updateTopBar();">
                <span>${st.name}</span><span class="btn-sub">${st.desc}</span>
            </button>`).join("") + `</div>
        <div class="grid-cards">` + GAME_DATA.enemies.map((e, i) => {
            const win = pwr >= e.powerReq, auto = state.autoBattleIdx === i;
            return `<div class="card ${auto ? "owned" : ""}"><div><div class="card-top"><span>${e.name}</span><span class="tag">Güç: ${formatNum(e.powerReq)}</span></div><div class="card-stat">Ganimet: +${formatNum(e.stoneReward)} Taş | +${formatNum(e.herbReward)} Ot | +${e.essenceReward} Öz</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;"><button class="btn ${win ? "btn-crimson" : "btn-ghost"}" onclick="fightEnemy(${i})" ${!win ? "disabled" : ""}>${win ? "Saldır" : "Güç Yetersiz"}</button><button class="btn ${auto ? "btn-gold" : "btn-ghost"}" onclick="toggleAutoBattle(${i}); renderTab();" ${!win ? "disabled" : ""}>${auto ? "Oto: AÇIK" : "Oto Av"}</button></div></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "continental") {
        const pwr = getCombatPower();
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🗺️ Kıtasal Tarikat Savaşları</span><span class="sec-sub">Fethedilen Kıtalar Sürekli Vergi ve Köken Özü Gönderir</span></div><div class="grid-cards">` +
        GAME_DATA.continents.map(ct => {
            const conq = !!state.conqueredContinents[ct.id];
            const can = pwr >= ct.powerReq;
            return `<div class="card ${conq ? "owned gold-border" : ""}"><div><div class="card-top"><span>${ct.name}</span><span class="tag">${conq ? "Fethedildi" : "Güç: " + formatNum(ct.powerReq)}</span></div><div class="card-desc">${ct.desc}</div><div class="card-stat">Haraç: +${formatNum(ct.stoneSec)} Taş/sn | +${formatNum(ct.herbSec)} Ot/sn | +${ct.originSec} Köken Özü/sn</div></div><button class="btn ${conq ? "btn-jade" : "btn-gold"}" onclick="conquerContinent('${ct.id}'); renderTab();" ${conq || !can ? "disabled" : ""}>${conq ? "Tarikat Hakimiyetinde" : (can ? "Kıtayı Fethet" : "Güç Yetersiz")}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "innerworld") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🌍 İç Dünya Ekosistemi</span><span class="sec-sub">Kıta Savaşlarından Gelen Köken Özü ile Kendi Evrenini İnşa Et</span></div><div class="grid-cards">` +
        GAME_DATA.innerWorldUpgrades.map(iw => {
            const lvl = state.innerWorld[iw.id] || 0;
            const cost = Math.floor(iw.originCost * Math.pow(1.5, lvl));
            const max = lvl >= iw.max;
            return `<div class="card ${max ? "owned" : ""}"><div><div class="card-top"><span>${iw.name}</span><span class="tag">${lvl}/${iw.max}</span></div><div class="card-desc">${iw.desc}</div></div><button class="btn btn-origin" onclick="upgradeInnerWorld('${iw.id}'); renderTab();" ${max || state.origin < cost ? "disabled" : ""}>${max ? "Zirve Ekosistem" : `Evrimleştir (${formatNum(cost)} Köken Özü)`}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "artifacts") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🗡️ Kadim Ruhani Eserler</span><span class="sec-sub">Reenkarnasyonda Silinmeyen Yadigarlar</span></div><div class="grid-cards">` +
        GAME_DATA.artifacts.map(a => {
            const own = !!state.artifacts[a.id];
            return `<div class="card ${own ? "owned" : ""}"><div><div class="card-top"><span>${a.name}</span><span class="tag">${own ? "Mühürlü" : "Eşsiz"}</span></div><div class="card-desc">${a.desc}</div></div><button class="btn btn-gold" onclick="buyArtifact('${a.id}'); renderTab();" ${own || state.stones < a.stoneCost ? "disabled" : ""}>${own ? "Sahipsin" : `Mühürle (${formatNum(a.stoneCost)} Taş)`}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "beast") {
        const max = GAME_DATA.beastStages.length, cur = state.beastLevel, cost = (cur + 1) * 15;
        const cName = cur === 0 ? "Henüz Uyanmadı" : GAME_DATA.beastStages[cur - 1].name;
        const cBonus = cur === 0 ? "Yok" : GAME_DATA.beastStages[cur - 1].bonusDesc;
        const next = GAME_DATA.beastStages[cur];
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🐉 Koruyucu Ruh Canavarı</span><span class="sec-sub">Canavar Özü ile Evrimleştir</span></div><div class="card owned"><div class="card-top"><span>Mevcut Form: ${cName}</span><span class="tag">Aşama ${cur}/${max}</span></div><div class="card-stat">Aktif Bereket: ${cBonus}</div><div class="card-desc">${next ? `Sonraki Evrim: <strong>${next.name}</strong> (${next.bonusDesc})` : "Zirve formuna ulaştı!"}</div><button class="btn btn-crimson" onclick="feedBeast(); renderTab();" ${cur >= max || state.essence < cost ? "disabled" : ""}>${cur >= max ? "Maksimum Evrim" : `Canavar Özüyle Besle (${cost} Öz)`}</button></div>`;
    } else if (activeTab === "sect") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🏛️ Ölümsüz Tarikat & Soyağacı Yönetimi</span><span class="sec-sub">Müritler ve Varis Nesilleri Kaynak Üretir</span></div><div class="grid-cards">` +
        GAME_DATA.sectUpgrades.map(s => {
            const lvl = state.sect[s.id] || 0, cost = Math.floor(s.baseCost * Math.pow(s.costMult, lvl));
            return `<div class="card"><div><div class="card-top"><span>${s.name}</span><span class="tag">Sv. ${lvl}</span></div><div class="card-desc">${s.desc}</div><div class="card-stat">+${s.stoneSec} Taş/sn | +${s.herbSec} Ot/sn</div></div><button class="btn btn-jade" onclick="buySectUpgrade('${s.id}'); renderTab();" ${state.stones < cost ? "disabled" : ""}>İnşa Et (${formatNum(cost)} Taş)</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "auction") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">⚖️ Göksel Müzayede Evi</span><span class="sec-sub">Nadir Kalıcı Hazineler</span></div><div class="grid-cards">` +
        GAME_DATA.auctionItems.map(item => {
            const b = !!state.auctionBought[item.id];
            return `<div class="card ${b ? "owned" : ""}"><div><div class="card-top"><span>${item.name}</span><span class="tag">${b ? "Alındı" : "Nadir"}</span></div><div class="card-desc">${item.desc}</div></div><button class="btn btn-gold" onclick="buyAuctionItem('${item.id}'); renderTab();" ${b || state.stones < item.stoneCost || state.essence < item.essenceCost ? "disabled" : ""}>${b ? "Envanterde" : `Satın Al (${formatNum(item.stoneCost)} Taş, ${item.essenceCost} Öz)`}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "stars") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🌌 Yıldız Haritası</span><span class="sec-sub">Yıldız Tozu ile Takımyıldızları Yak</span></div><div class="grid-cards">` +
        GAME_DATA.constellations.map(st => {
            const lvl = state.stars[st.id] || 0, cost = Math.floor(st.starCost * Math.pow(1.4, lvl)), max = lvl >= st.max;
            return `<div class="card ${max ? "owned" : ""}"><div><div class="card-top"><span>${st.name}</span><span class="tag">${lvl}/${st.max}</span></div><div class="card-desc">${st.desc}</div></div><button class="btn btn-purple" onclick="upgradeConstellation('${st.id}'); renderTab();" ${max || state.stardust < cost ? "disabled" : ""}>${max ? "Aydınlandı" : `Yıldız Yak (${formatNum(cost)} Yıldız Tozu)`}</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "laws") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🔥 Evrenin Kadim Dao Yasaları</span><span class="sec-sub">Dao İdraki ile Kozmik Kuralları Yönet</span></div><div class="grid-cards">` +
        GAME_DATA.laws.map(l => {
            const lvl = state.laws[l.id] || 0, cost = l.daoCost * (lvl + 1);
            return `<div class="card"><div><div class="card-top"><span>${l.name}</span><span class="tag">Sv. ${lvl}</span></div><div class="card-desc">${l.desc}</div></div><button class="btn btn-celestial" onclick="upgradeLaw('${l.id}'); renderTab();" ${state.dao < cost ? "disabled" : ""}>Kavrayış (${cost} Dao İdraki)</button></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "achievements") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">🏆 Başarımlar</span><span class="sec-sub">Her Başarım Tüm Üretimi Kalıcı +%5 Artırır</span></div><div class="grid-cards">` +
        GAME_DATA.achievements.map(ach => {
            const d = !!state.unlockedAchievements[ach.id];
            return `<div class="card ${d ? "owned" : ""}"><div class="card-top"><span>${d ? "✅" : "🔒"} ${ach.name}</span><span class="tag">${d ? "+%5 Aktif" : "Kilitli"}</span></div><div class="card-desc">${ach.desc}</div></div>`;
        }).join("") + `</div>`;
    } else if (activeTab === "rebirth") {
        const gain = getRebirthDaoGain();
        c.innerHTML = `<div class="sec-head"><span class="sec-title">♻️ Reenkarnasyon (Samsara Döngüsü)</span><span class="sec-sub">Toplam: ${state.rebirthCount}</span></div><div class="card gold-border"><div class="card-desc">Altın Çekirdek alemine ulaştıktan sonra yeniden doğabilirsin. Qi, Ruh Taşı, Teknikler, Meridyenler, Mağara ve Tarikat sıfırlanır; <strong>Dao İdraki, Kan Soyları, Kadim Eserler, Evren Yasaları, Yıldız Haritası, İç Dünya, Ruh Canavarı ve Başarımlar</strong> kalıcıdır.</div><div class="card-stat">Kazanılacak Dao İdraki: +${gain} (Mevcut Çarpan: x${getDaoMultiplier().toFixed(2)})</div><button class="btn btn-gold" onclick="performRebirth(); renderTab();" ${gain <= 0 ? "disabled" : ""}>${gain > 0 ? `Reenkarne Ol (+${gain} Dao İdraki)` : "Altın Çekirdek Alemine Ulaşmalısın"}</button></div>`;
    } else if (activeTab === "settings") {
        c.innerHTML = `<div class="sec-head"><span class="sec-title">💾 Kayıt & Yedekleme</span><span class="sec-sub">Otomatik Kayıt Aktif (10 sn)</span></div><div class="card"><div class="card-desc">İlerlemeni yedeklemek veya önceki sürümden aktarmak için dışa/içe aktarabilirsin.</div><textarea id="save-box" rows="4" style="width:100%;background:#04060b;color:#f8fafc;border:1px solid #384a6c;border-radius:8px;padding:8px;font-size:0.75rem;"></textarea><div style="display:flex;gap:8px;flex-wrap:wrap;"><button class="btn btn-jade" onclick="saveGame();document.getElementById('save-box').value=btoa(unescape(encodeURIComponent(JSON.stringify(state))));addLog('Kayıt kodu oluşturuldu.','good');">Dışa Aktar</button><button class="btn btn-gold" onclick="importSave()">İçe Aktar</button><button class="btn btn-crimson" onclick="if(confirm('Tüm ilerleme sıfırlansın mı?')){localStorage.removeItem(SAVE_KEY);location.reload();}">Sıfırla</button></div></div>`;
    }
}

function importSave() {
    try {
        const raw = document.getElementById("save-box").value.trim();
        const parsed = JSON.parse(decodeURIComponent(escape(atob(raw))));
        if (typeof parsed.qi === "number") {
            state = Object.assign(createDefaultState(), parsed);
            saveGame();
            renderTab();
            updateTopBar();
            addLog("Kayıt başarıyla yüklendi!", "good");
        }
    } catch (e) { addLog("Geçersiz kayıt kodu!", "bad"); }
}

window.addEventListener("DOMContentLoaded", () => {
    if ("serviceWorker" in navigator) {
        navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
    loadGame();
    checkAchievements();
    renderLogs();
    renderTab();
    updateTopBar();

    document.getElementById("btn-cultivate").onclick = () => { manualCultivate(); updateTopBar(); };
    document.getElementById("btn-breakthrough").onclick = () => { attemptBreakthrough(); checkAchievements(); updateTopBar(); renderTab(); };
    document.getElementById("btn-clear-log").onclick = () => { state.logs = []; renderLogs(); };

    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.onclick = () => {
            document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            activeTab = btn.dataset.tab;
            renderTab();
        };
    });

    let last = Date.now();
    setInterval(() => {
        const now = Date.now(), dt = (now - last) / 1000; last = now;
        const qGain = getQiPerSec() * dt, r = getPassiveRates();
        state.qi += qGain; state.totalQiEarned += qGain;
        state.stones += r.stoneSec * dt;
        state.herbs += r.herbSec * dt;
        state.stardust += r.starSec * dt;
        state.origin += r.originSec * dt;
        updateTopBar();
    }, 100);

    setInterval(() => {
        if (state.autoBattleIdx >= 0) fightEnemy(state.autoBattleIdx, true);
        checkAchievements();
        renderTab();
    }, 1000);

    setInterval(saveGame, 10000);
});

const SAVE_KEY = "xianxia_dao_save_v1";

let state = {
    qi: 0,
    stones: 0,
    herbs: 0,
    dao: 0,
    totalQiEarned: 0,
    realmIdx: 0,
    stage: 1,
    btPillBonus: 0,
    permClickMult: 1,
    permQiMult: 1,
    techniques: {},
    meridians: {},
    artifacts: {},
    sect: {},
    laws: {},
    selectedEnemy: 0,
    logs: [],
    lastTick: Date.now()
};

function formatNum(n) {
    if (n < 1000) return Math.floor(n).toString();
    const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];
    const tier = Math.floor(Math.log10(n) / 3);
    if (tier < suffixes.length) {
        const scale = Math.pow(10, tier * 3);
        return (n / scale).toFixed(2) + suffixes[tier];
    }
    return n.toExponential(2);
}

function addLog(msg, type = "") {
    const time = new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    state.logs.unshift({ time, msg, type });
    if (state.logs.length > 40) state.logs.pop();
    if (typeof renderLogs === "function") renderLogs();
}

function getReqQi() {
    const r = GAME_DATA.realms[state.realmIdx] || GAME_DATA.realms[GAME_DATA.realms.length - 1];
    return Math.floor(r.baseReq * Math.pow(r.reqMult, state.stage - 1));
}

function getBreakthroughChance() {
    const r = GAME_DATA.realms[state.realmIdx] || GAME_DATA.realms[GAME_DATA.realms.length - 1];
    const m3Lvl = state.meridians["m3"] || 0;
    const l4Lvl = state.laws["l4"] || 0;
    let chance = r.baseChance - (state.stage - 1) * 0.03 + (m3Lvl * 0.015) + (l4Lvl * 0.02) + state.btPillBonus;
    return Math.max(0.05, Math.min(1, chance));
}

function getDaoMultiplier() {
    return 1 + state.dao * 0.25;
}

function getQiPerSec() {
    let base = 0;
    GAME_DATA.techniques.forEach(t => {
        const lvl = state.techniques[t.id] || 0;
        base += lvl * t.qiPerSec;
    });
    const r = GAME_DATA.realms[state.realmIdx];
    const m1Mult = 1 + (state.meridians["m1"] || 0) * 0.15;
    const artMult = state.artifacts["a4"] ? 2.5 : 1;
    const l2Mult = 1 + (state.laws["l2"] || 0) * 0.30;
    return base * r.qiMult * m1Mult * artMult * l2Mult * state.permQiMult * getDaoMultiplier();
}

function getClickQi() {
    let base = 1;
    GAME_DATA.techniques.forEach(t => {
        const lvl = state.techniques[t.id] || 0;
        base += lvl * t.clickBonus;
    });
    const r = GAME_DATA.realms[state.realmIdx];
    return Math.max(1, base * r.qiMult * state.permClickMult * getDaoMultiplier());
}

function getCombatPower() {
    const realmPower = Math.pow(6, state.realmIdx) * (10 + state.stage * 5);
    const techLevels = Object.values(state.techniques).reduce((a, b) => a + b, 0);
    const m4Mult = 1 + (state.meridians["m4"] || 0) * 0.25;
    const artMult = state.artifacts["a1"] ? 2 : 1;
    const l1Mult = 1 + (state.laws["l1"] || 0) * 0.35;
    return Math.floor((realmPower + techLevels * 8) * m4Mult * artMult * l1Mult * getDaoMultiplier());
}

function getSectRates() {
    let stoneSec = 0;
    let herbSec = 0;
    GAME_DATA.sectUpgrades.forEach(s => {
        const lvl = state.sect[s.id] || 0;
        stoneSec += lvl * s.stoneSec;
        herbSec += lvl * s.herbSec;
    });
    const m2Mult = 1 + (state.meridians["m2"] || 0) * 0.20;
    const m4Mult = 1 + (state.meridians["m4"] || 0) * 0.25;
    const artHerbMult = state.artifacts["a2"] ? 2 : 1;
    const l3Mult = 1 + (state.laws["l3"] || 0) * 0.30;
    return {
        stoneSec: stoneSec * m4Mult * l3Mult * getDaoMultiplier(),
        herbSec: herbSec * m2Mult * artHerbMult * l3Mult * getDaoMultiplier()
    };
}

function manualCultivate() {
    const gain = getClickQi();
    state.qi += gain;
    state.totalQiEarned += gain;
}

function attemptBreakthrough() {
    const req = getReqQi();
    if (state.qi < req) return;

    const chance = getBreakthroughChance();
    state.qi -= req;
    state.btPillBonus = 0;

    if (Math.random() <= chance) {
        const currentRealm = GAME_DATA.realms[state.realmIdx];
        if (state.stage < currentRealm.stages) {
            state.stage++;
            addLog(`Atılım başarılı! ${currentRealm.name} ${state.stage}. Aşamaya ulaştın.`, "good");
        } else if (state.realmIdx < GAME_DATA.realms.length - 1) {
            state.realmIdx++;
            state.stage = 1;
            const nextRealm = GAME_DATA.realms[state.realmIdx];
            addLog(`Gökler sarsıldı! Yeni alem: ${nextRealm.name}!`, "gold");
        } else {
            state.stage++;
            addLog(`Dao zirvesinde sınırları aştın! (${state.stage}. Aşama)`, "gold");
        }
    } else {
        const penaltyRate = state.artifacts["a3"] ? 0.25 : 0.50;
        const lost = Math.floor(state.qi * penaltyRate);
        state.qi = Math.max(0, state.qi - lost);
        addLog(`Atılım başarısız! Qi sapması yaşadın ve ${formatNum(lost)} Qi kaybettin.`, "bad");
    }
}

function buyTechnique(id) {
    const t = GAME_DATA.techniques.find(x => x.id === id);
    const lvl = state.techniques[id] || 0;
    const cost = Math.floor(t.baseCost * Math.pow(t.costMult, lvl));
    if (state.stones >= cost) {
        state.stones -= cost;
        state.techniques[id] = lvl + 1;
        addLog(`${t.name} Seviye ${lvl + 1} oldu.`, "good");
    }
}

function upgradeMeridian(id) {
    const m = GAME_DATA.meridians.find(x => x.id === id);
    const lvl = state.meridians[id] || 0;
    if (lvl >= m.max) return;
    const reqQi = Math.floor(m.costQi * Math.pow(1.6, lvl));
    const reqStones = Math.floor(m.costStones * Math.pow(1.5, lvl));
    if (state.qi >= reqQi && state.stones >= reqStones) {
        state.qi -= reqQi;
        state.stones -= reqStones;
        state.meridians[id] = lvl + 1;
        addLog(`${m.name} açıldı (${lvl + 1}/${m.max}).`, "good");
    }
}

function brewPill(id) {
    const p = GAME_DATA.pills.find(x => x.id === id);
    const discount = state.artifacts["a2"] ? 0.75 : 1;
    const hCost = Math.floor(p.herbCost * discount);
    const sCost = Math.floor(p.stoneCost * discount);
    if (state.herbs < hCost || state.stones < sCost) return;

    if (p.type === "btBoost" && state.btPillBonus >= 0.45) {
        addLog("İksir direnci sınırına ulaşıldı (Maks +%45).", "bad");
        return;
    }

    state.herbs -= hCost;
    state.stones -= sCost;

    if (p.type === "instantQi") {
        const gain = Math.floor(getReqQi() * p.val);
        state.qi += gain;
        state.totalQiEarned += gain;
        addLog(`${p.name} tüketildi: +${formatNum(gain)} Qi!`, "good");
    } else if (p.type === "btBoost") {
        state.btPillBonus = Math.min(0.45, state.btPillBonus + p.val);
        addLog(`${p.name} içildi! Atılım şansı +%${Math.round(state.btPillBonus * 100)}.`, "gold");
    } else if (p.type === "permClick") {
        state.permClickMult += p.val;
        addLog(`${p.name} ruhunu güçlendirdi! Kalıcı tıklama bonusu arttı.`, "good");
    } else if (p.type === "permQi") {
        state.permQiMult += p.val;
        addLog(`${p.name} özümsendi! Kalıcı pasif Qi üretimi arttı.`, "gold");
    }
}

function fightEnemy(idx) {
    const enemy = GAME_DATA.enemies[idx];
    const power = getCombatPower();
    if (power >= enemy.powerReq) {
        const m4Mult = 1 + (state.meridians["m4"] || 0) * 0.25;
        const stonesGain = Math.floor(enemy.stoneReward * m4Mult * getDaoMultiplier());
        const herbsGain = Math.floor(enemy.herbReward * getDaoMultiplier());
        state.stones += stonesGain;
        state.herbs += herbsGain;
        addLog(`${enemy.name} mağlup edildi! +${formatNum(stonesGain)} Ruh Taşı, +${formatNum(herbsGain)} Ruh Otu.`, "good");
    } else {
        addLog(`${enemy.name} karşısında gücün yetersiz! (Gereken: ${formatNum(enemy.powerReq)})`, "bad");
    }
}

function buyArtifact(id) {
    if (state.artifacts[id]) return;
    const a = GAME_DATA.artifacts.find(x => x.id === id);
    if (state.stones >= a.stoneCost) {
        state.stones -= a.stoneCost;
        state.artifacts[id] = true;
        addLog(`Kadim Eser mühürlendi: ${a.name}!`, "gold");
    }
}

function buySectUpgrade(id) {
    const s = GAME_DATA.sectUpgrades.find(x => x.id === id);
    const lvl = state.sect[id] || 0;
    const cost = Math.floor(s.baseCost * Math.pow(s.costMult, lvl));
    if (state.stones >= cost) {
        state.stones -= cost;
        state.sect[id] = lvl + 1;
        addLog(`${s.name} genişletildi (Seviye ${lvl + 1}).`, "good");
    }
}

function upgradeLaw(id) {
    const l = GAME_DATA.laws.find(x => x.id === id);
    const lvl = state.laws[id] || 0;
    const cost = l.daoCost * (lvl + 1);
    if (state.dao >= cost) {
        state.dao -= cost;
        state.laws[id] = lvl + 1;
        addLog(`${l.name} kavrandı (Seviye ${lvl + 1}).`, "gold");
    }
}

function getRebirthDaoGain() {
    if (state.realmIdx < 2) return 0;
    return Math.floor(Math.pow(state.realmIdx, 2.2) + state.stage);
}

function performRebirth() {
    const gain = getRebirthDaoGain();
    if (gain <= 0) return;
    state.dao += gain;
    state.qi = 0;
    state.stones = 0;
    state.herbs = 0;
    state.realmIdx = 0;
    state.stage = 1;
    state.btPillBonus = 0;
    state.techniques = {};
    state.meridians = {};
    state.sect = {};
    addLog(`Reenkarnasyon tamamlandı! +${gain} Dao İdraki kazanıldı.`, "gold");
}

function saveGame() {
    state.lastTick = Date.now();
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
}

function loadGame() {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return;
    try {
        const parsed = JSON.parse(raw);
        state = Object.assign(state, parsed);
        const now = Date.now();
        const offlineSec = Math.min(86400, Math.max(0, (now - (state.lastTick || now)) / 1000));
        if (offlineSec > 5) {
            const qiGain = getQiPerSec() * offlineSec;
            const rates = getSectRates();
            const stoneGain = rates.stoneSec * offlineSec;
            const herbGain = rates.herbSec * offlineSec;
            state.qi += qiGain;
            state.totalQiEarned += qiGain;
            state.stones += stoneGain;
            state.herbs += herbGain;
            addLog(`Çevrimdışı gelişim (${Math.floor(offlineSec)} sn): +${formatNum(qiGain)} Qi, +${formatNum(stoneGain)} Ruh Taşı.`, "gold");
        }
    } catch (e) {
        console.error("Kayıt yüklenemedi:", e);
    }
}

function exportSaveString() {
    return btoa(unescape(encodeURIComponent(JSON.stringify(state))));
}

function importSaveString(str) {
    try {
        const json = decodeURIComponent(escape(atob(str.trim())));
        const parsed = JSON.parse(json);
        if (typeof parsed.qi === "number" && typeof parsed.realmIdx === "number") {
            state = Object.assign(state, parsed);
            saveGame();
            addLog("Kayıt başarıyla içe aktarıldı!", "good");
            return true;
        }
    } catch (e) {
        addLog("Geçersiz kayıt kodu!", "bad");
    }
    return false;
}

function hardReset() {
    localStorage.removeItem(SAVE_KEY);
    location.reload();
}

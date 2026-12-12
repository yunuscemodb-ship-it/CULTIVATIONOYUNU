const SAVE_KEY = "xianxia_dao_save_v75";

function createDefaultState() {
    return {
        qi: 0,
        stones: 25,
        herbs: 10,
        essence: 0,
        stardust: 0,
        dao: 0,
        totalQiEarned: 0,
        totalKills: 0,
        pillsBrewed: 0,
        rebirthCount: 0,
        realmIdx: 0,
        stage: 1,
        btPillBonus: 0,
        permClickMult: 1,
        permQiMult: 1,
        permPowerMult: 1,
        permBtBonus: 0,
        beastLevel: 0,
        beastExp: 0,
        autoBattleIdx: -1,
        techniques: {},
        meridians: {},
        abode: {},
        artifacts: {},
        sect: {},
        auctionBought: {},
        stars: {},
        laws: {},
        unlockedAchievements: {},
        logs: [],
        lastTick: Date.now()
    };
}

let state = createDefaultState();

function formatNum(n) {
    if (!isFinite(n) || isNaN(n)) return "0";
    if (n < 1000) return Math.floor(n).toString();
    const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd"];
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
    if (state.logs.length > 50) state.logs.pop();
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
    let chance = r.baseChance - (state.stage - 1) * 0.025 + (m3Lvl * 0.015) + (l4Lvl * 0.025) + state.btPillBonus + state.permBtBonus;
    return Math.max(0.05, Math.min(1, chance));
}

function getDaoMultiplier() {
    return 1 + state.dao * 0.30;
}

function getBeastMultipliers() {
    const mults = [0, 0.10, 0.30, 0.75, 1.50, 3.00];
    return 1 + (mults[state.beastLevel] || 0);
}

function getAchievementMultiplier() {
    const count = Object.keys(state.unlockedAchievements).length;
    return 1 + count * 0.05;
}

function getQiPerSec() {
    let base = 0;
    GAME_DATA.techniques.forEach(t => {
        const lvl = state.techniques[t.id] || 0;
        base += lvl * t.qiPerSec;
    });
    const r = GAME_DATA.realms[state.realmIdx];
    const m1Mult = 1 + (state.meridians["m1"] || 0) * 0.20;
    const ab1Mult = 1 + (state.abode["ab1"] || 0) * 0.25;
    const st1Mult = 1 + (state.stars["st1"] || 0) * 0.25;
    const artMult = state.artifacts["a4"] ? 2.5 : 1;
    const l2Mult = 1 + (state.laws["l2"] || 0) * 0.35;
    return base * r.qiMult * m1Mult * ab1Mult * st1Mult * artMult * l2Mult * state.permQiMult * getBeastMultipliers() * getAchievementMultiplier() * getDaoMultiplier();
}

function getClickQi() {
    let base = 1;
    GAME_DATA.techniques.forEach(t => {
        const lvl = state.techniques[t.id] || 0;
        base += lvl * t.clickBonus;
    });
    const r = GAME_DATA.realms[state.realmIdx];
    const ab2Mult = 1 + (state.abode["ab2"] || 0) * 0.40;
    return Math.max(1, base * r.qiMult * ab2Mult * state.permClickMult * getAchievementMultiplier() * getDaoMultiplier());
}

function getCombatPower() {
    const realmPower = Math.pow(6, state.realmIdx) * (10 + state.stage * 5);
    const techLevels = Object.values(state.techniques).reduce((a, b) => a + b, 0);
    const m4Mult = 1 + (state.meridians["m4"] || 0) * 0.30;
    const st2Mult = 1 + (state.stars["st2"] || 0) * 0.30;
    const artMult = state.artifacts["a1"] ? 2 : 1;
    const l1Mult = 1 + (state.laws["l1"] || 0) * 0.40;
    return Math.floor((realmPower + techLevels * 10) * m4Mult * st2Mult * artMult * l1Mult * state.permPowerMult * getBeastMultipliers() * getAchievementMultiplier() * getDaoMultiplier());
}

function getPassiveRates() {
    let stoneSec = 0;
    let herbSec = 0;
    let starSec = 0;

    GAME_DATA.sectUpgrades.forEach(s => {
        const lvl = state.sect[s.id] || 0;
        stoneSec += lvl * s.stoneSec;
        herbSec += lvl * s.herbSec;
    });

    const ab3Lvl = state.abode["ab3"] || 0;
    stoneSec += ab3Lvl * 4;
    herbSec += ab3Lvl * 2;

    const ab4Lvl = state.abode["ab4"] || 0;
    starSec += ab4Lvl * 1;

    const m2Mult = 1 + (state.meridians["m2"] || 0) * 0.25;
    const m4Mult = 1 + (state.meridians["m4"] || 0) * 0.30;
    const m5Mult = 1 + (state.meridians["m5"] || 0) * 0.25;
    const st3Mult = 1 + (state.stars["st3"] || 0) * 0.25;
    const artHerbMult = state.artifacts["a2"] ? 2 : 1;
    const l3Mult = 1 + (state.laws["l3"] || 0) * 0.35;
    const commonMult = st3Mult * l3Mult * getAchievementMultiplier() * getDaoMultiplier();

    return {
        stoneSec: stoneSec * m4Mult * commonMult,
        herbSec: herbSec * m2Mult * artHerbMult * commonMult,
        starSec: starSec * m5Mult * commonMult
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

function upgradeAbode(id) {
    const a = GAME_DATA.abodeUpgrades.find(x => x.id === id);
    const lvl = state.abode[id] || 0;
    if (lvl >= a.max) return;
    const cost = Math.floor(a.baseCost * Math.pow(a.costMult, lvl));
    if (state.stones >= cost) {
        state.stones -= cost;
        state.abode[id] = lvl + 1;
        addLog(`Mağara Konutu geliştirildi: ${a.name} (${lvl + 1}/${a.max}).`, "good");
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
    state.pillsBrewed++;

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
    } else if (p.type === "permPower") {
        state.permPowerMult += p.val;
        addLog(`${p.name} kanını kaynattı! Kalıcı Savaş Gücü arttı.`, "gold");
    }
}

function fightEnemy(idx, silent = false) {
    const enemy = GAME_DATA.enemies[idx];
    if (!enemy) return false;
    const power = getCombatPower();
    if (power >= enemy.powerReq) {
        const m4Mult = 1 + (state.meridians["m4"] || 0) * 0.30;
        const m5Mult = 1 + (state.meridians["m5"] || 0) * 0.25;
        const lootMult = state.artifacts["a5"] ? 2 : 1;
        const stonesGain = Math.floor(enemy.stoneReward * m4Mult * lootMult * getDaoMultiplier());
        const herbsGain = Math.floor(enemy.herbReward * lootMult * getDaoMultiplier());
        const essGain = Math.max(1, Math.floor(enemy.essenceReward * m5Mult * lootMult));

        state.stones += stonesGain;
        state.herbs += herbsGain;
        state.essence += essGain;
        state.totalKills++;
        if (!silent) {
            addLog(`${enemy.name} mağlup edildi! +${formatNum(stonesGain)} Taş, +${formatNum(herbsGain)} Ot, +${essGain} Öz.`, "good");
        }
        return true;
    } else {
        if (!silent) {
            addLog(`${enemy.name} karşısında gücün yetersiz! (Gereken: ${formatNum(enemy.powerReq)})`, "bad");
        }
        return false;
    }
}

function toggleAutoBattle(idx) {
    if (state.autoBattleIdx === idx) {
        state.autoBattleIdx = -1;
        addLog("Otomatik avlanma durduruldu.", "");
    } else {
        state.autoBattleIdx = idx;
        addLog(`${GAME_DATA.enemies[idx].name} için otomatik avlanma başlatıldı!`, "gold");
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

function feedBeast() {
    if (state.beastLevel >= GAME_DATA.beastStages.length) return;
    const essCost = (state.beastLevel + 1) * 15;
    if (state.essence >= essCost) {
        state.essence -= essCost;
        state.beastLevel++;
        addLog(`Ruh Canavarı evrimleşti: ${GAME_DATA.beastStages[state.beastLevel - 1].name}!`, "gold");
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

function buyAuctionItem(id) {
    if (state.auctionBought[id]) return;
    const item = GAME_DATA.auctionItems.find(x => x.id === id);
    if (state.stones >= item.stoneCost && state.essence >= item.essenceCost) {
        state.stones -= item.stoneCost;
        state.essence -= item.essenceCost;
        state.auctionBought[id] = true;
        if (item.type === "power") state.permPowerMult += item.val;
        if (item.type === "qi") state.permQiMult += item.val;
        if (item.type === "stardust") state.stardust += item.val;
        if (item.type === "bt") state.permBtBonus += item.val;
        addLog(`Müzayede hazinesi kazanıldı: ${item.name}!`, "gold");
    }
}

function upgradeConstellation(id) {
    const c = GAME_DATA.constellations.find(x => x.id === id);
    const lvl = state.stars[id] || 0;
    if (lvl >= c.max) return;
    const cost = Math.floor(c.starCost * Math.pow(1.4, lvl));
    if (state.stardust >= cost) {
        state.stardust -= cost;
        state.stars[id] = lvl + 1;
        addLog(`${c.name} aydınlatıldı (${lvl + 1}/${c.max}).`, "gold");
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

function checkAchievements() {
    GAME_DATA.achievements.forEach(ach => {
        if (!state.unlockedAchievements[ach.id] && ach.check(state)) {
            state.unlockedAchievements[ach.id] = true;
            addLog(`🏆 Başarım Açıldı: ${ach.name} (+%5 Tüm Üretim)!`, "gold");
        }
    });
}

function getRebirthDaoGain() {
    if (state.realmIdx < 2) return 0;
    const st4Mult = 1 + (state.stars["st4"] || 0) * 0.15;
    return Math.floor((Math.pow(state.realmIdx, 2.2) + state.stage) * st4Mult);
}

function performRebirth() {
    const gain = getRebirthDaoGain();
    if (gain <= 0) return;
    state.dao += gain;
    state.rebirthCount++;
    state.qi = 0;
    state.stones = 25;
    state.herbs = 10;
    state.realmIdx = 0;
    state.stage = 1;
    state.btPillBonus = 0;
    state.autoBattleIdx = -1;
    state.techniques = {};
    state.meridians = {};
    state.abode = {};
    state.sect = {};
    addLog(`♻️ Reenkarnasyon tamamlandı! +${gain} Dao İdraki kazanıldı.`, "gold");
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
        state = Object.assign(createDefaultState(), parsed);
        const now = Date.now();
        const offlineSec = Math.min(86400, Math.max(0, (now - (state.lastTick || now)) / 1000));
        if (offlineSec > 5) {
            const qiGain = getQiPerSec() * offlineSec;
            const rates = getPassiveRates();
            state.qi += qiGain;
            state.totalQiEarned += qiGain;
            state.stones += rates.stoneSec * offlineSec;
            state.herbs += rates.herbSec * offlineSec;
            state.stardust += rates.starSec * offlineSec;
            addLog(`Çevrimdışı gelişim (${Math.floor(offlineSec)} sn): +${formatNum(qiGain)} Qi.`, "gold");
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
            state = Object.assign(createDefaultState(), parsed);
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

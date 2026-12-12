/* =====================================================================
   OYUN MOTORU, ELEMENTAL KOMBO, STAGGER, İSYAN SAVUNMASI & TAHT (V12.0)
   ===================================================================== */

const SoundFX = {
    enabled: true, ctx: null,
    init() {
        try {
            if (!this.ctx) {
                const AudioCtx = window.AudioContext || window.webkitAudioContext;
                if (AudioCtx) this.ctx = new AudioCtx();
            }
            if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
        } catch (e) {}
    },
    playTone(freq, type, duration, vol = 0.08, slideTo = null) {
        if (!this.enabled) return;
        this.init();
        if (!this.ctx) return;
        try {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = type;
            osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
            if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, this.ctx.currentTime + duration);
            gain.gain.setValueAtTime(vol, this.ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
            osc.connect(gain); gain.connect(this.ctx.destination);
            osc.start(); osc.stop(this.ctx.currentTime + duration);
        } catch (e) {}
    },
    meditate() { this.playTone(520, 'sine', 0.16, 0.05, 690); },
    upgrade() { this.playTone(440, 'triangle', 0.2, 0.07, 660); },
    breakthrough() {
        this.playTone(330, 'sine', 0.55, 0.11, 660);
        setTimeout(() => this.playTone(550, 'sine', 0.75, 0.09, 880), 110);
    },
    deviation() { this.playTone(180, 'sawtooth', 0.45, 0.09, 65); },
    thunder() { this.playTone(135, 'sawtooth', 0.5, 0.13, 40); }
};

function toggleSound() {
    SoundFX.enabled = !SoundFX.enabled;
    const btn = document.getElementById("btn-sound");
    if (btn) btn.textContent = SoundFX.enabled ? "🔊 Ses" : "🔇 Sessiz";
}

const DEFAULT_STATE = {
    qi: 0, stones: 0, herbs: 0, rareHerbs: 0, cores: 0, scrolls: 0, contrib: 0, crystals: 0, daoPoints: 0,
    rebirthCount: 0, ascensionLevel: 0, realmIndex: 0, subStageIndex: 0, heavenlySeals: 0,
    spiritRoot: "fire", spiritRootTier: 0,
    alchemyFlameIndex: 0, cauldronHeat: 50,
    secretElixirs: { elixir_blood_ginseng: 0, elixir_sky_lotus: 0, elixir_nirvana_pill: 0 },
    combatStance: "balanced", daoHarmonyTimer: 0, warFormation: "spirit_siege",
    swordIntent: 0, enemyStagger: 0, staggerBrokenTimer: 0, burnTimer: 0,
    enemyFrozenTimer: 0, bloodSacrificeTimer: 0, poisonTimer: 0, rebirthDomainCooldown: 0,
    karma: 0, soulDevourActive: false, hp: 100, activeTitle: "",
    stats: { totalClicks: 0, totalKills: 0, maxCritHit: 0, rebellionsCrushed: 0 },
    achievements: {},
    techniques: { breathing: 0, focus: 0, meridian: 0, body_tempering: 0, void_scripture: 0, chaos_sutra: 0, eternal_dao_canon: 0, origin_scripture: 0, multiverse_canon: 0, transcendence_sutra: 0 },
    meridians: {}, fusions: {},
    formations: { star_array: 0, sword_array: 0 },
    talismans: { lightning_talisman: 0, ward_talisman: 0 },
    wardActive: false,
    artifacts: { spirit_sword: 0, jade_pendant: 0, harvest_bag: 0 },
    artifactTiers: { spirit_sword: 0, jade_pendant: 0, harvest_bag: 0 },
    divineForge: { chaos_blade: 0, astral_armor: 0, spacetime_ring: 0 },
    runes: {}, planets: {}, constellations: {}, pagodaFloor: 0, abyssFloor: 0, voidRiftWave: 0, voidRiftCooldown: 0, autoHealEnabled: true, soulImprints: { imprint_qi_ocean: 0, imprint_war_sovereign: 0, imprint_crystal_core: 0 },
    innerWorld: { created: false, timeDilation: 1, buildings: { beast_ranch: 0, sage_academy: 0, divine_mine: 0 }, ecoTimer: 60 },
    divineDecrees: {}, throneNodes: {},
    relics: {},
    laws: { law_sword: 0, law_time: 0, law_space: 0, law_life: 0 },
    abode: { veinLevel: 0, gardenPlots: 1, gardenTimer: 45, gardenReady: false, fertilized: false },
    daoUpgrades: { dao_qi_root: 0, dao_comprehension: 0, dao_combat_soul: 0, dao_auto_bt: 0, dao_auto_pagoda: 0, dao_auto_trib: 0 },
    bloodlines: { chaos_dragon: 0, spacetime_physique: 0, eternal_star_body: 0 },
    autoBreakthrough: false, sect: null, sectRankIndex: 0, arenaRank: 0, debateWins: 0,
    sectWars: {}, warTributeTimer: 60, activeRebellion: null,
    ownSect: { founded: false, disciples: 1, generals: {}, expeditionTimer: 0, expeditionType: null, guildRegions: 0, guildTimer: 60 },
    companion: { bonded: false, affection: 0, dualActive: false },
    dungeon: { active: false, step: 0, cooldown: 0 },
    worldBoss: { level: 1, hp: 15000, maxHp: 15000, cooldown: 0 },
    beast: { tamed: false, level: 1 },
    buffs: { breakthroughBonus: 0, qiMultTimer: 0, heavenBlessTimer: 0, bloodAltarTimer: 0 },
    combat: {
        active: false, zoneIndex: 0, strikeCount: 0, affixId: "none",
        enemyName: "Vahşi Ruh Tilkisi", enemyHp: 35, enemyMaxHp: 35,
        enemyAtk: 4, enemyDef: 1, rewardStones: 4, rewardHerbs: 1, coreChance: 0.12, crystalChance: 0
    },
    multiverseGates: {},
    cauldronCombos: { combo_blazing_blood: 0, combo_emerald_dew: 0, combo_void_star_pill: 0 },
    combatBeltAuto: true,
    discipleBranches: { sword_branch: 0, alchemy_branch: 0, array_branch: 0 },
    sectDiplomacy: {},
    tournamentCooldown: 0,
    tournamentWins: 0,
    artifactAwakened: {},
    lastSaveTime: Date.now()
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
let currentBuyMult = 1;
let tribulationState = { active: false, wave: 1, maxWaves: 3, waveDmg: 0 };
let uiNeedsFullRender = true;

function triggerFullRender() { uiNeedsFullRender = true; }

function formatNum(num) {
    if (isNaN(num) || num === null || num === undefined) return "0";
    if (num < 1000) return (Math.floor(num * 10) / 10).toString();
    const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc", "Ud", "Dd", "Td", "Qad", "Qid", "Sxd", "Spd", "Ocd", "Nod", "Vg"];
    const tier = Math.floor(Math.log10(Math.abs(num)) / 3);
    if (tier >= suffixes.length) return num.toExponential(2);
    const scale = Math.pow(10, tier * 3);
    return (num / scale).toFixed(2) + suffixes[tier];
}

function getCurrentRoot() { return SPIRIT_ROOTS.find(r => r.id === state.spiritRoot) || SPIRIT_ROOTS[0]; }
function getRootTierMult() { return 1 + (state.spiritRootTier || 0) * 0.45; }

function getActiveRuneSets() {
    const r = state.runes || {};
    const count = Object.values(r).filter(Boolean).length;
    return {
        crimsonThunder: !!r.rune_vampire && !!r.rune_thunder,
        cosmicOmniscience: !!r.rune_wisdom && !!r.rune_annihilation,
        trinityResonance: count >= 3,
        quadSovereign: count >= 4
    };
}

function getTimerSpeedMult() {
    const innerWorldSpeed = state.innerWorld.created ? (state.innerWorld.timeDilation || 1) : 1;
    const throneOverdrive = state.throneNodes?.throne_overdrive ? 2.0 : 1.0;
    return innerWorldSpeed * throneOverdrive;
}

function rerollSpiritRoot() {
    if (state.stones < 250) return;
    state.stones -= 250;
    const baseRoots = SPIRIT_ROOTS.filter(r => !r.mutant && r.id !== state.spiritRoot);
    const chosen = Math.random() < 0.08 ? SPIRIT_ROOTS.find(r => r.id === "chaos") : baseRoots[Math.floor(Math.random() * baseRoots.length)];
    state.spiritRoot = chosen.id;
    SoundFX.breakthrough();
    addLog(`🧬 Ruh Kökün arındırıldı! Yeni Ruh Kökün: <strong>${chosen.name}</strong>`, "log-break");
    triggerFullRender(); updateUI();
}

function upgradeSpiritRootTier() {
    const tier = state.spiritRootTier || 0;
    if (tier >= ROOT_TIERS.length - 1) return;
    const stoneCost = 1500 * Math.pow(4, tier);
    const coreCost = 5 * Math.pow(3, tier);
    if (state.stones >= stoneCost && state.cores >= coreCost) {
        state.stones -= stoneCost; state.cores -= coreCost;
        state.spiritRootTier = tier + 1;
        SoundFX.breakthrough();
        addLog(`🌟 Ruh Kökün <strong>[${ROOT_TIERS[tier + 1]}]</strong> kademesine evrildi!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function mutateSpiritRoot(mutationId) {
    const mut = ROOT_MUTATIONS.find(m => m.id === mutationId);
    if (!mut || state.spiritRoot === mut.id || (state.spiritRootTier || 0) < mut.reqRootTier) return;
    if (state.cores >= mut.coreCost && (state.crystals || 0) >= mut.crystalCost) {
        state.cores -= mut.coreCost; state.crystals -= mut.crystalCost;
        state.spiritRoot = mut.id;
        SoundFX.breakthrough();
        addLog(`🧬⚡ <strong>ELEMENT MUTASYONU!</strong> Ruh kökün <strong>${mut.name}</strong> formuna dönüştü!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function getActiveLawDomains() {
    const l = state.laws || {};
    return {
        swordSpaceDomain: (l.law_sword || 0) >= 8 && (l.law_space || 0) >= 8,
        timeLifeDomain: (l.law_time || 0) >= 8 && (l.law_life || 0) >= 8,
        allLawsDomain: (l.law_sword || 0) >= 12 && (l.law_time || 0) >= 12 && (l.law_space || 0) >= 12 && (l.law_life || 0) >= 12
    };
}

function shiftKarma(amount) { state.karma = Math.max(-100, Math.min(100, (state.karma || 0) + amount)); }

function getRequiredQi() {
    const realm = REALMS[state.realmIndex] || REALMS[REALMS.length - 1];
    const ascendScale = Math.pow(24, state.ascensionLevel || 0);
    return Math.floor(realm.baseQi * ascendScale * Math.pow(realm.growth, state.subStageIndex));
}

function getBreakthroughChance() {
    const realm = REALMS[state.realmIndex] || REALMS[REALMS.length - 1];
    const base = realm.baseChance - (state.subStageIndex * 1.9);
    const daoBonus = (state.daoUpgrades.dao_comprehension || 0) * 3;
    const meridianBonus = state.meridians.baihui ? 5 : 0;
    const relicBonus = state.relics.relic_fate ? 6 : 0;
    const pillBonus = state.buffs.breakthroughBonus || 0;
    return Math.min(98, Math.max(10, Math.round(base + daoBonus + meridianBonus + relicBonus + pillBonus)));
}

function getCooldownMultiplier() {
    const relicFactor = state.relics.relic_hourglass ? 0.75 : 1.0;
    const timeLawReduction = Math.min(0.60, (state.laws.law_time || 0) * 0.06);
    const voidRootFactor = state.spiritRoot === "mutant_void" ? 0.80 : 1.0;
    return Math.max(0.20, relicFactor * (1 - timeLawReduction) * voidRootFactor);
}

function getPlanetQiMult() {
    let mult = 1.0;
    if (state.planets.planet_flame) mult *= 1.4;
    if (state.planets.planet_chaos) mult *= 2.5;
    if (state.planets.planet_eternity) mult *= 2.0;
    if (state.planets.planet_origin_throne) mult *= 3.0;
    return mult;
}

function getPlanetCrystalRate() {
    let rate = 0;
    PLANETS_DATA.forEach(p => { if (state.planets[p.id]) rate += p.crystalRate; });
    const innerMine = (state.innerWorld?.created && state.innerWorld?.buildings?.divine_mine) ? (state.innerWorld.buildings.divine_mine * 0.25) : 0;
    rate += innerMine;
    const starBodyMult = 1 + (state.bloodlines.eternal_star_body || 0) * 0.5;
    const achMult = state.achievements.ach_planets_all ? 1.5 : 1.0;
    const creationStarMult = state.constellations.star_creation ? 3.0 : 1.0;
    const domainMult = getActiveLawDomains().allLawsDomain ? 2.5 : 1.0;
    const timeLordDecree = state.divineDecrees?.decree_timelord ? 4.0 : 1.0;
    const throneSov = state.throneNodes?.throne_sovereign ? 3.5 : 1.0;
    const gateWheelMult = state.multiverseGates?.gate_eternal_wheel ? 3.0 : 1.0;
    const allyChaosMult = state.sectDiplomacy?.eternal_chaos_dynasty?.allied ? 1.5 : 1.0;
    return rate * starBodyMult * achMult * creationStarMult * domainMult * timeLordDecree * throneSov * gateWheelMult * allyChaosMult;
}

function getAchievementBonuses() {
    const a = state.achievements || {};
    return {
        click: a.ach_meditate_100 ? 1.15 : 1.0,
        qi: (a.ach_realm_golden ? 1.20 : 1.0) * (a.ach_pagoda_25 ? 1.25 : 1.0) * (a.ach_ascend_1 ? 1.50 : 1.0) * (a.ach_planets_all ? 1.50 : 1.0) * (a.ach_origin_realm ? 2.0 : 1.0),
        combat: (a.ach_kills_250 ? 1.25 : 1.0) * (a.ach_pagoda_25 ? 1.25 : 1.0) * (a.ach_ascend_1 ? 1.50 : 1.0) * (a.ach_abyss_20 ? 1.45 : 1.0) * (a.ach_origin_realm ? 2.0 : 1.0)
    };
}

function getGlobalQiMultiplier() {
    const root = getCurrentRoot();
    const effectiveRootQi = 1 + (root.qiMult - 1) * getRootTierMult();
    const meridianTechMult = 1 + (state.techniques.meridian || 0) * 0.25;
    const chaosSutraMult = 1 + (state.techniques.chaos_sutra || 0) * 0.65;
    const eternalCanonMult = 1 + (state.techniques.eternal_dao_canon || 0) * 1.25;
    const originScriptureMult = 1 + (state.techniques.origin_scripture || 0) * 2.50;
    const multiverseCanonMult = 1 + (state.techniques.multiverse_canon || 0) * 5.00;
    const transcendenceMult = 1 + (state.techniques.transcendence_sutra || 0) * 12.0;
    const voidRiftMult = 1 + (state.voidRiftWave || 0) * 0.08;
    const imprintQiMult = 1 + (state.soulImprints?.imprint_qi_ocean || 0) * 0.85;
    const primordialArtMult = state.fusions.primordial_chaos_art ? 2.0 : 1.0;
    const originArtMult = state.fusions.origin_annihilation_art ? 3.5 : 1.0;
    const daoMult = 1 + (state.daoUpgrades.dao_qi_root || 0) * 0.5;
    const sectAlchemyBonus = state.sect === "jade_alchemy" ? 2.8 : 2.0;
    const potionMult = state.buffs.qiMultTimer > 0 ? sectAlchemyBonus : 1;
    const heavenBlessMult = (state.buffs.heavenBlessTimer || 0) > 0 ? 2.2 : 1.0;
    const realmBonus = 1 + state.realmIndex * 0.55;
    const sealMult = 1 + (state.heavenlySeals || 0) * 0.15;
    const ascendMult = Math.pow(4.5, state.ascensionLevel || 0);
    const pagodaMult = 1 + (state.pagodaFloor || 0) * 0.05;
    const ringMult = 1 + (state.divineForge.spacetime_ring || 0) * 0.75;
    const starOriginMult = state.constellations.star_origin ? 2.2 : 1.0;
    const starCreationMult = state.constellations.star_creation ? 3.0 : 1.0;
    const starBodyMult = 1 + (state.bloodlines.eternal_star_body || 0) * 0.5;
    const dantianMult = state.meridians.dantian ? 1.25 : 1.0;
    const niwanMult = state.meridians.niwan ? 1.40 : 1.0;
    const shenqueMult = state.meridians.shenque ? 1.75 : 1.0;
    const dualMult = (state.companion.bonded && state.companion.dualActive) ? (1.5 + state.companion.affection * 0.05) : 1.0;
    const relicMult = state.relics.relic_starcrystal ? 1.6 : 1.0;
    const veinMult = 1 + (state.abode.veinLevel || 0) * 0.30;
    const bloodlineMult = 1 + (state.bloodlines.spacetime_physique || 0) * 0.35;
    const debateMult = 1 + (state.debateWins || 0) * 0.15;
    const domainMult = getActiveLawDomains().allLawsDomain ? 2.5 : 1.0;
    const warEmpireMult = state.sectWars?.sky_sword_empire?.conquered ? 1.25 : 1.0;
    const warChaosMult = state.sectWars?.eternal_chaos_dynasty?.conquered ? 1.35 : 1.0;
    const lotusElixirMult = 1 + (state.secretElixirs?.elixir_sky_lotus || 0) * 0.30;
    const throneSov = state.throneNodes?.throne_sovereign ? 3.5 : 1.0;
    const achQiMult = getAchievementBonuses().qi;
    const gateInverseMult = state.multiverseGates?.gate_inverse_qi ? 2.2 : 1.0;
    const gateWheelQiMult = state.multiverseGates?.gate_eternal_wheel ? 3.0 : 1.0;
    const arrayBranchMult = 1 + ((state.discipleBranches?.array_branch || 0) * 0.07);
    const allyChaosQiMult = state.sectDiplomacy?.eternal_chaos_dynasty?.allied ? 1.5 : 1.0;
    const trinityRuneQi = getActiveRuneSets().trinityResonance ? 1.45 : 1.0;
    const quadRuneQi = getActiveRuneSets().quadSovereign ? 2.0 : 1.0;

    return effectiveRootQi * meridianTechMult * chaosSutraMult * eternalCanonMult * originScriptureMult * multiverseCanonMult * transcendenceMult * voidRiftMult * imprintQiMult * primordialArtMult * originArtMult * daoMult * potionMult * heavenBlessMult * realmBonus * sealMult * ascendMult * pagodaMult * ringMult * starOriginMult * starCreationMult * starBodyMult * getPlanetQiMult() * dantianMult * niwanMult * shenqueMult * dualMult * relicMult * veinMult * bloodlineMult * debateMult * domainMult * warEmpireMult * warChaosMult * lotusElixirMult * throneSov * achQiMult * gateInverseMult * gateWheelQiMult * arrayBranchMult * allyChaosQiMult * trinityRuneQi * quadRuneQi;
}

function getQiPerSecond() {
    const base = (state.techniques.breathing || 0) * 1.5;
    const voidMult = 1 + (state.techniques.void_scripture || 0) * 0.4;
    const sectMult = state.sect === "star_observatory" ? 1.35 : 1.0;
    const tanzhongMult = state.meridians.tanzhong ? 1.30 : 1.0;
    const qihaiMult = state.meridians.qihai ? 1.60 : 1.0;
    const fusionMult = state.fusions.stellar_breathing ? 2.5 : 1.0;
    const starArrayMult = 1 + (state.formations.star_array || 0) * 0.35;
    const starHourglassMult = state.constellations.star_hourglass ? 2.0 : 1.0;
    const innerWorldMult = state.innerWorld.created ? (state.innerWorld.timeDilation || 1) : 1;
    const timeLordDecree = state.divineDecrees?.decree_timelord ? 4.0 : 1.0;
    return base * voidMult * sectMult * tanzhongMult * qihaiMult * fusionMult * starArrayMult * starHourglassMult * innerWorldMult * timeLordDecree * getGlobalQiMultiplier();
}

function getClickQi() {
    const base = 1 + (state.techniques.focus || 0) * 2;
    const yongquanMult = state.meridians.yongquan ? 1.20 : 1.0;
    const fusionMult = state.fusions.vajra_soul ? 2.5 : 1.0;
    const achClickMult = getAchievementBonuses().click * (state.multiverseGates?.gate_inverse_qi ? 2.0 : 1.0);
    return base * yongquanMult * fusionMult * achClickMult * getGlobalQiMultiplier();
}

function getPlayerStats() {
    const root = getCurrentRoot();
    const rTierMult = getRootTierMult();
    const effectiveAtkRoot = 1 + (root.atkMult - 1) * rTierMult;
    const effectiveDefRoot = 1 + (root.defMult - 1) * rTierMult;
    const stance = COMBAT_STANCES[state.combatStance || "balanced"] || COMBAT_STANCES.balanced;
    const runeSets = getActiveRuneSets();

    const realmObj = REALMS[state.realmIndex] || REALMS[0];
    const realmMult = realmObj.statMult * (1 + state.subStageIndex * 0.22);
    const ascendMult = Math.pow(5.0, state.ascensionLevel || 0);
    const daoCombatMult = 1 + (state.daoUpgrades.dao_combat_soul || 0) * 0.4;
    const sealMult = 1 + (state.heavenlySeals || 0) * 0.15;
    const sectAtkMult = state.sect === "sword_pavilion" ? 1.35 : 1.0;
    const relicBloodMult = state.relics.relic_blood ? 1.40 : 1.0;
    const swordLawMult = 1 + (state.laws.law_sword || 0) * 0.35;
    const dragonBloodMult = 1 + (state.bloodlines.chaos_dragon || 0) * 0.30;
    const starBodyMult = 1 + (state.bloodlines.eternal_star_body || 0) * 0.50;
    const eternalCanonMult = 1 + (state.techniques.eternal_dao_canon || 0) * 1.25;
    const originScriptureMult = 1 + (state.techniques.origin_scripture || 0) * 2.50;
    const multiverseCanonMult = 1 + (state.techniques.multiverse_canon || 0) * 5.00;
    const transcendenceMult = 1 + (state.techniques.transcendence_sutra || 0) * 12.0;
    const voidRiftCombatMult = 1 + (state.voidRiftWave || 0) * 0.08;
    const imprintWarMult = 1 + (state.soulImprints?.imprint_war_sovereign || 0) * 0.85;
    const arenaMult = 1 + (state.arenaRank || 0) * 0.20;
    const pagodaMult = 1 + (state.pagodaFloor || 0) * 0.05;
    const primordialArtMult = state.fusions.primordial_chaos_art ? 2.0 : 1.0;
    const originArtMult = state.fusions.origin_annihilation_art ? 3.5 : 1.0;
    const achCombatMult = getAchievementBonuses().combat;
    const warGodDecree = state.divineDecrees?.decree_wargod ? 3.0 : 1.0;
    const throneSov = state.throneNodes?.throne_sovereign ? 3.5 : 1.0;

    const ginsengMult = 1 + (state.secretElixirs?.elixir_blood_ginseng || 0) * 0.25;
    const nirvanaMult = 1 + (state.secretElixirs?.elixir_nirvana_pill || 0) * 0.35;
    const crimsonSetAtk = runeSets.crimsonThunder ? 1.45 : 1.0;
    const genFormDef = state.ownSect?.generals?.gen_formation ? 1.25 : 1.0;

    const warCrimsonMult = state.sectWars?.crimson_alliance?.conquered ? 1.20 : 1.0;
    const warChaosMult = state.sectWars?.eternal_chaos_dynasty?.conquered ? 1.35 : 1.0;

    const bloodSacrificeMult = (state.bloodSacrificeTimer || 0) > 0 ? 2.5 : 1.0;
    const bloodAltarMult = (state.buffs.bloodAltarTimer || 0) > 0 ? 2.0 : 1.0;

    const chaosBladeMult = 1 + (state.divineForge.chaos_blade || 0) * 0.65;
    const astralArmorMult = 1 + (state.divineForge.astral_armor || 0) * 0.65;
    const swordPlanetMult = (state.planets.planet_sword ? 2.0 : 1.0) * (state.planets.planet_eternity ? 2.0 : 1.0);
    const annihRuneAtk = state.runes.rune_annihilation ? 1.25 : 1.0;

    const starPhoenixMult = state.constellations.star_phoenix ? 1.60 : 1.0;
    const starDragonMult = state.constellations.star_dragon ? 1.65 : 1.0;
    const starTortoiseMult = state.constellations.star_tortoise ? 1.80 : 1.0;
    const starOriginMult = state.constellations.star_origin ? 2.20 : 1.0;
    const starCreationMult = state.constellations.star_creation ? 3.0 : 1.0;

    const laogongMult = state.meridians.laogong ? 1.20 : 1.0;
    const mingmenMult = state.meridians.mingmen ? 1.30 : 1.0;
    const niwanMult = state.meridians.niwan ? 1.40 : 1.0;
    const shenqueMult = state.meridians.shenque ? 1.75 : 1.0;
    const vajraDefMult = state.fusions.vajra_soul ? 1.80 : 1.0;
    const swordArrayDefMult = 1 + (state.formations.sword_array || 0) * 0.25;

    const swordTierMult = Math.pow(1.6, state.artifactTiers.spirit_sword || 0) * (state.artifactAwakened?.spirit_sword ? 2.5 : 1.0);
    const pendantTierMult = Math.pow(1.6, state.artifactTiers.jade_pendant || 0) * (state.artifactAwakened?.jade_pendant ? 2.5 : 1.0);
    const gateChaosCombat = state.multiverseGates?.gate_chaos_storm ? 2.2 : 1.0;
    const gateWheelCombat = state.multiverseGates?.gate_eternal_wheel ? 3.0 : 1.0;
    const allyCrimsonAtk = state.sectDiplomacy?.crimson_alliance?.allied ? 1.25 : 1.0;
    const allySwordCrit = state.sectDiplomacy?.sky_sword_empire?.allied ? 0.60 : 0;
    const comboBloodAtk = (state.cauldronCombos?.combo_blazing_blood || 0) > 0 ? 2.4 : 1.0;
    const comboDewRegen = (state.cauldronCombos?.combo_emerald_dew || 0) > 0 ? 4.0 : 1.0;
    const trinityCombat = runeSets.trinityResonance ? 1.45 : 1.0;
    const quadCombat = runeSets.quadSovereign ? 2.0 : 1.0;
    const commonMult = ascendMult * daoCombatMult * sealMult * pagodaMult * primordialArtMult * originArtMult * eternalCanonMult * originScriptureMult * multiverseCanonMult * transcendenceMult * voidRiftCombatMult * imprintWarMult * starOriginMult * starCreationMult * starBodyMult * achCombatMult * niwanMult * shenqueMult * warChaosMult * warGodDecree * throneSov * gateChaosCombat * gateWheelCombat * trinityCombat * quadCombat;

    const maxHp = Math.floor((100 * realmMult + (state.techniques.body_tempering || 0) * 40) * commonMult * effectiveDefRoot * astralArmorMult * starPhoenixMult * mingmenMult * relicBloodMult * nirvanaMult);
    const atk = Math.floor((10 * realmMult + (state.artifacts.spirit_sword || 0) * 8 * swordTierMult) * commonMult * effectiveAtkRoot * stance.atkMult * warCrimsonMult * bloodSacrificeMult * bloodAltarMult * chaosBladeMult * swordPlanetMult * starDragonMult * annihRuneAtk * sectAtkMult * laogongMult * relicBloodMult * swordLawMult * dragonBloodMult * arenaMult * ginsengMult * crimsonSetAtk * allyCrimsonAtk * comboBloodAtk);
    const def = Math.floor((5 * realmMult + (state.techniques.body_tempering || 0) * 4 + (state.artifacts.jade_pendant || 0) * 5 * pendantTierMult) * commonMult * effectiveDefRoot * stance.defMult * astralArmorMult * starTortoiseMult * vajraDefMult * swordArrayDefMult * nirvanaMult * genFormDef);
    const critChance = (state.staggerBrokenTimer || 0) > 0 ? 100 : Math.max(1, 5 + stance.critBonus + (root.id === "wind" || root.id === "mutant_void" ? 12 : 0) + (state.meridians.yintang ? 12 : 0) + (state.sectRankIndex * 2) + (state.runes.rune_annihilation ? 15 : 0) + (state.constellations.star_reaper ? 20 : 0));
    const critDmg = 1.8 + (state.laws.law_sword || 0) * 0.25 + (state.meridians.qihai ? 0.20 : 0) + (state.runes.rune_thunder ? 0.60 : 0) + (state.constellations.star_tiger ? 0.80 : 0) + (state.constellations.star_reaper ? 1.20 : 0) + ((state.secretElixirs?.elixir_nirvana_pill || 0) * 0.40) + (runeSets.cosmicOmniscience ? 1.0 : 0) + (state.multiverseGates?.gate_chaos_storm ? 1.2 : 0) + allySwordCrit;
    const worldTreeRegen = state.spiritRoot === "mutant_worldtree" ? 2.0 : 1.0;
    const lifeLawRegen = (1 + (state.laws.law_life || 0) * 0.5) * starPhoenixMult * worldTreeRegen * stance.regenMult * comboDewRegen;
    const hpRegen = ((maxHp * 0.02) + (state.artifacts.jade_pendant || 0) * 1.5 * Math.pow(1.5, state.artifactTiers.jade_pendant || 0)) * lifeLawRegen;

    return { maxHp, atk, def, critChance, critDmg, hpRegen };
}

function setCombatStance(stanceId) {
    if (!COMBAT_STANCES[stanceId] || state.combatStance === stanceId) return;
    state.combatStance = stanceId;
    state.daoHarmonyTimer = 6;
    SoundFX.upgrade();
    addLog(`⚔️ Savaş duruşu: <strong>${COMBAT_STANCES[stanceId].name}</strong> (6 sn Dao Uyumu: -%35 Niyet Bedeli)`, "log-combat");
    updateUI();
}

function setWarFormation(formId) {
    if (!WAR_FORMATIONS[formId]) return;
    state.warFormation = formId;
    SoundFX.upgrade();
    triggerFullRender();
}

function recruitGeneral(genId) {
    if (!state.ownSect.founded) return;
    const gen = SECT_GENERALS_DATA.find(g => g.id === genId);
    if (!gen || state.ownSect.generals?.[genId] || state.stones < gen.cost) return;
    state.stones -= gen.cost;
    if (!state.ownSect.generals) state.ownSect.generals = {};
    state.ownSect.generals[genId] = true;
    SoundFX.breakthrough();
    addLog(`🎖️ <strong>${gen.name}</strong> tarikat ordusuna atandı! (${gen.bonusText})`, "log-break");
    triggerFullRender(); updateUI();
}

function defendRebellion() {
    if (!state.activeRebellion) return;
    const reb = state.activeRebellion;
    const pStats = getPlayerStats();
    const form = WAR_FORMATIONS[state.warFormation || "spirit_siege"] || WAR_FORMATIONS.spirit_siege;
    const genSwordBonus = state.ownSect?.generals?.gen_sword ? 0.40 : 0;
    const armyBonus = (1 + (state.ownSect.disciples || 1) * 0.12 + genSwordBonus) * form.powerMult;
    const totalPower = (pStats.atk + pStats.def) * armyBonus;

    if (totalPower >= reb.reqPower * 0.85) {
        state.activeRebellion = null;
        if (!state.stats) state.stats = {};
        state.stats.rebellionsCrushed = (state.stats.rebellionsCrushed || 0) + 1;
        state.scrolls += 1; state.crystals = (state.crystals || 0) + 3;
        SoundFX.breakthrough();
        addLog(`🛡️🏆 <strong>İSYAN BASTIRILDI!</strong> ${reb.sectName} karşı saldırısı püskürtüldü! (+1 Parşömen, +3 Kristal)`, "log-ascend");
    } else {
        state.hp = Math.max(1, state.hp * 0.45);
        SoundFX.deviation();
        addLog(`💥 Savunma hattı zorlandı! Daha fazla güç topla (Gereken: ~${formatNum(reb.reqPower * 0.85)})`, "log-danger");
    }
    triggerFullRender(); updateUI();
}

function attackRivalSect(sectId) {
    if (!state.ownSect.founded) return;
    const target = RIVAL_SECTS_WAR.find(x => x.id === sectId);
    if (!target) return;
    if (!state.sectWars) state.sectWars = {};
    const prog = state.sectWars[sectId] || { stage: 0, conquered: false };
    if (prog.conquered) return;

    const pStats = getPlayerStats();
    const form = WAR_FORMATIONS[state.warFormation || "spirit_siege"] || WAR_FORMATIONS.spirit_siege;
    const academyBonus = (state.innerWorld?.created && state.innerWorld?.buildings?.sage_academy) ? (state.innerWorld.buildings.sage_academy * 0.15) : 0;
    const genSwordBonus = state.ownSect?.generals?.gen_sword ? 0.40 : 0;
    const armyBonus = (1 + (state.ownSect.disciples || 1) * 0.12 + academyBonus + genSwordBonus) * form.powerMult;
    const totalPower = (pStats.atk + pStats.def) * armyBonus;
    const reqPower = Math.floor(target.basePower * Math.pow(2.4, prog.stage));

    if (totalPower >= reqPower) {
        prog.stage++;
        SoundFX.breakthrough();
        if (prog.stage >= target.stages.length) {
            prog.conquered = true;
            if (sectId === "crimson_alliance") { state.stones += 5000; state.cores += 10; }
            else if (sectId === "sky_sword_empire") { state.scrolls += 2; state.crystals = (state.crystals || 0) + 8; }
            else if (sectId === "eternal_chaos_dynasty") { state.scrolls += 5; state.crystals = (state.crystals || 0) + 25; }
            addLog(`👑🏆 <strong>KITASAL ZAFER! ${target.name}</strong> fethedildi! (${target.rewardDesc})`, "log-ascend");
        } else {
            state.stones += 750 * prog.stage;
            addLog(`⚔️ <strong>${target.name}</strong> cephesinde <em>${target.stages[prog.stage - 1]}</em> kazanıldı!`, "log-break");
        }
        state.sectWars[sectId] = prog;
    } else {
        const hpLossRatio = Math.min(0.85, 0.55 * form.lossMult);
        state.hp = Math.max(1, state.hp * (1 - hpLossRatio));
        SoundFX.deviation();
        addLog(`💥 ${target.name} savunması ordunu püskürttü! (Gereken Güç: ~${formatNum(reqPower)})`, "log-danger");
    }
    triggerFullRender(); updateUI();
}

function buildInnerWorldFacility(id) {
    if (!state.innerWorld.created) return;
    const item = INNER_WORLD_BUILDINGS.find(x => x.id === id);
    if (!item) return;
    if (!state.innerWorld.buildings) state.innerWorld.buildings = {};
    const lvl = state.innerWorld.buildings[id] || 0;
    const cost = Math.floor(item.baseCost * Math.pow(item.costScale, lvl));
    if ((state[item.currency] || 0) >= cost) {
        state[item.currency] -= cost;
        state.innerWorld.buildings[id] = lvl + 1;
        SoundFX.breakthrough();
        addLog(`🪐 İç Dünya Ekosistemi: <strong>${item.name} Sv.${lvl + 1}</strong> inşa edildi!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function enactDivineDecree(id) {
    const dec = DIVINE_DECREES_DATA.find(x => x.id === id);
    if (!dec || state.divineDecrees?.[id] || (state.ascensionLevel || 0) < dec.reqAscend) return;
    if ((state[dec.currency] || 0) >= dec.cost) {
        state[dec.currency] -= dec.cost;
        if (!state.divineDecrees) state.divineDecrees = {};
        state.divineDecrees[id] = true;
        SoundFX.breakthrough();
        addLog(`🌠👑 <strong>İLAHİ KANUN MÜHÜRLENDİ: ${dec.name}!</strong> (${dec.bonusText})`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function unlockThroneNode(id) {
    const node = ASCENSION_THRONE_TREE.find(x => x.id === id);
    if (!node || state.throneNodes?.[id] || (state.ascensionLevel || 0) < node.reqAscend) return;
    if ((state[node.currency] || 0) >= node.cost) {
        state[node.currency] -= node.cost;
        if (!state.throneNodes) state.throneNodes = {};
        state.throneNodes[id] = true;
        SoundFX.breakthrough();
        addLog(`👑🌌 <strong>GÖKSEL TAHT YETENEĞİ AÇILDI: ${node.name}!</strong> (${node.bonusText})`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function fertilizeGarden() {
    if (state.abode.fertilized || state.stones < 150) return;
    state.stones -= 150;
    state.abode.fertilized = true;
    SoundFX.upgrade();
    addLog(`✨ Bahçe toprağı Ruh Taşı tozuyla gübrelendi! Bu hasatta Mutasyonlu Nadir Bitki yetişecek.`, "log-alchemy");
    triggerFullRender(); updateUI();
}

function craftSecretElixir(id) {
    const el = SECRET_ELIXIRS_DATA.find(x => x.id === id);
    if (!el || (state.rareHerbs || 0) < el.rareHerbCost) return;
    if (el.coreCost && state.cores < el.coreCost) return;
    if (el.crystalCost && (state.crystals || 0) < el.crystalCost) return;

    state.rareHerbs -= el.rareHerbCost;
    if (el.coreCost) state.cores -= el.coreCost;
    if (el.crystalCost) state.crystals -= el.crystalCost;

    if (!state.secretElixirs) state.secretElixirs = {};
    state.secretElixirs[id] = (state.secretElixirs[id] || 0) + 1;
    SoundFX.breakthrough();
    addLog(`⚗️👑 <strong>GİZLİ İKSİR DAMITILDI: ${el.name}!</strong> (${el.bonusText} - Kalıcı)`, "log-ascend");
    triggerFullRender(); updateUI();
}

function calcBulkPurchase(baseCost, scale, currentLvl, availableCurrency, mode, maxLvl = Infinity) {
    let count = 0, totalCost = 0, lvl = currentLvl;
    const limit = mode === 'max' ? 500 : mode;
    while (count < limit && lvl < maxLvl) {
        const nextCost = Math.floor(baseCost * Math.pow(scale, lvl));
        if (mode === 'max' && totalCost + nextCost > availableCurrency) {
            if (count === 0) totalCost = nextCost;
            break;
        }
        totalCost += nextCost; lvl++; count++;
    }
    if (count === 0 && lvl < maxLvl) totalCost = Math.floor(baseCost * Math.pow(scale, currentLvl));
    return { count: Math.max(1, count), totalCost, canBuy: availableCurrency >= totalCost && currentLvl < maxLvl };
}

function setBuyMult(mult, btnEl) {
    currentBuyMult = mult;
    document.querySelectorAll(".mult-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    triggerFullRender();
}

function meditate(e) {
    const gain = getClickQi();
    state.qi += gain;
    if (!state.stats) state.stats = { totalClicks: 0, totalKills: 0 };
    state.stats.totalClicks = (state.stats.totalClicks || 0) + 1;
    SoundFX.meditate();
    if (e && e.clientX) spawnFloatingText(e.clientX, e.clientY, `+${formatNum(gain)} Qi`);
    checkAchievements(); updateUI();
}

function spawnFloatingText(x, y, text) {
    const el = document.createElement("div");
    el.className = "floating-qi";
    el.textContent = text;
    el.style.left = `${x - 25}px`;
    el.style.top = `${y - 15}px`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 850);
}

function attemptBreakthrough() {
    const req = getRequiredQi();
    if (state.qi < req) return;
    if (state.subStageIndex === SUB_STAGES.length - 1 && state.realmIndex < REALMS.length - 1) {
        startHeavenlyTribulation(req); return;
    }
    if (state.realmIndex >= 2 && state.subStageIndex === 5 && Math.random() < 0.45) {
        document.getElementById("heart-demon-modal").classList.add("open"); return;
    }
    const chance = getBreakthroughChance();
    const roll = Math.random() * 100;
    state.buffs.breakthroughBonus = 0;

    if (roll <= chance) {
        state.qi -= req;
        state.subStageIndex = Math.min(SUB_STAGES.length - 1, state.subStageIndex + 1);
        state.hp = getPlayerStats().maxHp;
        SoundFX.breakthrough();
        addLog(`✨ Başarılı Atılım! <strong>${REALMS[state.realmIndex].name} - ${SUB_STAGES[state.subStageIndex]}</strong> seviyesine ulaştın.`, "log-break");
    } else {
        const lostQi = state.qi * 0.30;
        state.qi = Math.max(0, state.qi - lostQi);
        state.hp = Math.max(1, state.hp - getPlayerStats().maxHp * 0.25);
        SoundFX.deviation();
        addLog(`💥 QI SAPMASI! Enerji kontrolden çıktı (-${formatNum(lostQi)} Qi kaybedildi)`, "log-danger");
    }
    triggerFullRender(); updateUI();
}

function resolveHeartDemon(choice) {
    document.getElementById("heart-demon-modal").classList.remove("open");
    const req = getRequiredQi();
    if (choice === "calm") {
        state.qi = Math.max(0, state.qi - req); state.subStageIndex++; shiftKarma(10);
        SoundFX.breakthrough(); addLog(`🧘 Dao kalbini sarsılmaz kıldın ve Kalp Şeytanını arındırdın! (+10 Göksel Karma)`, "log-break");
    } else {
        shiftKarma(-15);
        if (Math.random() < 0.65) {
            state.qi = Math.max(0, state.qi - req) * 2.0; state.subStageIndex++;
            SoundFX.breakthrough(); addLog(`😈 <strong>KALP ŞEYTANINI YUTTUN!</strong> Kalan Qi enerjin 2 katına çıktı! (-15 Şeytani Karma)`, "log-ascend");
        } else {
            state.qi *= 0.5; state.hp = Math.max(1, state.hp * 0.3);
            SoundFX.deviation(); addLog(`👹 Kalp Şeytanı zihnini parçaladı! (-%50 Qi)`, "log-danger");
        }
    }
    triggerFullRender(); updateUI();
}

function ascendToUpperRealm() {
    const req = getRequiredQi();
    if (state.realmIndex !== REALMS.length - 1 || state.subStageIndex !== SUB_STAGES.length - 1 || state.qi < req) return;
    state.qi -= req;
    state.ascensionLevel = (state.ascensionLevel || 0) + 1;
    state.realmIndex = state.throneNodes?.throne_headstart ? 1 : 0;
    state.subStageIndex = 0;
    const gainedCrystals = state.ascensionLevel * 15;
    state.crystals = (state.crystals || 0) + gainedCrystals;
    state.hp = getPlayerStats().maxHp;
    SoundFX.breakthrough();
    addLog(`🌠 <strong>BOYUT KAPISI AÇILDI! Üst İlahi Diyar Sv.${state.ascensionLevel}</strong> kademesine yükseldin! (+${gainedCrystals} İlahi Kristal)`, "log-ascend");
    checkAchievements(); triggerFullRender(); updateUI();
}

function toggleAutoBreakthrough() { state.autoBreakthrough = !state.autoBreakthrough; updateUI(); }

function startHeavenlyTribulation(reqQi) {
    state.qi -= reqQi; state.buffs.breakthroughBonus = 0;
    const pStats = getPlayerStats(); state.hp = pStats.maxHp;
    const karmaMult = 1 - ((state.karma || 0) / 250);
    const lightningResist = (state.spiritRoot === "lightning" || state.spiritRoot === "mutant_annihilation") ? 0.70 : 1.0;
    const swordArrayResist = 1 - Math.min(0.50, (state.formations.sword_array || 0) * 0.06);
    const wardMult = state.wardActive ? 0.50 : 1.0;
    if (state.wardActive) state.wardActive = false;

    tribulationState = { active: true, wave: 1, maxWaves: 3, waveDmg: Math.floor(pStats.maxHp * 0.35 * karmaMult * lightningResist * swordArrayResist * wardMult) };
    SoundFX.thunder();
    document.getElementById("tribulation-modal").classList.add("open");
    updateTribulationModal();
}

function updateTribulationModal() {
    const pStats = getPlayerStats();
    document.getElementById("trib-wave-text").textContent = `Yıldırım Dalgası: ${tribulationState.wave} / ${tribulationState.maxWaves} (Hasar: ~${formatNum(tribulationState.waveDmg)})`;
    document.getElementById("trib-hp-text").textContent = `${Math.ceil(state.hp)} / ${pStats.maxHp}`;
    document.getElementById("trib-hp-bar").style.width = `${Math.max(0, (state.hp / pStats.maxHp) * 100)}%`;
}

function tribulationAction(mode) {
    if (!tribulationState.active) return;
    SoundFX.thunder();
    let dmg = tribulationState.waveDmg * (1 + (tribulationState.wave - 1) * 0.22);
    if (mode === "shield") {
        const qiCost = Math.min(state.qi, getRequiredQi() * 0.15);
        if (qiCost > 0) { state.qi -= qiCost; dmg *= 0.35; }
    }
    state.hp -= dmg;

    if (state.hp <= 0) {
        state.hp = 1; tribulationState.active = false;
        document.getElementById("tribulation-modal").classList.remove("open");
        SoundFX.deviation(); addLog(`⛈️ GÖKSEL SINAV BAŞARISIZ! Yıldırımlar bedenini sarstı.`, "log-danger");
        triggerFullRender(); updateUI(); return;
    }

    if (tribulationState.wave >= tribulationState.maxWaves) {
        tribulationState.active = false;
        document.getElementById("tribulation-modal").classList.remove("open");
        state.realmIndex++; state.subStageIndex = 0; state.heavenlySeals++;
        state.hp = getPlayerStats().maxHp;
        SoundFX.breakthrough();
        addLog(`👑 GÖKSEL SINAVI AŞTIN! <strong>${REALMS[state.realmIndex].name}</strong> kademesine yükseldin ve +1 Göksel Mühür kazandın!`, "log-break");
        checkAchievements(); triggerFullRender(); updateUI();
    } else {
        tribulationState.wave++; updateTribulationModal();
    }
}

function upgradeAlchemyFlame() {
    const idx = state.alchemyFlameIndex || 0;
    if (idx >= SPIRIT_FLAMES.length - 1) return;
    const next = SPIRIT_FLAMES[idx + 1];
    if (state.stones >= next.cost) {
        state.stones -= next.cost; state.alchemyFlameIndex = idx + 1;
        SoundFX.breakthrough(); addLog(`🔥 Simya kazanına <strong>${next.name}</strong> mühürlendi!`, "log-alchemy");
        triggerFullRender(); updateUI();
    }
}

function adjustCauldronHeat(delta) {
    state.cauldronHeat = Math.max(0, Math.min(100, (state.cauldronHeat || 50) + delta));
    triggerFullRender();
}

function invokeHeavenPalace() {
    if ((state.karma || 0) < 30 || state.contrib < 25) return;
    state.contrib -= 25; state.buffs.heavenBlessTimer = 120;
    SoundFX.breakthrough(); addLog(`😇 <strong>GÖKSEL SARAY KUTSAMASI!</strong> 120 sn boyunca tüm Qi üretimi x2.2 katlandı!`, "log-ascend");
    triggerFullRender(); updateUI();
}

function invokeBloodAltar() {
    if ((state.karma || 0) > -30 || state.cores < 2) return;
    state.cores -= 2; state.buffs.bloodAltarTimer = 120;
    SoundFX.thunder(); addLog(`😈 <strong>KAN SUNAĞI AYİNİ!</strong> 120 sn boyunca Saldırı Gücün 2 katına çıktı!`, "log-danger");
    triggerFullRender(); updateUI();
}

function startDaoDebate(topic) {
    const wins = state.debateWins || 0;
    const reqScrolls = 1 + Math.floor(wins / 3);
    if (state.scrolls < reqScrolls) return;
    state.scrolls -= reqScrolls;
    const lawScore = ((state.laws.law_sword || 0) + (state.laws.law_time || 0) + (state.laws.law_space || 0) + (state.laws.law_life || 0)) * 20;
    const successChance = Math.min(92, 45 + lawScore - wins * 4);
    if (Math.random() * 100 <= successChance) {
        state.debateWins = wins + 1; state.daoPoints += 1;
        SoundFX.breakthrough(); addLog(`🗣️ <strong>DAO TARTIŞMASI ZAFERİ (${topic})!</strong> (+1 Dao Kavrayışı & +%15 Kalıcı Qi)`, "log-break");
    } else {
        SoundFX.deviation(); addLog(`🗣️ Dao Tartışmasında felsefen yetersiz kaldı! (Şans: %${Math.max(15, successChance)})`, "log-danger");
    }
    triggerFullRender(); updateUI();
}

function getSkillIntentCost(baseCost) {
    return (state.daoHarmonyTimer || 0) > 0 ? Math.ceil(baseCost * 0.65) : baseCost;
}

function useCombatSkill(skill) {
    if ((state.swordIntent || 0) <= 0) return;
    const pStats = getPlayerStats();
    const root = getCurrentRoot();
    const costSlash = getSkillIntentCost(35);
    const costFreeze = getSkillIntentCost(50);
    const costBlood = getSkillIntentCost(40);

    if (skill === "slash" && state.swordIntent >= costSlash) {
        state.swordIntent -= costSlash; state.daoHarmonyTimer = 0;
        // Elemental Rezonans: Ateş/Yıldırım kökü veya Hücum duruşu ile ekstra yakma & stagger
        const isFlameResonance = root.element === "flame" || state.combatStance === "offensive";
        const mult = isFlameResonance ? 8.0 : 6.0;
        const dmg = Math.floor(pStats.atk * mult);
        state.combat.enemyHp = Math.max(1, state.combat.enemyHp - dmg);
        state.enemyStagger = Math.min(100, (state.enemyStagger || 0) + 35);
        if (isFlameResonance) state.burnTimer = 5;
        SoundFX.thunder();
        addLog(`⚡ <strong>GÖK YARAN KILIÇ DALGASI!</strong> ${isFlameResonance ? "[🔥 ELEMENTAL REZONANS]" : ""} Rakibe <strong>${formatNum(dmg)}</strong> hasar vurdun!`, "log-ascend");
    } else if (skill === "freeze" && state.swordIntent >= costFreeze) {
        state.swordIntent -= costFreeze; state.daoHarmonyTimer = 0;
        const isSpaceResonance = root.element === "spacetime";
        state.enemyFrozenTimer = isSpaceResonance ? 9 : 6;
        state.enemyStagger = Math.min(100, (state.enemyStagger || 0) + 25);
        SoundFX.upgrade();
        addLog(`⏳ <strong>ZAMAN DONDURMA!</strong> ${isSpaceResonance ? "[🌀 BOYUT REZONANSI]" : ""} Düşman ${state.enemyFrozenTimer} saniye donduruldu!`, "log-event");
    } else if (skill === "blood" && state.swordIntent >= costBlood) {
        state.swordIntent -= costBlood; state.daoHarmonyTimer = 0;
        const isLifeResonance = root.element === "life";
        if (!isLifeResonance) state.hp = Math.max(1, state.hp * 0.75);
        else state.hp = Math.min(pStats.maxHp, state.hp + pStats.maxHp * 0.25);
        state.bloodSacrificeTimer = 15;
        SoundFX.deviation();
        addLog(`🩸 <strong>KAN KURBANI!</strong> ${isLifeResonance ? "[🌿 YAŞAM REZONANSI: Can Yenilendi]" : ""} 15 sn Saldırı Gücün 2.5x katlandı!`, "log-danger");
    }

    if ((state.enemyStagger || 0) >= 100 && (state.staggerBrokenTimer || 0) <= 0) {
        state.enemyStagger = 0;
        state.staggerBrokenTimer = 5;
        addLog(`💥👑 <strong>DENGE KIRILDI (STAGGER BREAK)!</strong> Rakip savunmasız kaldı; 5 sn boyunca tüm vuruşlar %100 KRİTİK!`, "log-break");
    }
    updateUI();
}

function checkAchievements() {
    if (!state.achievements) state.achievements = {};
    let unlockedAny = false;
    ACHIEVEMENTS_DATA.forEach(ach => {
        if (!state.achievements[ach.id] && ach.check(state)) {
            state.achievements[ach.id] = true;
            if (!state.activeTitle) state.activeTitle = ach.titleReward;
            unlockedAny = true; SoundFX.breakthrough();
            addLog(`🏆 <strong>BAŞARIM AÇILDI: ${ach.name}!</strong> Unvan: <strong>「${ach.titleReward}」</strong> (${ach.bonusText})`, "log-break");
        }
    });
    if (unlockedAny) triggerFullRender();
}

function equipTitle(title) { state.activeTitle = title; triggerFullRender(); updateUI(); }

function awakenConstellation(id) {
    if (state.constellations[id]) return;
    const c = CONSTELLATIONS_DATA.find(x => x.id === id);
    if ((state[c.currency] || 0) >= c.cost) {
        state[c.currency] -= c.cost; state.constellations[id] = true;
        SoundFX.breakthrough(); addLog(`🌠 <strong>${c.name}</strong> gökyüzünde uyandırıldı!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function conquerGuildRegion() {
    if (!state.ownSect.founded) return;
    const regions = state.ownSect.guildRegions || 0;
    if (regions >= 5) return;
    const cost = 2000 * Math.pow(3, regions);
    if (state.stones >= cost) {
        state.stones -= cost; state.ownSect.guildRegions = regions + 1;
        SoundFX.breakthrough(); addLog(`🗺️ Tarikatın kıtadaki <strong>${regions + 1}. Ruhani Bölgeyi</strong> fethetti!`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function createInnerWorld() {
    if (state.innerWorld.created || state.stones < 500 || state.cores < 5) return;
    state.stones -= 500; state.cores -= 5;
    state.innerWorld.created = true; state.innerWorld.timeDilation = 2;
    SoundFX.breakthrough(); addLog(`🪐 <strong>İÇ DÜNYA YARATILDI!</strong> Zaman akışı 2x hızlandı ve Ekosistem binaları açıldı!`, "log-ascend");
    triggerFullRender(); updateUI();
}

function upgradeTimeDilation() {
    if (!state.innerWorld.created || state.innerWorld.timeDilation >= 10) return;
    const cost = state.innerWorld.timeDilation * 3;
    if ((state.crystals || 0) >= cost) {
        state.crystals -= cost; state.innerWorld.timeDilation++;
        SoundFX.breakthrough(); addLog(`⏳ İç Dünyanın zaman hızlandırması <strong>${state.innerWorld.timeDilation}x</strong> oldu!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function forgeDivineItem(id) {
    const item = DIVINE_FORGE_ITEMS.find(x => x.id === id);
    const lvl = state.divineForge[id] || 0;
    const cost = Math.floor(item.baseCost * Math.pow(item.costScale, lvl));
    if ((state[item.currency] || 0) >= cost) {
        state[item.currency] -= cost; state.divineForge[id] = lvl + 1;
        SoundFX.breakthrough(); addLog(`🔨 İLAHİ DEMİRCİ: <strong>${item.name} Sv.${lvl + 1}</strong> dövüldü!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function carveRune(id) {
    if (state.runes[id]) return;
    const r = RUNES_DATA.find(x => x.id === id);
    if ((state[r.currency] || 0) >= r.cost) {
        state[r.currency] -= r.cost; state.runes[id] = true;
        SoundFX.upgrade(); addLog(`💠 Eserlerine <strong>${r.name}</strong> işlendi!`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function conquerPlanet(id) {
    if (state.planets[id]) return;
    const p = PLANETS_DATA.find(x => x.id === id);
    const pStats = getPlayerStats();
    if (pStats.atk + pStats.def >= p.reqPower) {
        state.planets[id] = true; SoundFX.breakthrough();
        addLog(`🚀 <strong>${p.name} FETHEDİLDİ!</strong> (+${p.crystalRate} Kristal/sn)`, "log-ascend");
        checkAchievements(); triggerFullRender(); updateUI();
    } else {
        state.hp = Math.max(1, state.hp * 0.4); SoundFX.deviation();
        addLog(`💥 Gezegen savunmasını aşamadın! (Gereken Güç: ~${formatNum(p.reqPower)})`, "log-danger");
    }
}

function climbPagoda(silent = false) {
    if (state.pagodaFloor >= 100) return false;
    const nextFloor = (state.pagodaFloor || 0) + 1;
    const reqPower = Math.floor(60 * Math.pow(1.24, nextFloor));
    const pStats = getPlayerStats();
    if (pStats.atk + pStats.def >= reqPower) {
        state.pagodaFloor = nextFloor;
        if (nextFloor % 5 === 0) { state.scrolls += 1; addLog(`🗼🏆 <strong>Aydınlanma Kulesi Kat ${nextFloor}!</strong> (+1 Parşömen)`, "log-break"); }
        else if (!silent) { addLog(`🗼 <strong>Aydınlanma Kulesi Kat ${nextFloor}</strong> aşıldı!`, "log-qi"); }
        if (!silent) SoundFX.upgrade();
        checkAchievements(); triggerFullRender(); updateUI();
        return true;
    } else if (!silent) {
        state.hp = Math.max(1, state.hp * 0.5); SoundFX.deviation();
        addLog(`💥 Kat ${nextFloor} muhafızı seni geri püskürttü! (Gereken Güç: ~${formatNum(reqPower)})`, "log-danger");
    }
    return false;
}

function challengeEndlessAbyss() {
    const nextFloor = (state.abyssFloor || 0) + 1;
    const reqPower = Math.floor(500 * Math.pow(1.42, nextFloor));
    const pStats = getPlayerStats();
    if (pStats.atk + pStats.def >= reqPower) {
        state.abyssFloor = nextFloor;
        const gainedCores = 1 + Math.floor(nextFloor / 4);
        state.cores += gainedCores;
        let extra = `+${gainedCores} Çekirdek`;
        if (nextFloor % 5 === 0) {
            const gainedCrystals = Math.max(1, Math.floor(nextFloor / 5));
            state.scrolls += 1; state.crystals = (state.crystals || 0) + gainedCrystals;
            extra += `, +1 Parşömen, +${gainedCrystals} Kristal`;
        }
        SoundFX.breakthrough();
        addLog(`🕳️🏆 <strong>SONSUZ UÇURUM KAT ${nextFloor} TEMİZLENDİ!</strong> (${extra})`, "log-ascend");
        checkAchievements(); triggerFullRender(); updateUI();
    } else {
        state.hp = Math.max(1, state.hp * 0.45); SoundFX.deviation();
        addLog(`💥 Uçurum Kat ${nextFloor} İblisi seni geri püskürttü! (Gereken Güç: ~${formatNum(reqPower)})`, "log-danger");
    }
}

function upgradeSpiritVein() {
    const cost = Math.floor(80 * Math.pow(1.65, state.abode.veinLevel || 0));
    if (state.stones >= cost) {
        state.stones -= cost; state.abode.veinLevel = (state.abode.veinLevel || 0) + 1;
        SoundFX.upgrade(); addLog(`🏔️ <strong>Ruhani Damarlar Sv.${state.abode.veinLevel}</strong> oldu!`, "log-qi");
        triggerFullRender(); updateUI();
    }
}

function upgradeFormation(id) {
    const f = FORMATIONS_DATA.find(x => x.id === id);
    const lvl = state.formations[id] || 0;
    const cost = Math.floor(f.baseCost * Math.pow(f.costScale, lvl));
    if ((state[f.currency] || 0) >= cost) {
        state[f.currency] -= cost; state.formations[id] = lvl + 1;
        SoundFX.upgrade(); addLog(`🔯 <strong>${f.name}</strong> Sv.${lvl + 1} oldu!`, "log-qi");
        triggerFullRender(); updateUI();
    }
}

function unlockGardenPlot() {
    const plots = state.abode.gardenPlots || 1;
    if (plots >= 6) return;
    const cost = 120 * plots;
    if (state.stones >= cost) {
        state.stones -= cost; state.abode.gardenPlots = plots + 1;
        SoundFX.upgrade(); addLog(`🌱 Bahçende <strong>${state.abode.gardenPlots}. Tarla</strong> açıldı!`, "log-qi");
        triggerFullRender(); updateUI();
    }
}

function harvestGarden() {
    if (!state.abode.gardenReady) return;
    const baseYield = (state.abode.gardenPlots || 1) * 4 + (state.laws.law_life || 0) * 2;
    state.herbs += baseYield; state.abode.gardenReady = false;
    let rareMsg = "";
    if (state.abode.fertilized) {
        state.abode.fertilized = false;
        const gainedRare = 1 + Math.floor((state.abode.gardenPlots || 1) / 3);
        state.rareHerbs = (state.rareHerbs || 0) + gainedRare;
        rareMsg = ` & <strong>+${gainedRare} 🌸 Mutasyonlu Nadir Bitki</strong>`;
    }
    state.abode.gardenTimer = Math.round(45 * getCooldownMultiplier());
    SoundFX.upgrade(); addLog(`🌿 Bahçenden <strong>+${baseYield} Ruhani Bitki</strong>${rareMsg} hasat ettin!`, "log-alchemy");
    triggerFullRender(); updateUI();
}

function craftTalisman(id) {
    const t = TALISMANS_DATA.find(x => x.id === id);
    for (const [res, amt] of Object.entries(t.cost)) { if ((state[res] || 0) < amt) return; }
    for (const [res, amt] of Object.entries(t.cost)) { state[res] -= amt; }
    state.talismans[id] = (state.talismans[id] || 0) + 1;
    SoundFX.upgrade(); addLog(`📜 <strong>${t.name}</strong> çizildi!`, "log-alchemy");
    triggerFullRender(); updateUI();
}

function activateWardTalisman() {
    if ((state.talismans.ward_talisman || 0) <= 0 || state.wardActive) return;
    state.talismans.ward_talisman--; state.wardActive = true;
    SoundFX.upgrade(); addLog(`🛡️ <strong>Yıldırım Bariyeri Tılsımı</strong> aktif edildi!`, "log-event");
    triggerFullRender(); updateUI();
}

function useLightningTalisman() {
    if ((state.talismans.lightning_talisman || 0) <= 0) return;
    state.talismans.lightning_talisman--; SoundFX.thunder();
    const dmg = Math.max(100, Math.floor(state.combat.enemyMaxHp * 0.45));
    state.combat.enemyHp = Math.max(1, state.combat.enemyHp - dmg);
    state.enemyStagger = Math.min(100, (state.enemyStagger || 0) + 40);
    addLog(`⚡ <strong>Yıldırım Tılsımı</strong> patladı! Rakibe <strong>${formatNum(dmg)}</strong> hasar vuruldu!`, "log-combat");
    updateUI();
}

function attackWorldBoss() {
    if (state.worldBoss.cooldown > 0) return;
    const pStats = getPlayerStats();
    const wb = state.worldBoss;
    const staggerMult = (state.staggerBrokenTimer || 0) > 0 ? 1.5 : 1.0;
    const dmg = Math.floor(pStats.atk * 3.5 * staggerMult);
    wb.hp -= dmg; wb.cooldown = Math.round(25 * getCooldownMultiplier());
    state.enemyStagger = Math.min(100, (state.enemyStagger || 0) + 35);
    SoundFX.thunder();
    if (wb.hp <= 0) {
        const rewardScrolls = wb.level, rewardCores = wb.level * 3, rewardCrystals = wb.level * 2;
        state.scrolls += rewardScrolls; state.cores += rewardCores; state.crystals = (state.crystals || 0) + rewardCrystals;
        wb.level++; wb.maxHp = Math.floor(15000 * Math.pow(3.2, wb.level - 1)); wb.hp = wb.maxHp;
        addLog(`👹🏆 <strong>KAOS İBLİS KRALI YENİLDİ!</strong> (+${rewardScrolls} Parşömen, +${rewardCores} Çekirdek, +${rewardCrystals} Kristal)`, "log-ascend");
    } else {
        addLog(`👹 Dünya Boss'una <strong>${formatNum(dmg)}</strong> hasar vurdun!`, "log-combat");
    }
    triggerFullRender(); updateUI();
}

function challengeArena() {
    if (state.arenaRank >= ARENA_TITLES.length) return;
    const pStats = getPlayerStats();
    const reqPower = 2500 * Math.pow(6, state.arenaRank);
    if (pStats.atk + pStats.def >= reqPower) {
        state.arenaRank++; state.crystals = (state.crystals || 0) + state.arenaRank * 3;
        SoundFX.breakthrough(); addLog(`🏆 <strong>ARENA ZAFERİ!</strong> Yeni Unvan: <strong>${ARENA_TITLES[state.arenaRank - 1]}</strong>`, "log-ascend");
    } else {
        state.hp = Math.max(1, state.hp * 0.4); SoundFX.deviation();
        addLog(`💥 Arenada yenildin! (Gereken Güç: ~${formatNum(reqPower)})`, "log-danger");
    }
    triggerFullRender(); updateUI();
}

function bidOnRelic(id) {
    if (state.relics[id]) return;
    const relic = AUCTION_RELICS.find(r => r.id === id);
    if (state.stones >= relic.baseBid) {
        state.stones -= relic.baseBid; state.relics[id] = true;
        SoundFX.breakthrough(); addLog(`🔨 MÜZAYEDE KAZANILDI! <strong>${relic.name}</strong> alındı.`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function comprehendLaw(id) {
    const law = DAO_LAWS_DATA.find(l => l.id === id);
    const lvl = state.laws[id] || 0;
    const cost = Math.floor(law.baseCost * Math.pow(law.costScale, lvl));
    if (state[law.currency] >= cost) {
        state[law.currency] -= cost; state.laws[id] = lvl + 1;
        SoundFX.breakthrough(); addLog(`🌌 <strong>${law.name}</strong> Sv.${lvl + 1} oldu!`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function awakenBloodline(id) {
    const bl = BLOODLINES_DATA.find(b => b.id === id);
    const lvl = state.bloodlines[id] || 0;
    const cost = Math.floor(bl.baseCost * Math.pow(bl.costScale, lvl));
    if (state.daoPoints >= cost) {
        state.daoPoints -= cost; state.bloodlines[id] = lvl + 1;
        SoundFX.breakthrough(); addLog(`🩸 <strong>${bl.name}</strong> Saflık Sv.${lvl + 1} oldu!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function foundOwnSect() {
    if (state.ownSect.founded || state.sectRankIndex < 4 || state.stones < 1000) return;
    state.stones -= 1000; state.ownSect.founded = true; state.ownSect.disciples = 2;
    SoundFX.breakthrough(); addLog(`👑 <strong>GÖKSEL DAO TARİKATI KURULDU!</strong> Kıta Savaşı & General Atama açıldı.`, "log-break");
    triggerFullRender(); updateUI();
}
function recruitDisciple() {
    const cost = state.ownSect.disciples * 250;
    if (!state.ownSect.founded || state.stones < cost) return;
    state.stones -= cost; state.ownSect.disciples++;
    SoundFX.upgrade(); addLog(`👥 Yeni öğrenci alındı (Toplam: ${state.ownSect.disciples}).`, "log-qi");
    triggerFullRender(); updateUI();
}
function sendDisciplesExpedition(type) {
    if (!state.ownSect.founded || state.ownSect.expeditionTimer > 0) return;
    state.ownSect.expeditionType = type; state.ownSect.expeditionTimer = Math.round(40 * getCooldownMultiplier());
    addLog(`🚀 ${state.ownSect.disciples} öğrenci keşfe gönderildi!`, "log-combat");
    triggerFullRender();
}

function buyTechnique(id) {
    const tech = TECHNIQUES_DATA.find(t => t.id === id);
    const lvl = state.techniques[id] || 0;
    const bulk = calcBulkPurchase(tech.baseCost, tech.costScale, lvl, state[tech.currency], currentBuyMult);
    if (bulk.canBuy) {
        state[tech.currency] -= bulk.totalCost; state.techniques[id] = lvl + bulk.count;
        SoundFX.upgrade(); addLog(`📜 <strong>${tech.name}</strong> +${bulk.count} geliştirildi (Sv. ${state.techniques[id]}).`, "log-qi");
        triggerFullRender(); updateUI();
    }
}

function openMeridian(id) {
    if (state.meridians[id]) return;
    const pt = MERIDIAN_POINTS.find(p => p.id === id);
    if ((state[pt.currency] || 0) >= pt.cost) {
        state[pt.currency] -= pt.cost; state.meridians[id] = true;
        SoundFX.breakthrough(); addLog(`🧬 <strong>${pt.name}</strong> meridyeni açıldı!`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function synthesizeArt(id) {
    if (state.fusions[id]) return;
    const art = FUSION_ARTS.find(f => f.id === id);
    const t1Ok = (state.techniques[art.reqTech1.id] || 0) >= art.reqTech1.lvl;
    const t2Ok = (state.techniques[art.reqTech2.id] || 0) >= art.reqTech2.lvl;
    if (t1Ok && t2Ok && state.scrolls >= art.scrollCost) {
        state.scrolls -= art.scrollCost; state.fusions[id] = true;
        SoundFX.breakthrough(); addLog(`🔮 SENTEZ BAŞARILI! <strong>${art.name}</strong> kavrandı!`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function craftPotion(id) {
    const pot = POTIONS_DATA.find(p => p.id === id);
    for (const [res, amt] of Object.entries(pot.cost)) { if ((state[res] || 0) < amt) return; }
    for (const [res, amt] of Object.entries(pot.cost)) { state[res] -= amt; }

    const heat = state.cauldronHeat || 50;
    const hasAlchemyDecree = !!state.divineDecrees?.decree_alchemy;
    let qualityMult = 1.0, qualityTag = "Orta Kalite";
    if (hasAlchemyDecree || (heat >= 45 && heat <= 65)) { qualityMult = 1.65; qualityTag = "✨ Göksel Damarlı (Pill Vein)"; }
    else if (heat >= 30 && heat <= 80) { qualityMult = 1.25; qualityTag = "Yüksek Kalite"; }

    const flame = SPIRIT_FLAMES[state.alchemyFlameIndex || 0] || SPIRIT_FLAMES[0];
    const rootAlchemy = getCurrentRoot().alchemyBonus;
    const karmaAlchemyBonus = state.karma > 0 ? (1 + state.karma / 400) : 1.0;
    const decreeMult = hasAlchemyDecree ? 2.5 : 1.0;
    const genAlchMult = state.ownSect?.generals?.gen_alchemy ? 1.35 : 1.0;
    const totalAlchemyMult = (state.sect === "jade_alchemy" ? 1.4 : 1.0) * karmaAlchemyBonus * flame.mult * qualityMult * rootAlchemy * decreeMult * genAlchMult;
    SoundFX.upgrade();

    if (pot.type === "breakthrough_boost") {
        const boost = Math.round(15 * totalAlchemyMult); state.buffs.breakthroughBonus += boost;
        addLog(`⚗️ [${qualityTag}] <strong>${pot.name}</strong> damıtıldı! Atılım şansı +%${boost}.`, "log-alchemy");
    } else if (pot.type === "qi_mult") {
        const dur = Math.round(60 * totalAlchemyMult); state.buffs.qiMultTimer += dur;
        addLog(`⚗️ [${qualityTag}] <strong>${pot.name}</strong> damıtıldı! ${dur} sn Qi çarpanı aktif.`, "log-alchemy");
    } else if (pot.type === "heal") {
        const maxHp = getPlayerStats().maxHp; state.hp = Math.min(maxHp, state.hp + maxHp * 0.75);
        state.poisonTimer = 0;
        addLog(`⚗️ [${qualityTag}] <strong>${pot.name}</strong> yaralarını iyileştirdi ve zehri arındırdı.`, "log-alchemy");
    } else if (pot.type === "super_breakthrough") {
        const boost = Math.round(25 * totalAlchemyMult); state.buffs.breakthroughBonus += boost; state.qi += getRequiredQi() * 0.15;
        addLog(`⚗️ [${qualityTag}] <strong>${pot.name}</strong> damıtıldı! Atılım şansı +%${boost}.`, "log-alchemy");
    } else if (pot.type === "origin_pill") {
        const boost = Math.round(40 * totalAlchemyMult); state.buffs.breakthroughBonus += boost; state.qi += getRequiredQi() * 0.35;
        state.hp = getPlayerStats().maxHp; state.poisonTimer = 0;
        addLog(`⚗️ [${qualityTag}] <strong>${pot.name}</strong> damıtıldı! Atılım şansı +%${boost} & Tam İyileşme!`, "log-ascend");
    }
    triggerFullRender(); updateUI();
}

function buyArtifact(id) {
    const art = ARTIFACTS_DATA.find(a => a.id === id);
    const lvl = state.artifacts[id] || 0;
    const bulk = calcBulkPurchase(art.baseCost, art.costScale, lvl, state[art.currency], currentBuyMult);
    if (bulk.canBuy) {
        state[art.currency] -= bulk.totalCost; state.artifacts[id] = lvl + bulk.count;
        SoundFX.upgrade(); addLog(`🏺 <strong>${art.name}</strong> arındırıldı (Sv. ${state.artifacts[id]}).`, "log-combat");
        triggerFullRender(); updateUI();
    }
}

function evolveArtifact(id) {
    const art = ARTIFACTS_DATA.find(a => a.id === id);
    const lvl = state.artifacts[id] || 0;
    const tier = state.artifactTiers[id] || 0;
    const reqLvl = (tier + 1) * 10;
    const coreCost = (tier + 1) * 3;
    if (lvl >= reqLvl && state.cores >= coreCost && tier < ARTIFACT_TIERS.length - 1) {
        state.cores -= coreCost; state.artifactTiers[id] = tier + 1;
        SoundFX.breakthrough(); addLog(`✨ <strong>${art.name}</strong> <strong>[${ARTIFACT_TIERS[tier + 1]}]</strong> rütbesine evrildi!`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function joinSect(sectId) {
    if (state.sect) return;
    state.sect = sectId; state.sectRankIndex = 0;
    const s = SECTS_DATA.find(x => x.id === sectId);
    SoundFX.breakthrough(); addLog(`🏯 <strong>${s.name}</strong> tarikatına katıldın!`, "log-break");
    triggerFullRender(); updateUI();
}

function challengeRival() {
    if (!state.sect || state.sectRankIndex >= SECT_RANKS.length - 1) return;
    const pStats = getPlayerStats();
    const reqPower = 35 * Math.pow(4.5, state.sectRankIndex);
    if (pStats.atk + pStats.def >= reqPower) {
        state.sectRankIndex++; state.contrib += 30 * state.sectRankIndex;
        SoundFX.breakthrough(); addLog(`⚔️ Lin Feng'i yendin! Yeni Rütben: <strong>${SECT_RANKS[state.sectRankIndex]}</strong>`, "log-break");
    } else {
        state.hp = Math.max(1, state.hp * 0.5); SoundFX.deviation();
        addLog(`💥 Düelloda yenildin! (Gereken Güç: ~${formatNum(reqPower)})`, "log-danger");
    }
    triggerFullRender(); updateUI();
}

function bondCompanion() {
    if (state.companion.bonded || state.stones < 100) return;
    state.stones -= 100; state.companion.bonded = true; state.companion.affection = 1; state.companion.dualActive = true;
    SoundFX.breakthrough(); addLog(`💞 <strong>Su Ling'er</strong> ile Dao Yoldaşı bağı kurdun!`, "log-break");
    triggerFullRender(); updateUI();
}
function toggleDualCultivation() { if (state.companion.bonded) { state.companion.dualActive = !state.companion.dualActive; triggerFullRender(); updateUI(); } }
function giftCompanion() {
    if (!state.companion.bonded || state.herbs < 15) return;
    state.herbs -= 15; state.companion.affection++;
    SoundFX.upgrade(); addLog(`🌸 Su Ling'er'e çiçek hediye ettin. Rezonans Sv. <strong>${state.companion.affection}</strong>`, "log-event");
    triggerFullRender(); updateUI();
}
function buySectReward(type) {
    if (type === "qi_pill" && state.contrib >= 20) { state.contrib -= 20; state.buffs.qiMultTimer += 90; addLog(`🏯 Tarikat kutsaması alındı.`, "log-alchemy"); }
    else if (type === "stones" && state.contrib >= 15) { state.contrib -= 15; const g = 60 * (state.realmIndex + 1) * (1 + state.sectRankIndex * 0.5); state.stones += g; addLog(`🏯 Tarikat maaşı: +${formatNum(g)} Taş.`, "log-qi"); }
    else if (type === "core" && state.contrib >= 40) { state.contrib -= 40; state.cores += 1; addLog(`🏯 +1 Canavar Çekirdeği takas edildi.`, "log-combat"); }
    triggerFullRender(); updateUI();
}

function tameBeast() {
    if (state.beast.tamed || state.cores < 2) return;
    state.cores -= 2; state.beast.tamed = true; state.beast.level = 1;
    SoundFX.breakthrough(); addLog(`🐉 <strong>Gök Alevi Tilkisi</strong> yoldaşın oldu!`, "log-break");
    triggerFullRender(); updateUI();
}
function feedBeast() {
    const cost = state.beast.level * 2;
    if (!state.beast.tamed || state.cores < cost) return;
    state.cores -= cost; state.beast.level++;
    SoundFX.upgrade(); addLog(`🐉 Yoldaşın <strong>Seviye ${state.beast.level}</strong> oldu!`, "log-combat");
    triggerFullRender(); updateUI();
}

function selectZone(index) {
    const z = ZONES_DATA[index];
    if (state.realmIndex < z.reqRealm || (state.ascensionLevel || 0) < z.reqAscend) return;
    state.combat.zoneIndex = index; spawnEnemy(); triggerFullRender(); updateUI();
}
function toggleCombat() {
    state.combat.active = !state.combat.active;
    const btn = document.getElementById("btn-toggle-combat");
    if (state.combat.active) {
        btn.innerHTML = "🛑 Keşfi Durdur"; btn.style.background = "rgba(231, 76, 60, 0.25)"; btn.style.color = "#ff9f9e";
        addLog(`⚔️ <strong>${ZONES_DATA[state.combat.zoneIndex].name}</strong> bölgesinde av başladı.`, "log-combat");
    } else {
        btn.innerHTML = "⚔️ Keşfe Çık (Otomatik Savaş)"; btn.style.background = ""; btn.style.color = "";
    }
}
function toggleSoulDevour() {
    state.soulDevourActive = !state.soulDevourActive;
    document.getElementById("btn-soul-devour").textContent = state.soulDevourActive ? "😈 Ruh Emme: AÇIK" : "😈 Ruh Emme: Kapalı";
}
function spawnEnemy() {
    const zone = ZONES_DATA[state.combat.zoneIndex] || ZONES_DATA[0];
    const t = zone.enemies[Math.floor(Math.random() * zone.enemies.length)];
    const affix = (state.combat.zoneIndex >= 1 && Math.random() < 0.45)
        ? ENEMY_AFFIXES[1 + Math.floor(Math.random() * (ENEMY_AFFIXES.length - 1))]
        : ENEMY_AFFIXES[0];

    state.enemyStagger = 0;
    state.staggerBrokenTimer = 0;
    state.burnTimer = 0;

    const maxHp = Math.floor(t.hp * affix.hpMult);
    Object.assign(state.combat, {
        affixId: affix.id,
        enemyName: affix.tag ? `${affix.tag} ${t.name}` : t.name,
        enemyMaxHp: maxHp, enemyHp: maxHp,
        enemyAtk: Math.floor(t.atk * affix.atkMult),
        enemyDef: Math.floor(t.def * affix.defMult),
        rewardStones: Math.ceil(t.stones * affix.lootMult),
        rewardHerbs: Math.ceil(t.herbs * affix.lootMult),
        coreChance: Math.min(1, t.coreChance * affix.lootMult),
        crystalChance: Math.min(1, (t.crystalChance || 0) * affix.lootMult)
    });
}

function processCombatTick() {
    if (!state.combat.active) return;
    const pStats = getPlayerStats();
    const c = state.combat;
    const domains = getActiveLawDomains();
    const runeSets = getActiveRuneSets();
    const stance = state.combatStance || "balanced";
    c.strikeCount = (c.strikeCount || 0) + 1;

    const beastDmg = state.beast.tamed ? Math.floor(pStats.atk * 0.25 * (1 + state.beast.level * 0.15)) : 0;
    const isCrit = Math.random() * 100 < pStats.critChance;
    const critMult = isCrit ? pStats.critDmg : 1.0;

    const intentGain = 12 + (stance === "offensive" && isCrit ? 8 : 0) + (state.artifactAwakened?.spirit_sword ? 10 : 0);
    state.swordIntent = Math.min(100, (state.swordIntent || 0) + intentGain);

    // Denge (Stagger) birikimi
    if ((state.staggerBrokenTimer || 0) <= 0) {
        state.enemyStagger = Math.min(100, (state.enemyStagger || 0) + (isCrit ? 18 : 8));
        if (state.enemyStagger >= 100) {
            state.enemyStagger = 0;
            state.staggerBrokenTimer = 5;
            addLog(`💥 <strong>DENGE KIRILDI!</strong> Rakip 5 sn savunmasız (%100 Kritik)!`, "log-break");
        }
    }

    let dragonBreathDmg = 0;
    let extraMsg = isCrit ? " [KRİTİK]" : "";
    if ((state.bloodlines.chaos_dragon || 0) > 0 && c.strikeCount % 4 === 0) {
        dragonBreathDmg = pStats.atk * 3.0;
        extraMsg += " [🐉 EJDERHA NEFESİ]";
    }

    const effectiveEnemyDef = domains.swordSpaceDomain ? Math.floor(c.enemyDef * 0.4) : c.enemyDef;
    const ironhideFactor = c.affixId === "ironhide" ? 0.65 : 1.0;
    const staggerBonus = (state.staggerBrokenTimer || 0) > 0 ? 1.35 : 1.0;
    const totalDealt = Math.max(1, Math.floor(((((pStats.atk + beastDmg) * critMult) + dragonBreathDmg - effectiveEnemyDef) * ironhideFactor) * staggerBonus));
    c.enemyHp -= totalDealt;

    if (isCrit && totalDealt > (state.stats?.maxCritHit || 0)) {
        if (!state.stats) state.stats = {};
        state.stats.maxCritHit = totalDealt;
    }

    if ((state.burnTimer || 0) > 0) {
        const burnDmg = Math.max(1, Math.floor(pStats.atk * 0.6));
        c.enemyHp -= burnDmg;
    }

    if (state.runes.rune_vampire) {
        const vampRatio = runeSets.crimsonThunder ? 0.15 : 0.08;
        state.hp = Math.min(pStats.maxHp, state.hp + totalDealt * vampRatio);
    }
    if (state.runes.rune_wisdom) {
        const wisdomMult = runeSets.cosmicOmniscience ? 3 : 1;
        state.qi += getClickQi() * wisdomMult;
    }

    if (c.enemyHp <= 0) {
        if (!state.stats) state.stats = { totalClicks: 0, totalKills: 0 };
        state.stats.totalKills = (state.stats.totalKills || 0) + 1;
        const bagTierMult = (1 + (state.artifactTiers.harvest_bag || 0) * 0.5) * (state.artifactAwakened?.harvest_bag ? 2.2 : 1.0);
        const spaceLawMult = 1 + (state.laws.law_space || 0) * 0.30;
        const bloodlineLootMult = 1 + (state.bloodlines.spacetime_physique || 0) * 0.35;
        const ringLootMult = 1 + (state.divineForge.spacetime_ring || 0) * 0.75;
        const abyssLootMult = state.achievements.ach_abyss_20 ? 1.45 : 1.0;
        const lootMult = (1 + (state.artifacts.harvest_bag || 0) * 0.25 * bagTierMult) * spaceLawMult * bloodlineLootMult * ringLootMult * abyssLootMult;
        const beastHerbBonus = state.beast.tamed ? (1 + state.beast.level * 0.1) : 1;

        const gainedStones = Math.ceil(c.rewardStones * lootMult);
        const gainedHerbs = Math.ceil(c.rewardHerbs * lootMult * beastHerbBonus);

        state.stones += gainedStones; state.herbs += gainedHerbs;

        if (state.soulDevourActive) {
            const drainedQi = getRequiredQi() * 0.035;
            state.qi += drainedQi; shiftKarma(-1);
            extraMsg += ` | 😈 +${formatNum(drainedQi)} Qi`;
        } else { shiftKarma(0.5); }

        if (state.sect) state.contrib += 2;
        if (Math.random() < c.coreChance) { state.cores += 1; extraMsg += " +1 Çekirdek"; }
        if (c.crystalChance > 0 && Math.random() < c.crystalChance) { state.crystals = (state.crystals || 0) + 1; extraMsg += " +1 🌠Kristal"; }

        addLog(`🗡️ <strong>${c.enemyName}</strong> yenildi! (+${gainedStones} Taş, +${gainedHerbs} Bitki${extraMsg})`, "log-combat");
        checkAchievements(); spawnEnemy(); return;
    }

    if ((state.enemyFrozenTimer || 0) <= 0 && (state.staggerBrokenTimer || 0) <= 0) {
        const berserkMult = (c.affixId === "berserk" && c.enemyHp < c.enemyMaxHp * 0.35) ? 1.75 : 1.0;
        const vulnMult = (stance === "offensive" && state.hp < pStats.maxHp * 0.30) ? 1.25 : 1.0;
        const incomingDmg = Math.max(1, Math.floor((c.enemyAtk * berserkMult * vulnMult) - pStats.def));
        state.hp -= incomingDmg;

        if (stance === "defensive") {
            const reflectDmg = Math.max(1, Math.floor(incomingDmg * 0.20));
            c.enemyHp = Math.max(1, c.enemyHp - reflectDmg);
        }

        if (c.affixId === "venom") state.poisonTimer = stance === "defensive" ? 2 : 4;
        if (c.affixId === "siphon") state.qi = Math.max(0, state.qi - getQiPerSecond() * 0.4);
    }

    if (state.hp <= 0) {
        if (domains.timeLifeDomain && (state.rebirthDomainCooldown || 0) <= 0) {
            state.hp = Math.floor(pStats.maxHp * 0.50);
            state.rebirthDomainCooldown = 60;
            SoundFX.breakthrough();
            addLog(`⏳🌿 <strong>ÖLÜMSÜZ DÖNGÜ ALANI TETİKLENDİ!</strong> Zaman geri sarıldı ve %50 Canla dirildin!`, "log-ascend");
            return;
        }
        state.hp = 1; state.combat.active = false;
        const btn = document.getElementById("btn-toggle-combat");
        btn.innerHTML = "⚔️ Keşfe Çık (Otomatik Savaş)"; btn.style.background = ""; btn.style.color = "";
        addLog(`🩸 Ağır yaralandın ve geri çekildin!`, "log-danger");
    }
}

function enterDungeon() {
    if (state.dungeon.cooldown > 0 || state.dungeon.active) return;
    state.dungeon.active = true; state.dungeon.step = 1;
    SoundFX.upgrade(); addLog(`🏛️ <strong>Kadim Ölümsüz Mezarı</strong> içine adım attın!`, "log-event");
    triggerFullRender();
}
function chooseDungeonPath(risky) {
    if (!state.dungeon.active) return;
    const pStats = getPlayerStats();
    if (state.dungeon.step < 3) {
        if (risky) {
            if (Math.random() < 0.65) { const s = 50 * (state.realmIndex + 1); state.stones += s; addLog(`🏛️ Tuzaklı geçitten <strong>+${s} Ruh Taşı</strong> aldın!`, "log-event"); }
            else { state.hp = Math.max(1, state.hp - pStats.maxHp * 0.25); addLog(`💥 Ok tuzağına yakalandın! (-%25 Can)`, "log-danger"); }
        } else { const h = 8 * (state.realmIndex + 1); state.herbs += h; addLog(`🌿 Güvenli koridordan <strong>+${h} Bitki</strong> topladın.`, "log-qi"); }
        state.dungeon.step++; triggerFullRender();
    } else {
        const bossPower = 40 * Math.pow(3.8, state.realmIndex);
        if (pStats.atk + pStats.def >= bossPower) {
            state.scrolls += 1; state.cores += 2; SoundFX.breakthrough();
            addLog(`🏆 <strong>DİYAR MUHAFIZI YENİLDİ!</strong> (+1 Kadim Parşömen, +2 Çekirdek)`, "log-break");
        } else {
            state.hp = Math.max(1, state.hp * 0.4); SoundFX.deviation();
            addLog(`💥 Diyar Muhafızı çok güçlüydü! (Gereken Güç: ~${formatNum(bossPower)})`, "log-danger");
        }
        state.dungeon.active = false; state.dungeon.step = 0;
        state.dungeon.cooldown = Math.round(180 * getCooldownMultiplier());
        triggerFullRender(); updateUI();
    }
}

function getPendingDaoPoints() {
    if (state.realmIndex < 2 && (state.ascensionLevel || 0) === 0) return 0;
    const totalStage = (state.ascensionLevel || 0) * (REALMS.length * SUB_STAGES.length) + state.realmIndex * SUB_STAGES.length + state.subStageIndex;
    return Math.max(0, Math.floor(Math.pow(1.48, totalStage - 21)));
}

function doRebirth() {
    const earnedDao = getPendingDaoPoints();
    if (earnedDao <= 0) return;
    const persist = {
        daoPoints: state.daoPoints + earnedDao,
        daoUpgrades: { ...state.daoUpgrades },
        bloodlines: { ...state.bloodlines },
        rebirthCount: state.rebirthCount + 1,
        heavenlySeals: state.heavenlySeals,
        ascensionLevel: state.ascensionLevel,
        realmIndex: state.throneNodes?.throne_headstart ? 1 : 0,
        spiritRoot: state.spiritRoot,
        spiritRootTier: state.spiritRootTier,
        alchemyFlameIndex: state.alchemyFlameIndex,
        secretElixirs: { ...state.secretElixirs },
        crystals: state.crystals,
        relics: { ...state.relics },
        planets: { ...state.planets },
        constellations: { ...state.constellations },
        divineDecrees: { ...state.divineDecrees },
        throneNodes: { ...state.throneNodes },
        pagodaFloor: state.pagodaFloor,
        abyssFloor: state.abyssFloor,
        voidRiftWave: state.voidRiftWave,
        autoHealEnabled: state.autoHealEnabled,
        soulImprints: { ...state.soulImprints },
        multiverseGates: { ...state.multiverseGates },
        tournamentWins: state.tournamentWins || 0,
        combatBeltAuto: state.combatBeltAuto !== false,
        debateWins: state.debateWins,
        sectWars: { ...state.sectWars },
        achievements: { ...state.achievements },
        activeTitle: state.activeTitle,
        stats: { ...state.stats },
        autoBreakthrough: state.autoBreakthrough
    };
    state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), persist);
    SoundFX.breakthrough();
    addLog(`☯️ <strong>REENKARNASYON TAMAMLANDI!</strong> <strong>+${earnedDao} Dao Kavrayışı</strong> kazandın.`, "log-break");
    triggerFullRender(); updateUI(); saveGame(false);
}

function buyDaoUpgrade(id) {
    const upg = DAO_UPGRADES_DATA.find(u => u.id === id);
    const lvl = state.daoUpgrades[id] || 0;
    if (upg.maxLevel && lvl >= upg.maxLevel) return;
    const cost = Math.floor(upg.baseCost * Math.pow(upg.costScale, lvl));
    if (state.daoPoints >= cost) {
        state.daoPoints -= cost; state.daoUpgrades[id] = lvl + 1;
        SoundFX.upgrade(); addLog(`☯️ Kalıcı Dao Yasası kavrandı: <strong>${upg.name}</strong>`, "log-break");
        triggerFullRender(); updateUI();
    }
}

function triggerRandomEvent() {
    const toast = document.getElementById("random-event-toast");
    if (!toast || toast.style.display === "block" || tribulationState.active) return;
    const ev = RANDOM_EVENTS_POOL[Math.floor(Math.random() * RANDOM_EVENTS_POOL.length)];
    document.getElementById("re-title").textContent = ev.title;
    document.getElementById("re-desc").textContent = ev.desc;
    const actDiv = document.getElementById("re-actions"); actDiv.innerHTML = "";
    ev.choices.forEach(ch => {
        const btn = document.createElement("button"); btn.className = "btn btn-purple"; btn.textContent = ch.label;
        btn.onclick = () => { ch.action(); toast.style.display = "none"; triggerFullRender(); updateUI(); };
        actDiv.appendChild(btn);
    });
    toast.style.display = "block";
    setTimeout(() => { toast.style.display = "none"; }, 25000);
}

const SAVE_KEY = "xianxia_cultivation_save_v14";

function saveGame(manual = false) {
    state.lastSaveTime = Date.now();
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify(state));
        if (manual) addLog("💾 Ruhani ilerlemen yeşim tablete mühürlendi.", "log-qi");
    } catch (e) {}
}

function closeOfflineModal() { document.getElementById("offline-modal").classList.remove("open"); }

function openStatsModal() {
    const pStats = getPlayerStats();
    const qps = getQiPerSecond();
    const crystalRate = getPlanetCrystalRate();
    const s = state.stats || {};
    document.getElementById("stats-modal-content").innerHTML = `
        <div>💠 Toplam Qi Çarpanı: <strong style="color:var(--jade);">x${formatNum(getGlobalQiMultiplier())}</strong></div>
        <div>⚡ Saniyelik Qi Akışı: <strong style="color:var(--jade);">+${formatNum(qps)}/sn</strong></div>
        <div>🌠 İlahi Kristal Hızı: <strong style="color:var(--immortal-cyan);">+${crystalRate.toFixed(2)}/sn</strong></div>
        <div>⚔️ Toplam Savaş Gücü: <strong style="color:var(--gold-bright);">${formatNum(pStats.atk + pStats.def)}</strong></div>
        <div>💥 En Yüksek Kritik Vuruş: <strong style="color:#ff9f9e;">${formatNum(s.maxCritHit || 0)}</strong></div>
        <div>🧘 Toplam Meditasyon: <strong>${s.totalClicks || 0}</strong> | 🗡️ Zafer: <strong>${s.totalKills || 0}</strong></div>
        <div>🛡️ Bastırılan İsyan: <strong>${s.rebellionsCrushed || 0}</strong> | ☯️ Reenkarnasyon: <strong>${state.rebirthCount || 0}</strong></div>
    `;
    document.getElementById("stats-modal").classList.add("open");
}
function closeStatsModal() { document.getElementById("stats-modal").classList.remove("open"); }

function loadGame() {
    const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem("xianxia_cultivation_save_v12") || localStorage.getItem("xianxia_cultivation_save_v11") || localStorage.getItem("xianxia_cultivation_save_v10") || localStorage.getItem("xianxia_cultivation_save_v9");
    if (!raw) {
        addLog("🌌 Ölümsüzlük yolundaki ilk adımını attın. Meditasyon yaparak evrendeki Qi'yi hisset.", "log-qi");
        return;
    }
    try {
        const parsed = JSON.parse(raw);
        state = {
            ...DEFAULT_STATE, ...parsed,
            stats: { ...DEFAULT_STATE.stats, ...(parsed.stats || {}) },
            achievements: { ...(parsed.achievements || {}) },
            secretElixirs: { ...DEFAULT_STATE.secretElixirs, ...(parsed.secretElixirs || {}) },
            techniques: { ...DEFAULT_STATE.techniques, ...(parsed.techniques || {}) },
            meridians: { ...(parsed.meridians || {}) },
            fusions: { ...(parsed.fusions || {}) },
            formations: { ...DEFAULT_STATE.formations, ...(parsed.formations || {}) },
            talismans: { ...DEFAULT_STATE.talismans, ...(parsed.talismans || {}) },
            artifacts: { ...DEFAULT_STATE.artifacts, ...(parsed.artifacts || {}) },
            artifactTiers: { ...DEFAULT_STATE.artifactTiers, ...(parsed.artifactTiers || {}) },
            divineForge: { ...DEFAULT_STATE.divineForge, ...(parsed.divineForge || {}) },
            runes: { ...(parsed.runes || {}) },
            planets: { ...(parsed.planets || {}) },
            constellations: { ...(parsed.constellations || {}) },
            innerWorld: { ...DEFAULT_STATE.innerWorld, ...(parsed.innerWorld || {}), buildings: { ...DEFAULT_STATE.innerWorld.buildings, ...(parsed.innerWorld?.buildings || {}) } },
            divineDecrees: { ...(parsed.divineDecrees || {}) },
            throneNodes: { ...(parsed.throneNodes || {}) },
            relics: { ...(parsed.relics || {}) },
            laws: { ...DEFAULT_STATE.laws, ...(parsed.laws || {}) },
            abode: { ...DEFAULT_STATE.abode, ...(parsed.abode || {}) },
            soulImprints: { ...DEFAULT_STATE.soulImprints, ...(parsed.soulImprints || {}) },
            multiverseGates: { ...(parsed.multiverseGates || {}) },
            cauldronCombos: { ...DEFAULT_STATE.cauldronCombos, ...(parsed.cauldronCombos || {}) },
            discipleBranches: { ...DEFAULT_STATE.discipleBranches, ...(parsed.discipleBranches || {}) },
            sectDiplomacy: { ...(parsed.sectDiplomacy || {}) },
            artifactAwakened: { ...(parsed.artifactAwakened || {}) },
            daoUpgrades: { ...DEFAULT_STATE.daoUpgrades, ...(parsed.daoUpgrades || {}) },
            bloodlines: { ...DEFAULT_STATE.bloodlines, ...(parsed.bloodlines || {}) },
            sectWars: { ...(parsed.sectWars || {}) },
            ownSect: { ...DEFAULT_STATE.ownSect, ...(parsed.ownSect || {}), generals: { ...(parsed.ownSect?.generals || {}) } },
            companion: { ...DEFAULT_STATE.companion, ...(parsed.companion || {}) },
            dungeon: { ...DEFAULT_STATE.dungeon, ...(parsed.dungeon || {}), active: false },
            worldBoss: { ...DEFAULT_STATE.worldBoss, ...(parsed.worldBoss || {}) },
            beast: { ...DEFAULT_STATE.beast, ...(parsed.beast || {}) },
            buffs: { ...DEFAULT_STATE.buffs, ...(parsed.buffs || {}) },
            combat: { ...DEFAULT_STATE.combat, ...(parsed.combat || {}), active: false }
        };

        const now = Date.now();
        const maxOffline = 43200 + (state.laws.law_space || 0) * 7200;
        const offlineSec = Math.min(maxOffline, Math.max(0, (now - (state.lastSaveTime || now)) / 1000));
        if (offlineSec > 30) {
            const offlineQi = getQiPerSecond() * offlineSec;
            const offlineCrystals = getPlanetCrystalRate() * offlineSec;
            if (offlineQi > 0 || offlineCrystals > 0) {
                state.qi += offlineQi;
                state.crystals = (state.crystals || 0) + offlineCrystals;
                const mins = Math.floor(offlineSec / 60);
                document.getElementById("offline-duration-text").textContent = `Tam ${mins} dakika boyunca inzivada kaldın:`;
                document.getElementById("offline-rewards-list").innerHTML = `
                    <div>💠 Biriken Qi: <strong style="color:var(--jade);">+${formatNum(offlineQi)}</strong></div>
                    ${offlineCrystals > 0 ? `<div>🌠 Gezegen Kristalleri: <strong style="color:var(--immortal-cyan);">+${offlineCrystals.toFixed(2)}</strong></div>` : ""}
                `;
                document.getElementById("offline-modal").classList.add("open");
            }
        }
    } catch (e) { console.error("Kayıt okunamadı:", e); }
}

function openSaveModal() {
    document.getElementById("save-code-area").value = btoa(unescape(encodeURIComponent(JSON.stringify(state))));
    document.getElementById("save-modal").classList.add("open");
}
function closeSaveModal() { document.getElementById("save-modal").classList.remove("open"); }
function copySaveCode() { const area = document.getElementById("save-code-area"); area.select(); document.execCommand("copy"); addLog("📋 Kayıt kodu panoya kopyalandı.", "log-qi"); }
function importSaveCode() {
    try {
        const parsed = JSON.parse(decodeURIComponent(escape(atob(document.getElementById("save-code-area").value.trim()))));
        if (typeof parsed.qi === "number" && typeof parsed.realmIndex === "number") {
            localStorage.setItem(SAVE_KEY, JSON.stringify(parsed)); loadGame(); triggerFullRender(); updateUI(); closeSaveModal();
            addLog("📥 Ruhani mühür başarıyla içe aktarıldı!", "log-break");
        }
    } catch (e) { alert("Geçersiz kayıt kodu!"); }
}
function hardReset() {
    if (confirm("Tüm ruhani ilerlemen silinecek. Emin misin?")) {
        localStorage.removeItem(SAVE_KEY); localStorage.removeItem("xianxia_cultivation_save_v12"); localStorage.removeItem("xianxia_cultivation_save_v11"); localStorage.removeItem("xianxia_cultivation_save_v10");
        state = JSON.parse(JSON.stringify(DEFAULT_STATE));
        clearLog(); addLog("🔄 Evren yeniden yaratıldı. Yolculuğuna sıfırdan başlıyorsun.", "log-danger");
        triggerFullRender(); updateUI();
    }
}

function challengeVoidRift() {
    if ((state.voidRiftCooldown || 0) > 0) return;
    const nextWave = (state.voidRiftWave || 0) + 1;
    const reqPower = Math.floor(25000 * Math.pow(1.48, nextWave));
    const pStats = getPlayerStats();
    if (pStats.atk + pStats.def >= reqPower) {
        state.voidRiftWave = nextWave;
        state.voidRiftCooldown = Math.max(5, Math.floor(25 * getCooldownMultiplier()));
        const crystalsGained = Math.max(1, Math.floor(1 + nextWave * 0.6));
        const coresGained = Math.max(2, nextWave * 2);
        state.crystals = (state.crystals || 0) + crystalsGained;
        state.cores += coresGained;
        SoundFX.breakthrough();
        addLog(`🌌 <strong>Kozmik Boyut Yarığı Dalga ${nextWave}</strong> temizlendi! (+${crystalsGained} Kristal, +${coresGained} Çekirdek, Kalıcı +%8 Qi & Güç)`, "log-ascend");
        checkAchievements(); triggerFullRender(); updateUI();
    } else {
        state.hp = Math.max(1, state.hp * 0.55);
        state.voidRiftCooldown = 10;
        SoundFX.deviation();
        addLog(`💥 Boyut Yarığı Dalga ${nextWave} enerjisi seni geri püskürttü! (Önerilen Güç: ~${formatNum(reqPower)})`, "log-danger");
        triggerFullRender(); updateUI();
    }
}

function upgradeSoulImprint(id) {
    if (typeof SOUL_IMPRINTS_DATA === "undefined") return;
    const item = SOUL_IMPRINTS_DATA.find(x => x.id === id);
    if (!item) return;
    if (!state.soulImprints) state.soulImprints = {};
    const lvl = state.soulImprints[id] || 0;
    const cost = Math.floor(item.baseCost * Math.pow(item.costScale, lvl));
    if ((state.crystals || 0) >= cost) {
        state.crystals -= cost;
        state.soulImprints[id] = lvl + 1;
        SoundFX.upgrade();
        addLog(`🔮 <strong>${item.name}</strong> Sv.${lvl + 1} seviyesine kazındı!`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

function toggleAutoHeal() {
    state.autoHealEnabled = !state.autoHealEnabled;
    addLog(`🌿 Akıllı Otomatik İksir Kullanımı: <strong>${state.autoHealEnabled ? "AÇIK" : "KAPALI"}</strong>`, "log-alchemy");
    triggerFullRender(); updateUI();
}


/* =====================================================================
   V14.0 DERİNLEŞTİRME MOTOR FONKSİYONLARI
   ===================================================================== */

function challengeMultiverseGate(gateId) {
    if (typeof MULTIVERSE_GATES_DATA === "undefined") return;
    const gate = MULTIVERSE_GATES_DATA.find(g => g.id === gateId);
    if (!gate || state.multiverseGates?.[gateId]) return;
    const pStats = getPlayerStats();
    const totalPower = pStats.atk + pStats.def;
    if (totalPower >= gate.reqPower) {
        if (!state.multiverseGates) state.multiverseGates = {};
        state.multiverseGates[gateId] = true;
        state.crystals = (state.crystals || 0) + gate.crystalReward;
        SoundFX.breakthrough();
        addLog(`🌌👑 <strong>ÇOKLU EVREN GEÇİDİ AŞILDI: ${gate.name}!</strong> Kalıntı kazanıldı: <strong>${gate.relicName}</strong> (+${gate.crystalReward} Kristal)`, "log-ascend");
        checkAchievements(); triggerFullRender(); updateUI();
    } else {
        state.hp = Math.max(1, state.hp * 0.4);
        SoundFX.deviation();
        addLog(`💥 ${gate.name} boyut baskısı seni geri püskürttü! (Gereken Güç: ~${formatNum(gate.reqPower)})`, "log-danger");
    }
}

function craftBulkPotions(id, countMode) {
    const pot = POTIONS_DATA.find(p => p.id === id);
    if (!pot) return;
    let maxPossible = Infinity;
    for (const [res, amt] of Object.entries(pot.cost)) {
        maxPossible = Math.min(maxPossible, Math.floor((state[res] || 0) / amt));
    }
    const times = countMode === "max" ? Math.min(50, maxPossible) : Math.min(countMode, maxPossible);
    if (times <= 0) return;
    for (let i = 0; i < times; i++) {
        craftPotion(id);
    }
}

function brewCauldronCombo(comboId) {
    if (typeof CAULDRON_COMBOS_DATA === "undefined") return;
    const c = CAULDRON_COMBOS_DATA.find(x => x.id === comboId);
    if (!c || state.herbs < c.herbCost) return;
    if (c.coreCost && state.cores < c.coreCost) return;
    if (c.stoneCost && state.stones < c.stoneCost) return;
    if (c.crystalCost && (state.crystals || 0) < c.crystalCost) return;

    state.herbs -= c.herbCost;
    if (c.coreCost) state.cores -= c.coreCost;
    if (c.stoneCost) state.stones -= c.stoneCost;
    if (c.crystalCost) state.crystals -= c.crystalCost;

    if (!state.cauldronCombos) state.cauldronCombos = {};
    const alchemyBranchBonus = 1 + ((state.discipleBranches?.alchemy_branch || 0) * 0.06);
    const dur = Math.round(180 * alchemyBranchBonus);
    state.cauldronCombos[comboId] = (state.cauldronCombos[comboId] || 0) + dur;

    if (comboId === "combo_blazing_blood") state.swordIntent = Math.min(100, (state.swordIntent || 0) + 20);
    if (comboId === "combo_emerald_dew") { state.hp = getPlayerStats().maxHp; state.poisonTimer = 0; }
    if (comboId === "combo_void_star_pill") state.buffs.breakthroughBonus += 20;

    SoundFX.breakthrough();
    addLog(`⚗️🔥 <strong>USTA SİMYA SİNERJİSİ: ${c.name}!</strong> (${dur} sn aktif)`, "log-ascend");
    triggerFullRender(); updateUI();
}

function toggleCombatBeltAuto() {
    state.combatBeltAuto = !(state.combatBeltAuto !== false);
    addLog(`🎒 Otomatik Savaş İksiri Kemeri: <strong>${state.combatBeltAuto ? "AÇIK" : "KAPALI"}</strong>`, "log-alchemy");
    triggerFullRender();
}

function assignDiscipleBranch(branchId) {
    if (!state.ownSect.founded) return;
    if (!state.discipleBranches) state.discipleBranches = { sword_branch: 0, alchemy_branch: 0, array_branch: 0 };
    const assignedTotal = Object.values(state.discipleBranches).reduce((a, b) => a + b, 0);
    if (assignedTotal >= (state.ownSect.disciples || 1)) return;
    state.discipleBranches[branchId] = (state.discipleBranches[branchId] || 0) + 1;
    SoundFX.upgrade();
    addLog(`🎓 Bir tarikat öğrencisi uzmanlık dalına atandı!`, "log-qi");
    triggerFullRender(); updateUI();
}

function spyRivalSect(sectId) {
    if (!state.ownSect.founded || typeof SECT_DIPLOMACY_DATA === "undefined") return;
    const dip = SECT_DIPLOMACY_DATA.find(x => x.id === sectId);
    if (!dip || state.stones < dip.spyCost) return;
    state.stones -= dip.spyCost;
    if (!state.sectDiplomacy) state.sectDiplomacy = {};
    if (!state.sectDiplomacy[sectId]) state.sectDiplomacy[sectId] = { intel: 0, allied: false };
    state.sectDiplomacy[sectId].intel = Math.min(100, (state.sectDiplomacy[sectId].intel || 0) + 35);
    const stolenScroll = Math.random() < 0.35 ? 1 : 0;
    if (stolenScroll) state.scrolls += 1;
    SoundFX.upgrade();
    addLog(`🕵️ <strong>${dip.name}</strong> içine casus sızdırıldı! İstihbarat: %${state.sectDiplomacy[sectId].intel}${stolenScroll ? " (+1 Çalıntı Parşömen!)" : ""}`, "log-event");
    triggerFullRender(); updateUI();
}

function formSectAlliance(sectId) {
    if (!state.ownSect.founded || typeof SECT_DIPLOMACY_DATA === "undefined") return;
    const dip = SECT_DIPLOMACY_DATA.find(x => x.id === sectId);
    if (!dip || state.stones < dip.allianceCost) return;
    if (!state.sectDiplomacy) state.sectDiplomacy = {};
    const cur = state.sectDiplomacy[sectId] || { intel: 0, allied: false };
    if (cur.allied || cur.intel < 70) return;
    state.stones -= dip.allianceCost;
    cur.allied = true;
    state.sectDiplomacy[sectId] = cur;
    SoundFX.breakthrough();
    addLog(`🤝👑 <strong>BÜYÜK İTTİFAK KURULDU: ${dip.name}!</strong> (${dip.bonusText})`, "log-ascend");
    triggerFullRender(); updateUI();
}

function enterGrandTournament() {
    if (!state.ownSect.founded || (state.tournamentCooldown || 0) > 0) return;
    const wins = state.tournamentWins || 0;
    const reqPower = Math.floor(15000 * Math.pow(2.2, wins));
    const pStats = getPlayerStats();
    const swordBranchBonus = 1 + ((state.discipleBranches?.sword_branch || 0) * 0.08);
    const totalPower = (pStats.atk + pStats.def) * swordBranchBonus;
    state.tournamentCooldown = Math.round(300 * getCooldownMultiplier());

    if (totalPower >= reqPower) {
        state.tournamentWins = wins + 1;
        const gainedCrystals = 3 + wins * 2;
        state.scrolls += 1;
        state.crystals = (state.crystals || 0) + gainedCrystals;
        SoundFX.breakthrough();
        addLog(`🏆👑 <strong>BÜYÜK KITA TURNUVASI ŞAMPİYONU (#${state.tournamentWins})!</strong> (+1 Parşömen, +${gainedCrystals} Kristal)`, "log-ascend");
    } else {
        state.hp = Math.max(1, state.hp * 0.45);
        SoundFX.deviation();
        addLog(`💥 Büyük Kıta Turnuvası yarı finalinde elendin! (Gereken Güç: ~${formatNum(reqPower)})`, "log-danger");
    }
    triggerFullRender(); updateUI();
}

function awakenArtifactSoul(artId) {
    if (typeof ARTIFACT_AWAKENINGS_DATA === "undefined") return;
    const awk = ARTIFACT_AWAKENINGS_DATA.find(x => x.id === artId);
    if (!awk || state.artifactAwakened?.[artId]) return;
    if ((state.artifactTiers?.[artId] || 0) < awk.reqTier) return;
    if (state.cores >= awk.coreCost && (state.crystals || 0) >= awk.crystalCost) {
        state.cores -= awk.coreCost;
        state.crystals -= awk.crystalCost;
        if (!state.artifactAwakened) state.artifactAwakened = {};
        state.artifactAwakened[artId] = true;
        SoundFX.breakthrough();
        addLog(`✨🏺 <strong>ESER RUHU UYANDI: ${awk.awakenedName}!</strong> (${awk.bonusText})`, "log-ascend");
        triggerFullRender(); updateUI();
    }
}

/* =====================================================================
   ARAYÜZ OLUŞTURMA (RENDER), MOBİL NAVİGASYON & ANA DÖNGÜ (V11.0)
   ===================================================================== */

let activeTabId = "techniques";
let activeMobileGroup = "cultivation";

function addLog(message, className = "") {
    const logEl = document.getElementById("event-log");
    if (!logEl) return;
    const timeStr = new Date().toTimeString().slice(0, 5);
    const entry = document.createElement("div");
    entry.className = `log-entry ${className}`;
    entry.innerHTML = `<span class="log-time">[${timeStr}]</span>${message}`;
    logEl.prepend(entry);
    if (logEl.children.length > 75) logEl.removeChild(logEl.lastChild);
}

function clearLog() { const el = document.getElementById("event-log"); if (el) el.innerHTML = ""; }

function selectMobileCategory(group, btnEl) {
    activeMobileGroup = group;
    document.querySelectorAll(".mob-nav-btn").forEach(b => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");

    const allTabs = Array.from(document.querySelectorAll("#sub-tabs-bar .tab-btn"));
    let firstMatchingTab = null;
    allTabs.forEach(t => {
        const match = t.dataset.group === group;
        t.classList.toggle("mob-hidden", !match);
        if (match && !firstMatchingTab) firstMatchingTab = t;
    });

    const currentBtn = allTabs.find(t => t.dataset.tab === activeTabId);
    if ((!currentBtn || currentBtn.dataset.group !== group) && firstMatchingTab) {
        switchTab(firstMatchingTab.dataset.tab, firstMatchingTab);
    }
}

function switchTab(tabId, btnEl) {
    activeTabId = tabId;
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    const target = document.getElementById("tab-" + tabId);
    if (target) target.classList.add("active");
    renderActiveTab();
}

function getCurrencyLabel(curr) {
    return { qi: "Qi", stones: "Taş", herbs: "Bitki", cores: "Çekirdek", scrolls: "Parşömen", crystals: "Kristal" }[curr] || curr;
}

function renderTechniques() {
    const el = document.getElementById("techniques-list");
    if (!el || typeof TECHNIQUES_DATA === "undefined") return;
    el.innerHTML = TECHNIQUES_DATA.map(t => {
        const lvl = state.techniques[t.id] || 0;
        const bulk = calcBulkPurchase(t.baseCost, t.costScale, lvl, state[t.currency], currentBuyMult);
        return `
            <div class="card">
                <div class="card-info"><h4>${t.name} <span class="lvl-tag">Sv. ${lvl}</span></h4><p>${t.desc}</p><div class="card-effect">${t.effectText(lvl)}</div></div>
                <button type="button" class="btn btn-action" ${bulk.canBuy ? "" : "disabled"} onclick="buyTechnique('${t.id}')">+${bulk.count} Geliştir<br>(${formatNum(bulk.totalCost)} ${getCurrencyLabel(t.currency)})</button>
            </div>`;
    }).join("");
}

function renderMeridians() {
    const rootPanel = document.getElementById("spirit-root-panel");
    const gridEl = document.getElementById("meridians-grid");
    const fusionEl = document.getElementById("fusion-list");
    if (!gridEl || !fusionEl || typeof MERIDIAN_POINTS === "undefined") return;

    if (rootPanel && typeof SPIRIT_ROOTS !== "undefined") {
        const root = getCurrentRoot();
        const rTier = state.spiritRootTier || 0;
        const nextTier = ROOT_TIERS[rTier + 1];
        const tierStoneCost = 1500 * Math.pow(4, rTier);
        const tierCoreCost = 5 * Math.pow(3, rTier);

        const mutationsHtml = (typeof ROOT_MUTATIONS !== "undefined") ? ROOT_MUTATIONS.map(m => {
            const isCurrent = state.spiritRoot === m.id;
            const canMutate = !isCurrent && rTier >= m.reqRootTier && state.cores >= m.coreCost && (state.crystals || 0) >= m.crystalCost;
            return `
                <div class="card" style="border-color: ${isCurrent ? 'var(--jade)' : 'var(--purple)'}; padding: 8px 10px;">
                    <div class="card-info">
                        <h4>${m.name} ${isCurrent ? '<span class="lvl-tag">AKTİF</span>' : `<span class="tier-tag">Gereken: ${ROOT_TIERS[m.reqRootTier]} Kök</span>`}</h4>
                        <p>${m.desc}</p>
                    </div>
                    <button type="button" class="btn btn-purple" ${canMutate ? "" : "disabled"} onclick="mutateSpiritRoot('${m.id}')">
                        ${isCurrent ? "Aktif" : `🧬 Mutasyon (${m.coreCost} Çekirdek + ${m.crystalCost} Kristal)`}
                    </button>
                </div>`;
        }).join("") : "";

        rootPanel.innerHTML = `
            <div class="card" style="border-color: var(--gold);">
                <div class="card-info">
                    <h4>${root.name} <span class="lvl-tag">${ROOT_TIERS[rTier]} Kademe (x${getRootTierMult().toFixed(2)})</span></h4>
                    <p>${root.synergyDesc} | Kök kademesini yükselterek element çarpanlarını katla.</p>
                </div>
                <div style="display:flex; flex-direction:column; gap:4px;">
                    ${nextTier ? `<button type="button" class="btn btn-cyan" ${(state.stones >= tierStoneCost && state.cores >= tierCoreCost) ? "" : "disabled"} onclick="upgradeSpiritRootTier()">🌟 ${nextTier} Kademesine Evrimleştir<br>(${formatNum(tierStoneCost)} Taş + ${tierCoreCost} Çekirdek)</button>` : `<span class="lvl-tag">ZİRVE KÖK</span>`}
                    ${!root.mutant ? `<button type="button" class="btn btn-gold" ${state.stones >= 250 ? "" : "disabled"} onclick="rerollSpiritRoot()">🔄 Kökü Arındır (250 Taş)</button>` : ""}
                </div>
            </div>
            ${mutationsHtml}`;
    }

    gridEl.innerHTML = MERIDIAN_POINTS.map(pt => {
        const opened = !!state.meridians[pt.id];
        const canOpen = !opened && (state[pt.currency] || 0) >= pt.cost;
        return `
            <div class="acupoint-card ${opened ? "opened" : ""}">
                <div><div style="font-weight:700; color:${opened ? "var(--jade)" : "var(--gold)"}; font-size:0.82rem;">${opened ? "✅" : "⭕"} ${pt.name}</div>
                <div style="font-size:0.72rem; color:var(--text-muted); margin:2px 0;">${pt.desc}</div><div style="font-size:0.73rem; color:var(--qi-blue);">${pt.bonusText}</div></div>
                <button type="button" class="btn ${opened ? "btn-small" : "btn-action"}" ${canOpen ? "" : "disabled"} onclick="openMeridian('${pt.id}')">${opened ? "Açık" : `Aç (${formatNum(pt.cost)} ${getCurrencyLabel(pt.currency)})`}</button>
            </div>`;
    }).join("");

    if (typeof FUSION_ARTS === "undefined") return;
    fusionEl.innerHTML = FUSION_ARTS.map(f => {
        const learned = !!state.fusions[f.id];
        const canFuse = !learned && (state.techniques[f.reqTech1.id] || 0) >= f.reqTech1.lvl && (state.techniques[f.reqTech2.id] || 0) >= f.reqTech2.lvl && state.scrolls >= f.scrollCost;
        return `
            <div class="card">
                <div class="card-info"><h4>${f.name} ${learned ? '<span class="lvl-tag">KAVRANDI</span>' : ''}</h4><p>${f.desc}</p><div class="card-effect">${f.bonusText} | Gereken: ${f.scrollCost} Parşömen</div></div>
                <button type="button" class="btn btn-purple" ${canFuse ? "" : "disabled"} onclick="synthesizeArt('${f.id}')">${learned ? "Aktif" : "🔮 Sentezle"}</button>
            </div>`;
    }).join("");
}

function renderAbode() {
    const container = document.getElementById("tab-abode");
    if (!container) return;
    const vLvl = state.abode.veinLevel || 0;
    const vCost = Math.floor(80 * Math.pow(1.65, vLvl));
    const plots = state.abode.gardenPlots || 1;
    const pCost = 120 * plots;
    const ready = state.abode.gardenReady;
    const timer = Math.ceil(state.abode.gardenTimer || 0);
    const expectedYield = plots * 4 + (state.laws.law_life || 0) * 2;
    const iwCreated = state.innerWorld.created;
    const dil = state.innerWorld.timeDilation || 1;
    const dilCost = dil * 3;

    const ecoHtml = (iwCreated && typeof INNER_WORLD_BUILDINGS !== "undefined") ? `
        <div class="feature-banner" style="border-color: var(--jade); margin-top: 4px;">
            <h4 style="color: var(--jade);">🌱 Dantian İç Dünya Ekosistem Yapıları</h4>
            <p>İç dünyana ruhani tesisler kurarak pasif Çekirdek, Katkı ve Kristal üret.</p>
        </div>
        ${INNER_WORLD_BUILDINGS.map(b => {
            const bLvl = state.innerWorld.buildings?.[b.id] || 0;
            const bCost = Math.floor(b.baseCost * Math.pow(b.costScale, bLvl));
            return `
                <div class="card" style="border-color: var(--jade);">
                    <div class="card-info">
                        <h4>${b.name} <span class="lvl-tag">Sv. ${bLvl}</span></h4>
                        <p>${b.desc}</p>
                        <div class="card-effect">${b.effectText(bLvl)}</div>
                    </div>
                    <button type="button" class="btn btn-action" ${(state[b.currency] || 0) >= bCost ? "" : "disabled"} onclick="buildInnerWorldFacility('${b.id}')">İnşa Et (${bCost} Kristal)</button>
                </div>`;
        }).join("")}
    ` : "";

    const formationsHtml = (typeof FORMATIONS_DATA !== "undefined") ? FORMATIONS_DATA.map(f => {
        const lvl = state.formations[f.id] || 0;
        const cost = Math.floor(f.baseCost * Math.pow(f.costScale, lvl));
        return `
            <div class="card">
                <div class="card-info"><h4>${f.name} <span class="lvl-tag">Sv. ${lvl}</span></h4><p>${f.desc}</p><div class="card-effect">${f.effectText(lvl)}</div></div>
                <button type="button" class="btn btn-purple" ${(state[f.currency] || 0) >= cost ? "" : "disabled"} onclick="upgradeFormation('${f.id}')">Formasyon Kur (${formatNum(cost)} ${getCurrencyLabel(f.currency)})</button>
            </div>`;
    }).join("") : "";

    container.innerHTML = `
        <div class="feature-banner">
            <h3 style="color: var(--gold-bright);">🏔️ Ölümsüz Mağara Malikânesi & İç Dünya</h3>
            <p>Ruhani damarlarını besle, bitki yetiştir ve Dantian içinde zamanı hızlandıran İç Dünya yarat.</p>
        </div>
        <div class="card" style="border-color: var(--immortal-cyan);">
            <div class="card-info">
                <h4>🪐 Dantian İç Dünyası ${iwCreated ? `<span class="lvl-tag">Zaman Akışı: ${dil}x</span>` : ""}</h4>
                <p>${iwCreated ? "İç dünyandaki zaman hızlandırma alanı pasif Qi üretimini, bahçe büyümesini ve ekosistem tesislerini hızlandırır." : "Dantian merkezinde kendi evrenini yaratarak zaman akışını 2x hızlandır (500 Taş + 5 Çekirdek)."}</p>
            </div>
            ${!iwCreated ? `
                <button type="button" class="btn btn-cyan" ${(state.stones >= 500 && state.cores >= 5) ? "" : "disabled"} onclick="createInnerWorld()">🪐 İç Dünya Yarat</button>
            ` : (dil < 10 ? `
                <button type="button" class="btn btn-cyan" ${(state.crystals || 0) >= dilCost ? "" : "disabled"} onclick="upgradeTimeDilation()">⏳ Zamanı Hızlandır (${dil + 1}x)<br>(${dilCost} Kristal)</button>
            ` : `<span class="lvl-tag">MAKSİMUM (10x)</span>`)}
        </div>
        ${ecoHtml}
        <div class="card">
            <div class="card-info">
                <h4>💎 Yeraltı Ruhani Damarı <span class="lvl-tag">Sv. ${vLvl}</span></h4>
                <p>Mağaranın altındaki Qi damarlarını besleyerek tüm Qi kazanımlarına kalıcı çarpan ekler.</p>
                <div class="card-effect">Mevcut Bonus: Tüm Qi Kazancı x${(1 + vLvl * 0.30).toFixed(2)}</div>
            </div>
            <button type="button" class="btn btn-action" ${state.stones >= vCost ? "" : "disabled"} onclick="upgradeSpiritVein()">Geliştir (${formatNum(vCost)} Taş)</button>
        </div>
        <div class="card">
            <div class="card-info">
                <h4>🌿 Ruhani Bitki Bahçesi (${plots} / 6 Tarla)</h4>
                <p>Her döngüde otomatik olarak <strong>+${expectedYield} Ruhani Bitki</strong> yetişir.</p>
                <div class="card-effect" style="color: var(--jade);">${ready ? "✨ Bitkiler olgunlaştı! Hasada hazır." : `⏳ Büyüme Süresi: ${timer} saniye`}</div>
            </div>
            <div style="display:flex; flex-direction:column; gap:5px;">
                <button type="button" class="btn btn-gold" ${ready ? "" : "disabled"} onclick="harvestGarden()">🌿 Hasat Et (+${expectedYield})</button>
                ${plots < 6 ? `<button type="button" class="btn btn-small" ${state.stones >= pCost ? "" : "disabled"} onclick="unlockGardenPlot()">+1 Tarla Aç (${formatNum(pCost)} Taş)</button>` : ""}
            </div>
        </div>
        ${formationsHtml}
    `;
}

function renderAlchemy() {
    const container = document.getElementById("tab-alchemy");
    if (!container || typeof POTIONS_DATA === "undefined") return;

    const flameIdx = state.alchemyFlameIndex || 0;
    const flame = SPIRIT_FLAMES[flameIdx] || SPIRIT_FLAMES[0];
    const nextFlame = SPIRIT_FLAMES[flameIdx + 1];
    const heat = state.cauldronHeat || 50;
    const hasDecree = !!state.divineDecrees?.decree_alchemy;
    const qualityLabel = hasDecree ? "🌠 İlahi Mühür Aktif: Daima %165 Göksel Damarlı" : ((heat >= 45 && heat <= 65) ? "✨ İdeal Isı (%165 Göksel Damarlı İksir)" : ((heat >= 30 && heat <= 80) ? "Orta-Yüksek Isı (%125)" : "Dengeli Olmayan Isı (%100)"));

    const cauldronHtml = `
        <div class="card" style="border-color: #ff7675; flex-direction: column; align-items: stretch;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:6px;">
                <div>
                    <h4 style="color:#ff9f9e;">🔥 Simya Kazanı & Ruhani Ateş: ${flame.name} (x${flame.mult.toFixed(2)})</h4>
                    <p style="font-size:0.74rem; color:var(--text-muted);">Kazan ısısını <strong>45 - 65</strong> aralığında tutarak <strong>Göksel Damarlı (Pill Vein)</strong> iksirler damıt!</p>
                </div>
                ${nextFlame ? `<button type="button" class="btn btn-crimson" ${state.stones >= nextFlame.cost ? "" : "disabled"} onclick="upgradeAlchemyFlame()">🔥 Ateşi Yükselt (${formatNum(nextFlame.cost)} Taş)</button>` : `<span class="lvl-tag">ZİRVE ATEŞ</span>`}
            </div>
            <div style="margin-top:8px;">
                <div class="bar-header"><span>Kazan Sıcaklığı: ${heat}° — ${qualityLabel}</span></div>
                <div class="bar-track" style="margin-bottom:6px;"><div class="bar-fill bar-heat" style="width: ${heat}%;"></div></div>
                <div style="display:flex; gap:6px; justify-content:center;">
                    <button type="button" class="btn btn-small" onclick="adjustCauldronHeat(-12)">❄️ Ateşi Kıs (-12°)</button>
                    <button type="button" class="btn btn-small" onclick="adjustCauldronHeat(12)">🔥 Alevi Harla (+12°)</button>
                </div>
            </div>
        </div>
    `;

    const potionsHtml = POTIONS_DATA.map(p => {
        const costParts = Object.entries(p.cost).map(([res, amt]) => `${formatNum(amt)} ${getCurrencyLabel(res)}`);
        const canCraft = Object.entries(p.cost).every(([res, amt]) => (state[res] || 0) >= amt);
        return `
            <div class="card">
                <div class="card-info"><h4>${p.name}</h4><p>${p.desc}</p><div class="card-effect" style="color: #d29bfd;">Gereken: ${costParts.join(" + ")}</div></div>
                <button type="button" class="btn btn-gold" ${canCraft ? "" : "disabled"} onclick="craftPotion('${p.id}')">⚗️ Damıt</button>
            </div>`;
    }).join("");

    const talismansHtml = (typeof TALISMANS_DATA !== "undefined") ? TALISMANS_DATA.map(t => {
        const count = state.talismans[t.id] || 0;
        const costParts = Object.entries(t.cost).map(([res, amt]) => `${formatNum(amt)} ${getCurrencyLabel(res)}`);
        const canCraft = Object.entries(t.cost).every(([res, amt]) => (state[res] || 0) >= amt);
        return `
            <div class="card">
                <div class="card-info"><h4>${t.name} <span class="lvl-tag">Stok: ${count}</span></h4><p>${t.desc}</p><div class="card-effect" style="color: var(--qi-blue);">Malzeme: ${costParts.join(" + ")}</div></div>
                <div style="display:flex; flex-direction:column; gap:4px;">
                    <button type="button" class="btn btn-action" ${canCraft ? "" : "disabled"} onclick="craftTalisman('${t.id}')">📜 Çiz</button>
                    ${t.id === 'ward_talisman' ? `<button type="button" class="btn btn-purple" ${(count > 0 && !state.wardActive) ? "" : "disabled"} onclick="activateWardTalisman()">${state.wardActive ? "Bariyer Aktif" : "🛡️ Kuşan"}</button>` : ""}
                </div>
            </div>`;
    }).join("") : "";

    container.innerHTML = cauldronHtml + potionsHtml + `<div class="feature-banner" style="padding:7px; margin-top:4px;"><h4 style="color:var(--qi-blue);">📜 Savaş & Göksel Sınav Tılsımları</h4></div>` + talismansHtml;
}

function renderZones() {
    const el = document.getElementById("zone-selector");
    if (!el || typeof ZONES_DATA === "undefined") return;
    el.innerHTML = ZONES_DATA.map((z, idx) => {
        const unlocked = state.realmIndex >= z.reqRealm && (state.ascensionLevel || 0) >= z.reqAscend;
        return `<button type="button" class="zone-btn ${state.combat.zoneIndex === idx ? "active" : ""}" ${unlocked ? "" : "disabled"} onclick="selectZone(${idx})">${unlocked ? z.name : `🔒 ${z.name}`}</button>`;
    }).join("");
}

function renderWorldBoss() {
    const el = document.getElementById("world-boss-panel");
    if (!el) return;
    const wb = state.worldBoss;
    const cd = Math.ceil(wb.cooldown || 0);
    el.innerHTML = `
        <h4 style="color: #ff7675; margin-bottom: 4px;">👹 Kıtasal Dünya Boss'u: Kaos İblis Kralı (Sv. ${wb.level})</h4>
        <div class="bar-header"><span>Boss Yaşam Özü</span><span>${formatNum(Math.max(0, wb.hp))} / ${formatNum(wb.maxHp)}</span></div>
        <div class="bar-track" style="margin-bottom: 7px;"><div class="bar-fill bar-boss" style="width: ${Math.max(0, (wb.hp / wb.maxHp) * 100)}%;"></div></div>
        <button type="button" class="btn btn-crimson" ${cd > 0 ? "disabled" : ""} onclick="attackWorldBoss()">
            ${cd > 0 ? `⏳ Saldırı Hazırlanıyor (${cd} sn)` : "⚔️ İblis Kralına Saldır (3.5x Hasar)"}
        </button>
    `;
}

function renderDungeon() {
    const dPanel = document.getElementById("dungeon-panel");
    if (!dPanel) return;
    const nextAbyss = (state.abyssFloor || 0) + 1;
    const reqAbyssPower = Math.floor(500 * Math.pow(1.42, nextAbyss));

    const abyssHtml = `
        <div style="border-top: 1px solid rgba(255,255,255,0.08); margin-top: 10px; padding-top: 9px;">
            <h4 style="color: var(--immortal-cyan); margin-bottom: 4px;">🕳️ Sonsuz Uçurum Zindanı (Derinlik: Kat ${state.abyssFloor || 0})</h4>
            <p style="margin-bottom: 7px;">Her katta Canavar Çekirdeği, her 5 katta bir Kadim Parşömen + İlahi Kristal düşürür!</p>
            <button type="button" class="btn btn-cyan" onclick="challengeEndlessAbyss()">⚔️ Uçurum Kat ${nextAbyss}'e İn (Önerilen Güç: ~${formatNum(reqAbyssPower)})</button>
        </div>
    `;

    if (state.dungeon.active) {
        const stepTitle = state.dungeon.step < 3 ? `Mezar Koridoru — Kat ${state.dungeon.step} / 3` : `⚠️ SON ODA: Diyar Muhafızı!`;
        dPanel.innerHTML = `
            <h4 style="color: var(--purple); margin-bottom: 4px;">🏛️ ${stepTitle}</h4>
            <div style="display:flex; gap:8px; justify-content:center; flex-wrap:wrap; margin-top:8px;">
                ${state.dungeon.step < 3 ? `
                    <button type="button" class="btn btn-purple" onclick="chooseDungeonPath(true)">⚠️ Sol Tünel (Riskli / Taş)</button>
                    <button type="button" class="btn btn-action" onclick="chooseDungeonPath(false)">🌿 Sağ Tünel (Güvenli / Bitki)</button>
                ` : `<button type="button" class="btn btn-gold" onclick="chooseDungeonPath(true)">⚔️ Diyar Muhafızı ile Savaş</button>`}
            </div>
            ${abyssHtml}`;
    } else {
        const cd = Math.ceil(state.dungeon.cooldown);
        dPanel.innerHTML = `
            <h4 style="color: var(--purple); margin-bottom: 4px;">🏛️ Gizli Diyar: Kadim Ölümsüz Mezarı</h4>
            <p style="margin-bottom: 7px;">Zindanı tamamlayarak teknik sentezinde kullanılan nadir <strong>Kadim Parşömenler</strong> kazan.</p>
            <button type="button" class="btn btn-purple" ${cd > 0 ? "disabled" : ""} onclick="enterDungeon()">${cd > 0 ? `⏳ Mühür Yenileniyor (${cd} sn)` : "🏛️ Gizli Diyara Gir"}</button>
            ${abyssHtml}`;
    }
}

function renderArtifacts() {
    const container = document.getElementById("tab-artifacts");
    if (!container || typeof ARTIFACTS_DATA === "undefined") return;

    const baseArtifactsHtml = ARTIFACTS_DATA.map(a => {
        const lvl = state.artifacts[a.id] || 0;
        const tier = state.artifactTiers[a.id] || 0;
        const bulk = calcBulkPurchase(a.baseCost, a.costScale, lvl, state[a.currency], currentBuyMult);
        const reqEvolveLvl = (tier + 1) * 10;
        const evolveCoreCost = (tier + 1) * 3;
        const canEvolve = lvl >= reqEvolveLvl && state.cores >= evolveCoreCost && tier < ARTIFACT_TIERS.length - 1;
        return `
            <div class="card">
                <div class="card-info"><h4>${a.name} <span class="lvl-tag">Sv. ${lvl}</span> <span class="tier-tag">${ARTIFACT_TIERS[tier]}</span></h4><p>${a.desc}</p><div class="card-effect">${a.effectText(lvl, tier)}</div></div>
                <div style="display:flex; flex-direction:column; gap:4px;">
                    <button type="button" class="btn btn-action" ${bulk.canBuy ? "" : "disabled"} onclick="buyArtifact('${a.id}')">+${bulk.count} Arındır (${formatNum(bulk.totalCost)} ${getCurrencyLabel(a.currency)})</button>
                    ${tier < ARTIFACT_TIERS.length - 1 ? `<button type="button" class="btn btn-purple" ${canEvolve ? "" : "disabled"} onclick="evolveArtifact('${a.id}')">✨ Aşıla (Sv.${reqEvolveLvl} + ${evolveCoreCost} Çekirdek)</button>` : ""}
                </div>
            </div>`;
    }).join("");

    const forgeHtml = (typeof DIVINE_FORGE_ITEMS !== "undefined") ? DIVINE_FORGE_ITEMS.map(item => {
        const lvl = state.divineForge[item.id] || 0;
        const cost = Math.floor(item.baseCost * Math.pow(item.costScale, lvl));
        return `
            <div class="card" style="border-color: var(--immortal-cyan);">
                <div class="card-info"><h4>${item.name} <span class="lvl-tag">Sv. ${lvl}</span></h4><p>${item.desc}</p><div class="card-effect" style="color:var(--immortal-cyan);">${item.effectText(lvl)}</div></div>
                <button type="button" class="btn btn-cyan" ${(state[item.currency] || 0) >= cost ? "" : "disabled"} onclick="forgeDivineItem('${item.id}')">🔨 Döv (${cost} Kristal)</button>
            </div>`;
    }).join("") : "";

    const runesHtml = (typeof RUNES_DATA !== "undefined") ? RUNES_DATA.map(r => {
        const carved = !!state.runes[r.id];
        return `
            <div class="card">
                <div class="card-info"><h4>${r.name} ${carved ? '<span class="lvl-tag">İŞLENDİ</span>' : ''}</h4><p>${r.desc}</p><div class="card-effect">${r.bonusText}</div></div>
                <button type="button" class="btn btn-purple" ${(!carved && (state[r.currency] || 0) >= r.cost) ? "" : "disabled"} onclick="carveRune('${r.id}')">${carved ? "Aktif" : `İşle (${r.cost} ${getCurrencyLabel(r.currency)})`}</button>
            </div>`;
    }).join("") : "";

    container.innerHTML = `
        <div class="buy-mult-bar">
            <span>Toplu Arındırma:</span>
            <button type="button" class="mult-btn ${currentBuyMult === 1 ? 'active' : ''}" onclick="setBuyMult(1, this)">x1</button>
            <button type="button" class="mult-btn ${currentBuyMult === 10 ? 'active' : ''}" onclick="setBuyMult(10, this)">x10</button>
            <button type="button" class="mult-btn ${currentBuyMult === 'max' ? 'active' : ''}" onclick="setBuyMult('max', this)">Max</button>
        </div>
        ${baseArtifactsHtml}
        <div class="feature-banner" style="padding:7px; margin-top:4px; border-color:var(--immortal-cyan);"><h4 style="color:var(--immortal-cyan);">🔨 İlahi Demirci Ocağı & Eser Rünleri</h4></div>
        ${forgeHtml}
        ${runesHtml}
    `;
}

function renderCosmos() {
    const container = document.getElementById("tab-cosmos");
    if (!container || typeof PLANETS_DATA === "undefined") return;
    const nextFloor = (state.pagodaFloor || 0) + 1;
    const reqPagodaPower = Math.floor(60 * Math.pow(1.24, nextFloor));

    container.innerHTML = `
        <div class="feature-banner" style="border-color: var(--gold);">
            <h3 style="color: var(--gold-bright);">🗼 Dao Aydınlanma Kulesi (Kat: ${state.pagodaFloor || 0} / 100)</h3>
            <p style="margin: 4px 0;">Aşılan her kat tüm Qi ve savaş istatistiklerini <strong>+%5</strong> artırır (Mevcut: <strong>+%${(state.pagodaFloor || 0) * 5}</strong>). Her 5 katta bir +1 Kadim Parşömen kazanırsın!</p>
            ${state.pagodaFloor < 100 ? `
                <button type="button" class="btn btn-gold" onclick="climbPagoda(false)">⚔️ Kat ${nextFloor} Muhafızına Meydan Oku (Önerilen Güç: ~${formatNum(reqPagodaPower)})</button>
            ` : `<span class="lvl-tag">100. KAT TAMAMLANDI!</span>`}
        </div>
        <div class="feature-banner" style="border-color: var(--immortal-cyan); margin-top: 4px;">
            <h3 style="color: var(--immortal-cyan);">🚀 Yıldız Denizi Keşfi & Gezegen Fethi</h3>
            <p>Kozmik geminle yıldızları fethedip kalıcı saniyelik <strong>İlahi Kristal</strong> üretimi kur (Mevcut: +${getPlanetCrystalRate().toFixed(2)} Kristal/sn).</p>
        </div>
        ${PLANETS_DATA.map(p => {
            const conquered = !!state.planets[p.id];
            return `
                <div class="card" style="border-color: ${conquered ? 'var(--jade)' : 'rgba(255,255,255,0.08)'};">
                    <div class="card-info">
                        <h4>${p.name} ${conquered ? '<span class="lvl-tag">FETHEDİLDİ</span>' : ''}</h4>
                        <p>${p.desc}</p>
                        <div class="card-effect" style="color:var(--immortal-cyan);">Gereken Savaş Gücü: ~${formatNum(p.reqPower)} | +${p.crystalRate} Kristal/sn</div>
                    </div>
                    <button type="button" class="btn btn-cyan" ${conquered ? "disabled" : ""} onclick="conquerPlanet('${p.id}')">${conquered ? "Bağlı" : "🚀 Sefer Düzenle"}</button>
                </div>`;
        }).join("")}
    `;
}

function renderStars() {
    const container = document.getElementById("tab-stars");
    if (!container || typeof CONSTELLATIONS_DATA === "undefined") return;
    container.innerHTML = `
        <div class="feature-banner" style="border-color: var(--immortal-cyan);">
            <h3 style="color: var(--immortal-cyan);">🌠 Kadim Yıldız Haritası & Takımyıldızlar</h3>
            <p>İlahi Kristallerini kullanarak gökyüzündeki kadim takımyıldızları uyandır. Uyandırılan takımyıldızlar <strong>Reenkarnasyon sonrası bile kalıcıdır!</strong></p>
        </div>
        ${CONSTELLATIONS_DATA.map(c => {
            const awake = !!state.constellations[c.id];
            return `
                <div class="card" style="border-color: ${awake ? 'var(--immortal-cyan)' : 'rgba(255,255,255,0.08)'};">
                    <div class="card-info">
                        <h4>${c.name} ${awake ? '<span class="lvl-tag">UYANDI</span>' : ''}</h4>
                        <p>${c.desc}</p>
                        <div class="card-effect" style="color:var(--gold-bright);">${c.bonusText}</div>
                    </div>
                    <button type="button" class="btn btn-cyan" ${(!awake && (state[c.currency] || 0) >= c.cost) ? "" : "disabled"} onclick="awakenConstellation('${c.id}')">${awake ? "Aktif" : `✨ Uyandır (${c.cost} Kristal)`}</button>
                </div>`;
        }).join("")}
    `;
}

function renderAuction() {
    const container = document.getElementById("tab-auction");
    if (!container || typeof AUCTION_RELICS === "undefined") return;
    container.innerHTML = `
        <div class="feature-banner">
            <h3 style="color: var(--gold-bright);">🔨 Göksel Müzayede Evi</h3>
            <p>Büyük tarikatların nadir kalıntılarını Ruh Taşı ile satın al. Bu kalıntılar <strong>Reenkarnasyon sonrası bile silinmez!</strong></p>
        </div>
        ${AUCTION_RELICS.map(r => {
            const owned = !!state.relics[r.id];
            return `
                <div class="card">
                    <div class="card-info">
                        <h4>${r.name} ${owned ? '<span class="lvl-tag">SAHİP OLUNDU</span>' : ''}</h4>
                        <p>${r.desc}</p>
                        <div class="card-effect" style="color: var(--gold);">${r.effectText}</div>
                    </div>
                    <button type="button" class="btn btn-gold" ${(!owned && state.stones >= r.baseBid) ? "" : "disabled"} onclick="bidOnRelic('${r.id}')">
                        ${owned ? "Kazanıldı" : `Teklif Ver (${formatNum(r.baseBid)} Taş)`}
                    </button>
                </div>`;
        }).join("")}
    `;
}

function renderSect() {
    const container = document.getElementById("tab-sect");
    if (!container || typeof SECTS_DATA === "undefined") return;

    const debateWins = state.debateWins || 0;
    const reqScrolls = 1 + Math.floor(debateWins / 3);
    const debateHtml = `
        <div class="card" style="border-color: var(--purple);">
            <div class="card-info">
                <h4>🗣️ Dao Tartışması (Zihinsel Düello) <span class="lvl-tag">Zafer: ${debateWins} (+%${debateWins * 15} Qi)</span></h4>
                <p>Tarikat yaşlılarıyla Dao felsefeni tartışarak kalıcı <strong>Dao Kavrayışı (+1 ☯️)</strong> ve Qi çarpanı kazan (Gereken: ${reqScrolls} Parşömen).</p>
            </div>
            <div style="display:flex; flex-direction:column; gap:4px;">
                <button type="button" class="btn btn-purple" ${state.scrolls >= reqScrolls ? "" : "disabled"} onclick="startDaoDebate('Yıkım Dao\'su')">⚔️ Yıkım Felsefesi</button>
                <button type="button" class="btn btn-cyan" ${state.scrolls >= reqScrolls ? "" : "disabled"} onclick="startDaoDebate('Zaman & Uzay Dao\'su')">⏳ Zaman & Uzay</button>
            </div>
        </div>
    `;

    if (!state.sect) {
        container.innerHTML = `
            <div class="feature-banner"><h3 style="color: var(--gold);">Büyük Tarikatlara Katıl</h3><p>Tarikat seçerek kalıcı felsefe bonusu kazan, rakiplerle düello yap ve Dao Yoldaşı edin.</p></div>
            ${SECTS_DATA.map(s => `
                <div class="card">
                    <div class="card-info"><h4>🏯 ${s.name}</h4><p>${s.bonusDesc}</p><div class="card-effect">${s.effectText}</div></div>
                    <button type="button" class="btn btn-gold" onclick="joinSect('${s.id}')">Katıl</button>
                </div>`).join("")}
            ${debateHtml}`;
    } else {
        const s = SECTS_DATA.find(x => x.id === state.sect);
        const nextRank = SECT_RANKS[state.sectRankIndex + 1];
        const reqPower = 35 * Math.pow(4.5, state.sectRankIndex);
        const expCd = Math.ceil(state.ownSect.expeditionTimer || 0);
        const nextArenaTitle = ARENA_TITLES[state.arenaRank];
        const arenaReqPower = 2500 * Math.pow(6, state.arenaRank);
        const guildRegions = state.ownSect.guildRegions || 0;
        const regionCost = 2000 * Math.pow(3, guildRegions);

        const activeForm = WAR_FORMATIONS[state.warFormation || "spirit_siege"] || WAR_FORMATIONS.spirit_siege;
        const academyBonusPct = (state.innerWorld?.created && state.innerWorld?.buildings?.sage_academy) ? (state.innerWorld.buildings.sage_academy * 15) : 0;

        const sectWarHtml = (state.ownSect.founded && typeof RIVAL_SECTS_WAR !== "undefined") ? `
            <div class="feature-banner" style="border-color: var(--crimson); margin-top: 6px;">
                <h3 style="color: #ff9f9e;">🔥 Tarikatlar Arası Kıta Savaşı (Ordu: +%${(state.ownSect.disciples || 1) * 12 + academyBonusPct})</h3>
                <p>Savaş formasyonunu seç ve rakip tarikatların kalelerini fethederek dakikalık haraç ve kalıcı bonuslar kazan.</p>
                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:7px;">
                    ${Object.values(WAR_FORMATIONS).map(f => `
                        <button type="button" class="btn btn-small ${activeForm.id === f.id ? 'btn-gold' : ''}" onclick="setWarFormation('${f.id}')">${f.name}</button>
                    `).join("")}
                </div>
                <div style="font-size:0.72rem; color:var(--gold); margin-top:4px;">Aktif Formasyon: ${activeForm.desc}</div>
            </div>
            ${RIVAL_SECTS_WAR.map(w => {
                const prog = (state.sectWars && state.sectWars[w.id]) || { stage: 0, conquered: false };
                const reqWarPower = Math.floor(w.basePower * Math.pow(2.4, prog.stage));
                const stageName = prog.conquered ? "FETHEDİLDİ" : `${w.stages[prog.stage]} (${prog.stage + 1}/3)`;
                return `
                    <div class="card" style="border-color: ${prog.conquered ? 'var(--jade)' : 'var(--crimson)'};">
                        <div class="card-info">
                            <h4>${w.name} <span class="lvl-tag">${stageName}</span></h4>
                            <p>${w.desc}</p>
                            <div class="card-effect" style="color: var(--gold);">${prog.conquered ? w.tributeDesc : `${w.rewardDesc} | Gereken Güç: ~${formatNum(reqWarPower)}`}</div>
                        </div>
                        <button type="button" class="btn btn-crimson" ${prog.conquered ? "disabled" : ""} onclick="attackRivalSect('${w.id}')">
                            ${prog.conquered ? "👑 Hakimiyet" : "⚔️ Sefer Başlat"}
                        </button>
                    </div>`;
            }).join("")}
        ` : "";

        container.innerHTML = `
            <div class="feature-banner">
                <h3 style="color: var(--gold-bright);">🏯 ${state.ownSect.founded ? "Göksel Dao Tarikatı (Patrik)" : `${s.name} — [${SECT_RANKS[state.sectRankIndex]}]`}</h3>
                <p style="color:var(--jade);">Aktif Bonus: ${s.effectText} | Arena Saldırı Bonusu: +%${state.arenaRank * 20}</p>
            </div>
            ${debateHtml}
            <div class="card">
                <div class="card-info">
                    <h4>⚔️ Rakip Düellosu: Genç Efendi Lin Feng</h4>
                    <p>${nextRank ? `Onu yenerek <strong>${nextRank}</strong> rütbesine yüksel! (Önerilen Güç: ~${formatNum(reqPower)})` : "Tarikattaki en yüksek rütbeye ulaştın!"}</p>
                </div>
                ${nextRank ? `<button type="button" class="btn btn-crimson" onclick="challengeRival()">Meydan Oku</button>` : `<span class="lvl-tag">ZİRVE</span>`}
            </div>
            <div class="card" style="border-color: var(--gold);">
                <div class="card-info">
                    <h4>👑 Kendi Ölümsüz Tarikatını Kur ${state.ownSect.founded ? `<span class="lvl-tag">${state.ownSect.disciples} Öğrenci | ${guildRegions}/5 Bölge</span>` : ""}</h4>
                    <p>${state.ownSect.founded ? "Öğrencilerini keşfe gönder ve kıtadaki ruhani bölgeleri fethederek düzenli vergi topla." : "Büyük Üstat rütbesine ulaştığında kendi tarikatını kurabilirsin (Gereken: 1000 Taş)."}</p>
                </div>
                <div style="display:flex; flex-direction:column; gap:4px;">
                    ${!state.ownSect.founded ? `
                        <button type="button" class="btn btn-gold" ${(state.sectRankIndex >= 4 && state.stones >= 1000) ? "" : "disabled"} onclick="foundOwnSect()">Tarikat Kur (1000 Taş)</button>
                    ` : `
                        <button type="button" class="btn btn-small" ${state.stones >= state.ownSect.disciples * 250 ? "" : "disabled"} onclick="recruitDisciple()">+1 Öğrenci Al (${state.ownSect.disciples * 250} Taş)</button>
                        <button type="button" class="btn btn-action" ${expCd > 0 ? "disabled" : ""} onclick="sendDisciplesExpedition('stones')">${expCd > 0 ? `Görevde (${expCd}s)` : "💎 Taş Görevi"}</button>
                        <button type="button" class="btn btn-purple" ${expCd > 0 ? "disabled" : ""} onclick="sendDisciplesExpedition('herbs')">${expCd > 0 ? `Görevde (${expCd}s)` : "🌿 Bitki Görevi"}</button>
                        ${guildRegions < 5 ? `<button type="button" class="btn btn-gold" ${state.stones >= regionCost ? "" : "disabled"} onclick="conquerGuildRegion()">🗺️ Bölge Fethet (${formatNum(regionCost)} Taş)</button>` : ""}
                    `}
                </div>
            </div>
            ${sectWarHtml}
            ${state.ownSect.founded ? `
            <div class="card" style="border-color: var(--immortal-cyan);">
                <div class="card-info">
                    <h4>🏆 Ölümsüzler Arenası ${state.arenaRank > 0 ? `<span class="lvl-tag">${ARENA_TITLES[state.arenaRank - 1]}</span>` : ""}</h4>
                    <p>${nextArenaTitle ? `Rakip Patrikleri yenerek <strong>${nextArenaTitle}</strong> unvanını al! (Önerilen Güç: ~${formatNum(arenaReqPower)})` : "Tüm kıtanın mutlak hükümdarı sensin!"}</p>
                </div>
                ${nextArenaTitle ? `<button type="button" class="btn btn-cyan" onclick="challengeArena()">Arenaya Çık</button>` : `<span class="lvl-tag">HÜKÜMDAR</span>`}
            </div>` : ""}
            <div class="card">
                <div class="card-info">
                    <h4>💞 Dao Yoldaşı: Su Ling'er ${state.companion.bonded ? `<span class="lvl-tag">Rezonans Sv.${state.companion.affection}</span>` : ""}</h4>
                    <p>${state.companion.bonded ? `Çiftli Meditasyon aktifken Qi kazancı x${(1.5 + state.companion.affection * 0.05).toFixed(2)} katlanır.` : "Ruhani bağ kurarak Çiftli Meditasyon aç."}</p>
                </div>
                <div style="display:flex; flex-direction:column; gap:4px;">
                    ${!state.companion.bonded ? `<button type="button" class="btn btn-purple" ${state.stones >= 100 ? "" : "disabled"} onclick="bondCompanion()">Bağ Kur (100 Taş)</button>` : `
                        <button type="button" class="btn btn-action" onclick="toggleDualCultivation()">${state.companion.dualActive ? "🧘 Rezonans: AÇIK" : "Rezonans: Kapalı"}</button>
                        <button type="button" class="btn btn-small" ${state.herbs >= 15 ? "" : "disabled"} onclick="giftCompanion()">🌸 Çiçek Ver (15 Bitki)</button>`}
                </div>
            </div>
            <div class="card"><div class="card-info"><h4>Tarikat Kutsaması (90 sn Qi Çarpanı)</h4></div><button type="button" class="btn btn-purple" ${state.contrib >= 20 ? "" : "disabled"} onclick="buySectReward('qi_pill')">20 Katkı</button></div>
            <div class="card"><div class="card-info"><h4>Tarikat Maaşı (Ruh Taşı)</h4></div><button type="button" class="btn btn-purple" ${state.contrib >= 15 ? "" : "disabled"} onclick="buySectReward('stones')">15 Katkı</button></div>
            <div class="card"><div class="card-info"><h4>Hazine Odasından Canavar Çekirdeği</h4></div><button type="button" class="btn btn-purple" ${state.contrib >= 40 ? "" : "disabled"} onclick="buySectReward('core')">40 Katkı</button></div>
        `;
    }
}

function renderBeast() {
    const container = document.getElementById("tab-beast");
    if (!container) return;
    if (!state.beast.tamed) {
        container.innerHTML = `
            <div class="feature-banner">
                <h3 style="color: var(--gold);">🐉 Ruhani Canavar Yoldaş</h3>
                <p style="margin: 6px 0;"><strong>2 Canavar Çekirdeği</strong> ile kadim bir <em>Gök Alevi Tilkisi</em> evcilleştir.</p>
                <button type="button" class="btn btn-gold" ${state.cores >= 2 ? "" : "disabled"} onclick="tameBeast()">🔮 Mührü Kur (2 Çekirdek)</button>
            </div>`;
    } else {
        const feedCost = state.beast.level * 2;
        container.innerHTML = `
            <div class="feature-banner">
                <h3 style="color: var(--gold-bright);">🦊 Gök Alevi Tilkisi (Sv. ${state.beast.level})</h3>
                <p style="color:var(--jade); margin-top:4px;">Savaş Desteği: +%${Math.round(25 * (1 + state.beast.level * 0.15))} Ek Hasar | Bitki Kazancı: +%${state.beast.level * 10}</p>
            </div>
            <div class="card"><div class="card-info"><h4>Canavar Çekirdeği ile Besle</h4><p>Yoldaşının kan bağını güçlendir.</p></div>
            <button type="button" class="btn btn-action" ${state.cores >= feedCost ? "" : "disabled"} onclick="feedBeast()">Besle (${feedCost} Çekirdek)</button></div>`;
    }
}

function renderLaws() {
    const container = document.getElementById("tab-laws");
    if (!container || typeof DAO_LAWS_DATA === "undefined") return;
    const k = Math.round(state.karma || 0);
    const domains = getActiveLawDomains();
    const ascLvl = state.ascensionLevel || 0;

    const decreesHtml = (typeof DIVINE_DECREES_DATA !== "undefined") ? `
        <div class="feature-banner" style="border-color: var(--gold-bright); margin-top: 4px;">
            <h3 style="color: var(--gold-bright);">🌠 Üst İlahi Diyar Kanun Mühürleri (Mevcut Yükseliş: Sv.${ascLvl})</h3>
            <p>Üst İlahi Diyara yükseldikçe açılan ve evrenin kurallarını baştan yazan kalıcı ilahi mühürler.</p>
        </div>
        ${DIVINE_DECREES_DATA.map(d => {
            const sealed = !!state.divineDecrees?.[d.id];
            const unlocked = ascLvl >= d.reqAscend;
            const canSeal = !sealed && unlocked && (state[d.currency] || 0) >= d.cost;
            return `
                <div class="card" style="border-color: ${sealed ? 'var(--gold-bright)' : 'rgba(255,255,255,0.08)'};">
                    <div class="card-info">
                        <h4>${d.name} ${sealed ? '<span class="lvl-tag">MÜHÜRLENDİ</span>' : `<span class="tier-tag">Gereken: Üst Diyar Sv.${d.reqAscend}</span>`}</h4>
                        <p>${d.desc}</p>
                        <div class="card-effect" style="color:var(--immortal-cyan);">${d.bonusText}</div>
                    </div>
                    <button type="button" class="btn btn-gold" ${canSeal ? "" : "disabled"} onclick="enactDivineDecree('${d.id}')">
                        ${sealed ? "Aktif" : (unlocked ? `🌠 Mühürle (${d.cost} Kristal)` : "🔒 Kilitli")}
                    </button>
                </div>`;
        }).join("")}
    ` : "";

    const domainsHtml = `
        <div class="feature-banner" style="border-color: var(--immortal-cyan); margin-top: 4px;">
            <h3 style="color: var(--immortal-cyan);">💠 Kozmik Dao Alanları (Law Domains)</h3>
            <p>Yasalarını yüksek seviyelere ulaştırarak savaş ve üretimde mutlak alan etkileri aç:</p>
            <div style="font-size:0.76rem; margin-top:5px; line-height:1.45;">
                <div>${domains.swordSpaceDomain ? "✅" : "🔒"} <strong>Kılıç Boyutu Alanı (Kılıç + Uzay Sv.8):</strong> Düşman savunmasının %60'ını yok sayar.</div>
                <div>${domains.timeLifeDomain ? "✅" : "🔒"} <strong>Ölümsüz Döngü Alanı (Zaman + Yaşam Sv.8):</strong> Ölümcül darbede 60 sn'de bir zamanı geri sarıp %50 canla diriltir.</div>
                <div>${domains.allLawsDomain ? "✅" : "🔒"} <strong>Kaos Yaratılış Alanı (Tüm Yasalar Sv.12):</strong> Tüm Qi ve Kristal üretimini 2.5x katlar.</div>
            </div>
        </div>
    `;

    const karmaPathsHtml = `
        <div class="feature-banner" style="border-color: var(--gold);">
            <h3 style="color: var(--gold-bright);">☯️ Göksel Saray & Kan Sunağı (Mevcut Karma: ${k})</h3>
            <p>Karma yönelimine göre özel ritüelleri tetikle: Göksel Yol (+30 Karma) veya Şeytani Yol (-30 Karma).</p>
        </div>
        <div class="card" style="border-color: var(--righteous);">
            <div class="card-info">
                <h4 style="color: var(--righteous);">😇 Göksel Saray Kutsaması (Gereken: +30 Karma & 25 Katkı)</h4>
                <p>120 saniye boyunca tüm Qi üretimini <strong>2.2x</strong> katlar.</p>
            </div>
            <button type="button" class="btn btn-cyan" ${(k >= 30 && state.contrib >= 25) ? "" : "disabled"} onclick="invokeHeavenPalace()">😇 Kutsama Al</button>
        </div>
        <div class="card" style="border-color: var(--demonic);">
            <div class="card-info">
                <h4 style="color: var(--demonic);">😈 Kan Sunağı Ayini (Gereken: -30 Karma & 2 Çekirdek)</h4>
                <p>120 saniye boyunca Saldırı Gücünü <strong>2.0x</strong> katlar.</p>
            </div>
            <button type="button" class="btn btn-crimson" ${(k <= -30 && state.cores >= 2) ? "" : "disabled"} onclick="invokeBloodAltar()">😈 Ayin Başlat</button>
        </div>
    `;

    container.innerHTML = decreesHtml + karmaPathsHtml + domainsHtml + `
        <div class="feature-banner" style="margin-top:4px;">
            <h3 style="color: var(--purple);">🌌 Evrensel Dao Yasaları</h3>
            <p>Göklerin ve yerin temel kurallarını kavrayarak savaş, zaman ve uzay üzerinde hakimiyet kur.</p>
        </div>
        ${DAO_LAWS_DATA.map(law => {
            const lvl = state.laws[law.id] || 0;
            const cost = Math.floor(law.baseCost * Math.pow(law.costScale, lvl));
            const canBuy = (state[law.currency] || 0) >= cost;
            return `
                <div class="card">
                    <div class="card-info">
                        <h4>${law.name} <span class="lvl-tag">Kavrayış Sv. ${lvl}</span></h4>
                        <p>${law.desc}</p>
                        <div class="card-effect">${law.effectText(lvl)}</div>
                    </div>
                    <button type="button" class="btn btn-purple" ${canBuy ? "" : "disabled"} onclick="comprehendLaw('${law.id}')">
                        Kavra (${formatNum(cost)} ${getCurrencyLabel(law.currency)})
                    </button>
                </div>`;
        }).join("")}
    `;
}

function renderAchievements() {
    const container = document.getElementById("tab-achievements");
    if (!container || typeof ACHIEVEMENTS_DATA === "undefined") return;
    const unlockedCount = Object.keys(state.achievements || {}).length;
    container.innerHTML = `
        <div class="feature-banner" style="border-color: var(--gold);">
            <h3 style="color: var(--gold-bright);">🏆 Ölümsüz Başarımlar & Unvanlar (${unlockedCount} / ${ACHIEVEMENTS_DATA.length})</h3>
            <p>Başarımları tamamlayarak kalıcı bonuslar ve karakter adının üzerinde görünecek özel unvanlar kazan.</p>
        </div>
        ${ACHIEVEMENTS_DATA.map(a => {
            const unlocked = !!state.achievements[a.id];
            const isEquipped = state.activeTitle === a.titleReward;
            return `
                <div class="card" style="border-color: ${unlocked ? 'var(--gold)' : 'rgba(255,255,255,0.08)'};">
                    <div class="card-info">
                        <h4>${a.name} ${unlocked ? `<span class="lvl-tag">Unvan: 「${a.titleReward}」</span>` : ''}</h4>
                        <p>${a.desc}</p>
                        <div class="card-effect" style="color: var(--jade);">${a.bonusText}</div>
                    </div>
                    ${unlocked ? `
                        <button type="button" class="btn ${isEquipped ? 'btn-gold' : 'btn-small'}" onclick="equipTitle('${a.titleReward}')">${isEquipped ? "👑 Takılı" : "Unvanı Tak"}</button>
                    ` : `<span class="lvl-tag" style="color:var(--text-muted);">Kilitli</span>`}
                </div>`;
        }).join("")}
    `;
}

function renderRebirth() {
    const container = document.getElementById("tab-rebirth");
    if (!container || typeof DAO_UPGRADES_DATA === "undefined") return;
    const pendingDao = getPendingDaoPoints();
    const daoList = DAO_UPGRADES_DATA.map(u => {
        const lvl = state.daoUpgrades[u.id] || 0;
        const isMaxed = u.maxLevel && lvl >= u.maxLevel;
        const cost = Math.floor(u.baseCost * Math.pow(u.costScale, lvl));
        const canAfford = state.daoPoints >= cost && !isMaxed;
        return `
            <div class="card">
                <div class="card-info"><h4>${u.name} <span class="lvl-tag">Sv. ${lvl}</span></h4><p>${u.desc}</p><div class="card-effect" style="color: var(--gold);">${u.effectText(lvl)}</div></div>
                <button type="button" class="btn btn-gold" ${canAfford ? "" : "disabled"} onclick="buyDaoUpgrade('${u.id}')">${isMaxed ? "KAVRANDI" : `Harca (${cost} Dao ☯️)`}</button>
            </div>`;
    }).join("");

    const bloodlineList = (typeof BLOODLINES_DATA !== "undefined") ? BLOODLINES_DATA.map(b => {
        const lvl = state.bloodlines[b.id] || 0;
        const cost = Math.floor(b.baseCost * Math.pow(b.costScale, lvl));
        return `
            <div class="card" style="border-color: var(--crimson);">
                <div class="card-info"><h4>${b.name} <span class="lvl-tag">Saflık Sv. ${lvl}</span></h4><p>${b.desc}</p><div class="card-effect" style="color: #ff9f9e;">${b.effectText(lvl)}</div></div>
                <button type="button" class="btn btn-crimson" ${state.daoPoints >= cost ? "" : "disabled"} onclick="awakenBloodline('${b.id}')">Uyandır (${cost} Dao ☯️)</button>
            </div>`;
    }).join("") : "";

    container.innerHTML = `
        <div class="feature-banner">
            <h3 style="color: var(--gold-bright); margin-bottom: 3px;">Döngüyü Kır ve Yeniden Doğ</h3>
            <p style="margin-bottom: 6px;">En az <strong>Altın Çekirdek</strong> seviyesine ulaştığında kalıcı <strong>Dao Kavrayışı</strong> kazanabilirsin.</p>
            <div style="font-size: 0.92rem; margin-bottom: 6px;">Kazanılacak Dao Kavrayışı: <strong style="color: var(--jade);">${pendingDao}</strong> ☯️</div>
            <button type="button" class="btn btn-gold" ${pendingDao > 0 ? "" : "disabled"} onclick="doRebirth()">
                ${pendingDao > 0 ? `☯️ Reenkarnasyon Yap (+${pendingDao} Dao Kazan)` : `☯️ Reenkarnasyon (Gereken: Altın Çekirdek)`}
            </button>
        </div>
        ${daoList}
        <div class="feature-banner" style="padding:7px; margin-top:4px; border-color:var(--crimson);"><h4 style="color:#ff7675;">🩸 Kalıtsal Soylar & İlahi Beden</h4></div>
        ${bloodlineList}
    `;
}

function renderActiveTab() {
    switch (activeTabId) {
        case "techniques": renderTechniques(); break;
        case "meridians": renderMeridians(); break;
        case "abode": renderAbode(); break;
        case "alchemy": renderAlchemy(); break;
        case "combat": renderZones(); renderWorldBoss(); renderDungeon(); break;
        case "artifacts": renderArtifacts(); break;
        case "cosmos": renderCosmos(); break;
        case "stars": renderStars(); break;
        case "auction": renderAuction(); break;
        case "sect": renderSect(); break;
        case "beast": renderBeast(); break;
        case "laws": renderLaws(); break;
        case "achievements": renderAchievements(); break;
        case "rebirth": renderRebirth(); break;
    }
}

function renderAllLists() {
    renderTechniques(); renderMeridians(); renderAbode(); renderAlchemy();
    renderZones(); renderWorldBoss(); renderDungeon(); renderArtifacts();
    renderCosmos(); renderStars(); renderAuction(); renderSect();
    renderBeast(); renderLaws(); renderAchievements(); renderRebirth();
}

function updateUI() {
    const reqQi = getRequiredQi();
    const qps = getQiPerSecond();
    const clickQi = getClickQi();
    const pStats = getPlayerStats();
    const chance = getBreakthroughChance();
    const root = getCurrentRoot();

    document.getElementById("top-qi").textContent = formatNum(state.qi);
    document.getElementById("top-stones").textContent = formatNum(state.stones);
    document.getElementById("top-herbs").textContent = formatNum(state.herbs);
    document.getElementById("top-cores").textContent = formatNum(state.cores);
    document.getElementById("top-scrolls").textContent = formatNum(state.scrolls);
    document.getElementById("top-contrib").textContent = formatNum(state.contrib);
    document.getElementById("top-crystals").textContent = formatNum(state.crystals || 0);
    document.getElementById("top-dao").textContent = formatNum(state.daoPoints);

    document.getElementById("rebirth-count-badge").textContent = `Yaşam #${state.rebirthCount + 1}`;
    document.getElementById("realm-title").textContent = `${(REALMS[state.realmIndex] || REALMS[0]).name} (${state.realmIndex + 1}/${REALMS.length})`;
    document.getElementById("realm-stage").textContent = SUB_STAGES[state.subStageIndex] || SUB_STAGES[0];
    document.getElementById("spirit-root-badge").textContent = `${root.name} [${ROOT_TIERS[state.spiritRootTier || 0]}]`;

    const titleEl = document.getElementById("active-title-display");
    if (state.activeTitle) { titleEl.style.display = "block"; titleEl.textContent = `「${state.activeTitle}」`; }
    else { titleEl.style.display = "none"; }

    const ascendBadge = document.getElementById("ascend-badge");
    if ((state.ascensionLevel || 0) > 0) { ascendBadge.style.display = "inline-block"; ascendBadge.textContent = `🌠 Üst Diyar Sv.${state.ascensionLevel}`; }
    else { ascendBadge.style.display = "none"; }

    const sealBadge = document.getElementById("seal-badge");
    if (state.heavenlySeals > 0) { sealBadge.style.display = "inline-block"; sealBadge.textContent = `⚡ Mühür x${state.heavenlySeals}`; }
    else { sealBadge.style.display = "none"; }

    const pagodaBadge = document.getElementById("pagoda-badge");
    if ((state.pagodaFloor || 0) > 0) { pagodaBadge.style.display = "inline-block"; pagodaBadge.textContent = `🗼 Kule Kat: ${state.pagodaFloor}`; }
    else { pagodaBadge.style.display = "none"; }

    const rankBadge = document.getElementById("sect-rank-badge");
    if (state.sect) { rankBadge.style.display = "inline-block"; rankBadge.textContent = state.ownSect.founded ? "👑 Ölümsüz Patrik" : `🏯 ${SECT_RANKS[state.sectRankIndex]}`; }
    else { rankBadge.style.display = "none"; }

    const k = Math.round(state.karma || 0);
    document.getElementById("karma-pointer").style.left = `${((k + 100) / 200) * 100}%`;
    document.getElementById("karma-label").textContent = k >= 20 ? `Göksel Erdem (+${k})` : (k <= -20 ? `Şeytani Dao (${k})` : "Dengeli Dao");

    document.getElementById("qi-bar-text").textContent = `${formatNum(state.qi)} / ${formatNum(reqQi)}`;
    document.getElementById("qi-bar-fill").style.width = `${Math.min(100, (state.qi / reqQi) * 100)}%`;
    document.getElementById("hp-bar-text").textContent = `${Math.floor(state.hp)} / ${pStats.maxHp}`;
    document.getElementById("hp-bar-fill").style.width = `${Math.min(100, (state.hp / pStats.maxHp) * 100)}%`;

    document.getElementById("stat-qps").textContent = `+${formatNum(qps)} / sn`;
    document.getElementById("stat-click").textContent = `+${formatNum(clickQi)} / tık`;
    document.getElementById("stat-atk").textContent = formatNum(pStats.atk);
    document.getElementById("stat-def").textContent = `${formatNum(pStats.def)} / %${pStats.critChance}`;
    document.getElementById("btn-click-val").textContent = formatNum(clickQi);

    const btBtn = document.getElementById("btn-breakthrough");
    const ascendBtn = document.getElementById("btn-ascend");
    const isMaxMortalPeak = state.realmIndex === REALMS.length - 1 && state.subStageIndex === SUB_STAGES.length - 1;
    const isPeakStage = state.subStageIndex === SUB_STAGES.length - 1 && state.realmIndex < REALMS.length - 1;

    if (isMaxMortalPeak) {
        btBtn.style.display = "none"; ascendBtn.style.display = "inline-flex"; ascendBtn.disabled = state.qi < reqQi;
    } else {
        btBtn.style.display = "inline-flex"; ascendBtn.style.display = "none";
        btBtn.innerHTML = isPeakStage ? `⛈️ Göksel Sınava Gir (${REALMS[state.realmIndex + 1].name})` : `⚡ Atılım Yap (<span id="bt-chance">${chance}</span>% Şans)`;
        if (state.qi >= reqQi && !tribulationState.active) { btBtn.disabled = false; btBtn.classList.add("ready"); }
        else { btBtn.disabled = true; btBtn.classList.remove("ready"); }
    }

    const autoBtDiv = document.getElementById("auto-bt-container");
    if ((state.daoUpgrades.dao_auto_bt || 0) > 0) {
        autoBtDiv.style.display = "flex";
        const tBtn = document.getElementById("btn-toggle-autobt");
        tBtn.textContent = state.autoBreakthrough ? "Açık" : "Kapalı";
        tBtn.style.color = state.autoBreakthrough ? "var(--jade)" : "";
    }

    const buffsDiv = document.getElementById("buffs-list");
    let buffsHtml = "";
    if ((state.daoHarmonyTimer || 0) > 0) buffsHtml += `<span class="buff-badge" style="border-color:var(--immortal-cyan); color:var(--immortal-cyan);">⚖️ Dao Uyumu (${Math.ceil(state.daoHarmonyTimer)}s)</span>`;
    if ((state.poisonTimer || 0) > 0) buffsHtml += `<span class="buff-badge" style="border-color:var(--demonic); color:var(--demonic);">☣️ Zehir (${Math.ceil(state.poisonTimer)}s)</span>`;
    if ((state.buffs.heavenBlessTimer || 0) > 0) buffsHtml += `<span class="buff-badge" style="border-color:var(--righteous); color:var(--righteous);">😇 Göksel Kutsama (${Math.ceil(state.buffs.heavenBlessTimer)}s)</span>`;
    if ((state.buffs.bloodAltarTimer || 0) > 0) buffsHtml += `<span class="buff-badge" style="border-color:var(--demonic); color:var(--demonic);">😈 Kan Sunağı (${Math.ceil(state.buffs.bloodAltarTimer)}s)</span>`;
    if ((state.bloodSacrificeTimer || 0) > 0) buffsHtml += `<span class="buff-badge" style="border-color:var(--demonic); color:var(--demonic);">🩸 Kan Kurbanı (${Math.ceil(state.bloodSacrificeTimer)}s)</span>`;
    if (state.innerWorld.created) buffsHtml += `<span class="buff-badge" style="border-color:var(--immortal-cyan); color:var(--immortal-cyan);">🪐 İç Dünya (${state.innerWorld.timeDilation}x)</span>`;
    if (state.wardActive) buffsHtml += `<span class="buff-badge" style="border-color:var(--purple); color:var(--purple);">🛡️ Sınav Bariyeri</span>`;
    if (state.abode.gardenReady) buffsHtml += `<span class="buff-badge" style="border-color:var(--gold); color:var(--gold);">🌿 Bahçe Hasadı Hazır!</span>`;
    if (state.companion.bonded && state.companion.dualActive) buffsHtml += `<span class="buff-badge" style="border-color:var(--purple); color:var(--purple);">💞 Çiftli Meditasyon</span>`;
    if (state.buffs.breakthroughBonus > 0) buffsHtml += `<span class="buff-badge">⚡ Atılım +%${state.buffs.breakthroughBonus}</span>`;
    if (state.buffs.qiMultTimer > 0) buffsHtml += `<span class="buff-badge">💠 Qi Çarpanı (${Math.ceil(state.buffs.qiMultTimer)}s)</span>`;
    buffsDiv.innerHTML = buffsHtml || `<span style="color: var(--text-muted); font-style: italic;">Aktif etki yok</span>`;

    // SAVAŞ DURUŞU & ARENA GÖRSEL DURUMU
    const curStance = state.combatStance || "balanced";
    ["offensive", "balanced", "defensive"].forEach(st => {
        const b = document.getElementById("btn-stance-" + st);
        if (b) b.classList.toggle("active", curStance === st);
    });
    const arenaBox = document.getElementById("combat-arena-box");
    if (arenaBox) {
        arenaBox.classList.remove("stance-offensive", "stance-balanced", "stance-defensive");
        arenaBox.classList.add("stance-" + curStance);
    }
    const hintEl = document.getElementById("stance-passive-hint");
    if (hintEl) {
        if (curStance === "offensive") hintEl.textContent = "⚔️ Hücum Duruşu: Kritiklerde +8 Niyet (Can %30 altındaysa +%25 alınan hasar).";
        else if (curStance === "defensive") hintEl.textContent = "🛡️ Savunma Duruşu: Gelen hasarın %20'sini geri yansıtır ve zehri yarıya indirir.";
        else hintEl.textContent = (state.daoHarmonyTimer || 0) > 0 ? `✨ Dao Uyumu Aktif (${Math.ceil(state.daoHarmonyTimer)}s): Yetenek Niyet bedeli -%35!` : "⚖️ Dengeli Dao: Duruş değiştirmek 6 sn Dao Uyumu sağlar (-%35 Niyet bedeli).";
    }

    const c = state.combat;
    const frozenTag = (state.enemyFrozenTimer || 0) > 0 ? ` ⏳[DONDURULDU: ${Math.ceil(state.enemyFrozenTimer)}s]` : "";
    document.getElementById("enemy-name").textContent = c.enemyName + frozenTag;
    document.getElementById("enemy-stats").textContent = `Saldırı: ${formatNum(c.enemyAtk)} | Savunma: ${formatNum(c.enemyDef)}`;
    document.getElementById("enemy-hp-text").textContent = `${formatNum(Math.max(0, Math.ceil(c.enemyHp)))} / ${formatNum(c.enemyMaxHp)}`;
    document.getElementById("enemy-hp-bar").style.width = `${Math.max(0, (c.enemyHp / c.enemyMaxHp) * 100)}%`;

    const intent = Math.floor(state.swordIntent || 0);
    const costSlash = getSkillIntentCost(35);
    const costFreeze = getSkillIntentCost(50);
    const costBlood = getSkillIntentCost(40);
    document.getElementById("intent-text").textContent = `${intent} / 100`;
    document.getElementById("intent-bar").style.width = `${intent}%`;

    const btnSlash = document.getElementById("btn-skill-slash");
    const btnFreeze = document.getElementById("btn-skill-freeze");
    const btnBlood = document.getElementById("btn-skill-blood");
    btnSlash.textContent = `⚡ Gök Yaran (${costSlash})`;
    btnFreeze.textContent = `⏳ Zaman Dondur (${costFreeze})`;
    btnBlood.textContent = `🩸 Kan Kurbanı (${costBlood})`;
    btnSlash.disabled = intent < costSlash;
    btnFreeze.disabled = intent < costFreeze;
    btnBlood.disabled = intent < costBlood;

    const ltCount = state.talismans.lightning_talisman || 0;
    const ltBtn = document.getElementById("btn-use-lightning-talisman");
    ltBtn.textContent = `⚡ Yıldırım Tılsımı (${ltCount})`;
    ltBtn.disabled = ltCount <= 0;
}

let combatTimer = 0, autoSaveTimer = 0, activeTabRefreshTimer = 0, randomEventTimer = 0;

function startGameLoop() {
    loadGame();
    checkAchievements();
    selectMobileCategory("cultivation", document.querySelector(".mob-nav-btn[data-group='cultivation']"));
    renderAllLists();
    updateUI();

    setInterval(() => {
        const dt = 0.1;
        const innerWorldSpeed = state.innerWorld.created ? (state.innerWorld.timeDilation || 1) : 1;

        state.qi += getQiPerSecond() * dt;
        const planetCrystals = getPlanetCrystalRate();
        if (planetCrystals > 0) state.crystals = (state.crystals || 0) + planetCrystals * dt;

        if (state.autoBreakthrough && (state.daoUpgrades.dao_auto_bt || 0) > 0 && !tribulationState.active) {
            if (state.subStageIndex < SUB_STAGES.length - 1 && state.qi >= getRequiredQi()) attemptBreakthrough();
        }
        if (tribulationState.active && (state.daoUpgrades.dao_auto_trib || 0) > 0) tribulationAction('shield');
        if ((state.daoUpgrades.dao_auto_pagoda || 0) > 0 && state.pagodaFloor < 100) climbPagoda(true);

        if ((state.daoHarmonyTimer || 0) > 0) state.daoHarmonyTimer = Math.max(0, state.daoHarmonyTimer - dt);
        if (state.buffs.qiMultTimer > 0) state.buffs.qiMultTimer = Math.max(0, state.buffs.qiMultTimer - dt);
        if ((state.buffs.heavenBlessTimer || 0) > 0) state.buffs.heavenBlessTimer = Math.max(0, state.buffs.heavenBlessTimer - dt);
        if ((state.buffs.bloodAltarTimer || 0) > 0) state.buffs.bloodAltarTimer = Math.max(0, state.buffs.bloodAltarTimer - dt);
        if ((state.enemyFrozenTimer || 0) > 0) state.enemyFrozenTimer = Math.max(0, state.enemyFrozenTimer - dt);
        if ((state.bloodSacrificeTimer || 0) > 0) state.bloodSacrificeTimer = Math.max(0, state.bloodSacrificeTimer - dt);
        if ((state.rebirthDomainCooldown || 0) > 0) state.rebirthDomainCooldown = Math.max(0, state.rebirthDomainCooldown - dt);
        if (state.dungeon.cooldown > 0) state.dungeon.cooldown = Math.max(0, state.dungeon.cooldown - dt);
        if (state.worldBoss.cooldown > 0) state.worldBoss.cooldown = Math.max(0, state.worldBoss.cooldown - dt);

        if ((state.poisonTimer || 0) > 0) {
            state.poisonTimer = Math.max(0, state.poisonTimer - dt);
            state.hp = Math.max(1, state.hp - getPlayerStats().maxHp * 0.015 * dt);
        }

        // Dantian İç Dünya Ekosistem Üretimi (Her 60 sn)
        if (state.innerWorld.created && state.innerWorld.buildings) {
            state.innerWorld.ecoTimer = (state.innerWorld.ecoTimer || 60) - dt * innerWorldSpeed;
            if (state.innerWorld.ecoTimer <= 0) {
                state.innerWorld.ecoTimer = 60;
                const ranchLvl = state.innerWorld.buildings.beast_ranch || 0;
                const acadLvl = state.innerWorld.buildings.sage_academy || 0;
                if (ranchLvl > 0) state.cores += ranchLvl * 2;
                if (acadLvl > 0) state.contrib += acadLvl * 15;
                if (ranchLvl > 0 || acadLvl > 0) {
                    addLog(`🪐 İç Dünya Ekosistemi: ${ranchLvl > 0 ? `+${ranchLvl * 2} Çekirdek ` : ""}${acadLvl > 0 ? `+${acadLvl * 15} Katkı` : ""}`, "log-qi");
                }
            }
        }

        // Fethedilen Rakip Tarikatlardan Dakikalık Haraç
        if (state.ownSect.founded && state.sectWars) {
            const hasConquered = Object.values(state.sectWars).some(w => w.conquered);
            if (hasConquered) {
                state.warTributeTimer = (state.warTributeTimer || 60) - dt;
                if (state.warTributeTimer <= 0) {
                    state.warTributeTimer = 60;
                    if (state.sectWars.crimson_alliance?.conquered) { state.stones += 1500; state.cores += 2; }
                    if (state.sectWars.sky_sword_empire?.conquered) { state.scrolls += 1; state.crystals = (state.crystals || 0) + 2; }
                    if (state.sectWars.eternal_chaos_dynasty?.conquered) { state.scrolls += 2; state.crystals = (state.crystals || 0) + 5; }
                    addLog(`👑 Fethedilen rakip tarikatlardan kıtasal haraç toplandı!`, "log-break");
                }
            }
        }

        if (!state.abode.gardenReady) {
            state.abode.gardenTimer = Math.max(0, (state.abode.gardenTimer || 0) - dt * innerWorldSpeed);
            if (state.abode.gardenTimer <= 0) {
                state.abode.gardenReady = true;
                addLog(`🌿 Ruhani bahçendeki bitkiler hasada hazır!`, "log-alchemy");
                triggerFullRender();
            }
        }

        if (state.ownSect.founded && state.ownSect.expeditionTimer > 0) {
            state.ownSect.expeditionTimer = Math.max(0, state.ownSect.expeditionTimer - dt * innerWorldSpeed);
            if (state.ownSect.expeditionTimer <= 0) {
                const mult = state.ownSect.disciples * (state.realmIndex + 1 + (state.ascensionLevel || 0) * 5);
                if (state.ownSect.expeditionType === "stones") { const gain = mult * 45; state.stones += gain; addLog(`👑 Öğrenciler +${formatNum(gain)} Ruh Taşı ile döndü!`, "log-break"); }
                else { const gain = mult * 12; state.herbs += gain; addLog(`👑 Öğrenciler +${formatNum(gain)} Ruhani Bitki ile döndü!`, "log-break"); }
                state.ownSect.expeditionType = null; triggerFullRender();
            }
        }

        if (state.ownSect.founded && (state.ownSect.guildRegions || 0) > 0) {
            state.ownSect.guildTimer = (state.ownSect.guildTimer || 60) - dt * innerWorldSpeed;
            if (state.ownSect.guildTimer <= 0) {
                state.ownSect.guildTimer = 60;
                const taxStones = state.ownSect.guildRegions * 350 * (state.realmIndex + 1 + (state.ascensionLevel || 0) * 4);
                state.stones += taxStones;
                addLog(`🗺️ Bölge vergisi: +${formatNum(taxStones)} Ruh Taşı.`, "log-qi");
            }
        }

        const pStats = getPlayerStats();
        if (state.hp < pStats.maxHp && !tribulationState.active) {
            const regenMult = state.combat.active ? 1 : 3;
            state.hp = Math.min(pStats.maxHp, state.hp + pStats.hpRegen * regenMult * dt);
        }

        combatTimer += dt;
        if (combatTimer >= 1.0) {
            combatTimer = 0; processCombatTick();
            if (state.sect) state.contrib += 0.25 * (1 + state.sectRankIndex * 0.4);
        }

        activeTabRefreshTimer += dt;
        if (uiNeedsFullRender) { uiNeedsFullRender = false; activeTabRefreshTimer = 0; renderActiveTab(); }
        else if (activeTabRefreshTimer >= 1.2) { activeTabRefreshTimer = 0; if (!state.dungeon.active) renderActiveTab(); }

        randomEventTimer += dt;
        if (randomEventTimer >= 75) { randomEventTimer = 0; if (Math.random() < 0.65) triggerRandomEvent(); }

        autoSaveTimer += dt;
        if (autoSaveTimer >= 30) { autoSaveTimer = 0; saveGame(false); }

        updateUI();
    }, 100);
}

startGameLoop();

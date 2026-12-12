/* =====================================================================
   ARAYÜZ OLUŞTURMA (RENDER), MOBİL NAVİGASYON & ANA DÖNGÜ (V12.0)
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
    return { qi: "Qi", stones: "Taş", herbs: "Bitki", rareHerbs: "Nadir Bitki", cores: "Çekirdek", scrolls: "Parşömen", crystals: "Kristal" }[curr] || curr;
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
            <p>Ruhani damarlarını besle, bitki mutasyonu yap ve Dantian içinde İç Dünya yarat.</p>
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
                <h4>🌿 Ruhani Bitki Bahçesi (${plots} / 6 Tarla) <span class="tier-tag">Nadir Bitki: ${state.rareHerbs || 0}</span></h4>
                <p>Her döngüde <strong>+${expectedYield} Ruhani Bitki</strong> yetişir. Toprağı gübrelersen hasatta <strong>🌸 Mutasyonlu Nadir Bitki</strong> çıkar!</p>
                <div class="card-effect" style="color: var(--jade);">${ready ? "✨ Bitkiler olgunlaştı! Hasada hazır." : `⏳ Büyüme Süresi: ${timer} saniye`} ${state.abode.fertilized ? "[✨ Gübreli]" : ""}</div>
            </div>
            <div style="display:flex; flex-direction:column; gap:5px;">
                <button type="button" class="btn btn-gold" ${ready ? "" : "disabled"} onclick="harvestGarden()">🌿 Hasat Et (+${expectedYield})</button>
                <button type="button" class="btn btn-purple" ${(state.abode.fertilized || state.stones < 150) ? "disabled" : ""} onclick="fertilizeGarden()">${state.abode.fertilized ? "✨ Gübre Aktif" : "🧪 Mutasyon Gübresi (150 Taş)"}</button>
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

    const secretElixirsHtml = (typeof SECRET_ELIXIRS_DATA !== "undefined") ? `
        <div class="feature-banner" style="padding:7px; margin-top:4px; border-color:var(--gold-bright);">
            <h4 style="color:var(--gold-bright);">🌸 Gizli Ölümsüz Öz Tarifleri (Mevcut Nadir Bitki: ${state.rareHerbs || 0})</h4>
        </div>
        ${SECRET_ELIXIRS_DATA.map(el => {
            const count = state.secretElixirs?.[el.id] || 0;
            const extraCostText = el.coreCost ? `${el.coreCost} Çekirdek` : `${el.crystalCost} Kristal`;
            const canCraft = (state.rareHerbs || 0) >= el.rareHerbCost && (el.coreCost ? state.cores >= el.coreCost : (state.crystals || 0) >= el.crystalCost);
            return `
                <div class="card" style="border-color: var(--gold);">
                    <div class="card-info">
                        <h4>${el.name} <span class="lvl-tag">İçilen: ${count}</span></h4>
                        <p>${el.desc}</p>
                        <div class="card-effect" style="color:var(--jade);">${el.bonusText} | Gereken: ${el.rareHerbCost} Nadir Bitki + ${extraCostText}</div>
                    </div>
                    <button type="button" class="btn btn-gold" ${canCraft ? "" : "disabled"} onclick="craftSecretElixir('${el.id}')">⚗️ Öz Damıt</button>
                </div>`;
        }).join("")}
    ` : "";

    const cauldronCombosHtml = (typeof CAULDRON_COMBOS_DATA !== "undefined") ? `
        <div class="feature-banner" style="padding:7px; margin-top:4px; border-color:#ff7675;">
            <h4 style="color:#ff9f9e;">🔥⚗️ Usta Simyacı Sinerji Komboları & Savaş Kemeri</h4>
            <div style="margin-top:5px;">
                <button type="button" class="btn btn-small ${state.combatBeltAuto !== false ? 'btn-action' : ''}" onclick="toggleCombatBeltAuto()">
                    🎒 Otomatik Savaş İksiri Kemeri: ${state.combatBeltAuto !== false ? 'AÇIK' : 'KAPALI'}
                </button>
            </div>
        </div>
        ${CAULDRON_COMBOS_DATA.map(c => {
            const rem = Math.ceil(state.cauldronCombos?.[c.id] || 0);
            const costText = `${c.herbCost} Bitki` + (c.coreCost ? ` + ${c.coreCost} Çekirdek` : "") + (c.stoneCost ? ` + ${c.stoneCost} Taş` : "") + (c.crystalCost ? ` + ${c.crystalCost} Kristal` : "");
            const canBrew = state.herbs >= c.herbCost && (!c.coreCost || state.cores >= c.coreCost) && (!c.stoneCost || state.stones >= c.stoneCost) && (!c.crystalCost || (state.crystals || 0) >= c.crystalCost);
            return `
                <div class="card" style="border-color: ${rem > 0 ? 'var(--jade)' : '#ff7675'};">
                    <div class="card-info">
                        <h4>${c.name} ${rem > 0 ? `<span class="lvl-tag">AKTİF (${rem}s)</span>` : ''}</h4>
                        <p>${c.desc}</p>
                        <div class="card-effect" style="color:var(--gold);">${c.bonusText} | ${costText}</div>
                    </div>
                    <button type="button" class="btn btn-crimson" ${canBrew ? "" : "disabled"} onclick="brewCauldronCombo('${c.id}')">🔥 Sinerji Damıt</button>
                </div>`;
        }).join("")}
    ` : "";

    const potionsHtml = POTIONS_DATA.map(p => {
        const costParts = Object.entries(p.cost).map(([res, amt]) => `${formatNum(amt)} ${getCurrencyLabel(res)}`);
        const canCraft = Object.entries(p.cost).every(([res, amt]) => (state[res] || 0) >= amt);
        return `
            <div class="card">
                <div class="card-info"><h4>${p.name}</h4><p>${p.desc}</p><div class="card-effect" style="color: #d29bfd;">Gereken: ${costParts.join(" + ")}</div></div>
                <div style="display:flex; flex-direction:column; gap:4px;">
                    <button type="button" class="btn btn-gold" ${canCraft ? "" : "disabled"} onclick="craftPotion('${p.id}')">⚗️ Damıt (x1)</button>
                    <div style="display:flex; gap:4px;">
                        <button type="button" class="btn btn-small" ${canCraft ? "" : "disabled"} onclick="craftBulkPotions('${p.id}', 10)">x10</button>
                        <button type="button" class="btn btn-small" ${canCraft ? "" : "disabled"} onclick="craftBulkPotions('${p.id}', 'max')">Max</button>
                    </div>
                </div>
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

    container.innerHTML = cauldronHtml + cauldronCombosHtml + secretElixirsHtml + potionsHtml + `<div class="feature-banner" style="padding:7px; margin-top:4px;"><h4 style="color:var(--qi-blue);">📜 Savaş & Göksel Sınav Tılsımları</h4></div>` + talismansHtml;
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

    const nextRift = (state.voidRiftWave || 0) + 1;
    const reqRiftPower = Math.floor(25000 * Math.pow(1.48, nextRift));
    const riftCd = Math.ceil(state.voidRiftCooldown || 0);

    const abyssHtml = `
        <div style="border-top: 1px solid rgba(255,255,255,0.08); margin-top: 10px; padding-top: 9px;">
            <h4 style="color: var(--immortal-cyan); margin-bottom: 4px;">🕳️ Sonsuz Uçurum Zindanı (Derinlik: Kat ${state.abyssFloor || 0})</h4>
            <p style="margin-bottom: 7px;">Her katta Canavar Çekirdeği, her 5 katta bir Kadim Parşömen + İlahi Kristal düşürür!</p>
            <button type="button" class="btn btn-cyan" onclick="challengeEndlessAbyss()">⚔️ Uçurum Kat ${nextAbyss}'e İn (Önerilen Güç: ~${formatNum(reqAbyssPower)})</button>
        </div>
        <div style="border-top: 1px solid rgba(255,255,255,0.08); margin-top: 10px; padding-top: 9px;">
            <h4 style="color: var(--gold-bright); margin-bottom: 4px;">🌌 Kozmik Boyut Yarığı (Dalga: ${state.voidRiftWave || 0} | Bonus: +%${(state.voidRiftWave || 0) * 8} Qi & Güç)</h4>
            <p style="margin-bottom: 7px;">Boyut dalgalarını temizleyerek <strong>İlahi Kristal</strong>, Çekirdek ve kalıcı evrensel çarpan kazan!</p>
            <button type="button" class="btn btn-gold" ${riftCd > 0 ? "disabled" : ""} onclick="challengeVoidRift()">
                ${riftCd > 0 ? `⏳ Boyut Dengeleniyor (${riftCd} sn)` : `🌠 Boyut Yarığı Dalga ${nextRift}'e Gir (Güç: ~${formatNum(reqRiftPower)})`}
            </button>
            <div style="margin-top: 8px;">
                <button type="button" class="btn btn-small ${state.autoHealEnabled ? 'btn-action' : ''}" onclick="toggleAutoHeal()">
                    🌿 Akıllı İksir (%35 Can Altı Otomatik İyileşme): ${state.autoHealEnabled ? "AÇIK" : "KAPALI"}
                </button>
            </div>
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
    const runeSets = getActiveRuneSets();

    const baseArtifactsHtml = ARTIFACTS_DATA.map(a => {
        const lvl = state.artifacts[a.id] || 0;
        const tier = state.artifactTiers[a.id] || 0;
        const bulk = calcBulkPurchase(a.baseCost, a.costScale, lvl, state[a.currency], currentBuyMult);
        const reqEvolveLvl = (tier + 1) * 10;
        const evolveCoreCost = (tier + 1) * 3;
        const canEvolve = lvl >= reqEvolveLvl && state.cores >= evolveCoreCost && tier < ARTIFACT_TIERS.length - 1;
        const awk = (typeof ARTIFACT_AWAKENINGS_DATA !== "undefined") ? ARTIFACT_AWAKENINGS_DATA.find(x => x.id === a.id) : null;
        const isAwakened = !!state.artifactAwakened?.[a.id];
        const canAwaken = awk && !isAwakened && tier >= awk.reqTier && state.cores >= awk.coreCost && (state.crystals || 0) >= awk.crystalCost;
        return `
            <div class="card" style="border-color: ${isAwakened ? 'var(--gold-bright)' : 'rgba(255,255,255,0.08)'};">
                <div class="card-info">
                    <h4>${isAwakened && awk ? awk.awakenedName : a.name} <span class="lvl-tag">Sv. ${lvl}</span> <span class="tier-tag">${ARTIFACT_TIERS[tier]}</span> ${isAwakened ? '<span class="lvl-tag">RUHU UYANDI</span>' : ''}</h4>
                    <p>${a.desc}</p>
                    <div class="card-effect">${a.effectText(lvl, tier)}${isAwakened && awk ? ` | ${awk.bonusText}` : ""}</div>
                </div>
                <div style="display:flex; flex-direction:column; gap:4px;">
                    <button type="button" class="btn btn-action" ${bulk.canBuy ? "" : "disabled"} onclick="buyArtifact('${a.id}')">+${bulk.count} Arındır (${formatNum(bulk.totalCost)} ${getCurrencyLabel(a.currency)})</button>
                    ${tier < ARTIFACT_TIERS.length - 1 ? `<button type="button" class="btn btn-purple" ${canEvolve ? "" : "disabled"} onclick="evolveArtifact('${a.id}')">✨ Aşıla (Sv.${reqEvolveLvl} + ${evolveCoreCost} Çekirdek)</button>` : ""}
                    ${(awk && !isAwakened) ? `<button type="button" class="btn btn-gold" ${canAwaken ? "" : "disabled"} onclick="awakenArtifactSoul('${a.id}')">👑 Ruhlandır (${ARTIFACT_TIERS[awk.reqTier]} + ${awk.coreCost} Çekirdek + ${awk.crystalCost} Kristal)</button>` : ""}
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

    const runeSetsBanner = `
        <div class="feature-banner" style="padding:7px; margin-top:4px; border-color:var(--gold);">
            <h4 style="color:var(--gold-bright);">💠 Kadim Rün Seti & Çoklu Rezonans Ağacı</h4>
            <div style="font-size:0.74rem; margin-top:4px;">
                <div>${runeSets.crimsonThunder ? "✅" : "🔒"} <strong>2'li Kızıl Yıldırım Seti:</strong> Can Çalma %15 & Saldırı +%45</div>
                <div>${runeSets.cosmicOmniscience ? "✅" : "🔒"} <strong>2'li Kozmik Yıkım Seti:</strong> Vuruş Başına Qi 3x & Kritik Hasar +%100</div>
                <div>${runeSets.trinityResonance ? "✅" : "🔒"} <strong>3'lü Üçlü Denge Rezonansı:</strong> Tüm Qi & Savaş Gücü +%45</div>
                <div>${runeSets.quadSovereign ? "✅" : "🔒"} <strong>4'lü Mutlak Rün Hükümdarı Seti:</strong> Tüm Qi, Kristal & Savaş Gücü x2.0</div>
            </div>
        </div>
    `;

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
        ${runeSetsBanner}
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
        ${(typeof MULTIVERSE_GATES_DATA !== "undefined") ? `
            <div class="feature-banner" style="border-color: var(--purple); margin-top: 6px;">
                <h3 style="color: #d29bfd;">🌌 Kozmik Geçit & Çoklu Evren Savaşları</h3>
                <p>Farklı fizik ve Dao kurallarına sahip paralel evrenleri fethederek kalıcı <strong>Evren Kalıntıları</strong> mühürle.</p>
            </div>
            ${MULTIVERSE_GATES_DATA.map(g => {
                const cleared = !!state.multiverseGates?.[g.id];
                return `
                    <div class="card" style="border-color: ${cleared ? 'var(--gold-bright)' : 'var(--purple)'};">
                        <div class="card-info">
                            <h4>${g.name} ${cleared ? `<span class="lvl-tag">KALINTI: ${g.relicName}</span>` : ''}</h4>
                            <p>${g.desc}</p>
                            <div style="font-size:0.72rem; color:#ff9f9e; margin-top:2px;">${g.ruleTag}</div>
                            <div class="card-effect" style="color:var(--gold);">${g.relicBonusText} | Gereken Güç: ~${formatNum(g.reqPower)}</div>
                        </div>
                        <button type="button" class="btn btn-purple" ${cleared ? "disabled" : ""} onclick="challengeMultiverseGate('${g.id}')">${cleared ? "👑 Fethedildi" : "🌌 Geçide Gir"}</button>
                    </div>`;
            }).join("")}
        ` : ""}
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
                <button type="button" class="btn btn-purple" ${state.scrolls >= reqScrolls ? "" : "disabled"} onclick="startDaoDebate('Yıkım Dao'su')">⚔️ Yıkım Felsefesi</button>
                <button type="button" class="btn btn-cyan" ${state.scrolls >= reqScrolls ? "" : "disabled"} onclick="startDaoDebate('Zaman & Uzay Dao'su')">⏳ Zaman & Uzay</button>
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
        const genSwordBonusPct = state.ownSect?.generals?.gen_sword ? 40 : 0;

        const rebellionAlertHtml = state.activeRebellion ? `
            <div class="card" style="border-color: var(--demonic); background: rgba(244, 63, 94, 0.14);">
                <div class="card-info">
                    <h4 style="color:#ff9f9e;">🚨 KARŞI SALDIRI: ${state.activeRebellion.sectName} İsyan Başlattı!</h4>
                    <p>Kalan Süre: <strong>${Math.ceil(state.activeRebellion.timer)} sn</strong> — Bastırılmazsa kıtasal haraç geçici olarak kesilir!</p>
                </div>
                <button type="button" class="btn btn-crimson" onclick="defendRebellion()">🛡️ Savunmaya Geç</button>
            </div>
        ` : "";

        const generalsHtml = (state.ownSect.founded && typeof SECT_GENERALS_DATA !== "undefined") ? `
            <div class="feature-banner" style="border-color: var(--gold); margin-top: 4px;">
                <h4 style="color: var(--gold-bright);">🎖️ Tarikat Generalleri Komuta Kadrosu</h4>
            </div>
            ${SECT_GENERALS_DATA.map(g => {
                const hired = !!state.ownSect.generals?.[g.id];
                return `
                    <div class="card" style="border-color: ${hired ? 'var(--jade)' : 'rgba(255,255,255,0.08)'};">
                        <div class="card-info">
                            <h4>${g.name} ${hired ? '<span class="lvl-tag">GÖREVDE</span>' : ''}</h4>
                            <p>${g.desc}</p>
                            <div class="card-effect">${g.bonusText}</div>
                        </div>
                        <button type="button" class="btn btn-gold" ${(hired || state.stones < g.cost) ? "disabled" : ""} onclick="recruitGeneral('${g.id}')">
                            ${hired ? "Atandı" : `Terfi Ettir (${formatNum(g.cost)} Taş)`}
                        </button>
                    </div>`;
            }).join("")}
        ` : "";

        const sectWarHtml = (state.ownSect.founded && typeof RIVAL_SECTS_WAR !== "undefined") ? `
            <div class="feature-banner" style="border-color: var(--crimson); margin-top: 6px;">
                <h3 style="color: #ff9f9e;">🔥 Tarikatlar Arası Kıta Savaşı (Ordu: +%${(state.ownSect.disciples || 1) * 12 + academyBonusPct + genSwordBonusPct})</h3>
                <p>Savaş formasyonunu seç ve rakip tarikatların kalelerini fethederek dakikalık haraç ve kalıcı bonuslar kazan.</p>
                <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:7px;">
                    ${Object.values(WAR_FORMATIONS).map(f => `
                        <button type="button" class="btn btn-small ${activeForm.id === f.id ? 'btn-gold' : ''}" onclick="setWarFormation('${f.id}')">${f.name}</button>
                    `).join("")}
                </div>
                <div style="font-size:0.72rem; color:var(--gold); margin-top:4px;">Aktif Formasyon: ${activeForm.desc}</div>
            </div>
            ${rebellionAlertHtml}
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
            ${generalsHtml}
            ${(state.ownSect.founded && typeof DISCIPLE_BRANCHES_DATA !== "undefined") ? `
                <div class="feature-banner" style="border-color: var(--jade); margin-top: 4px;">
                    <h4 style="color: var(--jade);">🎓 Öğrenci Ustalık Dalları (Boşta Öğrenci: ${Math.max(0, (state.ownSect.disciples || 1) - Object.values(state.discipleBranches || {}).reduce((a, b) => a + b, 0))})</h4>
                </div>
                ${DISCIPLE_BRANCHES_DATA.map(br => {
                    const cnt = state.discipleBranches?.[br.id] || 0;
                    const freeDisciples = Math.max(0, (state.ownSect.disciples || 1) - Object.values(state.discipleBranches || {}).reduce((a, b) => a + b, 0));
                    return `
                        <div class="card">
                            <div class="card-info">
                                <h4>${br.name} <span class="lvl-tag">${cnt} Uzman</span></h4>
                                <p>${br.desc}</p>
                            </div>
                            <button type="button" class="btn btn-action" ${freeDisciples > 0 ? "" : "disabled"} onclick="assignDiscipleBranch('${br.id}')">+1 Uzman Ata</button>
                        </div>`;
                }).join("")}
            ` : ""}
            ${(state.ownSect.founded && typeof SECT_DIPLOMACY_DATA !== "undefined") ? `
                <div class="feature-banner" style="border-color: var(--immortal-cyan); margin-top: 4px;">
                    <h4 style="color: var(--immortal-cyan);">🕵️ Tarikat Diplomasisi, Casusluk & Büyük Turnuva</h4>
                    <div style="margin-top:6px;">
                        <button type="button" class="btn btn-gold" ${(state.tournamentCooldown || 0) > 0 ? "disabled" : ""} onclick="enterGrandTournament()">
                            ${(state.tournamentCooldown || 0) > 0 ? `⏳ Büyük Kıta Turnuvası (${Math.ceil(state.tournamentCooldown)}s)` : `🏆 Büyük Kıta Turnuvasına Katıl (Şampiyonluk: ${state.tournamentWins || 0})`}
                        </button>
                    </div>
                </div>
                ${SECT_DIPLOMACY_DATA.map(dip => {
                    const st = state.sectDiplomacy?.[dip.id] || { intel: 0, allied: false };
                    return `
                        <div class="card" style="border-color: ${st.allied ? 'var(--jade)' : 'var(--immortal-cyan)'};">
                            <div class="card-info">
                                <h4>🤝 ${dip.name} <span class="lvl-tag">${st.allied ? "MÜTTEFİK" : `İstihbarat: %${st.intel || 0}`}</span></h4>
                                <p>${dip.bonusText}</p>
                            </div>
                            <div style="display:flex; flex-direction:column; gap:4px;">
                                <button type="button" class="btn btn-small" ${(st.allied || (st.intel || 0) >= 100 || state.stones < dip.spyCost) ? "disabled" : ""} onclick="spyRivalSect('${dip.id}')">🕵️ Casus Gönder (${formatNum(dip.spyCost)} Taş)</button>
                                <button type="button" class="btn btn-cyan" ${(st.allied || (st.intel || 0) < 70 || state.stones < dip.allianceCost) ? "disabled" : ""} onclick="formSectAlliance('${dip.id}')">${st.allied ? "İttifak Aktif" : `🤝 İttifak Kur (%70 İstihbarat + ${formatNum(dip.allianceCost)} Taş)`}</button>
                            </div>
                        </div>`;
                }).join("")}
            ` : ""}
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

    const imprintsHtml = (typeof SOUL_IMPRINTS_DATA !== "undefined") ? `
        <div class="feature-banner" style="border-color: var(--purple);">
            <h3 style="color: #e2b6ff;">🔮 Ebedi Ruh Mühürleri (Soul Imprints)</h3>
            <p>İlahi Kristallerle ruhuna kazıdığın kalıcı mühürler. Reenkarnasyon sonrası bile silinmez!</p>
        </div>
        ${SOUL_IMPRINTS_DATA.map(imp => {
            const lvl = state.soulImprints?.[imp.id] || 0;
            const cost = Math.floor(imp.baseCost * Math.pow(imp.costScale, lvl));
            const canBuy = (state.crystals || 0) >= cost;
            return `
                <div class="card" style="border-color: ${lvl > 0 ? 'var(--purple)' : 'rgba(255,255,255,0.08)'};">
                    <div class="card-info">
                        <h4>${imp.name} <span class="lvl-tag">Sv.${lvl}</span></h4>
                        <p>${imp.desc}</p>
                        <div class="card-effect" style="color:var(--immortal-cyan);">${imp.effectText(lvl)}</div>
                    </div>
                    <button type="button" class="btn btn-purple" ${canBuy ? "" : "disabled"} onclick="upgradeSoulImprint('${imp.id}')">
                        🔮 Mühür Kazı (${formatNum(cost)} Kristal)
                    </button>
                </div>`;
        }).join("")}
    ` : "";

    const throneHtml = imprintsHtml + ((typeof ASCENSION_THRONE_TREE !== "undefined") ? `
        <div class="feature-banner" style="border-color: var(--immortal-cyan);">
            <h3 style="color: var(--immortal-cyan);">👑 Göksel Taht Yetenek Ağacı (Mevcut Yükseliş: Sv.${ascLvl})</h3>
            <p>Üst İlahi Diyara yükseldikten sonra açılan kalıcı taht yetenekleri.</p>
        </div>
        ${ASCENSION_THRONE_TREE.map(n => {
            const unlockedNode = !!state.throneNodes?.[n.id];
            const reqMet = ascLvl >= n.reqAscend;
            const canUnlock = !unlockedNode && reqMet && (state[n.currency] || 0) >= n.cost;
            return `
                <div class="card" style="border-color: ${unlockedNode ? 'var(--immortal-cyan)' : 'rgba(255,255,255,0.08)'};">
                    <div class="card-info">
                        <h4>${n.name} ${unlockedNode ? '<span class="lvl-tag">AÇIK</span>' : `<span class="tier-tag">Gereken: Üst Diyar Sv.${n.reqAscend}</span>`}</h4>
                        <p>${n.desc}</p>
                        <div class="card-effect" style="color:var(--gold-bright);">${n.bonusText}</div>
                    </div>
                    <button type="button" class="btn btn-cyan" ${canUnlock ? "" : "disabled"} onclick="unlockThroneNode('${n.id}')">
                        ${unlockedNode ? "Aktif" : (reqMet ? `👑 Tahtı Aç (${n.cost} Kristal)` : "🔒 Kilitli")}
                    </button>
                </div>`;
        }).join("")}
    ` : "");

    const decreesHtml = (typeof DIVINE_DECREES_DATA !== "undefined") ? `
        <div class="feature-banner" style="border-color: var(--gold-bright); margin-top: 4px;">
            <h3 style="color: var(--gold-bright);">🌠 Üst İlahi Diyar Kanun Mühürleri</h3>
            <p>Evrenin kurallarını baştan yazan kalıcı ilahi mühürler.</p>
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
            <div style="font-size:0.76rem; margin-top:5px; line-height:1.45;">
                <div>${domains.swordSpaceDomain ? "✅" : "🔒"} <strong>Kılıç Boyutu Alanı (Kılıç + Uzay Sv.8):</strong> Düşman savunmasının %60'ını yok sayar.</div>
                <div>${domains.timeLifeDomain ? "✅" : "🔒"} <strong>Ölümsüz Döngü Alanı (Zaman + Yaşam Sv.8):</strong> Ölümcül darbede 60 sn'de bir %50 canla diriltir.</div>
                <div>${domains.allLawsDomain ? "✅" : "🔒"} <strong>Kaos Yaratılış Alanı (Tüm Yasalar Sv.12):</strong> Tüm Qi ve Kristal üretimini 2.5x katlar.</div>
            </div>
        </div>
    `;

    const karmaPathsHtml = `
        <div class="feature-banner" style="border-color: var(--gold);">
            <h3 style="color: var(--gold-bright);">☯️ Göksel Saray & Kan Sunağı (Mevcut Karma: ${k})</h3>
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

    container.innerHTML = throneHtml + decreesHtml + karmaPathsHtml + domainsHtml + `
        <div class="feature-banner" style="margin-top:4px;">
            <h3 style="color: var(--purple);">🌌 Evrensel Dao Yasaları</h3>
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

function updateUI() {
    if (typeof REALMS === "undefined") return;
    if (uiNeedsFullRender) { renderActiveTab(); uiNeedsFullRender = false; }

    const pStats = getPlayerStats();
    const reqQi = getRequiredQi();
    const qps = getQiPerSecond();
    const clickQi = getClickQi();
    const root = getCurrentRoot();

    document.getElementById("top-qi").textContent = formatNum(state.qi);
    document.getElementById("top-stones").textContent = formatNum(state.stones);
    document.getElementById("top-herbs").textContent = formatNum(state.herbs);
    document.getElementById("top-cores").textContent = formatNum(state.cores);
    document.getElementById("top-scrolls").textContent = formatNum(state.scrolls);
    document.getElementById("top-contrib").textContent = formatNum(state.contrib);
    document.getElementById("top-crystals").textContent = formatNum(state.crystals || 0);
    document.getElementById("top-dao").textContent = formatNum(state.daoPoints);

    const titleEl = document.getElementById("active-title-display");
    if (state.activeTitle) {
        titleEl.style.display = "inline-block";
        titleEl.textContent = `「${state.activeTitle}」`;
    } else {
        titleEl.style.display = "none";
    }

    document.getElementById("rebirth-count-badge").textContent = `Yaşam #${state.rebirthCount + 1}`;
    document.getElementById("realm-title").textContent = REALMS[state.realmIndex].name;
    document.getElementById("realm-stage").textContent = SUB_STAGES[state.subStageIndex];
    document.getElementById("spirit-root-badge").textContent = `${root.name} (${ROOT_TIERS[state.spiritRootTier || 0]})`;

    const ascBadge = document.getElementById("ascend-badge");
    if ((state.ascensionLevel || 0) > 0) { ascBadge.style.display = "inline-block"; ascBadge.textContent = `🌠 Üst Diyar Sv.${state.ascensionLevel}`; }
    else ascBadge.style.display = "none";

    const sealBadge = document.getElementById("seal-badge");
    if (state.heavenlySeals > 0) { sealBadge.style.display = "inline-block"; sealBadge.textContent = `⚡ ${state.heavenlySeals} Mühür (+%${state.heavenlySeals * 15})`; }
    else sealBadge.style.display = "none";

    const pagodaBadge = document.getElementById("pagoda-badge");
    if ((state.pagodaFloor || 0) > 0) { pagodaBadge.style.display = "inline-block"; pagodaBadge.textContent = `🗼 Kule Kat ${state.pagodaFloor}`; }
    else pagodaBadge.style.display = "none";

    const sectBadge = document.getElementById("sect-rank-badge");
    if (state.sect) { sectBadge.style.display = "inline-block"; sectBadge.textContent = `🏯 ${state.ownSect.founded ? "Tarikat Patriği" : SECT_RANKS[state.sectRankIndex]}`; }
    else sectBadge.style.display = "none";

    const k = Math.round(state.karma || 0);
    document.getElementById("karma-pointer").style.left = `${((k + 100) / 200) * 100}%`;
    document.getElementById("karma-label").textContent = k > 15 ? `Göksel (+${k})` : (k < -15 ? `Şeytani (${k})` : `Dengeli (${k})`);

    const qiPct = Math.min(100, (state.qi / reqQi) * 100);
    document.getElementById("qi-bar-text").textContent = `${formatNum(state.qi)} / ${formatNum(reqQi)}`;
    document.getElementById("qi-bar-fill").style.width = `${qiPct}%`;

    state.hp = Math.min(pStats.maxHp, Math.max(0, state.hp));
    document.getElementById("hp-bar-text").textContent = `${formatNum(Math.ceil(state.hp))} / ${formatNum(pStats.maxHp)}`;
    document.getElementById("hp-bar-fill").style.width = `${(state.hp / pStats.maxHp) * 100}%`;

    document.getElementById("stat-qps").textContent = `+${formatNum(qps)} / sn`;
    document.getElementById("stat-click").textContent = `+${formatNum(clickQi)} / tık`;
    document.getElementById("stat-atk").textContent = formatNum(pStats.atk);
    document.getElementById("stat-def").textContent = `${formatNum(pStats.def)} / %${pStats.critChance}`;
    document.getElementById("btn-click-val").textContent = formatNum(clickQi);

    const isMaxOrigin = state.realmIndex === REALMS.length - 1 && state.subStageIndex === SUB_STAGES.length - 1;
    const btBtn = document.getElementById("btn-breakthrough");
    const ascBtn = document.getElementById("btn-ascend");

    if (isMaxOrigin) {
        btBtn.style.display = "none"; ascBtn.style.display = "block";
        ascBtn.disabled = state.qi < reqQi;
        ascBtn.textContent = `🌠 Üst İlahi Diyara Yüksel (+${((state.ascensionLevel || 0) + 1) * 15} Kristal)`;
    } else {
        btBtn.style.display = "block"; ascBtn.style.display = "none";
        btBtn.disabled = state.qi < reqQi || tribulationState.active;
        if (state.subStageIndex === SUB_STAGES.length - 1) {
            btBtn.innerHTML = `⛈️ GÖKSEL SINAVA GİR (${REALMS[state.realmIndex + 1].name})`;
            btBtn.style.borderColor = "var(--purple)"; btBtn.style.color = "#d29bfd";
        } else {
            btBtn.innerHTML = `⚡ Atılım Yap (<span id="bt-chance">${getBreakthroughChance()}</span>% Şans)`;
            btBtn.style.borderColor = ""; btBtn.style.color = "";
        }
    }

    const autoBtRow = document.getElementById("auto-bt-container");
    if ((state.daoUpgrades.dao_auto_bt || 0) > 0) {
        autoBtRow.style.display = "flex";
        const toggleBtn = document.getElementById("btn-toggle-autobt");
        toggleBtn.textContent = state.autoBreakthrough ? "AÇIK" : "Kapalı";
        toggleBtn.style.color = state.autoBreakthrough ? "var(--jade)" : "var(--text-muted)";
    }

    const buffsEl = document.getElementById("buffs-list");
    let buffsHtml = [];
    if (state.buffs.breakthroughBonus > 0) buffsHtml.push(`<span class="buff-pill" style="background: rgba(155,89,182,0.2); color:#d29bfd;">💊 Atılım +%${state.buffs.breakthroughBonus}</span>`);
    if (state.buffs.qiMultTimer > 0) buffsHtml.push(`<span class="buff-pill" style="background: rgba(46,204,113,0.2); color:var(--jade);">⚗️ İksir (${Math.ceil(state.buffs.qiMultTimer)}s)</span>`);
    if ((state.buffs.heavenBlessTimer || 0) > 0) buffsHtml.push(`<span class="buff-pill" style="background: rgba(56,189,248,0.2); color:var(--righteous);">😇 Göksel Kutsama (${Math.ceil(state.buffs.heavenBlessTimer)}s)</span>`);
    if ((state.buffs.bloodAltarTimer || 0) > 0) buffsHtml.push(`<span class="buff-pill" style="background: rgba(244,63,94,0.2); color:#ff9f9e;">😈 Kan Sunağı (${Math.ceil(state.buffs.bloodAltarTimer)}s)</span>`);
    if ((state.staggerBrokenTimer || 0) > 0) buffsHtml.push(`<span class="buff-pill" style="background: rgba(241,196,15,0.2); color:var(--gold-bright);">💥 Denge Kırıldı (${Math.ceil(state.staggerBrokenTimer)}s)</span>`);
    if ((state.poisonTimer || 0) > 0) buffsHtml.push(`<span class="buff-pill" style="background: rgba(231,76,60,0.25); color:#ff7675;">☣️ Zehir (${Math.ceil(state.poisonTimer)}s)</span>`);
    buffsEl.innerHTML = buffsHtml.length ? buffsHtml.join(" ") : `<span style="color: var(--text-muted); font-style: italic;">Aktif etki yok</span>`;

    document.getElementById("enemy-name").textContent = state.combat.enemyName + ((state.enemyFrozenTimer || 0) > 0 ? " ❄️[DONDURULDU]" : "");
    document.getElementById("enemy-stats").textContent = `Saldırı: ${formatNum(state.combat.enemyAtk)} | Savunma: ${formatNum(state.combat.enemyDef)}`;
    document.getElementById("enemy-hp-text").textContent = `${formatNum(Math.max(0, Math.ceil(state.combat.enemyHp)))} / ${formatNum(state.combat.enemyMaxHp)}`;
    document.getElementById("enemy-hp-bar").style.width = `${Math.max(0, (state.combat.enemyHp / state.combat.enemyMaxHp) * 100)}%`;

    const stg = Math.floor(state.enemyStagger || 0);
    document.getElementById("stagger-text").textContent = (state.staggerBrokenTimer || 0) > 0 ? `💥 KIRILDI (${Math.ceil(state.staggerBrokenTimer)}s)` : `${stg} / 100`;
    document.getElementById("stagger-bar").style.width = `${(state.staggerBrokenTimer || 0) > 0 ? 100 : stg}%`;

    const activeStance = state.combatStance || "balanced";
    ["offensive", "balanced", "defensive"].forEach(st => {
        const b = document.getElementById("btn-stance-" + st);
        if (b) b.classList.toggle("active", activeStance === st);
    });
    const stanceHint = document.getElementById("stance-passive-hint");
    if (stanceHint) {
        if ((state.daoHarmonyTimer || 0) > 0) stanceHint.textContent = `✨ DAO UYUMU AKTİF (${Math.ceil(state.daoHarmonyTimer)}s): Yetenek Kılıç Niyeti bedeli -%35!`;
        else if (activeStance === "offensive") stanceHint.textContent = "⚔️ Hücum Pasifi: Kritik vuruşlarda +8 ekstra Kılıç Niyeti kazanır.";
        else if (activeStance === "defensive") stanceHint.textContent = "🛡️ Savunma Pasifi: Alınan hasarın %20'sini yansıtır & zehir süresini yarılar.";
        else stanceHint.textContent = "⚖️ Dengeli Dao: Duruş değiştirmek 6 sn Dao Uyumu sağlar (-%35 Niyet bedeli).";
    }

    const intent = Math.floor(state.swordIntent || 0);
    document.getElementById("intent-text").textContent = `${intent} / 100`;
    document.getElementById("intent-bar").style.width = `${intent}%`;

    const cSlash = getSkillIntentCost(35);
    const cFreeze = getSkillIntentCost(50);
    const cBlood = getSkillIntentCost(40);
    const sBtn = document.getElementById("btn-skill-slash");
    const fBtn = document.getElementById("btn-skill-freeze");
    const bBtn = document.getElementById("btn-skill-blood");
    if (sBtn) { sBtn.disabled = intent < cSlash; sBtn.textContent = `⚡ Gök Yaran (${cSlash})`; }
    if (fBtn) { fBtn.disabled = intent < cFreeze; fBtn.textContent = `⏳ Zaman Dondur (${cFreeze})`; }
    if (bBtn) { bBtn.disabled = intent < cBlood; bBtn.textContent = `🩸 Kan Kurbanı (${cBlood})`; }

    const talCount = state.talismans.lightning_talisman || 0;
    const talBtn = document.getElementById("btn-use-lightning-talisman");
    if (talBtn) { talBtn.textContent = `⚡ Yıldırım Tılsımı (${talCount})`; talBtn.disabled = talCount <= 0; }
}

let lastTick = Date.now(), combatAccum = 0, autoSaveAccum = 0, randomEventAccum = 0, autoAscendAccum = 0;

function gameLoop() {
    const now = Date.now();
    const dt = Math.min(1.0, (now - lastTick) / 1000);
    lastTick = now;
    const timerSpeed = getTimerSpeedMult();

    state.qi += getQiPerSecond() * dt;
    state.crystals = (state.crystals || 0) + getPlanetCrystalRate() * dt;

    if (state.ownSect.founded && (state.ownSect.guildRegions || 0) > 0) {
        state.ownSect.guildTimer = (state.ownSect.guildTimer || 60) - dt * timerSpeed;
        if (state.ownSect.guildTimer <= 0) {
            state.ownSect.guildTimer = 60;
            const tax = state.ownSect.guildRegions * 400 * (state.realmIndex + 1);
            state.stones += tax;
            addLog(`🗺️ Tarikat bölgelerinden <strong>+${formatNum(tax)} Ruh Taşı</strong> vergi toplandı.`, "log-qi");
        }
    }

    // Kıtasal Haraç & Karşı Saldırı (İsyan) Sistemi
    if (state.ownSect.founded && state.sectWars) {
        const hasConqueredAny = Object.values(state.sectWars).some(w => w.conquered);
        if (hasConqueredAny) {
            if (state.activeRebellion) {
                state.activeRebellion.timer -= dt;
                if (state.activeRebellion.timer <= 0) {
                    addLog(`⚠️ <strong>${state.activeRebellion.sectName}</strong> isyanı bastırılamadı; bu dakikanın haracı yağmalandı!`, "log-danger");
                    state.activeRebellion = null;
                    triggerFullRender();
                }
            } else {
                state.warTributeTimer = (state.warTributeTimer || 60) - dt * timerSpeed;
                if (state.warTributeTimer <= 0) {
                    state.warTributeTimer = 60;
                    const genFormMult = state.ownSect?.generals?.gen_formation ? 1.5 : 1.0;
                    let tribStones = 0, tribCores = 0, tribScrolls = 0, tribCrystals = 0;
                    if (state.sectWars.crimson_alliance?.conquered) { tribStones += Math.floor(1500 * genFormMult); tribCores += 2; }
                    if (state.sectWars.sky_sword_empire?.conquered) { tribScrolls += 1; tribCrystals += Math.ceil(2 * genFormMult); }
                    if (state.sectWars.eternal_chaos_dynasty?.conquered) { tribScrolls += 2; tribCrystals += Math.ceil(5 * genFormMult); }
                    if (tribStones > 0 || tribScrolls > 0) {
                        state.stones += tribStones; state.cores += tribCores; state.scrolls += tribScrolls; state.crystals = (state.crystals || 0) + tribCrystals;
                        addLog(`👑 Kıtasal Haraç: +${formatNum(tribStones)} Taş, +${tribCores} Çekirdek, +${tribScrolls} Parşömen, +${tribCrystals} Kristal`, "log-break");
                    }
                    // %25 ihtimalle fethedilen tarikatlardan biri karşı saldırı başlatır
                    if (Math.random() < 0.25) {
                        const conqueredList = RIVAL_SECTS_WAR.filter(w => state.sectWars[w.id]?.conquered);
                        if (conqueredList.length > 0) {
                            const rebel = conqueredList[Math.floor(Math.random() * conqueredList.length)];
                            const extraTime = state.ownSect?.generals?.gen_sword ? 15 : 0;
                            state.activeRebellion = { sectId: rebel.id, sectName: rebel.name, reqPower: rebel.basePower * 2.5, timer: 45 + extraTime };
                            SoundFX.thunder();
                            addLog(`🚨 <strong>KARŞI SALDIRI!</strong> ${rebel.name} isyan başlattı! Tarikat sekmesinden savunmaya geç!`, "log-danger");
                            triggerFullRender();
                        }
                    }
                }
            }
        }
    }

    // İç Dünya Ekosistem Üretimi
    if (state.innerWorld.created && state.innerWorld.buildings) {
        const b = state.innerWorld.buildings;
        if ((b.beast_ranch || 0) > 0 || (b.sage_academy || 0) > 0) {
            state.innerWorld.ecoTimer = (state.innerWorld.ecoTimer || 60) - dt * timerSpeed;
            if (state.innerWorld.ecoTimer <= 0) {
                state.innerWorld.ecoTimer = 60;
                if ((b.beast_ranch || 0) > 0) state.cores += b.beast_ranch * 2;
                if ((b.sage_academy || 0) > 0) state.contrib += b.sage_academy * 15;
            }
        }
    }

    if (state.buffs.qiMultTimer > 0) state.buffs.qiMultTimer = Math.max(0, state.buffs.qiMultTimer - dt);
    if ((state.buffs.heavenBlessTimer || 0) > 0) state.buffs.heavenBlessTimer = Math.max(0, state.buffs.heavenBlessTimer - dt);
    if ((state.buffs.bloodAltarTimer || 0) > 0) state.buffs.bloodAltarTimer = Math.max(0, state.buffs.bloodAltarTimer - dt);
    if (state.worldBoss.cooldown > 0) state.worldBoss.cooldown = Math.max(0, state.worldBoss.cooldown - dt);
    if (state.dungeon.cooldown > 0) state.dungeon.cooldown = Math.max(0, state.dungeon.cooldown - dt);
    if ((state.voidRiftCooldown || 0) > 0) state.voidRiftCooldown = Math.max(0, state.voidRiftCooldown - dt);
    if ((state.enemyFrozenTimer || 0) > 0) state.enemyFrozenTimer = Math.max(0, state.enemyFrozenTimer - dt);
    if ((state.bloodSacrificeTimer || 0) > 0) state.bloodSacrificeTimer = Math.max(0, state.bloodSacrificeTimer - dt);
    if ((state.daoHarmonyTimer || 0) > 0) state.daoHarmonyTimer = Math.max(0, state.daoHarmonyTimer - dt);
    if ((state.staggerBrokenTimer || 0) > 0) state.staggerBrokenTimer = Math.max(0, state.staggerBrokenTimer - dt);
    if ((state.burnTimer || 0) > 0) state.burnTimer = Math.max(0, state.burnTimer - dt);
    if ((state.rebirthDomainCooldown || 0) > 0) state.rebirthDomainCooldown = Math.max(0, state.rebirthDomainCooldown - dt);
    if ((state.tournamentCooldown || 0) > 0) state.tournamentCooldown = Math.max(0, state.tournamentCooldown - dt);
    if (state.cauldronCombos) {
        for (const k of Object.keys(state.cauldronCombos)) {
            if (state.cauldronCombos[k] > 0) state.cauldronCombos[k] = Math.max(0, state.cauldronCombos[k] - dt);
        }
    }

    if (!state.abode.gardenReady) {
        state.abode.gardenTimer -= dt * timerSpeed;
        if (state.abode.gardenTimer <= 0) {
            state.abode.gardenTimer = 0; state.abode.gardenReady = true;
            if (activeTabId === "abode") triggerFullRender();
        }
    }

    if (state.ownSect.expeditionTimer > 0) {
        state.ownSect.expeditionTimer -= dt * timerSpeed;
        if (state.ownSect.expeditionTimer <= 0) {
            state.ownSect.expeditionTimer = 0;
            const dCount = state.ownSect.disciples;
            if (state.ownSect.expeditionType === "stones") { const g = dCount * 180 * (state.realmIndex + 1); state.stones += g; addLog(`🚀 Öğrencilerin seferden <strong>+${formatNum(g)} Ruh Taşı</strong> ile döndü!`, "log-qi"); }
            else { const g = dCount * 12 * (state.realmIndex + 1); state.herbs += g; addLog(`🚀 Öğrencilerin seferden <strong>+${formatNum(g)} Bitki</strong> ile döndü!`, "log-alchemy"); }
            if (activeTabId === "sect") triggerFullRender();
        }
    }

    const pStats = getPlayerStats();
    if (!state.combat.active && state.hp < pStats.maxHp) state.hp = Math.min(pStats.maxHp, state.hp + pStats.hpRegen * dt);
    if ((state.poisonTimer || 0) > 0) { state.poisonTimer = Math.max(0, state.poisonTimer - dt); state.hp = Math.max(1, state.hp - pStats.maxHp * 0.03 * dt); }

    autoAscendAccum += dt;
    if (autoAscendAccum >= 0.4) {
        autoAscendAccum = 0;
        if ((state.daoUpgrades.dao_auto_bt || 0) > 0 && state.autoBreakthrough && state.subStageIndex < SUB_STAGES.length - 1 && state.qi >= getRequiredQi()) {
            attemptBreakthrough();
        }
        if ((state.daoUpgrades.dao_auto_pagoda || 0) > 0 && state.pagodaFloor < 100) {
            climbPagoda(true);
        }
        if ((state.daoUpgrades.dao_auto_trib || 0) > 0 && tribulationState.active) {
            tribulationAction("shield");
        }
    }

    if (state.combat.active) {
        if ((state.autoHealEnabled || state.combatBeltAuto !== false) && state.hp < pStats.maxHp * 0.35 && state.herbs >= 4) {
            craftPotion("vitality_paste");
        }
        combatAccum += dt;
        if (combatAccum >= 1.0) { combatAccum = 0; processCombatTick(); }
    }

    randomEventAccum += dt; if (randomEventAccum >= 75) { randomEventAccum = 0; triggerRandomEvent(); }
    autoSaveAccum += dt; if (autoSaveAccum >= 20) { autoSaveAccum = 0; saveGame(false); }

    updateUI();
    requestAnimationFrame(gameLoop);
}

window.addEventListener("DOMContentLoaded", () => {
    loadGame();
    if (window.innerWidth <= 980) {
        selectMobileCategory("cultivation", document.querySelector(".mob-nav-btn[data-group='cultivation']"));
    }
    triggerFullRender();
    updateUI();
    requestAnimationFrame(gameLoop);
});

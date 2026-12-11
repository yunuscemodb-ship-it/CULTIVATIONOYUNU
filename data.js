/* =====================================================================
   OYUN VERİ TABANI VE STATİK TANIMLAR (V7 — EBEDİ KAOS)
   ===================================================================== */

const REALMS = [
    { name: "Qi Yoğunlaştırma", baseQi: 100, growth: 1.45, baseChance: 95, statMult: 1 },
    { name: "Temel Oluşturma", baseQi: 2500, growth: 1.55, baseChance: 82, statMult: 4 },
    { name: "Altın Çekirdek", baseQi: 75000, growth: 1.65, baseChance: 70, statMult: 18 },
    { name: "Yeni Doğan Ruh", baseQi: 2800000, growth: 1.75, baseChance: 58, statMult: 80 },
    { name: "Ruh Dönüşümü", baseQi: 120000000, growth: 1.85, baseChance: 45, statMult: 380 },
    { name: "Ölümsüzlüğe Yükseliş", baseQi: 6500000000, growth: 2.0, baseChance: 32, statMult: 2000 }
];

const SUB_STAGES = [
    "1. Aşama (Erken)", "2. Aşama (Erken)", "3. Aşama (Erken)",
    "4. Aşama (Orta)",  "5. Aşama (Orta)",  "6. Aşama (Orta)",
    "7. Aşama (Geç)",   "8. Aşama (Geç)",   "9. Aşama (Zirve)"
];

const TECHNIQUES_DATA = [
    { id: "breathing", name: "Göksel Nefes Tekniği", desc: "Evrendeki saf Qi'yi meridyenlerine çekerek pasif Qi üretimini artırır.", baseCost: 15, costScale: 1.28, currency: "qi", effectText: (lvl) => `+${formatNum(lvl * 1.5)} Temel Qi/sn` },
    { id: "focus", name: "İçsel Odaklanma Sutrası", desc: "Zihnini berraklaştırarak her meditasyon tıklamasının verimini yükseltir.", baseCost: 25, costScale: 1.32, currency: "qi", effectText: (lvl) => `+${formatNum(lvl * 2)} Tıklama Qi` },
    { id: "meridian", name: "Dokuz Meridyen Arındırması", desc: "Enerji kanallarını genişleterek tüm Qi kazançlarına çarpan ekler.", baseCost: 40, costScale: 1.45, currency: "stones", effectText: (lvl) => `Tüm Qi Kazancı x${(1 + lvl * 0.25).toFixed(2)}` },
    { id: "body_tempering", name: "Yeşim Kemik Vücut Terbiyesi", desc: "Fiziksel bedenini Qi ile döverek maksimum can ve savunma sağlar.", baseCost: 30, costScale: 1.35, currency: "stones", effectText: (lvl) => `+${formatNum(lvl * 40)} Can, +${formatNum(lvl * 4)} Savunma` },
    { id: "void_scripture", name: "Hiçlik ve Yıldız Yazıtı", desc: "Kadim yıldız özünü emerek pasif Qi üretimini üstel biçimde katlar.", baseCost: 5000, costScale: 1.55, currency: "qi", effectText: (lvl) => `Pasif Qi x${(1 + lvl * 0.4).toFixed(2)}` },
    { id: "chaos_sutra", name: "🌌 Kaos Yaratılış Sutrası (V7)", desc: "Evren öncesi ilkel kaosu emerek hem tıklama hem pasif Qi üretimini katlar.", baseCost: 150000, costScale: 1.75, currency: "qi", effectText: (lvl) => `Tüm Qi Üretimi x${(1 + lvl * 0.65).toFixed(2)}` }
];

const MERIDIAN_POINTS = [
    { id: "dantian", name: "Alt Dantian Merkezi", desc: "Qi depolama ve üretim çekirdeği.", cost: 150, currency: "qi", bonusText: "+%25 Tüm Qi Kazancı" },
    { id: "yongquan", name: "Yongquan (Fışkıran Pınar)", desc: "Toprak enerjisini ayak tabanından çeker.", cost: 45, currency: "stones", bonusText: "+%20 Meditasyon Gücü" },
    { id: "laogong", name: "Laogong (Avuç Sarayı)", desc: "Saldırılara saf Qi dalgası ekler.", cost: 80, currency: "stones", bonusText: "+%20 Saldırı Gücü" },
    { id: "tanzhong", name: "Tanzhong (Göğüs Merkezi)", desc: "Nefes akışını pürüzsüzleştirir.", cost: 1200, currency: "qi", bonusText: "+%30 Pasif Qi/sn" },
    { id: "mingmen", name: "Mingmen (Yaşam Kapısı)", desc: "Yaşam özünü ve yenilenmeyi güçlendirir.", cost: 180, currency: "stones", bonusText: "+%30 Maksimum Can" },
    { id: "yintang", name: "Yintang (Üçüncü Göz)", desc: "Ruhani sezgiyi ve kritik isabeti keskinleştirir.", cost: 4, currency: "cores", bonusText: "+%12 Kritik Vuruş Şansı" },
    { id: "baihui", name: "Baihui (Yüz Buluşma)", desc: "Göksel enerjiyle doğrudan bağlantı kurar.", cost: 25000, currency: "qi", bonusText: "+%5 Kalıcı Atılım Şansı" },
    { id: "niwan", name: "Niwan Sarayı (Ruh Tahtı)", desc: "İlahi bilinci uyandırarak tüm statları yüceltir.", cost: 2, currency: "scrolls", bonusText: "+%40 Tüm Savaş & Qi Gücü" }
];

const FUSION_ARTS = [
    {
        id: "stellar_breathing", name: "⭐ Yıldız Nefesi Ölümsüz Sanatı",
        desc: "Göksel Nefes (Sv.15) + Hiçlik Yazıtı (Sv.5) sentezlenerek pasif Qi üretimini 2.5 katına çıkarır.",
        reqTech1: { id: "breathing", lvl: 15 }, reqTech2: { id: "void_scripture", lvl: 5 },
        scrollCost: 1, bonusText: "Pasif Qi Üretimi x2.5"
    },
    {
        id: "vajra_soul", name: "⚡ Elmas Beden & İlahi Odak Sanatı",
        desc: "İçsel Odaklanma (Sv.15) + Yeşim Kemik (Sv.10) sentezlenerek tıklama gücünü ve savunmayı katlar.",
        reqTech1: { id: "focus", lvl: 15 }, reqTech2: { id: "body_tempering", lvl: 10 },
        scrollCost: 2, bonusText: "Tıklama Qi x2.5 & Savunma x1.8"
    },
    {
        id: "primordial_chaos_art", name: "🌌 İlkel Kaos Hükümdarlığı Sanatı (V7)",
        desc: "Dokuz Meridyen (Sv.15) + Kaos Sutrası (Sv.5) birleştirilerek tüm savaş ve Qi değerlerini 2x katlar.",
        reqTech1: { id: "meridian", lvl: 15 }, reqTech2: { id: "chaos_sutra", lvl: 5 },
        scrollCost: 4, bonusText: "Tüm Qi & Savaş Gücü x2.0"
    }
];

const FORMATIONS_DATA = [
    { id: "star_array", name: "🔯 Dokuz Yıldız Qi Toplama Formasyonu", desc: "Mağara çevresindeki yıldız enerjisini emerek pasif Qi akışını katlar.", baseCost: 200, costScale: 1.75, currency: "stones", effectText: (lvl) => `Pasif Qi x${(1 + lvl * 0.35).toFixed(2)}` },
    { id: "sword_array", name: "⚔️ Göksel Kılıç Bariyeri Formasyonu", desc: "Göksel Sınav yıldırımlarını saptırır ve savunmayı güçlendirir.", baseCost: 3, costScale: 1.85, currency: "cores", effectText: (lvl) => `Sınav Direnci +%${Math.min(50, lvl * 6)}, Savunma x${(1 + lvl * 0.25).toFixed(2)}` }
];

const POTIONS_DATA = [
    { id: "breakthrough_pill", name: "Temel Atılım İksiri", desc: "Sonraki atılım denemesinde başarı şansını +%15 artırır.", cost: { herbs: 5, stones: 15 }, type: "breakthrough_boost" },
    { id: "qi_gathering_pill", name: "Ruhani Yoğunlaşma İksiri", desc: "60 saniye boyunca tüm Qi kazanımlarını katlar.", cost: { herbs: 8, qi: 200 }, type: "qi_mult" },
    { id: "healing_pill", name: "Kızıl Nilüfer Şifa Hapı", desc: "Anında maksimum Yaşam Özünün %65'ini yeniler.", cost: { herbs: 3, stones: 5 }, type: "heal" },
    { id: "dragon_marrow_pill", name: "Ejderha İliği İksiri", desc: "Atılım şansını +%25 artırır ve mevcut Qi'yi %15 doldurur.", cost: { cores: 3, herbs: 15 }, type: "super_breakthrough" }
];

const TALISMANS_DATA = [
    { id: "lightning_talisman", name: "⚡ Dokuz Gök Yıldırım Tılsımı", desc: "Savaşta aktif edildiğinde rakibin mevcut canının %45'ini anında vurur.", cost: { stones: 90, cores: 1 } },
    { id: "ward_talisman", name: "🛡️ Yıldırım Bariyeri Tılsımı", desc: "Bir sonraki Göksel Sınavda alacağın toplam yıldırım hasarını %50 azaltır.", cost: { stones: 150, herbs: 12 } }
];

const ZONES_DATA = [
    { name: "Sisli Çam Ormanı", reqRealm: 0, reqAscend: 0, enemies: [
        { name: "Vahşi Ruh Tilkisi", hp: 35, atk: 4, def: 1, stones: 4, herbs: 1, coreChance: 0.12 },
        { name: "Zehirli Yeşim Yılanı", hp: 55, atk: 7, def: 2, stones: 7, herbs: 2, coreChance: 0.18 }
    ]},
    { name: "Kızıl Kaya Vadisi", reqRealm: 1, reqAscend: 0, enemies: [
        { name: "Demir Postlu Ayı", hp: 280, atk: 28, def: 12, stones: 28, herbs: 4, coreChance: 0.28 },
        { name: "Alev Kanatlı Şahin", hp: 420, atk: 42, def: 16, stones: 45, herbs: 6, coreChance: 0.38 }
    ]},
    { name: "Kadim Ruh Harabeleri", reqRealm: 2, reqAscend: 0, enemies: [
        { name: "Taş Muhafız Golem", hp: 2400, atk: 190, def: 85, stones: 180, herbs: 14, coreChance: 0.55 },
        { name: "Karanlık Tarikat Kaçağı", hp: 3600, atk: 275, def: 110, stones: 290, herbs: 20, coreChance: 0.68 }
    ]},
    { name: "Göksel Ejderha Zirvesi", reqRealm: 3, reqAscend: 0, enemies: [
        { name: "Yıldırım Boynuzlu Kirin", hp: 22000, atk: 1450, def: 600, stones: 1400, herbs: 55, coreChance: 0.85 },
        { name: "Kadim Boşluk Ejderhası", hp: 45000, atk: 2600, def: 1100, stones: 3200, herbs: 90, coreChance: 1.0 }
    ]},
    { name: "🌠 Üst Diyar: Kaos Boşluğu", reqRealm: 0, reqAscend: 1, enemies: [
        { name: "İlahi Zırhlı Boşluk Muhafızı", hp: 320000, atk: 18000, def: 8500, stones: 18000, herbs: 450, coreChance: 1.0, crystalChance: 0.35 },
        { name: "Yıldız Yutan Kadim Leviathan", hp: 750000, atk: 35000, def: 16000, stones: 42000, herbs: 950, coreChance: 1.0, crystalChance: 0.65 }
    ]},
    { name: "🌌 Ebedi Kaos Çekirdeği (V7)", reqRealm: 0, reqAscend: 2, enemies: [
        { name: "Zaman-Uzay Yırtıcısı", hp: 6500000, atk: 280000, def: 130000, stones: 250000, herbs: 4500, coreChance: 1.0, crystalChance: 0.90 },
        { name: "İlk Yaratılış Titanı", hp: 18000000, atk: 650000, def: 320000, stones: 750000, herbs: 12000, coreChance: 1.0, crystalChance: 1.0 }
    ]}
];

const ARTIFACT_TIERS = ["Ölümlü", "Ruhani", "Göksel", "Kadim", "Ölümsüz", "İlahi", "Ebedi Kaos"];
const ARTIFACTS_DATA = [
    { id: "spirit_sword", name: "Gökkuşağı Uçan Kılıcı", desc: "Saldırı gücünü artırır. Her 10 seviyede bir aşılama ile rütbe atlar.", baseCost: 25, costScale: 1.4, currency: "stones", effectText: (lvl, tier) => `+${formatNum(lvl * 8 * Math.pow(1.6, tier))} Saldırı Gücü` },
    { id: "jade_pendant", name: "Koruyucu Yeşim Kolye", desc: "Savunma ve can yenileme sağlar. Aşılandıkça kalkan gücü katlanır.", baseCost: 30, costScale: 1.4, currency: "stones", effectText: (lvl, tier) => `+${formatNum(lvl * 5 * Math.pow(1.6, tier))} Savunma, +${(lvl * 1.5 * Math.pow(1.5, tier)).toFixed(1)} Can/sn` },
    { id: "harvest_bag", name: "Evren Depolama Kesesi", desc: "Savaş ganimetlerini arındırarak Ruh Taşı ve Bitki kazancını artırır.", baseCost: 2, costScale: 1.55, currency: "cores", effectText: (lvl, tier) => `Ganimet Kazancı x${(1 + lvl * 0.25 * (1 + tier * 0.5)).toFixed(2)}` }
];

const DIVINE_FORGE_ITEMS = [
    { id: "chaos_blade", name: "🔥 Kaos Yaratılış Kılıcı", desc: "İlahi kristallerden dövülmüş efsanevi silah. Saldırı gücünü kalıcı katlar.", baseCost: 5, costScale: 2.2, currency: "crystals", effectText: (lvl) => lvl > 0 ? `Saldırı x${(1 + lvl * 0.65).toFixed(2)}` : "Dövülmedi" },
    { id: "astral_armor", name: "🛡️ Yıldız Özü Zırhı", desc: "Yıldız çekirdeğinden dövülen zırh. Savunma ve maksimum canı katlar.", baseCost: 5, costScale: 2.2, currency: "crystals", effectText: (lvl) => lvl > 0 ? `Can & Savunma x${(1 + lvl * 0.65).toFixed(2)}` : "Dövülmedi" },
    { id: "spacetime_ring", name: "💍 Zaman-Uzay Hükümdar Yüzüğü (V7)", desc: "Zaman ve uzayı bükerek hem Qi kazancını hem de savaş ganimetlerini katlar.", baseCost: 8, costScale: 2.4, currency: "crystals", effectText: (lvl) => lvl > 0 ? `Qi & Ganimet x${(1 + lvl * 0.75).toFixed(2)}` : "Dövülmedi" }
];

const RUNES_DATA = [
    { id: "rune_vampire", name: "🩸 Vampirik Kan Rünü", desc: "Savaşta her saldırıda verdiğin hasarın %8'i kadar Yaşam Özü yeniler.", cost: 4, currency: "cores", bonusText: "Saldırı Başına +%8 Can Çalma" },
    { id: "rune_thunder", name: "⚡ Gök Gürültüsü Rünü", desc: "Kritik vuruş hasarına kalıcı +%60 çarpan işler.", cost: 6, currency: "cores", bonusText: "+%60 Kritik Hasar" },
    { id: "rune_wisdom", name: "💠 Kadim Bilgelik Rünü", desc: "Savaşta yaptığın her vuruşta meditasyon gücün kadar anlık Qi kazandırır.", cost: 3, currency: "crystals", bonusText: "Vuruş Başına +1x Meditasyon Qi" },
    { id: "rune_annihilation", name: "🌌 Kaos Yok Oluş Rünü (V7)", desc: "Kritik vuruş ihtimaline kalıcı +%15 ekler ve saldırıyı %25 artırır.", cost: 10, currency: "crystals", bonusText: "+%15 Kritik Şans & +%25 Saldırı" }
];

const PLANETS_DATA = [
    { id: "planet_flame", name: "🔥 Kızıl Güneş Gezegeni", desc: "Ateş özüyle dolu yıldız. Fethedildiğinde saniyede +0.25 İlahi Kristal ve pasif Qi sağlar.", reqPower: 50000, crystalRate: 0.25, qiMult: 1.4 },
    { id: "planet_sword", name: "⚔️ Kadim Kılıç Yıldızı", desc: "Milyonlarca kırık kılıcın gömülü olduğu gezegen. Saldırıyı x2 ve kristal akışını artırır.", reqPower: 450000, crystalRate: 0.75, atkMult: 2.0 },
    { id: "planet_chaos", name: "🌌 Kaos Bulutsusu Merkezi", desc: "Evrenin doğduğu enerji fırtınası. Tüm Qi ve kristal üretimini katlar.", reqPower: 4000000, crystalRate: 2.0, qiMult: 2.5 },
    { id: "planet_eternity", name: "👑 Ebedi Taht Yıldızı (V7)", desc: "Yıldız denizinin mutlak merkezi. Tüm istatistikleri 2x katlar ve +5 Kristal/sn sağlar.", reqPower: 45000000, crystalRate: 5.0, qiMult: 2.0, atkMult: 2.0 }
];

/* V7 YENİ SİSTEM: YILDIZ HARİTASI & TAKIMYILDIZLAR */
const CONSTELLATIONS_DATA = [
    { id: "star_phoenix", name: "🔥 Kızıl Anka Takımyıldızı", desc: "Yeniden doğuş aleviyle can yenilenmesini ve maksimum canı %60 artırır.", cost: 4, currency: "crystals", bonusText: "+%60 Maks. Can & Yenilenme" },
    { id: "star_dragon", name: "🐉 Gök Ejderhası Takımyıldızı", desc: "Doğu göğünün hükümdarı; saldırı gücüne kalıcı x1.65 çarpan ekler.", cost: 6, currency: "crystals", bonusText: "Saldırı Gücü x1.65" },
    { id: "star_tiger", name: "🐅 Beyaz Kaplan Takımyıldızı", desc: "Savaş içgüdüsünü uyandırarak kritik hasarı +%80 artırır.", cost: 8, currency: "crystals", bonusText: "+%80 Kritik Hasar" },
    { id: "star_tortoise", name: "🐢 Kara Kaplumbağa Takımyıldızı", desc: "Kuzey göğünün kalkanı; savunmayı x1.8 katlar.", cost: 8, currency: "crystals", bonusText: "Savunma Gücü x1.80" },
    { id: "star_hourglass", name: "⏳ Zaman Kum Saati Takımyıldızı", desc: "Zaman akışını bükerek tüm pasif Qi üretimini x2.0 katlar.", cost: 12, currency: "crystals", bonusText: "Pasif Qi Üretimi x2.0" },
    { id: "star_origin", name: "🌌 Kaos Kökeni Takımyıldızı", desc: "Evrenin başlangıç noktası; tüm Qi ve Savaş istatistiklerini x2.2 katlar.", cost: 25, currency: "crystals", bonusText: "Tüm Qi & Savaş Gücü x2.2" }
];

const AUCTION_RELICS = [
    { id: "relic_blood", name: "🩸 Kadim Ejderha Kan Özü", desc: "Tüm yaşamlarında kalıcı olarak saldırı ve can değerlerini +%40 artırır.", baseBid: 350, effectText: "+%40 Kalıcı Saldırı & Can" },
    { id: "relic_hourglass", name: "⏳ Zaman Akışı Tılsımı", desc: "Ruhani bahçe hasadını ve zindan bekleme sürelerini kalıcı olarak %25 hızlandırır.", baseBid: 600, effectText: "-%25 Bekleme Süreleri" },
    { id: "relic_starcrystal", name: "🌟 Yıldız Özü Kristali", desc: "Evrendeki Qi yoğunluğunu bükerek tüm Qi kazanımlarına kalıcı x1.6 çarpan ekler.", baseBid: 1200, effectText: "Kalıcı Tüm Qi x1.6" },
    { id: "relic_fate", name: "📜 Kader Değiştiren Yazıt", desc: "Atılım darboğazlarını aydınlatarak kalıcı +%6 atılım şansı verir.", baseBid: 2500, effectText: "+%6 Kalıcı Atılım Şansı" }
];

const DAO_LAWS_DATA = [
    { id: "law_sword", name: "⚔️ Büyük Kılıç Yasası", desc: "Keskin kılıç niyetiyle kritik vuruş hasarını ve saldırı gücünü katlar.", baseCost: 50000, costScale: 2.4, currency: "qi", effectText: (lvl) => `Saldırı x${(1 + lvl * 0.35).toFixed(2)}, Kritik Hasar x${(1.8 + lvl * 0.25).toFixed(2)}` },
    { id: "law_time", name: "⏳ Kadim Zaman Yasası", desc: "Zaman nehrini bükerek zindan, bahçe ve iksir verimliliğini artırır.", baseCost: 250, costScale: 2.2, currency: "stones", effectText: (lvl) => `Bekleme Süresi Azaltma: -%${Math.min(60, lvl * 6)}` },
    { id: "law_space", name: "🌌 Sonsuz Uzay Yasası", desc: "Boyutsal cepleri genişleterek savaş ganimetlerini ve çevrimdışı Qi sınırını artırır.", baseCost: 5, costScale: 2.0, currency: "cores", effectText: (lvl) => `Savaş Ganimeti x${(1 + lvl * 0.3).toFixed(2)}` },
    { id: "law_life", name: "🌿 Yaratılış ve Yaşam Yasası", desc: "Doğanın yaşam özünü kavrayarak can yenilenmesini ve bahçe verimini yükseltir.", baseCost: 40, costScale: 2.0, currency: "herbs", effectText: (lvl) => `Can Yenileme x${(1 + lvl * 0.5).toFixed(1)}, Bahçe Hasadı +${lvl * 2}` }
];

const SECTS_DATA = [
    { id: "sword_pavilion", name: "Gök Kılıcı Pavyonu", bonusDesc: "Tüm Saldırı Gücüne +%35 bonus sağlar.", effectText: "+%35 Saldırı Gücü" },
    { id: "jade_alchemy", name: "Yeşim Simya Tarikatı", bonusDesc: "İksir sürelerini ve atılım iksiri etkisini +%40 güçlendirir.", effectText: "+%40 Simya Verimi" },
    { id: "star_observatory", name: "Yıldız Gözlemevi Tarikatı", bonusDesc: "Pasif Qi akışını +%35 artırır.", effectText: "+%35 Pasif Qi/sn" }
];

const SECT_RANKS = ["Dış Öğrenci", "İç Öğrenci", "Çekirdek Öğrenci", "Genç Patrik", "Büyük Üstat"];
const ARENA_TITLES = ["Bölge Patriği", "Eyalet Hükümdarı", "Doğu Kıtası Efendisi", "Ölümsüz İmparator"];

/* V7 YENİ SİSTEM: BAŞARIMLAR & UNVANLAR */
const ACHIEVEMENTS_DATA = [
    { id: "ach_meditate_100", name: "🧘 Sabırlı Ruh", titleReward: "Sabırlı Gelişimci", desc: "100 kez meditasyon yap.", check: (s) => (s.stats?.totalClicks || 0) >= 100, bonusText: "+%15 Meditasyon Gücü" },
    { id: "ach_realm_golden", name: "🟡 Altın Çekirdek Oluşumu", titleReward: "Altın Çekirdek Üstadı", desc: "Altın Çekirdek kademesine ulaş.", check: (s) => s.realmIndex >= 2 || (s.ascensionLevel || 0) >= 1, bonusText: "+%20 Tüm Qi Kazancı" },
    { id: "ach_kills_250", name: "⚔️ Canavar Avcısı", titleReward: "Kızıl Kılıç Avcısı", desc: "250 vahşi canavar veya muhafız yen.", check: (s) => (s.stats?.totalKills || 0) >= 250, bonusText: "+%25 Saldırı Gücü" },
    { id: "ach_pagoda_25", name: "🗼 Kule Fatihi", titleReward: "Aydınlanmış Bilge", desc: "Dao Aydınlanma Kulesi'nde 25. kata ulaş.", check: (s) => (s.pagodaFloor || 0) >= 25, bonusText: "+%25 Tüm Savaş & Qi Gücü" },
    { id: "ach_ascend_1", name: "🌠 Göksel Yükseliş", titleReward: "Üst Diyar Ölümsüzü", desc: "İlk kez Üst İlahi Diyara yüksel.", check: (s) => (s.ascensionLevel || 0) >= 1, bonusText: "+%50 Tüm Qi & Savaş Gücü" },
    { id: "ach_planets_all", name: "🌌 Yıldız İmparatoru", titleReward: "Kozmik Yaratıcı", desc: "Yıldız Denizi'ndeki 4 gezegenin tamamını fethet.", check: (s) => PLANETS_DATA.every(p => s.planets?.[p.id]), bonusText: "Tüm Qi & Kristal Üretimi x1.5" }
];

const DAO_UPGRADES_DATA = [
    { id: "dao_qi_root", name: "Doğuştan Gelen Göksel Ruh Kökü", desc: "Tüm yaşamlarında kalıcı olarak Qi üretimini ve meditasyon gücünü katlar.", baseCost: 1, costScale: 1.8, effectText: (lvl) => `Kalıcı Qi Çarpanı: x${(1 + lvl * 0.5).toFixed(1)}` },
    { id: "dao_comprehension", name: "Kader Yasası Kavrayışı", desc: "Atılım eşiklerini daha iyi anlamanı sağlar. Tüm atılımlara kalıcı şans ekler.", baseCost: 2, costScale: 2.2, effectText: (lvl) => `Kalıcı Atılım Şansı: +%${lvl * 3}` },
    { id: "dao_combat_soul", name: "Ölümsüz Savaş Ruhu", desc: "Tüm saldırı, savunma ve can değerlerini kalıcı olarak yükseltir.", baseCost: 2, costScale: 2.0, effectText: (lvl) => `Kalıcı Savaş Gücü: x${(1 + lvl * 0.4).toFixed(1)}` },
    { id: "dao_auto_bt", name: "Kendiliğinden Akan Dao İradesi", desc: "Alt aşama atılımlarını (9. Zirve hariç) Qi dolduğunda otomatik gerçekleştiren kilidi açar.", baseCost: 3, costScale: 999, maxLevel: 1, effectText: (lvl) => lvl > 0 ? "Açık" : "Kilitli" },
    { id: "dao_auto_pagoda", name: "🗼 Otomatik Kule Tırmanışı (V7)", desc: "Savaş gücün yeterli olduğunda Dao Aydınlanma Kulesi katlarını otomatik aşar.", baseCost: 5, costScale: 999, maxLevel: 1, effectText: (lvl) => lvl > 0 ? "Açık" : "Kilitli" }
];

const BLOODLINES_DATA = [
    { id: "chaos_dragon", name: "🐉 Kadim Kaos Ejderhası Soyu", desc: "Savaşta her 4 saldırıda bir gökten Ejderha Nefesi indirerek %300 ekstra hasar vurur ve saldırıyı artırır.", baseCost: 3, costScale: 2.3, effectText: (lvl) => lvl > 0 ? `Aktif (Saflık Sv.${lvl}): Saldırı x${(1 + lvl * 0.3).toFixed(1)}` : "Uykuda" },
    { id: "spacetime_physique", name: "⏳ Doğuştan Gelen Zaman-Uzay Bedeni", desc: "Zaman ve uzay yasalarıyla doğuştan uyumlu beden. Tüm Qi ve ganimet kazançlarını kalıcı katlar.", baseCost: 4, costScale: 2.5, effectText: (lvl) => lvl > 0 ? `Aktif (Saflık Sv.${lvl}): Qi & Ganimet x${(1 + lvl * 0.35).toFixed(2)}` : "Uykuda" },
    { id: "eternal_star_body", name: "🌠 Ebedi Yıldız Tanrısı Bedeni (V7)", desc: "Yıldız ışığını doğrudan can ve kristale dönüştürür. Tüm istatistikleri ve kristal akışını katlar.", baseCost: 8, costScale: 2.8, effectText: (lvl) => lvl > 0 ? `Aktif (Saflık Sv.${lvl}): Tüm Güç & Kristal x${(1 + lvl * 0.5).toFixed(1)}` : "Uykuda" }
];

const RANDOM_EVENTS_POOL = [
    {
        title: "📜 Kadim Mağara Yazıtı",
        desc: "Yarı çökmüş bir mağarada eski bir ölümsüzün Qi dolaşım şemasını buldun.",
        choices: [
            { label: "😇 Saygıyla İncele (+Göksel Karma)", action: () => { const g = getRequiredQi() * 0.25; state.qi += g; shiftKarma(10); addLog(`😇 Kadim yazıtı saygıyla çözdün (+${formatNum(g)} Qi, +10 Göksel Karma).`, "log-event"); } },
            { label: "😈 Ruh Özünü Sök (+Şeytani Karma)", action: () => { const g = getRequiredQi() * 0.45; state.qi += g; shiftKarma(-15); addLog(`😈 Yazıttaki tüm ruh enerjisini zorla söktün (+${formatNum(g)} Qi, +15 Şeytani Karma).`, "log-danger"); } }
        ]
    },
    {
        title: "🌿 Yaralı Gezgin Gelişimci",
        desc: "Ormanda Qi sapması geçirmiş yaralı bir tarikat öğrencisi yardıma muhtaç.",
        choices: [
            { label: "😇 Şifa Ver (10 Bitki -> +20 Göksel Karma)", action: () => {
                if (state.herbs >= 10) {
                    state.herbs -= 10; shiftKarma(20); state.stones += 40 * (state.realmIndex + 1);
                    addLog(`😇 Öğrenciyi iyileştirdin; minnettarlıkla kesesini verdi (+20 Göksel Karma).`, "log-event");
                } else { addLog(`🌿 Yeterli bitkin olmadığı için yardım edemedin.`, "log-event"); }
            }},
            { label: "😈 Eşyalarına El Koy (+25 Şeytani Karma)", action: () => {
                shiftKarma(-25); const s = 65 * (state.realmIndex + 1); state.stones += s; state.cores += 1;
                addLog(`😈 Savunmasız gelişimcinin hazinesini yağmaladın (+${s} Taş, +1 Çekirdek).`, "log-danger");
            }}
        ]
    },
    {
        title: "🌠 Düşen Yıldız Taşı",
        desc: "Gökyüzünden süzülen parıltılı bir göktaşı mağaranın yakınına düştü.",
        choices: [
            { label: "✨ Özünü Em (+İlahi Kristal)", action: () => {
                const c = 1 + (state.ascensionLevel || 0);
                state.crystals = (state.crystals || 0) + c;
                addLog(`🌠 Göktaşının içindeki saf enerjiyi emdin (+${c} İlahi Kristal)!`, "log-ascend");
            }}
        ]
    }
];

/* =====================================================================
   OYUN VERİLERİ, KAN SOYLARI, GENERALLER, RÜN SETLERİ & TAHT AĞACI (V12.0)
   ===================================================================== */

const SUB_STAGES = [
    "1. Aşama (Erken)", "2. Aşama (Erken)", "3. Aşama (Erken)",
    "4. Aşama (Orta)",  "5. Aşama (Orta)",  "6. Aşama (Orta)",
    "7. Aşama (Geç)",   "8. Aşama (Geç)",   "9. Aşama (Zirve)",
    "10. Aşama (Yarı-Adım)", "11. Aşama (Mükemmel Döngü)"
];

const REALMS = [
    { name: "Qi Yoğunlaştırma",      baseQi: 100,          growth: 1.40, baseChance: 96, statMult: 1 },
    { name: "Temel İnşası",          baseQi: 4200,         growth: 1.44, baseChance: 88, statMult: 4 },
    { name: "Altın Çekirdek",        baseQi: 180000,       growth: 1.48, baseChance: 80, statMult: 18 },
    { name: "Nascent Soul (Ruh)",    baseQi: 9500000,      growth: 1.52, baseChance: 72, statMult: 80 },
    { name: "Ruh Dönüşümü",          baseQi: 550000000,    growth: 1.56, baseChance: 64, statMult: 360 },
    { name: "Boşluk Parçalama",      baseQi: 3.5e10,       growth: 1.60, baseChance: 58, statMult: 1650 },
    { name: "Beden Birleşimi",       baseQi: 2.6e12,       growth: 1.64, baseChance: 52, statMult: 7800 },
    { name: "Mahayana (Büyük Araç)", baseQi: 2.2e14,       growth: 1.68, baseChance: 48, statMult: 38000 },
    { name: "Yarı-Ölümsüz",          baseQi: 2.0e16,       growth: 1.72, baseChance: 44, statMult: 190000 },
    { name: "Gerçek Ölümsüz",        baseQi: 2.2e18,       growth: 1.76, baseChance: 40, statMult: 950000 },
    { name: "Ölümsüz Kral",          baseQi: 2.8e20,       growth: 1.80, baseChance: 36, statMult: 4800000 },
    { name: "Dao Atası",             baseQi: 4.0e22,       growth: 1.84, baseChance: 32, statMult: 25000000 },
    { name: "Kaos Hükümdarı",        baseQi: 6.5e24,       growth: 1.88, baseChance: 28, statMult: 140000000 },
    { name: "Büyük Dao İlahı",       baseQi: 1.2e27,       growth: 1.92, baseChance: 24, statMult: 850000000 },
    { name: "Boyut Yaratıcısı",      baseQi: 2.5e29,       growth: 1.96, baseChance: 20, statMult: 5200000000 },
    { name: "Ebedi Kaynak (Origin)", baseQi: 6.0e31,       growth: 2.00, baseChance: 16, statMult: 35000000000 },
    { name: "Hiçlik Mimarı",         baseQi: 1.5e34,       growth: 2.04, baseChance: 14, statMult: 2.5e11 },
    { name: "Çoklu Evren Hükümdarı", baseQi: 4.0e36,       growth: 2.08, baseChance: 12, statMult: 1.8e12 },
    { name: "Mutlak Dao Kaynağı",    baseQi: 1.2e39,       growth: 2.12, baseChance: 10, statMult: 1.4e13 },
    { name: "Sonsuzluğun Ötesi",     baseQi: 4.0e41,       growth: 2.16, baseChance: 8,  statMult: 1.2e14 }
];

const ROOT_TIERS = ["Ölümlü", "Yeryüzü", "Göksel", "İlahi", "Ebedi"];

const SPIRIT_ROOTS = [
    { id: "fire",      element: "flame",     name: "🔥 Kızıl Alev Ruh Kökü",       qiMult: 1.15, atkMult: 1.35, defMult: 1.00, alchemyBonus: 1.35, synergyDesc: "+%35 Saldırı & Simya Ateşi Gücü" },
    { id: "water",     element: "life",      name: "💧 Derin Okyanus Ruh Kökü",    qiMult: 1.25, atkMult: 1.00, defMult: 1.30, alchemyBonus: 1.15, synergyDesc: "+%25 Qi Üretimi & +%30 Savunma" },
    { id: "earth",     element: "life",      name: "⛰️ Kadim Toprak Ruh Kökü",     qiMult: 1.10, atkMult: 1.10, defMult: 1.45, alchemyBonus: 1.00, synergyDesc: "+%45 Savunma & Maksimum Can" },
    { id: "wind",      element: "spacetime", name: "🌪️ Gök Rüzgarı Ruh Kökü",      qiMult: 1.30, atkMult: 1.20, defMult: 1.05, alchemyBonus: 1.00, synergyDesc: "+%30 Pasif Qi & +%12 Kritik Şansı" },
    { id: "lightning", element: "flame",     name: "⚡ Mor Yıldırım Ruh Kökü",     qiMult: 1.25, atkMult: 1.40, defMult: 1.10, alchemyBonus: 1.10, synergyDesc: "+%40 Saldırı & Sınav Direnci" },
    { id: "chaos",     element: "spacetime", name: "🌀 İlkel Kaos Ruh Kökü",       qiMult: 1.65, atkMult: 1.55, defMult: 1.55, alchemyBonus: 1.50, synergyDesc: "EFSANEVİ: Tüm Güçler & Qi +%55+" },
    { id: "mutant_annihilation", element: "flame",     name: "⚡🔥 İlahi Yıkım Ruh Kökü",    mutant: true, qiMult: 1.85, atkMult: 2.25, defMult: 1.45, alchemyBonus: 1.60, synergyDesc: "MUTANT: +125% Saldırı, +85% Qi & Sınav Koruması" },
    { id: "mutant_worldtree",    element: "life",      name: "🌿💧 Kadim Yaşam Ağacı Kökü",  mutant: true, qiMult: 2.15, atkMult: 1.55, defMult: 2.20, alchemyBonus: 2.25, synergyDesc: "MUTANT: +115% Qi, +120% Can/Savunma & +125% Simya" },
    { id: "mutant_void",         element: "spacetime", name: "🌀🌪️ Boşluk Yırtan Ruh Kökü",  mutant: true, qiMult: 2.45, atkMult: 1.95, defMult: 1.80, alchemyBonus: 1.75, synergyDesc: "MUTANT: +145% Qi, +15% Kritik & Hızlı Bekleme" }
];

const ROOT_MUTATIONS = [
    { id: "mutant_annihilation", name: "⚡🔥 İlahi Yıkım Ruh Kökü",   reqRootTier: 2, coreCost: 15, crystalCost: 5,  desc: "Ateş ve Yıldırım özlerini birleştirerek yıkıcı bir mutant kök yaratır." },
    { id: "mutant_worldtree",    name: "🌿💧 Kadim Yaşam Ağacı Kökü", reqRootTier: 2, coreCost: 15, crystalCost: 5,  desc: "Su ve Toprak özlerini birleştirerek tükenmez yaşam ve simya gücü verir." },
    { id: "mutant_void",         name: "🌀🌪️ Boşluk Yırtan Ruh Kökü", reqRootTier: 3, coreCost: 30, crystalCost: 12, desc: "Kaos ve Rüzgar özlerini birleştirerek zaman-mekan bariyerlerini aşar." }
];

const SPIRIT_FLAMES = [
    { name: "Ölümlü Odun Ateşi",            mult: 1.00, cost: 0 },
    { name: "Yeraltı Magma Alevi",          mult: 1.35, cost: 150 },
    { name: "Mor Gökyüzü Yıldırım Ateşi",   mult: 1.80, cost: 1200 },
    { name: "Kızıl Anka Yeniden Doğuş Alevi", mult: 2.40, cost: 8500 },
    { name: "İlkel Kaos Yaratılış Alevi",   mult: 3.20, cost: 50000 },
    { name: "Ebedi Kaynak Yıldız Çekirdeği", mult: 4.50, cost: 350000 }
];

const SECTS_DATA = [
    { id: "sword_pavilion",   name: "Gök Kılıcı Pavyonu",   bonusDesc: "Kılıç Dao'sunda ustalaşmış savaşçı tarikat.",   effectText: "+%35 Saldırı Gücü" },
    { id: "jade_alchemy",     name: "Yeşim Kazan Vadisi",   bonusDesc: "Kadim iksir formüllerinin koruyucusu.",        effectText: "+%40 Simya İksir Gücü & Süresi" },
    { id: "star_observatory", name: "Yıldız Gözlemevi",     bonusDesc: "Kozmik Qi akışını okuyan bilge tarikat.",     effectText: "+%35 Pasif Qi Üretimi" }
];
const SECT_RANKS = ["Dış Öğrenci", "İç Öğrenci", "Çekirdek Öğrenci", "Tarikat Yaşlısı", "Büyük Üstat"];
const ARENA_TITLES = ["Kıta Şampiyonu", "İlahi Yıldız Lordu", "Göksel İmparator", "Kaos Hükümdarı", "Ebedi Dao Atası"];
const ARTIFACT_TIERS = ["Ölümlü", "Ruhani", "Göksel", "İlahi", "Kaos", "Ebedi"];

// V12.0 TARİKAT GENERALLERİ
const SECT_GENERALS_DATA = [
    { id: "gen_sword", name: "⚔️ General Kılıç Ustası Zhao", cost: 3500, desc: "Kıta savaşı ordusunun saldırı gücünü +%40 artırır ve isyan bastırma süresini uzatır.", bonusText: "Ordu Gücü +%40 & +15 sn Savunma Süresi" },
    { id: "gen_alchemy", name: "⚗️ Başhekim Simyacı Yun", cost: 4500, desc: "Kazan sıcaklığını dengelemeye yardımcı olur ve simya verimini +%35 artırır.", bonusText: "Simya Gücü +%35 & Otomatik Isı Dengesi" },
    { id: "gen_formation", name: "🔯 Formasyon Mimarı Mo", cost: 6000, desc: "Fethedilen bölgelerin haraç gelirini %50 artırır ve savunmayı güçlendirir.", bonusText: "Kıtasal Haraç x1.5 & Savunma +%25" }
];

const TECHNIQUES_DATA = [
    { id: "breathing", name: "Göksel Nefes Tekniği", desc: "Doğadaki ruhani enerjiyi pasif olarak emmeni sağlar.", baseCost: 12, costScale: 1.32, currency: "qi", effectText: lvl => `+${formatNum(lvl * 1.5)} Temel Qi/sn` },
    { id: "focus", name: "Berrak Zihin Meditasyonu", desc: "Her meditasyon tıklamasında topladığın Qi miktarını artırır.", baseCost: 20, costScale: 1.38, currency: "qi", effectText: lvl => `+${formatNum(1 + lvl * 2)} Temel Qi/tık` },
    { id: "meridian", name: "Ruhani Meridyen Açılımı", desc: "Vücudundaki enerji kanallarını genişleterek tüm Qi kazanımını çarpar.", baseCost: 120, costScale: 1.65, currency: "qi", effectText: lvl => `Tüm Qi Çarpanı: x${(1 + lvl * 0.25).toFixed(2)}` },
    { id: "body_tempering", name: "Yeşim Kemik Arındırma", desc: "Bedenini Qi ile döverek Can ve Savunma değerlerini yükseltir.", baseCost: 20, costScale: 1.48, currency: "stones", effectText: lvl => `+${lvl * 40} Can, +${lvl * 4} Savunma` },
    { id: "void_scripture", name: "Hiçlik ve Yıldız Yazıtı", desc: "Yüksek kademe kozmik Qi emilimini katlayarak artırır.", baseCost: 8500, costScale: 1.75, currency: "qi", effectText: lvl => `Pasif Qi Çarpanı: x${(1 + lvl * 0.4).toFixed(2)}` },
    { id: "chaos_sutra", name: "Başlangıç Kaos Sutrası", desc: "Evrenin doğuşundaki ilkel kaosu bedenine çeker.", baseCost: 5000000, costScale: 1.90, currency: "qi", effectText: lvl => `Tüm Qi Çarpanı: x${(1 + lvl * 0.65).toFixed(2)}` },
    { id: "eternal_dao_canon", name: "Ebedi Dao Yaratılış Kanonu", desc: "Büyük Araç ve ötesindeki ölümsüzlerin mutlak kutsal metni.", baseCost: 5e11, costScale: 2.05, currency: "qi", effectText: lvl => `Tüm Qi & Savaş Gücü: x${(1 + lvl * 1.25).toFixed(2)}` },
    { id: "origin_scripture", name: "🌌 Kaynak Evren Kutsal Yazıtı", desc: "Kaos Hükümdarı ve ötesindeki boyutların özünü işler.", baseCost: 1e18, costScale: 2.20, currency: "qi", effectText: lvl => `Tüm Qi & Savaş Gücü: x${(1 + lvl * 2.50).toFixed(2)}` },
    { id: "multiverse_canon", name: "🪐 Çoklu Evren Yaratılış Kanonu", desc: "Paralel boyutların sonsuz ruhani damarlarını birleştirir.", baseCost: 1e26, costScale: 2.35, currency: "qi", effectText: lvl => `Tüm Qi & Savaş Gücü: x${(1 + lvl * 5.00).toFixed(2)}` },
    { id: "transcendence_sutra", name: "♾️ Mutlak Sonsuzluk Yazıtı", desc: "Zaman ve kademe sınırlarının ötesindeki ebedi hakikat.", baseCost: 1e34, costScale: 2.50, currency: "qi", effectText: lvl => `Tüm Qi & Savaş Gücü: x${(1 + lvl * 12.0).toFixed(2)}` }
];

const MERIDIAN_POINTS = [
    { id: "yongquan", name: "Yongquan (Fışkıran Pınar)", desc: "Ayak tabanındaki toprak Qi kapısı.", cost: 80, currency: "qi", bonusText: "+%20 Meditasyon Gücü" },
    { id: "dantian", name: "Alt Dantian Denizi", desc: "Ruhani enerjinin depolandığı ana merkez.", cost: 400, currency: "qi", bonusText: "+%25 Tüm Qi Kazancı" },
    { id: "tanzhong", name: "Tanzhong (Göğüs Merkezi)", desc: "Nefes ve ruhani akışı birleştirir.", cost: 25, currency: "stones", bonusText: "+%30 Pasif Qi Akışı" },
    { id: "laogong", name: "Laogong (Avuç İçi)", desc: "Saldırılara saf Qi keskinliği katar.", cost: 65, currency: "stones", bonusText: "+%20 Saldırı Gücü" },
    { id: "mingmen", name: "Mingmen (Yaşam Kapısı)", desc: "Bedenin iyileşme ve direnç kaynağı.", cost: 140, currency: "stones", bonusText: "+%30 Maksimum Can" },
    { id: "yintang", name: "Yintang (Üçüncü Göz)", desc: "Düşmanın zayıf noktalarını görmeni sağlar.", cost: 300, currency: "stones", bonusText: "+%12 Kritik Şansı" },
    { id: "baihui", name: "Baihui (Yüz Buluşma)", desc: "Başın tepesindeki göksel bağlantı noktası.", cost: 25000, currency: "qi", bonusText: "+%5 Kalıcı Atılım Şansı" },
    { id: "niwan", name: "Niwan Sarayı (Ruh Tahtı)", desc: "Ölümsüz ruhun oturduğu en yüksek merkez.", cost: 1000, currency: "stones", bonusText: "+%40 Tüm İstatistikler & Qi" },
    { id: "qihai", name: "Qihai (Kozmik Enerji Okyanusu)", desc: "Alt Dantian'ın derinliklerindeki sonsuz Qi girdabı.", cost: 25000, currency: "stones", bonusText: "+%60 Pasif Qi & +%20 Kritik Hasar" },
    { id: "shenque", name: "Shenque (Ruhani Göbek Kapısı)", desc: "Beden ile gökyüzü yasalarını birleştiren mühür.", cost: 15, currency: "crystals", bonusText: "+%75 Tüm İstatistikler & Qi" }
];

const FUSION_ARTS = [
    { id: "stellar_breathing", name: "🌌 Yıldız Nehri Nefes Sanatı", desc: "Göksel Nefes (Sv.15) + Hiçlik Yazıtı (Sv.5) birleşimi.", reqTech1: { id: "breathing", lvl: 15 }, reqTech2: { id: "void_scripture", lvl: 5 }, scrollCost: 1, bonusText: "Pasif Qi Üretimi x2.5" },
    { id: "vajra_soul", name: "⚡ Vajra Ölümsüz Beden Sanatı", desc: "Yeşim Kemik (Sv.12) + Berrak Zihin (Sv.15) birleşimi.", reqTech1: { id: "body_tempering", lvl: 12 }, reqTech2: { id: "focus", lvl: 15 }, scrollCost: 2, bonusText: "Savunma x1.8 & Tıklama Qi x2.5" },
    { id: "primordial_chaos_art", name: "🌀 Ebedi Kaos Yaratılış Sanatı", desc: "Başlangıç Kaos Sutrası (Sv.8) + Ruhani Meridyen (Sv.20) birleşimi.", reqTech1: { id: "chaos_sutra", lvl: 8 }, reqTech2: { id: "meridian", lvl: 20 }, scrollCost: 5, bonusText: "Tüm Qi & Savaş Gücü x2.0" },
    { id: "origin_annihilation_art", name: "👑 Ebedi Kaynak Mutlak Sanatı", desc: "Ebedi Dao Kanonu (Sv.10) + Kaynak Yazıtı (Sv.5) birleşimi.", reqTech1: { id: "eternal_dao_canon", lvl: 10 }, reqTech2: { id: "origin_scripture", lvl: 5 }, scrollCost: 15, bonusText: "Tüm Qi & Savaş Gücü x3.5" }
];

const FORMATIONS_DATA = [
    { id: "star_array", name: "✨ Yedi Yıldız Qi Toplama Dizilimi", desc: "Mağarana gökyüzünden sürekli Qi çeken bir formasyon çizer.", baseCost: 150, costScale: 1.75, currency: "stones", effectText: lvl => `Pasif Qi Akışı: x${(1 + lvl * 0.35).toFixed(2)}` },
    { id: "sword_array", name: "⚔️ On Bin Kılıç Koruma Dizilimi", desc: "Göksel Sınav yıldırımlarını saptırır ve savunmanı artırır.", baseCost: 220, costScale: 1.85, currency: "stones", effectText: lvl => `Sınav Direnci: -%${Math.min(50, lvl * 6)} Hasar | Savunma x${(1 + lvl * 0.25).toFixed(2)}` }
];

const INNER_WORLD_BUILDINGS = [
    { id: "beast_ranch", name: "🐉 İç Dünya Ruhani Canavar Çiftliği", desc: "İç dünyanda nadir ruhani canavarlar yetiştirerek her dakika Canavar Çekirdeği üretir.", baseCost: 3, costScale: 1.8, currency: "crystals", effectText: lvl => lvl > 0 ? `+${lvl * 2} Çekirdek / dk` : "İnşa Edilmedi" },
    { id: "sage_academy", name: "🏛️ Ölümsüz Bilge Akademisi", desc: "Tarikat öğrencilerini zaman hızlandırmalı alanda eğitir ve Katkı üretir.", baseCost: 4, costScale: 1.85, currency: "crystals", effectText: lvl => lvl > 0 ? `+${lvl * 15} Katkı / dk & Ordu Gücü +%${lvl * 15}` : "İnşa Edilmedi" },
    { id: "divine_mine", name: "💎 İlahi Kaynak Maden Damarı", desc: "İç dünyanın çekirdeğinden saf Ruh Taşı ve İlahi Kristal çıkarır.", baseCost: 6, costScale: 2.0, currency: "crystals", effectText: lvl => lvl > 0 ? `+${(lvl * 0.25).toFixed(2)} Kristal/sn` : "İnşa Edilmedi" }
];

const TALISMANS_DATA = [
    { id: "lightning_talisman", name: "⚡ Dokuz Gök Yıldırım Tılsımı", desc: "Savaşta patlatılarak rakibin mevcut canının %45'ini doğrudan yok eder.", cost: { stones: 40, herbs: 8 } },
    { id: "ward_talisman", name: "🛡️ Yıldırım Bariyeri Tılsımı", desc: "Bir sonraki Göksel Sınavda tüm yıldırım hasarını %50 azaltır.", cost: { stones: 75, cores: 1 } }
];

const POTIONS_DATA = [
    { id: "breakthrough_pill", name: "Temel Atılım Hapı", desc: "Bir sonraki Atılım şansını artırır.", cost: { herbs: 5, stones: 10 }, type: "breakthrough_boost" },
    { id: "spirit_gathering_elixir", name: "Ruh Toplayıcı İksir", desc: "60 saniye boyunca tüm Qi kazanımını katlar.", cost: { herbs: 8, stones: 15 }, type: "qi_mult" },
    { id: "vitality_paste", name: "Yeşim Özü Merhemi", desc: "Maksimum Canının %75'ini anında iyileştirir ve zehri temizler.", cost: { herbs: 4 }, type: "heal" },
    { id: "golden_core_pill", name: "Dokuz Dönüşlü Altın Hap", desc: "Atılım şansını +%25 artırır ve anında +15% Qi verir.", cost: { herbs: 25, cores: 2 }, type: "super_breakthrough" },
    { id: "immortal_origin_pill", name: "🌌 Ebedi Kaynak İlahi İksiri", desc: "Atılım şansını +%40 artırır, anında +35% Qi verir ve Canı tamamen doldurur.", cost: { herbs: 120, cores: 8, crystals: 2 }, type: "origin_pill" }
];

// V12.0 GİZLİ SİMYA TARİFLERİ (MUTASYONLU BİTKİLERLE KALICI STAT)
const SECRET_ELIXIRS_DATA = [
    { id: "elixir_blood_ginseng", name: "🩸 Bin Yıllık Kan Ginsengi Özü", desc: "Mutasyonlu Kan Ginsengi ile damıtılır; kalıcı Saldırı Gücünü +%25 artırır.", rareHerbCost: 2, coreCost: 3, bonusText: "+%25 Kalıcı Saldırı Gücü" },
    { id: "elixir_sky_lotus", name: "🌸 Gök Ruhu Lotusu İksiri", desc: "Mutasyonlu Gök Lotusu ile damıtılır; tüm Qi üretimini kalıcı +%30 artırır.", rareHerbCost: 2, crystalCost: 2, bonusText: "+%30 Kalıcı Qi Üretimi" },
    { id: "elixir_nirvana_pill", name: "👑 Dokuz Gök Nirvana Hapı", desc: "Nadir özlerin zirvesi; Can, Savunma ve Kritik Hasarı kalıcı artırır.", rareHerbCost: 4, crystalCost: 5, bonusText: "+%35 Can/Savunma & +%40 Kritik Hasar" }
];

const ARTIFACTS_DATA = [
    { id: "spirit_sword", name: "Uçan Ruh Kılıcı", desc: "Savaşta düşmanlara verilen saldırı gücünü artırır.", baseCost: 15, costScale: 1.55, currency: "stones", effectText: (lvl, tier) => `+${formatNum(Math.floor(lvl * 8 * Math.pow(1.6, tier)))} Saldırı Gücü` },
    { id: "jade_pendant", name: "Koruyucu Yeşim Kolye", desc: "Savunmayı ve can yenilenme hızını artırır.", baseCost: 25, costScale: 1.6, currency: "stones", effectText: (lvl, tier) => `+${formatNum(Math.floor(lvl * 5 * Math.pow(1.6, tier)))} Savunma & Yenilenme` },
    { id: "harvest_bag", name: "Evren Hazine Kesesi", desc: "Savaşlardan kazanılan Ruh Taşı ve Bitki ganimetini artırır.", baseCost: 40, costScale: 1.7, currency: "stones", effectText: (lvl, tier) => `Ganimet Çarpanı: x${(1 + lvl * 0.25 * (1 + tier * 0.5)).toFixed(2)}` }
];

const DIVINE_FORGE_ITEMS = [
    { id: "chaos_blade", name: "🗡️ Kaos Yaran İlahi Kılıç", desc: "İlahi Kristallerle dövülmüş kozmik silah.", baseCost: 3, costScale: 1.75, currency: "crystals", effectText: lvl => `Saldırı Gücü Çarpanı: x${(1 + lvl * 0.65).toFixed(2)}` },
    { id: "astral_armor", name: "🛡️ Yıldız Işığı İlahi Zırhı", desc: "Yıldız çekirdeklerinden örülmüş ebedi zırh.", baseCost: 3, costScale: 1.75, currency: "crystals", effectText: lvl => `Can & Savunma Çarpanı: x${(1 + lvl * 0.65).toFixed(2)}` },
    { id: "spacetime_ring", name: "💍 Uzay-Zaman Boyut Yüzüğü", desc: "Hem Qi üretimini hem de ganimetleri katlar.", baseCost: 5, costScale: 1.85, currency: "crystals", effectText: lvl => `Qi & Ganimet Çarpanı: x${(1 + lvl * 0.75).toFixed(2)}` }
];

const RUNES_DATA = [
    { id: "rune_vampire", name: "🩸 Kan Emici Kadim Rün", desc: "Savaşta verdiğin hasarın %8'i kadar Can yenilersin.", cost: 4, currency: "cores", bonusText: "+%8 Can Çalma" },
    { id: "rune_thunder", name: "⚡ Gök Gürültüsü Rünü", desc: "Kritik vuruş hasarını kalıcı olarak artırır.", cost: 6, currency: "cores", bonusText: "+%60 Kritik Hasar" },
    { id: "rune_wisdom", name: "💠 Aydınlanma Rünü", desc: "Savaşta her vuruşta Meditasyon gücün kadar Qi kazanırsın.", cost: 3, currency: "scrolls", bonusText: "Vuruş Başına +1x Tıklama Qi" },
    { id: "rune_annihilation", name: "☄️ Yıldız Yıkımı Rünü", desc: "Kritik şansını ve saldırı gücünü artırır.", cost: 5, currency: "crystals", bonusText: "+%15 Kritik Şansı & +%25 Saldırı" }
];

// V12.0 RÜN SET BONUSLARI
const RUNE_SETS_DATA = [
    { id: "set_crimson_thunder", name: "⚡🩸 Kızıl Yıldırım Rün Seti", req: ["rune_vampire", "rune_thunder"], bonusText: "Can Çalma %15'e çıkar & Saldırı +%45" },
    { id: "set_cosmic_omniscience", name: "💠☄️ Kozmik Yıkım Rün Seti", req: ["rune_wisdom", "rune_annihilation"], bonusText: "Vuruş Başına Qi 3x & Kritik Hasar +%100" }
];

const PLANETS_DATA = [
    { id: "planet_azure", name: "🌍 Gök Mavisi Ruh Gezegeni", desc: "Zengin ruhani damarlara sahip ilk yıldız kolonisi.", reqPower: 150000, crystalRate: 0.2 },
    { id: "planet_flame", name: "🔥 Kızıl Güneş Çekirdeği", desc: "Alev özüyle yanan kadim bir yıldız.", reqPower: 1200000, crystalRate: 0.6 },
    { id: "planet_sword", name: "⚔️ Kılıç Mezarlığı Yıldızı", desc: "Milyonlarca kadim kılıcın gömülü olduğu savaş gezegeni.", reqPower: 10000000, crystalRate: 1.5 },
    { id: "planet_chaos", name: "🌀 Kaos Nebulası Merkezi", desc: "Evrenin en yoğun ilkel enerjisini barındırır.", reqPower: 85000000, crystalRate: 4.0 },
    { id: "planet_eternity", name: "👑 Ebedi Ölümsüz Taht Yıldızı", desc: "Yıldız denizinin mutlak hükümdarlık merkezi.", reqPower: 750000000, crystalRate: 10.0 },
    { id: "planet_void_abyss", name: "🕳️ Hiçlik Uçurumu Çekirdeği", desc: "Karanlık madde ve zaman kristalleri üreten kadim anomali.", reqPower: 8500000000, crystalRate: 28.0 },
    { id: "planet_origin_throne", name: "🌠 Kaynak Evren Yaratılış Yıldızı", desc: "Tüm boyutların enerjisinin doğduğu mutlak yıldız.", reqPower: 120000000000, crystalRate: 75.0 },
    { id: "planet_multiverse_nexus", name: "🪐 Çoklu Evren Çekirdek Yıldızı", desc: "Milyonlarca paralel evrenin kristal akışını birleştiren merkez.", reqPower: 4.5e12, crystalRate: 220.0 },
    { id: "planet_eternal_infinity", name: "♾️ Sonsuzluğun Ötesi Taht Yıldızı", desc: "Zaman ve mekanın ötesinde parlayan mutlak kaynak yıldızı.", reqPower: 9.5e13, crystalRate: 650.0 }
];

const CONSTELLATIONS_DATA = [
    { id: "star_dragon", name: "🐉 Gök Ejderhası Takımyıldızı", desc: "Doğu göğünün koruyucusu; saldırı gücünü şaha kaldırır.", cost: 6, currency: "crystals", bonusText: "+%65 Kalıcı Saldırı Gücü" },
    { id: "star_phoenix", name: "🔥 Kızıl Anka Takımyıldızı", desc: "Yeniden doğuş ateşi; can ve iyileşmeyi katlar.", cost: 6, currency: "crystals", bonusText: "+%60 Maksimum Can & Yenilenme" },
    { id: "star_tiger", name: "🐅 Beyaz Kaplan Takımyıldızı", desc: "Batı göğünün savaş tanrısı; kritik yıkımı artırır.", cost: 10, currency: "crystals", bonusText: "+%80 Kritik Hasar" },
    { id: "star_tortoise", name: "🐢 Kara Kaplumbağa Takımyıldızı", desc: "Kuzey göğünün sarsılmaz kalkanı.", cost: 10, currency: "crystals", bonusText: "+%80 Kalıcı Savunma" },
    { id: "star_hourglass", name: "⏳ Zaman Kum Saati Takımyıldızı", desc: "Zamanın akışını bükerek pasif üretimi ikiye katlar.", cost: 16, currency: "crystals", bonusText: "Pasif Qi Üretimi x2.0" },
    { id: "star_origin", name: "🌌 Kaos Başlangıç Yıldızı", desc: "Tüm evrenin merkezindeki yüce yıldız.", cost: 30, currency: "crystals", bonusText: "Tüm Qi & Savaş Gücü x2.2" },
    { id: "star_reaper", name: "💀 Kader Biçen Takımyıldızı", desc: "Düşmanların ruh özünü doğrudan parçalar.", cost: 65, currency: "crystals", bonusText: "+%20 Kritik Şansı & +120% Kritik Hasar" },
    { id: "star_creation", name: "👑 Yaratılış Tacı Takımyıldızı", desc: "Ebedi Kaynak alemine ulaşanların kozmik tacı.", cost: 150, currency: "crystals", bonusText: "Tüm Qi, Kristal & Savaş Gücü x3.0" }
];

const ACHIEVEMENTS_DATA = [
    { id: "ach_meditate_100", name: "🧘 Sabırlı Ruh", desc: "100 kez meditasyon yap.", titleReward: "Sabırlı Çırak", bonusText: "+%15 Meditasyon Gücü", check: s => (s.stats?.totalClicks || 0) >= 100 },
    { id: "ach_realm_golden", name: "🌟 Altın Çekirdek Ustası", desc: "Altın Çekirdek kademesine ulaş.", titleReward: "Altın Çekirdek Efendisi", bonusText: "+%20 Tüm Qi Kazancı", check: s => s.realmIndex >= 2 || (s.ascensionLevel || 0) > 0 },
    { id: "ach_kills_250", name: "⚔️ Canavar Avcısı", desc: "250 düşman mağlup et.", titleReward: "Kılıç Ustası", bonusText: "+%25 Saldırı & Savunma", check: s => (s.stats?.totalKills || 0) >= 250 },
    { id: "ach_pagoda_25", name: "🗼 Kule Fatihi", desc: "Aydınlanma Kulesi'nde 25. kata ulaş.", titleReward: "Kule Fatihi", bonusText: "+%25 Tüm Qi & Savaş Gücü", check: s => (s.pagodaFloor || 0) >= 25 },
    { id: "ach_ascend_1", name: "🌠 Gökleri Delen", desc: "İlk kez Üst İlahi Diyara yüksel.", titleReward: "Göksel Ölümsüz", bonusText: "+%50 Tüm Qi & Savaş Gücü", check: s => (s.ascensionLevel || 0) >= 1 },
    { id: "ach_planets_all", name: "👑 Yıldız İmparatoru", desc: "En az 5 gezegen fethet.", titleReward: "Evren Hükümdarı", bonusText: "Kristal & Qi Üretimi x1.5", check: s => Object.keys(s.planets || {}).length >= 5 },
    { id: "ach_abyss_20", name: "🕳️ Uçurum Fatihi", desc: "Sonsuz Uçurum Zindanı'nda 20. kata ulaş.", titleReward: "Uçurum Lordu", bonusText: "+%45 Savaş Gücü & Ganimet", check: s => (s.abyssFloor || 0) >= 20 },
    { id: "ach_origin_realm", name: "🌌 Ebedi Kaynak Hükümdarı", desc: "16. Alem olan Ebedi Kaynak kademesine ulaş.", titleReward: "Ebedi Kaynak", bonusText: "Tüm Qi & Savaş Gücü x2.0", check: s => s.realmIndex >= 15 || (s.ascensionLevel || 0) >= 1 }
];

const ENEMY_AFFIXES = [
    { id: "none",     tag: "",             hpMult: 1.0, atkMult: 1.0, defMult: 1.0, lootMult: 1.0 },
    { id: "venom",    tag: "☣️[Zehirli]",  hpMult: 1.15, atkMult: 1.1, defMult: 1.0, lootMult: 1.35 },
    { id: "ironhide", tag: "🛡️[Taş Deri]", hpMult: 1.30, atkMult: 1.0, defMult: 2.2, lootMult: 1.45 },
    { id: "berserk",  tag: "🔥[İntikamcı]",hpMult: 1.20, atkMult: 1.35,defMult: 0.9, lootMult: 1.50 },
    { id: "siphon",   tag: "👻[Ruh Emici]",hpMult: 1.25, atkMult: 1.2, defMult: 1.2, lootMult: 1.60 }
];

const ZONES_DATA = [
    { name: "Sisli Orman", reqRealm: 0, reqAscend: 0, enemies: [{ name: "Vahşi Ruh Tilkisi", hp: 35, atk: 4, def: 1, stones: 4, herbs: 1, coreChance: 0.12 }, { name: "Zehirli Yeşim Yılanı", hp: 55, atk: 6, def: 2, stones: 6, herbs: 2, coreChance: 0.18 }] },
    { name: "Kızıl Taş Kanyonu", reqRealm: 1, reqAscend: 0, enemies: [{ name: "Ateş Pençeli Ayı", hp: 240, atk: 24, def: 9, stones: 25, herbs: 4, coreChance: 0.25 }, { name: "Kaya Golemi", hp: 360, atk: 32, def: 18, stones: 38, herbs: 5, coreChance: 0.35 }] },
    { name: "Kadim Ejderha Vadisi", reqRealm: 2, reqAscend: 0, enemies: [{ name: "Kara Pullu Ejder", hp: 1600, atk: 135, def: 50, stones: 150, herbs: 18, coreChance: 0.45 }, { name: "Kadim Ruh Muhafızı", hp: 2400, atk: 185, def: 75, stones: 230, herbs: 24, coreChance: 0.55 }] },
    { name: "Gök Gürültüsü Uçurumu", reqRealm: 3, reqAscend: 0, enemies: [{ name: "Yıldırım Anka Kuşu", hp: 12000, atk: 850, def: 320, stones: 950, herbs: 85, coreChance: 0.65 }, { name: "Kaos İblis Generali", hp: 19000, atk: 1250, def: 480, stones: 1500, herbs: 120, coreChance: 0.75 }] },
    { name: "Boşluk Kırığı", reqRealm: 5, reqAscend: 0, enemies: [{ name: "Hiçlik Yutan Ejderha", hp: 180000, atk: 14000, def: 5200, stones: 15000, herbs: 900, coreChance: 0.85, crystalChance: 0.20 }, { name: "Uzay-Zaman Hayaleti", hp: 320000, atk: 22000, def: 8500, stones: 26000, herbs: 1500, coreChance: 0.92, crystalChance: 0.35 }] },
    { name: "Ölümsüz Saray Harabeleri", reqRealm: 8, reqAscend: 0, enemies: [{ name: "Düşmüş Gök Generali", hp: 18000000, atk: 1400000, def: 550000, stones: 650000, herbs: 25000, coreChance: 0.98, crystalChance: 0.55 }, { name: "Ebedi Kaos Muhafızı", hp: 45000000, atk: 3200000, def: 1200000, stones: 1400000, herbs: 55000, coreChance: 1.0, crystalChance: 0.80 }] },
    { name: "Ebedi Kaynak Boşluğu", reqRealm: 12, reqAscend: 0, enemies: [{ name: "Boyut Yırtan Lejyoner", hp: 2.5e9, atk: 1.8e8, def: 7.5e7, stones: 25000000, herbs: 950000, coreChance: 1.0, crystalChance: 0.95 }, { name: "Kaynak Evren Muhafızı", hp: 1.2e10, atk: 8.5e8, def: 3.4e8, stones: 85000000, herbs: 3200000, coreChance: 1.0, crystalChance: 1.0 }] },
    { name: "Çoklu Evren Kavşağı", reqRealm: 16, reqAscend: 0, enemies: [{ name: "Hiçlik Mimarı Gölgesi", hp: 6.5e11, atk: 4.5e10, def: 1.8e10, stones: 9.5e8, herbs: 3.5e7, coreChance: 1.0, crystalChance: 1.0 }, { name: "Paralel Evren Lordu", hp: 3.5e12, atk: 2.4e11, def: 9.5e10, stones: 4.2e9, herbs: 1.4e8, coreChance: 1.0, crystalChance: 1.0 }] },
    { name: "Sonsuzluğun Kalbi", reqRealm: 18, reqAscend: 0, enemies: [{ name: "Mutlak Dao Ejderhası", hp: 4.5e13, atk: 3.2e12, def: 1.2e12, stones: 3.5e10, herbs: 1.2e9, coreChance: 1.0, crystalChance: 1.0 }, { name: "Sonsuzluk Hükümdarı", hp: 2.8e14, atk: 1.9e13, def: 7.5e12, stones: 1.8e11, herbs: 6.5e9, coreChance: 1.0, crystalChance: 1.0 }] }
];

const AUCTION_RELICS = [
    { id: "relic_hourglass", name: "⏳ Zaman Kum Saati", desc: "Zindan, Dünya Boss'u ve sefer bekleme sürelerini %25 kısaltır.", baseBid: 450, effectText: "-%25 Bekleme Süreleri" },
    { id: "relic_starcrystal", name: "🌟 Yıldız Özü Kristali", desc: "Tüm Qi kazanımlarına kalıcı çarpan ekler.", baseBid: 1200, effectText: "Tüm Qi Kazancı x1.6" },
    { id: "relic_blood", name: "🩸 Kadim Ejderha Kalbi", desc: "Saldırı ve Maksimum Can değerlerini kalıcı artırır.", baseBid: 3000, effectText: "+%40 Saldırı & Can" },
    { id: "relic_fate", name: "📜 Kader Mühürleme Tableti", desc: "Atılım şansını artırır ve Reenkarnasyon sonrası da silinmez.", baseBid: 7500, effectText: "+%6 Kalıcı Atılım Şansı" }
];

const DAO_LAWS_DATA = [
    { id: "law_sword", name: "⚔️ Yıkım & Kılıç Yasası", desc: "Saldırı ve kritik hasarı evrensel yasalarla güçlendirir.", baseCost: 2, costScale: 2.1, currency: "scrolls", effectText: lvl => `Saldırı: x${(1 + lvl * 0.35).toFixed(2)} | Kritik Hasar: +%${lvl * 25}` },
    { id: "law_time", name: "⏳ Zaman Akışı Yasası", desc: "Bekleme sürelerini kısaltır.", baseCost: 2, costScale: 2.2, currency: "scrolls", effectText: lvl => `Bekleme Süresi Azalması: -%${Math.min(60, lvl * 6)}` },
    { id: "law_space", name: "🌌 Boyut & Uzay Yasası", desc: "Savaş ganimetlerini ve çevrimdışı inziva süresini artırır.", baseCost: 3, costScale: 2.2, currency: "scrolls", effectText: lvl => `Ganimet: x${(1 + lvl * 0.30).toFixed(2)} | İnziva Limiti: +${lvl * 2} Saat` },
    { id: "law_life", name: "🌿 Yaşam & Rejenerasyon Yasası", desc: "Can yenilenmesini ve bahçe verimini artırır.", baseCost: 3, costScale: 2.1, currency: "scrolls", effectText: lvl => `Can Yenilenmesi: x${(1 + lvl * 0.50).toFixed(2)} | Bahçe: +${lvl * 2} Bitki` }
];

const DIVINE_DECREES_DATA = [
    { id: "decree_alchemy", name: "⚗️ Sonsuz Simya Kanun Mührü", reqAscend: 1, cost: 20, currency: "crystals", desc: "İksir sürelerini 2.5x katlar ve kazan ısısı daima Göksel Damarlı olur.", bonusText: "Simya Gücü & Süresi x2.5" },
    { id: "decree_wargod", name: "⚔️ Savaş Tanrısı Reenkarnasyonu", reqAscend: 1, cost: 35, currency: "crystals", desc: "Her zaferde kalıcı savaş içgüdüsü biriktirir ve tüm saldırı/savunmayı 3x katlar.", bonusText: "Saldırı & Savunma x3.0" },
    { id: "decree_timelord", name: "⏳ Zaman Lordu Ebedi Mührü", reqAscend: 2, cost: 60, currency: "crystals", desc: "Evrenin zaman akışını bükerek tüm pasif Qi ve kristal üretimini 4x katlar.", bonusText: "Pasif Qi & Kristal x4.0" }
];

// V12.0 ÜST İLAHİ DİYAR TAHT YETENEK AĞACI (ascensionLevel puanlarıyla açılır)
const ASCENSION_THRONE_TREE = [
    { id: "throne_headstart", name: "👑 İlahi Reenkarnasyon Tahtı", reqAscend: 1, cost: 10, currency: "crystals", desc: "Reenkarnasyon sonrası yolculuğuna doğrudan Temel İnşası (2. Alem) seviyesinde başlarsın!", bonusText: "Başlangıç Alemi: Temel İnşası" },
    { id: "throne_overdrive", name: "⚡ Ebedi Zaman Hızlandırıcı", reqAscend: 1, cost: 25, currency: "crystals", desc: "İç Dünya, Bahçe ve Tarikat seferlerinin akış hızını kalıcı olarak 2x katlar.", bonusText: "Tüm Zamanlayıcı Akışı x2.0" },
    { id: "throne_sovereign", name: "🌌 Kaynak Evren Hükümdarlığı", reqAscend: 2, cost: 50, currency: "crystals", desc: "Tüm Qi, Savaş Gücü ve Kristal üretimini kalıcı 3.5x çarpanla mühürler.", bonusText: "Evrensel Güç & Üretim x3.5" }
];

const DAO_UPGRADES_DATA = [
    { id: "dao_qi_root", name: "Göksel Ruh Kökü", desc: "Tüm Qi kazanımlarını kalıcı olarak çarpar.", baseCost: 1, costScale: 1.8, effectText: lvl => `Qi Çarpanı: x${(1 + lvl * 0.5).toFixed(1)}` },
    { id: "dao_comprehension", name: "Dao Aydınlanması", desc: "Tüm kademelerdeki temel Atılım şansını artırır.", baseCost: 2, costScale: 2.2, effectText: lvl => `Atılım Şansı: +%${lvl * 3}` },
    { id: "dao_combat_soul", name: "Savaş Tanrısı Ruhu", desc: "Saldırı, Savunma ve Can değerlerini kalıcı çarpar.", baseCost: 2, costScale: 2.0, effectText: lvl => `Savaş İstatistikleri: x${(1 + lvl * 0.4).toFixed(1)}` },
    { id: "dao_auto_bt", name: "Otomatik Alt-Aşama Atılımı", desc: "Qi dolduğunda alt aşamaları otomatik atlar.", baseCost: 5, costScale: 10, maxLevel: 1, effectText: lvl => lvl > 0 ? "AKTİF" : "Kilitli" },
    { id: "dao_auto_pagoda", name: "Otomatik Kule Tırmanışı", desc: "Gücün yettiğinde Aydınlanma Kulesi katlarını otomatik tırmanır.", baseCost: 8, costScale: 10, maxLevel: 1, effectText: lvl => lvl > 0 ? "AKTİF" : "Kilitli" },
    { id: "dao_auto_trib", name: "Otomatik Sınav Kalkanı", desc: "Göksel Sınav sırasında Qi yeterliyse otomatik Qi Kalkanı açar.", baseCost: 12, costScale: 10, maxLevel: 1, effectText: lvl => lvl > 0 ? "AKTİF" : "Kilitli" }
];

const BLOODLINES_DATA = [
    { id: "chaos_dragon", name: "🐉 Kaos Ejderhası Soyu", desc: "Her 4. saldırıda %300 ekstra Ejderha Nefesi hasarı vurur.", baseCost: 4, costScale: 2.5, effectText: lvl => lvl > 0 ? `Aktif (Saldırı +%${lvl * 30})` : "Uyandırılmadı" },
    { id: "spacetime_physique", name: "🌌 Uzay-Zaman Kutsal Bedeni", desc: "Tüm Qi ve ganimet kazanımlarını kalıcı artırır.", baseCost: 6, costScale: 2.6, effectText: lvl => `Qi & Ganimet: x${(1 + lvl * 0.35).toFixed(2)}` },
    { id: "eternal_star_body", name: "🌠 Ebedi Yıldız Tanrısı Bedeni", desc: "İlahi Kristal üretimini ve tüm güçleri katlar.", baseCost: 12, costScale: 2.8, effectText: lvl => `Kristal & Güç: x${(1 + lvl * 0.50).toFixed(2)}` }
];

const RANDOM_EVENTS_POOL = [
    {
        title: "🧙 Gezgin Ölümsüz Bilge", desc: "Ak sakallı bir bilge sana Qi özü teklif ediyor.",
        choices: [
            { label: "Bilgeliği Kabul Et (+Qi & +Karma)", action: () => { const g = getRequiredQi() * 0.25; state.qi += g; shiftKarma(8); addLog(`🧙 Bilge başına dokundu: <strong>+${formatNum(g)} Qi</strong>!`, "log-event"); } },
            { label: "Taş Karşılığı Öz Al (-15 Taş)", action: () => { if (state.stones >= 15) { state.stones -= 15; const g = getRequiredQi() * 0.5; state.qi += g; addLog(`🧙 Özü emdin: <strong>+${formatNum(g)} Qi</strong>!`, "log-event"); } } }
        ]
    },
    {
        title: "☄️ Düşen Yıldız Taşı", desc: "Gökyüzünden parlayan bir meteor düştü!",
        choices: [
            { label: "Taşı Topla (+Ruh Taşı & Bitki)", action: () => { const s = 25 * (state.realmIndex + 1); state.stones += s; state.herbs += 6; addLog(`☄️ Meteor kalıntılarından <strong>+${s} Ruh Taşı</strong> ve <strong>+6 Bitki</strong> çıkardın!`, "log-event"); } }
        ]
    }
];

const COMBAT_STANCES = {
    offensive: { id: "offensive", name: "⚔️ Gök Yaran Hücum", atkMult: 1.45, defMult: 0.75, critBonus: 10, regenMult: 0.8 },
    balanced:  { id: "balanced",  name: "⚖️ Dengeli Dao",     atkMult: 1.00, defMult: 1.00, critBonus: 0,  regenMult: 1.0 },
    defensive: { id: "defensive", name: "🛡️ Sarsılmaz Dağ",   atkMult: 0.75, defMult: 1.65, critBonus: -5, regenMult: 2.0 }
};

const WAR_FORMATIONS = {
    shield_wall: { id: "shield_wall", name: "🛡️ Öncü Kalkan Duvarı", powerMult: 1.05, lossMult: 0.35, desc: "Yenilgide can kaybını %65 azaltır." },
    sword_rain:  { id: "sword_rain",  name: "⚔️ On Bin Kılıç Yağmuru", powerMult: 1.25, lossMult: 1.15, desc: "Ordu saldırı gücünü +%25 artırır." },
    spirit_siege:{ id: "spirit_siege",name: "🔯 Ruhani Kuşatma Dizilimi", powerMult: 1.15, lossMult: 0.80, desc: "Dengeli kuşatma gücü (+%15) ve ganimet." }
};

const RIVAL_SECTS_WAR = [
    {
        id: "crimson_alliance",
        name: "🩸 Kızıl Kan İttifakı",
        desc: "Kan sanatlarıyla kıtanın güney madenlerini elinde tutan acımasız tarikat.",
        stages: ["Öncü Kampı Baskını", "Kan Sunakları Kuşatması", "Patrik Kalesi Fethi"],
        basePower: 15000,
        rewardDesc: "+5,000 Taş, +10 Çekirdek & Kalıcı +%20 Saldırı",
        tributeDesc: "Dakikalık Haraç: +1,500 Taş & +2 Çekirdek"
    },
    {
        id: "sky_sword_empire",
        name: "⚔️ Gök Kılıcı İmparatorluğu",
        desc: "On bin kılıç dizilimiyle gökyüzünü mühürleyen kadim hanedan.",
        stages: ["Kılıç Sınırı Çatışması", "Göksel Dizilim Kırılması", "İmparatorluk Sarayı Fethi"],
        basePower: 450000,
        rewardDesc: "+2 Parşömen, +8 Kristal & Kalıcı +%25 Tüm Qi",
        tributeDesc: "Dakikalık Haraç: +1 Parşömen & +2 Kristal"
    },
    {
        id: "eternal_chaos_dynasty",
        name: "🌌 Ebedi Kaos Hanedanı",
        desc: "Yıldız geçitlerini kontrol eden kadim ölümsüzlerin mutlak birliği.",
        stages: ["Boşluk Filosu Savaşı", "Kaos Kalesi Kuşatması", "Ebedi Taht Fethi"],
        basePower: 18000000,
        rewardDesc: "+5 Parşömen, +25 Kristal & Kalıcı +%35 Tüm Güç",
        tributeDesc: "Dakikalık Haraç: +2 Parşömen & +5 Kristal"
    }
];

const SOUL_IMPRINTS_DATA = [
    { id: "imprint_qi_ocean", name: "🔮 Ebedi Qi Okyanusu Mührü", desc: "Ruhunun derinliğine kazınan ilahi mühür; tüm Qi üretimini kalıcı çarpar.", baseCost: 15, costScale: 2.1, effectText: lvl => `Tüm Qi Kazancı: x${(1 + lvl * 0.85).toFixed(2)}` },
    { id: "imprint_war_sovereign", name: "⚔️ Mutlak Savaş Hükümdarı Mührü", desc: "Saldırı, Savunma ve Can değerlerini kalıcı olarak katlar.", baseCost: 15, costScale: 2.1, effectText: lvl => `Savaş Gücü & Can: x${(1 + lvl * 0.85).toFixed(2)}` },
    { id: "imprint_crystal_core", name: "🌠 Yıldız Kristali Rezonans Mührü", desc: "Gezegenlerin ve madenlerin İlahi Kristal üretimini katlar.", baseCost: 25, costScale: 2.3, effectText: lvl => `Kristal Üretimi: x${(1 + lvl * 0.75).toFixed(2)}` }
];


/* =====================================================================
   V14.0 DERİNLEŞTİRME VERİ HAVUZU
   ===================================================================== */

const MULTIVERSE_GATES_DATA = [
    {
        id: "gate_inverse_qi",
        name: "🌀 Ters Qi Evreni Geçidi",
        ruleTag: "Evren Kuralı: Fiziksel Saldırı -%40 | Ruhani Qi Rezonansı x2.5",
        desc: "Qi akışının tersine aktığı bu evrende yalnızca saf Qi yoğunluğu yüksek olanlar hayatta kalabilir.",
        reqPower: 180000,
        relicName: "🔮 Ters Evren Aynası",
        relicBonusText: "Tüm Qi Kazancı x2.2 & Tıklama Gücü +%100",
        crystalReward: 18
    },
    {
        id: "gate_chaos_storm",
        name: "⛈️ Kaos Fırtınası Boyutu",
        ruleTag: "Evren Kuralı: Yıldırım & Ejderha Hasarı x3 | Savunma Sınavı",
        desc: "Hiç dinmeyen mor kaos yıldırımlarının hüküm sürdüğü kadim savaş alanı.",
        reqPower: 2500000,
        relicName: "⚡ Kaos Çekirdeği Mührü",
        relicBonusText: "Saldırı & Kritik Hasar +%120 & Göksel Sınav Hasarı -%20",
        crystalReward: 45
    },
    {
        id: "gate_eternal_wheel",
        name: "⏳ Ebedi Zaman Çarkı Evreni",
        ruleTag: "Evren Kuralı: Zaman Hızı x4 | Mutlak Reenkarnasyon Yankısı",
        desc: "Milyonlarca yılın tek bir nefeste aktığı çoklu evren merkezi.",
        reqPower: 35000000,
        relicName: "👑 Ebediyet Çarkı Kalıntısı",
        relicBonusText: "Tüm Üretim, Kristal & Savaş Gücü Kalıcı x3.0",
        crystalReward: 120
    }
];

const CAULDRON_COMBOS_DATA = [
    {
        id: "combo_blazing_blood",
        name: "🔥🩸 Alevli Kan Özütü",
        reqElement: "flame",
        desc: "Ateş Ruh Kökü veya yüksek kazan ısısıyla damıtılan öfke iksiri. (Gereken: 25 Bitki + 2 Çekirdek)",
        herbCost: 25, coreCost: 2,
        bonusText: "180 sn boyunca Saldırı Gücü x2.4 & +20 Kılıç Niyeti"
    },
    {
        id: "combo_emerald_dew",
        name: "🌿💧 Zümrüt Yaşam Çiyi",
        reqElement: "life",
        desc: "Doğa ve su özlerinin birleşimiyle oluşan saf canlandırıcı. (Gereken: 30 Bitki + 200 Taş)",
        herbCost: 30, stoneCost: 200,
        bonusText: "Tam Can Yenileme + 180 sn boyunca Can Yenilenmesi x4.0"
    },
    {
        id: "combo_void_star_pill",
        name: "🌌✨ Boşluk Yıldızı Hapı",
        reqElement: "spacetime",
        desc: "Yıldız kristali tozuyla mühürlenen aydınlanma hapı. (Gereken: 60 Bitki + 1 Kristal)",
        herbCost: 60, crystalCost: 1,
        bonusText: "180 sn Qi Üretimi x3.5 & Atılım Şansı +%20"
    }
];

const DISCIPLE_BRANCHES_DATA = [
    { id: "sword_branch", name: "⚔️ Kılıç Ustalığı Dalı", desc: "Her Kılıç öğrencisi tarikat savaş gücünü +%8 artırır.", bonusPerDisciple: 0.08 },
    { id: "alchemy_branch", name: "⚗️ Simya Ustalığı Dalı", desc: "Her Simya öğrencisi kazan iksir verimini +%6 artırır.", bonusPerDisciple: 0.06 },
    { id: "array_branch", name: "🔯 Dizilim Ustalığı Dalı", desc: "Her Dizilim öğrencisi tüm pasif Qi üretimini +%7 artırır.", bonusPerDisciple: 0.07 }
];

const SECT_DIPLOMACY_DATA = [
    { id: "crimson_alliance", name: "Kızıl Alev İttifakı", spyCost: 800, allianceCost: 2500, bonusText: "İttifak: Saldırı +%25 & Bitki Akışı +%30" },
    { id: "sky_sword_empire", name: "Gök Kılıcı İmparatorluğu", spyCost: 3500, allianceCost: 12000, bonusText: "İttifak: Kritik Hasar +%60 & Parşömen Şansı" },
    { id: "eternal_chaos_dynasty", name: "Ebedi Kaos Hanedanı", spyCost: 18000, allianceCost: 60000, bonusText: "İttifak: Tüm Qi & Kristal Üretimi +%50" }
];

const ARTIFACT_AWAKENINGS_DATA = [
    {
        id: "spirit_sword",
        awakenedName: "🗡️ Gökleri Yaran İlahi Ruh Kılıcı",
        reqTier: 3, coreCost: 15, crystalCost: 5,
        bonusText: "Ruhani Bilinç: Her vuruşta +10 Kılıç Niyeti & Kılıç Saldırısı x2.5"
    },
    {
        id: "jade_pendant",
        awakenedName: "🧿 Ebedi Dao Koruyucu Yeşim",
        reqTier: 3, coreCost: 15, crystalCost: 5,
        bonusText: "Ruhani Bilinç: Savunma x2.5 & Savaşta Hasar Azaltma +%20"
    },
    {
        id: "harvest_bag",
        awakenedName: "🎒 Evren Yutan Kadim Hazine Kesesi",
        reqTier: 3, coreCost: 15, crystalCost: 5,
        bonusText: "Ruhani Bilinç: Tüm Ganimet (Taş/Bitki/Çekirdek) x2.2"
    }
];

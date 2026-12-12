const GAME_DATA = {
    realms: [
        { name: "Qi Yoğunlaşması", stages: 9, baseReq: 100, reqMult: 1.85, baseChance: 0.95, qiMult: 1 },
        { name: "Temel Kurulumu", stages: 9, baseReq: 4500, reqMult: 2.0, baseChance: 0.85, qiMult: 4 },
        { name: "Altın Çekirdek", stages: 9, baseReq: 250000, reqMult: 2.15, baseChance: 0.75, qiMult: 18 },
        { name: "Doğan Ruh (Nascent Soul)", stages: 9, baseReq: 1.8e7, reqMult: 2.3, baseChance: 0.65, qiMult: 85 },
        { name: "Ruh Dönüşümü", stages: 9, baseReq: 1.5e9, reqMult: 2.45, baseChance: 0.55, qiMult: 420 },
        { name: "Boşluk Arıtımı", stages: 9, baseReq: 1.5e11, reqMult: 2.6, baseChance: 0.48, qiMult: 2200 },
        { name: "Beden Entegrasyonu", stages: 9, baseReq: 2e13, reqMult: 2.75, baseChance: 0.42, qiMult: 12000 },
        { name: "Mahayana Aşaması", stages: 9, baseReq: 3e15, reqMult: 2.9, baseChance: 0.36, qiMult: 70000 },
        { name: "Göksel Sınav (Tribulation)", stages: 9, baseReq: 5e17, reqMult: 3.1, baseChance: 0.30, qiMult: 450000 },
        { name: "Gerçek Ölümsüz", stages: 9, baseReq: 1e20, reqMult: 3.3, baseChance: 0.25, qiMult: 3000000 },
        { name: "Altın Ölümsüz", stages: 9, baseReq: 2.5e22, reqMult: 3.5, baseChance: 0.20, qiMult: 2.2e7 },
        { name: "Taiyi Yeşim Ölümsüzü", stages: 9, baseReq: 8e24, reqMult: 3.7, baseChance: 0.18, qiMult: 1.8e8 },
        { name: "Daluo Altın Ölümsüzü", stages: 9, baseReq: 3e27, reqMult: 4.0, baseChance: 0.15, qiMult: 1.5e9 },
        { name: "Yarı-Aziz (Quasi-Saint)", stages: 9, baseReq: 1.5e30, reqMult: 4.3, baseChance: 0.12, qiMult: 1.4e10 },
        { name: "Kadim Aziz (Primordial Saint)", stages: 9, baseReq: 1e33, reqMult: 4.6, baseChance: 0.10, qiMult: 1.5e11 },
        { name: "Dao Yaratıcısı", stages: 9, baseReq: 1e36, reqMult: 5.0, baseChance: 0.08, qiMult: 2e12 }
    ],

    techniques: [
        { id: "t1", name: "Temel Nefes Tekniği", desc: "Doğadaki ruhsal Qi'yi ciğerlere çeker.", baseCost: 15, costMult: 1.35, qiPerSec: 2, clickBonus: 0.5 },
        { id: "t2", name: "Yeşim Kemik Sutrası", desc: "Kemikleri arıtarak Qi depolama kapasitesini ve akışını hızlandırır.", baseCost: 120, costMult: 1.42, qiPerSec: 14, clickBonus: 3 },
        { id: "t3", name: "Gök Gürültüsü Yönlendirmesi", desc: "Yıldırım özünü meridyenlerde dolaştırır.", baseCost: 1400, costMult: 1.48, qiPerSec: 95, clickBonus: 18 },
        { id: "t4", name: "Dokuz Güneş Kutsal Metni", desc: "Saf yang enerjisiyle pasif gelişimi katlar.", baseCost: 18000, costMult: 1.55, qiPerSec: 720, clickBonus: 120 },
        { id: "t5", name: "Yıldız Nehri Dolaşımı", desc: "Kozmik yıldız ışığını doğrudan çekirdeğe aktarır.", baseCost: 250000, costMult: 1.62, qiPerSec: 5800, clickBonus: 950 },
        { id: "t6", name: "Kaos Kökeni Yasası", desc: "Evrenin başlangıcındaki ilkel kaosu rafine eder.", baseCost: 4e6, costMult: 1.7, qiPerSec: 48000, clickBonus: 8000 }
    ],

    meridians: [
        { id: "m1", name: "El Taiyin Akciğer Meridyeni", desc: "Pasif Qi üretimini %15 artırır.", costQi: 200, costStones: 25, multType: "qi", multVal: 0.15, max: 20 },
        { id: "m2", name: "Ayak Yangming Mide Meridyeni", desc: "İksir etkilerini ve ot toplama hızını %20 artırır.", costQi: 800, costStones: 80, multType: "herb", multVal: 0.20, max: 20 },
        { id: "m3", name: "Ren (Yönetici) Damarı", desc: "Atılım başarı şansını kademe başına +%1.5 artırır.", costQi: 3500, costStones: 300, multType: "bt", multVal: 0.015, max: 15 },
        { id: "m4", name: "Du (Vali) Damarı", desc: "Savaş gücünü ve Ruh Taşı kazancını %25 artırır.", costQi: 15000, costStones: 1200, multType: "combat", multVal: 0.25, max: 20 }
    ],

    pills: [
        { id: "p1", name: "Qi Toplama Hapı", desc: "Anında mevcut aşama gereksiniminin %25'i kadar Qi verir.", herbCost: 30, stoneCost: 15, type: "instantQi", val: 0.25 },
        { id: "p2", name: "Temel Koruma İksiri", desc: "Bir sonraki atılım denemesinde başarı şansını +%15 artırır (En fazla +%45).", herbCost: 85, stoneCost: 50, type: "btBoost", val: 0.15 },
        { id: "p3", name: "Ruh Arıtma Özütü", desc: "Kalıcı olarak tıklama başına Qi kazancını %10 artırır.", herbCost: 220, stoneCost: 140, type: "permClick", val: 0.10 },
        { id: "p4", name: "Ölümsüz Öz İksiri", desc: "Kalıcı olarak tüm Qi üretimini %8 artırır.", herbCost: 750, stoneCost: 500, type: "permQi", val: 0.08 }
    ],

    enemies: [
        { id: "e1", name: "Vahşi Ruh Tilkisi", powerReq: 50, stoneReward: 12, herbReward: 5 },
        { id: "e2", name: "Kara Demir Ayı", powerReq: 450, stoneReward: 65, herbReward: 24 },
        { id: "e3", name: "Kan Tarikatı Müridi", powerReq: 3800, stoneReward: 340, herbReward: 110 },
        { id: "e4", name: "Kadim Orman Golemi", powerReq: 32000, stoneReward: 1900, herbReward: 580 },
        { id: "e5", name: "Şeytani Çekirdek Ustası", powerReq: 280000, stoneReward: 11000, herbReward: 3200 },
        { id: "e6", name: "Gök Ejderhası Muhafızı", powerReq: 2.5e6, stoneReward: 68000, herbReward: 19000 },
        { id: "e7", name: "Boşluk İblisi Lordu", powerReq: 2.4e7, stoneReward: 420000, herbReward: 115000 }
    ],

    artifacts: [
        { id: "a1", name: "Yeşim Ruh Kılıcı", desc: "Savaş gücünü 2x katlar.", stoneCost: 500, bonusType: "power", bonusVal: 2 },
        { id: "a2", name: "Dokuz Ejderha Kazanı", desc: "Simya maliyetlerini %25 düşürür ve ot gelirini 2x yapar.", stoneCost: 3500, bonusType: "alchemy", bonusVal: 2 },
        { id: "a3", name: "Gök Kubbe Aynası", desc: "Atılım başarısızlığında kaybedilen Qi cezasını yarıya indirir.", stoneCost: 22000, bonusType: "shield", bonusVal: 0.5 },
        { id: "a4", name: "Zaman Akışı Kum Saati", desc: "Tüm pasif Qi üretimini 2.5x katlar.", stoneCost: 150000, bonusType: "qiMult", bonusVal: 2.5 }
    ],

    sectUpgrades: [
        { id: "s1", name: "Dış Tarikat Müritleri", desc: "Saniyede otomatik Ruh Taşı ve Ruh Otu toplar.", baseCost: 100, costMult: 1.5, stoneSec: 2, herbSec: 1 },
        { id: "s2", name: "Ruh Taşı Madeni", desc: "Tarikat madenlerinden yüksek miktarda Ruh Taşı çıkarır.", baseCost: 900, costMult: 1.55, stoneSec: 15, herbSec: 2 },
        { id: "s3", name: "Şifalı Bitki Bahçesi", desc: "Nadir ruh otları yetiştirir.", baseCost: 2400, costMult: 1.55, stoneSec: 4, herbSec: 14 },
        { id: "s4", name: "İç Tarikat Büyükleri", desc: "Hem Qi üretimini hem tarikat gelirini güçlendirir.", baseCost: 18000, costMult: 1.65, stoneSec: 95, herbSec: 45 }
    ],

    laws: [
        { id: "l1", name: "Ateş Yasası", desc: "Savaş gücünü kademe başına %35 artırır.", daoCost: 2, mult: 0.35 },
        { id: "l2", name: "Su Yasası", desc: "Pasif Qi üretimini kademe başına %30 artırır.", daoCost: 2, mult: 0.30 },
        { id: "l3", name: "Zaman Yasası", desc: "Ruh Taşı ve Ot üretimini kademe başına %30 artırır.", daoCost: 3, mult: 0.30 },
        { id: "l4", name: "Kader Yasası", desc: "Atılım başarı şansını kademe başına +%2 artırır.", daoCost: 5, mult: 0.02 }
    ]
};

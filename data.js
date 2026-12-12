const GAME_DATA = {
    realms: [
        { name: "Qi Yoğunlaşması", stages: 9, baseReq: 100, reqMult: 1.8, baseChance: 0.96, qiMult: 1 },
        { name: "Temel Kurulumu", stages: 9, baseReq: 4000, reqMult: 1.95, baseChance: 0.88, qiMult: 4.5 },
        { name: "Altın Çekirdek", stages: 9, baseReq: 220000, reqMult: 2.1, baseChance: 0.78, qiMult: 20 },
        { name: "Doğan Ruh (Nascent Soul)", stages: 9, baseReq: 1.6e7, reqMult: 2.25, baseChance: 0.68, qiMult: 95 },
        { name: "Ruh Dönüşümü", stages: 9, baseReq: 1.4e9, reqMult: 2.4, baseChance: 0.58, qiMult: 480 },
        { name: "Boşluk Arıtımı", stages: 9, baseReq: 1.4e11, reqMult: 2.55, baseChance: 0.50, qiMult: 2500 },
        { name: "Beden Entegrasyonu", stages: 9, baseReq: 1.8e13, reqMult: 2.7, baseChance: 0.44, qiMult: 14000 },
        { name: "Mahayana Aşaması", stages: 9, baseReq: 2.8e15, reqMult: 2.85, baseChance: 0.38, qiMult: 80000 },
        { name: "Göksel Sınav (Tribulation)", stages: 9, baseReq: 4.5e17, reqMult: 3.0, baseChance: 0.32, qiMult: 500000 },
        { name: "Gerçek Ölümsüz", stages: 9, baseReq: 9e19, reqMult: 3.2, baseChance: 0.26, qiMult: 3.2e6 },
        { name: "Altın Ölümsüz", stages: 9, baseReq: 2.2e22, reqMult: 3.4, baseChance: 0.22, qiMult: 2.4e7 },
        { name: "Taiyi Yeşim Ölümsüzü", stages: 9, baseReq: 7e24, reqMult: 3.6, baseChance: 0.18, qiMult: 1.9e8 },
        { name: "Daluo Altın Ölümsüzü", stages: 9, baseReq: 2.6e27, reqMult: 3.9, baseChance: 0.15, qiMult: 1.6e9 },
        { name: "Yarı-Aziz (Quasi-Saint)", stages: 9, baseReq: 1.2e30, reqMult: 4.2, baseChance: 0.12, qiMult: 1.5e10 },
        { name: "Kadim Aziz (Primordial Saint)", stages: 9, baseReq: 8e32, reqMult: 4.5, baseChance: 0.10, qiMult: 1.6e11 },
        { name: "Ebedi Dao Yaratıcısı", stages: 9, baseReq: 8e35, reqMult: 4.8, baseChance: 0.08, qiMult: 2.2e12 }
    ],

    techniques: [
        { id: "t1", name: "Temel Nefes Tekniği", desc: "Doğadaki ruhsal Qi'yi ciğerlere çeker.", baseCost: 15, costMult: 1.32, qiPerSec: 3, clickBonus: 1 },
        { id: "t2", name: "Yeşim Kemik Sutrası", desc: "Kemikleri arıtarak Qi kapasitesini ve akışını hızlandırır.", baseCost: 110, costMult: 1.40, qiPerSec: 18, clickBonus: 4 },
        { id: "t3", name: "Gök Gürültüsü Yönlendirmesi", desc: "Yıldırım özünü meridyenlerde dolaştırır.", baseCost: 1200, costMult: 1.46, qiPerSec: 120, clickBonus: 24 },
        { id: "t4", name: "Dokuz Güneş Kutsal Metni", desc: "Saf yang enerjisiyle pasif gelişimi katlar.", baseCost: 16000, costMult: 1.52, qiPerSec: 880, clickBonus: 160 },
        { id: "t5", name: "Yıldız Nehri Dolaşımı", desc: "Kozmik yıldız ışığını doğrudan çekirdeğe aktarır.", baseCost: 220000, costMult: 1.60, qiPerSec: 6800, clickBonus: 1200 },
        { id: "t6", name: "Kaos Kökeni Yasası", desc: "Evrenin başlangıcındaki ilkel kaosu rafine eder.", baseCost: 3.5e6, costMult: 1.68, qiPerSec: 56000, clickBonus: 9500 },
        { id: "t7", name: "Hiçlik ve Yaradılış Yazıtı", desc: "Tüm gök kubbenin ruhsal enerjisini tek nefeste emer.", baseCost: 6e7, costMult: 1.75, qiPerSec: 480000, clickBonus: 80000 }
    ],

    meridians: [
        { id: "m1", name: "El Taiyin Akciğer Meridyeni", desc: "Pasif Qi üretimini kademe başına %20 artırır.", costQi: 180, costStones: 20, multVal: 0.20, max: 25 },
        { id: "m2", name: "Ayak Yangming Mide Meridyeni", desc: "Ruh Otu toplama hızını kademe başına %25 artırır.", costQi: 650, costStones: 65, multVal: 0.25, max: 25 },
        { id: "m3", name: "Ren (Yönetici) Damarı", desc: "Atılım başarı şansını kademe başına +%1.5 artırır.", costQi: 2800, costStones: 250, multVal: 0.015, max: 20 },
        { id: "m4", name: "Du (Vali) Damarı", desc: "Savaş gücünü ve Ruh Taşı kazancını kademe başına %30 artırır.", costQi: 12000, costStones: 950, multVal: 0.30, max: 25 },
        { id: "m5", name: "Chong (Deniz) Damarı", desc: "Canavar Özü ve Yıldız Tozu kazancını kademe başına %25 artırır.", costQi: 60000, costStones: 4500, multVal: 0.25, max: 20 }
    ],

    abodeUpgrades: [
        { id: "ab1", name: "Ruh Toplama Dizilimi", desc: "Mağara içindeki Qi yoğunluğunu kademe başına %25 artırır.", baseCost: 80, costMult: 1.55, bonusVal: 0.25, max: 20 },
        { id: "ab2", name: "Kadim Meditasyon Minderi", desc: "Manuel meditasyon (tıklama) Qi kazancını kademe başına %40 artırır.", baseCost: 150, costMult: 1.6, bonusVal: 0.40, max: 20 },
        { id: "ab3", name: "Yeraltı Ruh Damarı", desc: "Saniyede pasif Ruh Taşı ve Ruh Otu üretir.", baseCost: 450, costMult: 1.65, stoneSec: 4, herbSec: 2, max: 25 },
        { id: "ab4", name: "Yıldız Gözlem Kulesi", desc: "Gökyüzünden pasif Yıldız Tozu toplar (+1/sn per sv).", baseCost: 2500, costMult: 1.75, starSec: 1, max: 20 }
    ],

    pills: [
        { id: "p1", name: "Qi Toplama Hapı", desc: "Anında mevcut aşama gereksiniminin %30'u kadar Qi verir.", herbCost: 20, stoneCost: 10, type: "instantQi", val: 0.30 },
        { id: "p2", name: "Temel Koruma İksiri", desc: "Bir sonraki atılım denemesinde başarı şansını +%15 artırır (Maks +%45).", herbCost: 70, stoneCost: 40, type: "btBoost", val: 0.15 },
        { id: "p3", name: "Ruh Arıtma Özütü", desc: "Kalıcı olarak tıklama başına Qi kazancını %12 artırır.", herbCost: 180, stoneCost: 110, type: "permClick", val: 0.12 },
        { id: "p4", name: "Ölümsüz Öz İksiri", desc: "Kalıcı olarak tüm pasif Qi üretimini %10 artırır.", herbCost: 600, stoneCost: 400, type: "permQi", val: 0.10 },
        { id: "p5", name: "Ejderha Kanı Hapı", desc: "Kalıcı olarak Savaş Gücünü %15 artırır.", herbCost: 1500, stoneCost: 1000, type: "permPower", val: 0.15 }
    ],

    enemies: [
        { id: "e1", name: "Vahşi Ruh Tilkisi", powerReq: 12, stoneReward: 10, herbReward: 5, essenceReward: 1 },
        { id: "e2", name: "Kara Demir Ayı", powerReq: 120, stoneReward: 55, herbReward: 22, essenceReward: 3 },
        { id: "e3", name: "Kan Tarikatı Müridi", powerReq: 1100, stoneReward: 280, herbReward: 95, essenceReward: 8 },
        { id: "e4", name: "Kadim Orman Golemi", powerReq: 9500, stoneReward: 1500, herbReward: 480, essenceReward: 22 },
        { id: "e5", name: "Şeytani Çekirdek Ustası", powerReq: 85000, stoneReward: 8800, herbReward: 2600, essenceReward: 65 },
        { id: "e6", name: "Gök Ejderhası Muhafızı", powerReq: 750000, stoneReward: 52000, herbReward: 15000, essenceReward: 180 },
        { id: "e7", name: "Boşluk İblisi Lordu", powerReq: 7e6, stoneReward: 320000, herbReward: 90000, essenceReward: 520 },
        { id: "e8", name: "Kaos Tanrısı İzdüşümü", powerReq: 6.5e7, stoneReward: 2.1e6, herbReward: 580000, essenceReward: 1600 }
    ],

    artifacts: [
        { id: "a1", name: "Yeşim Ruh Kılıcı", desc: "Savaş gücünü 2x katlar.", stoneCost: 400, bonusType: "power", bonusVal: 2 },
        { id: "a2", name: "Dokuz Ejderha Kazanı", desc: "Simya maliyetlerini %25 düşürür ve Ruh Otu gelirini 2x yapar.", stoneCost: 2800, bonusType: "alchemy", bonusVal: 2 },
        { id: "a3", name: "Gök Kubbe Aynası", desc: "Atılım başarısızlığında kaybedilen Qi cezasını yarıya indirir.", stoneCost: 16000, bonusType: "shield", bonusVal: 0.5 },
        { id: "a4", name: "Zaman Akışı Kum Saati", desc: "Tüm pasif Qi üretimini 2.5x katlar.", stoneCost: 110000, bonusType: "qiMult", bonusVal: 2.5 },
        { id: "a5", name: "Evren Yutan Kabak", desc: "Otomatik savaş ve keşif ödüllerini 2x katlar.", stoneCost: 750000, bonusType: "lootMult", bonusVal: 2 }
    ],

    beastStages: [
        { name: "Yumurta (Ateş Anka Kuşu)", bonusDesc: "Pasif Qi +%10, Savaş Gücü +%10" },
        { name: "Yavru Ateş Ankası", bonusDesc: "Pasif Qi +%30, Savaş Gücü +%30" },
        { name: "Genç Göksel Anka", bonusDesc: "Pasif Qi +%75, Savaş Gücü +%75" },
        { name: "Kadim Kutsal Anka", bonusDesc: "Pasif Qi +%150, Savaş Gücü +%150" },
        { name: "Nirvana Kaos Ankası", bonusDesc: "Pasif Qi +%300, Savaş Gücü +%300" }
    ],

    sectUpgrades: [
        { id: "s1", name: "Dış Tarikat Müritleri", desc: "Saniyede otomatik Ruh Taşı ve Ruh Otu toplar.", baseCost: 60, costMult: 1.48, stoneSec: 3, herbSec: 1.5 },
        { id: "s2", name: "Ruh Taşı Madeni", desc: "Tarikat madenlerinden yüksek miktarda Ruh Taşı çıkarır.", baseCost: 650, costMult: 1.52, stoneSec: 18, herbSec: 3 },
        { id: "s3", name: "Şifalı Bitki Bahçesi", desc: "Nadir ruh otları yetiştirir.", baseCost: 1800, costMult: 1.52, stoneSec: 5, herbSec: 16 },
        { id: "s4", name: "İç Tarikat Büyükleri", desc: "Tarikat hazinesini ve bitki üretimini katlar.", baseCost: 14000, costMult: 1.62, stoneSec: 110, herbSec: 55 }
    ],

    auctionItems: [
        { id: "auc1", name: "Antik Kılıç Niyeti Parşömeni", desc: "Kalıcı olarak Savaş Gücünü %25 artırır.", stoneCost: 1200, essenceCost: 10, type: "power", val: 0.25 },
        { id: "auc2", name: "Göksel Ruh Kristali", desc: "Kalıcı olarak tüm Qi üretimini %25 artırır.", stoneCost: 3500, essenceCost: 25, type: "qi", val: 0.25 },
        { id: "auc3", name: "Yıldız Çekirdeği Parçası", desc: "Anında +150 Yıldız Tozu kazandırır.", stoneCost: 5000, essenceCost: 35, type: "stardust", val: 150 },
        { id: "auc4", name: "Kadim Bilge Mührü", desc: "Atılım başarı şansını kalıcı olarak +%3 artırır.", stoneCost: 15000, essenceCost: 80, type: "bt", val: 0.03 }
    ],

    constellations: [
        { id: "st1", name: "Büyük Ayı Takımyıldızı", desc: "Pasif Qi üretimini kademe başına %25 artırır.", starCost: 25, mult: 0.25, max: 15 },
        { id: "st2", name: "Kızıl Ejderha Yıldızı", desc: "Savaş gücünü kademe başına %30 artırır.", starCost: 35, mult: 0.30, max: 15 },
        { id: "st3", name: "Yeşim İmparator Yıldızı", desc: "Ruh Taşı ve Ruh Otu üretimini kademe başına %25 artırır.", starCost: 45, mult: 0.25, max: 15 },
        { id: "st4", name: "Kader Kutup Yıldızı", desc: "Reenkarnasyonda kazanılan Dao İdrakini kademe başına %15 artırır.", starCost: 80, mult: 0.15, max: 10 }
    ],

    laws: [
        { id: "l1", name: "Ateş Yasası", desc: "Savaş gücünü kademe başına %40 artırır.", daoCost: 2, mult: 0.40 },
        { id: "l2", name: "Su Yasası", desc: "Pasif Qi üretimini kademe başına %35 artırır.", daoCost: 2, mult: 0.35 },
        { id: "l3", name: "Zaman Yasası", desc: "Ruh Taşı, Ot ve Yıldız Tozu üretimini kademe başına %35 artırır.", daoCost: 3, mult: 0.35 },
        { id: "l4", name: "Kader Yasası", desc: "Atılım başarı şansını kademe başına +%2.5 artırır.", daoCost: 5, mult: 0.025 }
    ],

    achievements: [
        { id: "ach1", name: "İlk Nefes", desc: "100 Qi biriktir.", check: s => s.totalQiEarned >= 100 },
        { id: "ach2", name: "Temel Atıldı", desc: "Temel Kurulumu alemine ulaş.", check: s => s.realmIdx >= 1 },
        { id: "ach3", name: "Altın Çekirdek Ustası", desc: "Altın Çekirdek alemine ulaş.", check: s => s.realmIdx >= 2 },
        { id: "ach4", name: "Doğan Ruh", desc: "Doğan Ruh alemine ulaş.", check: s => s.realmIdx >= 3 },
        { id: "ach5", name: "Ölümsüzlüğe Adım", desc: "Gerçek Ölümsüz alemine ulaş.", check: s => s.realmIdx >= 9 },
        { id: "ach6", name: "İlk Avcı", desc: "10 düşman mağlup et.", check: s => s.totalKills >= 10 },
        { id: "ach7", name: "Savaş Lordu", desc: "100 düşman mağlup et.", check: s => s.totalKills >= 100 },
        { id: "ach8", name: "Zengin Tarikat", desc: "10.000 Ruh Taşına sahip ol.", check: s => s.stones >= 10000 },
        { id: "ach9", name: "Simya Çırağı", desc: "5 iksir üret.", check: s => s.pillsBrewed >= 5 },
        { id: "ach10", name: "Eser Koleksiyoncusu", desc: "3 Kadim Eser mühürle.", check: s => Object.keys(s.artifacts).length >= 3 },
        { id: "ach11", name: "Anka Uyanışı", desc: "Ruh Canavarını seviye 2'ye çıkar.", check: s => s.beastLevel >= 2 },
        { id: "ach12", name: "Samsara Yolcusu", desc: "En az 1 kez Reenkarne ol.", check: s => s.rebirthCount >= 1 }
    ]
};

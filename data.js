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
    elements: [
        { id: "fire", name: "🔥 Ateş Rezonansı", desc: "Savaş gücünü +%25 artırır." },
        { id: "water", name: "💧 Su Rezonansı", desc: "Pasif Qi üretimini +%25 artırır." },
        { id: "wood", name: "🌿 Ahşap Rezonansı", desc: "Ruh Otu ve İç Dünya üretimini +%30 artırır." },
        { id: "metal", name: "⚔️ Metal Rezonansı", desc: "Ruh Taşı ve Kıta yağması ganimetini +%30 artırır." },
        { id: "earth", name: "⛰️ Toprak Rezonansı", desc: "Atılım başarı şansını +%4 artırır." }
    ],
    stances: [
        { id: "balanced", name: "⚖️ Dengeli Duruş", desc: "Tüm statlar dengeli (+%10 Savaş, +%10 Qi).", pwrMult: 1.1, qiMult: 1.1, lootMult: 1.0 },
        { id: "slaughter", name: "🩸 Katliam Kılıcı Duruşu", desc: "Savaş Gücü +%45, ancak Pasif Qi -%15.", pwrMult: 1.45, qiMult: 0.85, lootMult: 1.15 },
        { id: "turtle", name: "🐢 Kara Kaplumbağa Savunması", desc: "Atılım Şansı +%5, Savaş Gücü +%15.", pwrMult: 1.15, qiMult: 1.0, lootMult: 1.0, btAdd: 0.05 },
        { id: "void", name: "🌌 Hiçlik Meditasyon Duruşu", desc: "Pasif Qi +%40, Savaş Gücü -%15.", pwrMult: 0.85, qiMult: 1.40, lootMult: 1.0 }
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
        { id: "m1", name: "El Taiyin Akciğer Meridyeni", desc: "Pasif Qi üretimini kademe başına %20 artırır.", costQi: 180, costStones: 20, max: 25 },
        { id: "m2", name: "Ayak Yangming Mide Meridyeni", desc: "Ruh Otu toplama hızını kademe başına %25 artırır.", costQi: 650, costStones: 65, max: 25 },
        { id: "m3", name: "Ren (Yönetici) Damarı", desc: "Atılım başarı şansını kademe başına +%1.5 artırır.", costQi: 2800, costStones: 250, max: 20 },
        { id: "m4", name: "Du (Vali) Damarı", desc: "Savaş gücünü ve Ruh Taşı kazancını kademe başına %30 artırır.", costQi: 12000, costStones: 950, max: 25 },
        { id: "m5", name: "Chong (Deniz) Damarı", desc: "Canavar Özü ve Yıldız Tozu kazancını kademe başına %25 artırır.", costQi: 60000, costStones: 4500, max: 20 }
    ],
    bloodlines: [
        { id: "b1", name: "Kadim Ateş Ejderhası Soyu", desc: "Savaş gücünü %60 ve Ateş/Qi akışını %30 artırır.", essenceCost: 40, stoneCost: 2500, pwr: 0.60, qi: 0.30 },
        { id: "b2", name: "Gök Kubbe Anka Soyu", desc: "Pasif Qi üretimini %75 artırır ve atılım şansına +%3 ekler.", essenceCost: 120, stoneCost: 12000, pwr: 0.35, qi: 0.75, bt: 0.03 },
        { id: "b3", name: "Kaos Yıldız Devi Soyu", desc: "Savaş gücünü %120, Yıldız Tozu ve Köken Özü üretimini %50 artırır.", essenceCost: 350, stoneCost: 65000, pwr: 1.20, qi: 0.50 },
        { id: "b4", name: "Ebedi Dao Hükümdarı Soyu", desc: "Tüm üretimi ve Savaş Gücünü %200 katlar.", essenceCost: 1000, stoneCost: 400000, pwr: 2.00, qi: 2.00, bt: 0.05 }
    ],
    abodeUpgrades: [
        { id: "ab1", name: "Ruh Toplama Dizilimi", desc: "Mağara içindeki Qi yoğunluğunu kademe başına %25 artırır.", baseCost: 80, costMult: 1.55, max: 20 },
        { id: "ab2", name: "Kadim Meditasyon Minderi", desc: "Manuel meditasyon Qi kazancını kademe başına %40 artırır.", baseCost: 150, costMult: 1.60, max: 20 },
        { id: "ab3", name: "Yeraltı Ruh Damarı", desc: "Saniyede pasif +5 Ruh Taşı ve +2.5 Ruh Otu üretir.", baseCost: 450, costMult: 1.65, max: 25 },
        { id: "ab4", name: "Yıldız Gözlem Kulesi", desc: "Gökyüzünden pasif +1.2/sn Yıldız Tozu toplar.", baseCost: 2500, costMult: 1.75, max: 20 }
    ],
    pills: [
        { id: "p1", name: "Qi Toplama Hapı", desc: "Anında mevcut aşama gereksiniminin %30'u kadar Qi verir.", herbCost: 20, stoneCost: 10, type: "instantQi", val: 0.30 },
        { id: "p2", name: "Temel Koruma İksiri", desc: "Bir sonraki atılımda başarı şansını +%15 artırır (Maks +%45).", herbCost: 70, stoneCost: 40, type: "btBoost", val: 0.15 },
        { id: "p3", name: "Ruh Arıtma Özütü", desc: "Kalıcı olarak tıklama başına Qi kazancını %12 artırır.", herbCost: 180, stoneCost: 110, type: "permClick", val: 0.12 },
        { id: "p4", name: "Ölümsüz Öz İksiri", desc: "Kalıcı olarak tüm pasif Qi üretimini %10 artırır.", herbCost: 600, stoneCost: 400, type: "permQi", val: 0.10 },
        { id: "p5", name: "Ejderha Kanı Hapı", desc: "Kalıcı olarak Savaş Gücünü %15 artırır.", herbCost: 1500, stoneCost: 1000, type: "permPower", val: 0.15 }
    ],
    enemies: [
        { id: "e1", name: "Vahşi Ruh Tilkisi", powerReq: 12, stoneReward: 12, herbReward: 6, essenceReward: 1 },
        { id: "e2", name: "Kara Demir Ayı", powerReq: 120, stoneReward: 60, herbReward: 25, essenceReward: 3 },
        { id: "e3", name: "Kan Tarikatı Müridi", powerReq: 1100, stoneReward: 300, herbReward: 105, essenceReward: 9 },
        { id: "e4", name: "Kadim Orman Golemi", powerReq: 9500, stoneReward: 1650, herbReward: 520, essenceReward: 24 },
        { id: "e5", name: "Şeytani Çekirdek Ustası", powerReq: 85000, stoneReward: 9500, herbReward: 2800, essenceReward: 70 },
        { id: "e6", name: "Gök Ejderhası Muhafızı", powerReq: 750000, stoneReward: 56000, herbReward: 16000, essenceReward: 195 },
        { id: "e7", name: "Boşluk İblisi Lordu", powerReq: 7e6, stoneReward: 350000, herbReward: 98000, essenceReward: 560 },
        { id: "e8", name: "Kaos Tanrısı İzdüşümü", powerReq: 6.5e7, stoneReward: 2.3e6, herbReward: 640000, essenceReward: 1750 }
    ],
    continents: [
        { id: "c1", name: "Doğu Gök Kubbe Kıtası", powerReq: 500, stoneSec: 25, herbSec: 12, originSec: 0, desc: "Zengin ruh taşı damarlarına sahip verimli kıta." },
        { id: "c2", name: "Güney Kızıl Alev Bölgesi", powerReq: 15000, stoneSec: 180, herbSec: 80, originSec: 0.2, desc: "Ateş özü ve kadim simya madenleriyle ünlüdür." },
        { id: "c3", name: "Batı Kadim Kılıç Çölü", powerReq: 450000, stoneSec: 1400, herbSec: 550, originSec: 1.0, desc: "Kılıç ustalarının harabeleri arasından Köken Özü çıkar." },
        { id: "c4", name: "Kuzey Buzul Uçurumu", powerReq: 1.2e7, stoneSec: 11000, herbSec: 4200, originSec: 4.5, desc: "Donmuş yıldız kristalleri ve yüksek Köken Özü rezervi." },
        { id: "c5", name: "Merkez Ölümsüz İmparatorluk", powerReq: 3e8, stoneSec: 95000, herbSec: 36000, originSec: 20, desc: "Tüm kıtaların kalbi; muazzam haraç ve Köken Özü sağlar." }
    ],
    artifacts: [
        { id: "a1", name: "Yeşim Ruh Kılıcı", desc: "Savaş gücünü 2x katlar.", stoneCost: 400 },
        { id: "a2", name: "Dokuz Ejderha Kazanı", desc: "Simya maliyetlerini %25 düşürür ve Ruh Otu gelirini 2x yapar.", stoneCost: 2800 },
        { id: "a3", name: "Gök Kubbe Aynası", desc: "Atılım başarısızlığında kaybedilen Qi cezasını yarıya indirir.", stoneCost: 16000 },
        { id: "a4", name: "Zaman Akışı Kum Saati", desc: "Tüm pasif Qi üretimini 2.5x katlar.", stoneCost: 110000 },
        { id: "a5", name: "Evren Yutan Kabak", desc: "Savaş, oto av ve kıta ganimetlerini 2x katlar.", stoneCost: 750000 }
    ],
    beastStages: [
        { name: "Yumurta (Ateş Anka Kuşu)", bonusDesc: "Pasif Qi +%15, Savaş Gücü +%15" },
        { name: "Yavru Ateş Ankası", bonusDesc: "Pasif Qi +%40, Savaş Gücü +%40" },
        { name: "Genç Göksel Anka", bonusDesc: "Pasif Qi +%90, Savaş Gücü +%90" },
        { name: "Kadim Kutsal Anka", bonusDesc: "Pasif Qi +%180, Savaş Gücü +%180" },
        { name: "Nirvana Kaos Ankası", bonusDesc: "Pasif Qi +%350, Savaş Gücü +%350" }
    ],
    sectUpgrades: [
        { id: "s1", name: "Dış Tarikat Müritleri", desc: "Saniyede otomatik Ruh Taşı ve Ruh Otu toplar.", baseCost: 60, costMult: 1.48, stoneSec: 3, herbSec: 1.5 },
        { id: "s2", name: "Ruh Taşı Madeni", desc: "Tarikat madenlerinden yüksek miktarda Ruh Taşı çıkarır.", baseCost: 650, costMult: 1.52, stoneSec: 18, herbSec: 3 },
        { id: "s3", name: "Şifalı Bitki Bahçesi", desc: "Nadir ruh otları yetiştirir.", baseCost: 1800, costMult: 1.52, stoneSec: 5, herbSec: 16 },
        { id: "s4", name: "İç Tarikat Büyükleri", desc: "Tarikat hazinesini ve bitki üretimini katlar.", baseCost: 14000, costMult: 1.62, stoneSec: 110, herbSec: 55 },
        { id: "s5", name: "Soyağacı & Varis Akademisi", desc: "Yetiştirilen her varis nesli tüm tarikat üretimini %20 artırır.", baseCost: 85000, costMult: 1.75, stoneSec: 600, herbSec: 300 }
    ],
    innerWorldUpgrades: [
        { id: "iw1", name: "Dünya Ağacı Filizi", desc: "İç dünyada yaşam enerjisini uyandırır; pasif Qi +%35/sv.", originCost: 10, max: 20 },
        { id: "iw2", name: "İlkel Kaos Okyanusu", desc: "Saniyede pasif +1 Köken Özü ve +15 Yıldız Tozu üretir.", originCost: 25, max: 20 },
        { id: "iw3", name: "Güneş ve Ay Yörüngesi", desc: "İç dünyada zaman akışını hızlandırır; tüm üretimler +%30/sv.", originCost: 60, max: 15 },
        { id: "iw4", name: "Ölümsüz Kıta Çekirdeği", desc: "Savaş gücünü ve kıta vergi gelirlerini +%50/sv artırır.", originCost: 120, max: 15 }
    ],
    auctionItems: [
        { id: "auc1", name: "Antik Kılıç Niyeti Parşömeni", desc: "Kalıcı olarak Savaş Gücünü %25 artırır.", stoneCost: 1200, essenceCost: 10, type: "power", val: 0.25 },
        { id: "auc2", name: "Göksel Ruh Kristali", desc: "Kalıcı olarak tüm Qi üretimini %25 artırır.", stoneCost: 3500, essenceCost: 25, type: "qi", val: 0.25 },
        { id: "auc3", name: "Yıldız Çekirdeği Parçası", desc: "Anında +200 Yıldız Tozu kazandırır.", stoneCost: 5000, essenceCost: 35, type: "stardust", val: 200 },
        { id: "auc4", name: "Kadim Bilge Mührü", desc: "Atılım başarı şansını kalıcı olarak +%3 artırır.", stoneCost: 15000, essenceCost: 80, type: "bt", val: 0.03 }
    ],
    constellations: [
        { id: "st1", name: "Büyük Ayı Takımyıldızı", desc: "Pasif Qi üretimini kademe başına %25 artırır.", starCost: 25, max: 15 },
        { id: "st2", name: "Kızıl Ejderha Yıldızı", desc: "Savaş gücünü kademe başına %30 artırır.", starCost: 35, max: 15 },
        { id: "st3", name: "Yeşim İmparator Yıldızı", desc: "Ruh Taşı ve Ruh Otu üretimini kademe başına %25 artırır.", starCost: 45, max: 15 },
        { id: "st4", name: "Kader Kutup Yıldızı", desc: "Reenkarnasyonda kazanılan Dao İdrakini kademe başına %15 artırır.", starCost: 80, max: 10 }
    ],
    laws: [
        { id: "l1", name: "Ateş Yasası", desc: "Savaş gücünü kademe başına %40 artırır.", daoCost: 2 },
        { id: "l2", name: "Su Yasası", desc: "Pasif Qi üretimini kademe başına %35 artırır.", daoCost: 2 },
        { id: "l3", name: "Zaman Yasası", desc: "Ruh Taşı, Ot, Yıldız Tozu ve Köken Özünü +%35/sv artırır.", daoCost: 3 },
        { id: "l4", name: "Kader Yasası", desc: "Atılım başarı şansını kademe başına +%2.5 artırır.", daoCost: 5 },
        { id: "l5", name: "Yaradılış Dao Yasası", desc: "İç Dünya ve Kan Soyu etkilerini kademe başına %30 güçlendirir.", daoCost: 8 }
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
        { id: "ach12", name: "Kan Soyu Uyanışı", desc: "İlk Kan Soyunu uyandır.", check: s => Object.keys(s.bloodlines).length >= 1 },
        { id: "ach13", name: "Kıta Fatihi", desc: "En az 1 kıtayı fethet.", check: s => Object.keys(s.conqueredContinents).length >= 1 },
        { id: "ach14", name: "İç Dünya Mimarı", desc: "İç Dünya geliştirmesi yap.", check: s => Object.values(s.innerWorld).reduce((a,b)=>a+b,0) >= 1 },
        { id: "ach15", name: "Samsara Yolcusu", desc: "En az 1 kez Reenkarne ol.", check: s => s.rebirthCount >= 1 }
    ]
};

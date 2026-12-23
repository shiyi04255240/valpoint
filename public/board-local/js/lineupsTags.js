const lineupsTitleMap = new Map([
    ["en", "Valorant Lineups Tool & Utility Guide | ValoPlant"],
    ["de", "Valorant Lineups Tool & Utility Guide | ValoPlant"],
    ["es", "Guía de Alineaciones y Utilidad de Valorant | ValoPlant"],
    ["fr", "Outil de Lineups Valorant et Guide d'Utilitaires | ValoPlant"],
    ["id", "Alat Lineup Valorant & Panduan Utilitas | ValoPlant"],
    ["ja", "Valorant 定点・アビリティガイド | ValoPlant"],
    ["ko", "발로란트 라인업 및 유틸리티 가이드 | ValoPlant"],
    ["pl", "Narzędzie Lineupów Valorant i Przewodnik | ValoPlant"],
    ["pt", "Guia de Lineups e Utilitários de Valorant | ValoPlant"],
    ["tr", "Valorant Lineup Aracı ve Yetenek Rehberi | ValoPlant"],
    ["zh", "Valorant 定位点与技能指引 | ValoPlant"],
    ["ar", "أداة خطط فالورانت ودليل المهارات | ValoPlant"],
    ["it", "Strumento Lineup Valorant e Guida Utility | ValoPlant"],
    ["ru", "Гайд по лайнапам и способностям Valorant | ValoPlant"],
    ["fil", "Valorant Lineups Tool at Gabay sa Utility | ValoPlant"],
    ["vi", "Công cụ Lineup Valorant & Hướng dẫn Kỹ năng | ValoPlant"],
    ["th", "เครื่องมือจัดไลน์อัพและคู่มือสกิล Valorant | ValoPlant"],
]);

const lineupsDescriptionMap = new Map([
    ["en", "Find the best Valorant lineups for every agent and map. Discover interactive post-plant utility and utility guides to win more rounds. Master your agent today!"],
    ["de", "Finde die besten Valorant Lineups für jeden Agenten und jede Map. Entdecke interaktive Utility-Guides für Post-Plant-Situationen. Werde jetzt zum Profi!"],
    ["es", "Encuentra las mejores alineaciones de Valorant para cada agente y mapa. Descubre guías interactivas de utilidad post-plant para ganar más rondas. ¡Domina ya!"],
    ["fr", "Trouvez les meilleurs lineups Valorant pour chaque agent et carte. Découvrez des guides d'utilitaires interactifs pour gagner plus de manches. Maîtrisez-les !"],
    ["id", "Temukan lineup Valorant terbaik untuk setiap agen dan peta. Jelajahi panduan utilitas interaktif untuk memenangkan lebih banyak ronde. Kuasai agenmu sekarang!"],
    ["ja", "全エージェントとマップに対応したValorant定点ガイド。インタラクティブなマップでアビリティをマスターし、勝利を掴もう。今すぐチェック！"],
    ["ko", "모든 요원과 맵을 위한 최상의 발로란트 라인업을 찾으세요. 인터랙티브 유틸리티 가이드로 더 많은 라운드에서 승리하세요. 지금 요원을 마스터하세요!"],
    ["pl", "Znajdź najlepsze lineupy Valorant dla każdego agenta i mapy. Odkryj interaktywne przewodniki po umiejętnościach, aby wygrywać więcej rund. Mistrzuj już dziś!"],
    ["pt", "Encontra as melhores lineups de Valorant para cada agente e mapa. Descobre guis de utilitários interativos para ganhares mais rondas. Domina o teu agente!"],
    ["tr", "Her ajan ve harita için en iyi Valorant lineup'larını bulun. Daha fazla raunt kazanmak için etkileşimli yetenek rehberlerini keşfedin. Ajanına hemen hükmet!"],
    ["zh", "查找每个英雄和地图的最佳 Valorant 定位点。探索互动式技能指引，赢下更多回合。今天就开始精通你的英雄吧！"],
    ["ar", "اعثر على أفضل خطط فالورانت لكل عميل وخريطة. اكتشف أدلة المهارات التفاعلية لربح المزيد من الجولات. اتقن مهارات عميلك اليوم!"],
    ["it", "Trova i migliori lineup di Valorant per ogni agente e mappa. Scopri guide interattive per vincere più round. Diventa un esperto del tuo agente oggi stesso!"],
    ["ru", "Найдите лучшие лайнапы Valorant для всех агентов и карт. Используйте интерактивные гайды по способностям, чтобы побеждать чаще. Станьте мастером сегодня!"],
    ["fil", "Hanapin ang pinakamahusay na Valorant lineups para sa bawat agent at mapa. Tuklasin ang mga interactive na gabay upang manalo ng mas maraming rounds. Mag-master na!"],
    ["vi", "Tìm các lineup Valorant tốt nhất cho mọi đặc vụ và bản đồ. Khám phá hướng dẫn kỹ năng tương tác để giành chiến thắng nhiều vòng đấu hơn. Làm chủ đặc vụ ngay!"],
    ["th", "ค้นหาไลน์อัพ Valorant ที่ดีที่สุดสำหรับทุกเอเย่นต์และแผนที่ ค้นพบคู่มือสกิลแบบโต้ตอบเพื่อชนะรอบมากขึ้น มาเป็นปรมาจารย์เอเย่นต์ของคุณวันนี้!"]
]);

const lineupsKeywordsMap = new Map([
    ["en", "valorant lineups, sova recon bolts, viper lineups, killjoy setups, post-plant utility, interactive utility guide, valorant agent utility"],
    ["de", "valorant lineups, sova recon bolts, viper lineups, killjoy setups, post-plant utility, interaktiver utility-guide, valorant agenten-utility"],
    ["es", "alineaciones de valorant, flechas de sova, lineups de viper, setups de killjoy, utilidad post-plant, guía de utilidad interactiva"],
    ["fr", "lineups valorant, flèches de sova, lineups de viper, setups de killjoy, utilitaires post-plant, guide d'utilitaires interactif"],
    ["id", "lineup valorant, recon bolt sova, lineup viper, setup killjoy, utilitas post-plant, panduan utilitas interaktif"],
    ["ja", "valorant 定点, ソヴァ リコン, ヴァイパー 定点, キルジョイ セットアップ, ポストプラント, 定点ガイド, アビリティガイド"],
    ["ko", "발로란트 라인업, 소바 리콘, 바이퍼 라인업, 킬조이 셋업, 포스트 플랜트 유틸리티, 인터랙티브 유틸리티 가이드"],
    ["pl", "lineupy valorant, strzały sovy, lineupy viper, setupy killjoy, umiejętności post-plant, interaktywny przewodnik utility"],
    ["pt", "lineups de valorant, flechas de sova, lineups de viper, setups de killjoy, utilitários post-plant, guia de utilitários interativo"],
    ["tr", "valorant lineup'ları, sova recon okları, viper lineup'ları, killjoy setup'ları, post-plant yetenekleri, etkileşimli yetenek rehberi"],
    ["zh", "valorant 定位点, sova 探测箭, viper 定位点, killjoy 技能摆放, 交互式技能指引, 技能定位图解"],
    ["ar", "خطط فالورانت، سهام سوفا، خطط فايبر، فخاخ كيلجوي، مهارات ما بعد الزرع، دليل المهارات التفاعلي"],
    ["it", "lineup valorant, frecce di sova, lineup di viper, setup di killjoy, utility post-plant, guida alle utility interattiva"],
    ["ru", "лайнапы valorant, стрелы совы, лайнапы вайпер, сетапы киллджой, пост-плант способности, интерактивный гайд"],
    ["fil", "valorant lineups, sova recon bolts, viper lineups, killjoy setups, post-plant utility, interactive na gabay sa utility"],
    ["vi", "lineup valorant, sova recon bolt, lineup viper, setup killjoy, kỹ năng hậu đặt spike, hướng dẫn kỹ năng tương tác"],
    ["th", "ไลน์อัพ valorant, โซว่า รีคอน, ไลน์อัพไวเปอร์, เซ็ตอัพคิลจอย, สกิลหลังวางสไปค์, คู่มือสกิลแบบโต้ตอบ"]
]);

const lineupsTag1Map = new Map([
    ["en", "Valorant Sova Recon Bolt & Shock Dart Lineups"],
    ["de", "Valorant Sova Aufklärungs- und Schockdart Lineups"],
    ["es", "Alineaciones de Proyectil de Reconocimiento de Sova"],
    ["fr", "Lineups Sova : Flèche de Reconnaissance et Électrochoc"],
    ["id", "Lineup Panah Recon dan Shock Dart Sova Valorant"],
    ["ja", "Valorant ソヴァのリコンボルト・ショックダーツ定点"],
    ["ko", "발로란트 소바 리콘 및 충격 화살 라인업"],
    ["pl", "Lineupy Sova: Strzała Zwiadowcza i Wstrząsowa"],
    ["pt", "Lineups de Sova: Flecha de Reconhecimento e de Choque"],
    ["tr", "Valorant Sova Keşif Oku ve Şok Oku Lineup'ları"],
    ["zh", "Valorant Sova 探测箭与震惊箭定位点"],
    ["ar", "خطط سوفا: سهم الاستطلاع والسهم الصاعق"],
    ["it", "Lineup Sova: Dardo Ricognitore e Dardo Shock"],
    ["ru", "Лайнапы Совы: Разведстрела и Шоковая стрела"],
    ["fil", "Valorant Sova Recon Bolt at Shock Dart Lineups"],
    ["vi", "Lineup Sova: Tên trinh sát và Tên sốc điện"],
    ["th", "ไลน์อัพ Sova: ลูกธนูตรวจจับและลูกธนูไฟฟ้า"]
]);

const lineupsTag2Map = new Map([
    ["en", "Viper Poison Cloud & Snake Bite Lineups"],
    ["de", "Viper Giftwolke und Schlangenbiss Lineups"],
    ["es", "Alineaciones de Nube Venenosa y Veneno de Viper"],
    ["fr", "Lineups Viper : Nuage de Poison et Morsure de Serpent"],
    ["id", "Lineup Poison Cloud dan Snake Bite Viper"],
    ["ja", "Viper ポイズンクラウド・スネークバイト定点"],
    ["ko", "바이퍼 독구름 및 뱀 이빨 라인업"],
    ["pl", "Lineupy Viper: Trująca Chmura i Ukąszenie Węża"],
    ["pt", "Lineups de Viper: Nuvem de Veneno e Picada de Cobra"],
    ["tr", "Viper Zehir Bulutu ve Yılan Isırığı Lineup'ları"],
    ["zh", "Viper 毒云与蛇咬定位点"],
    ["ar", "خطط فايبر: سحابة السم ولدغة الثعبان"],
    ["it", "Lineup Viper: Nuvola di Veleno e Morso del Serpente"],
    ["ru", "Лайнапы Вайпер: Ядовитое облако и Укус змеи"],
    ["fil", "Viper Poison Cloud at Snake Bite Lineups"],
    ["vi", "Lineup Viper: Mây độc và Răng nanh xà"],
    ["th", "ไลน์อัพ Viper: เมฆพิษและเขี้ยวอสรพิษ"]
]);

const lineupsTag3Map = new Map([
    ["en", "Killjoy Nanoswarm Grenade & Turret Setups"],
    ["de", "Killjoy Nanoschwarm-Granaten und Turm Setups"],
    ["es", "Alineaciones de Nanopulmón y Torreta de Killjoy"],
    ["fr", "Lineups Killjoy : Grenade Nanoswarm et Tourelle"],
    ["id", "Lineup Nanoswarm Grenade dan Setup Turret Killjoy"],
    ["ja", "Killjoy ナノスワーム・タレット設置ガイド"],
    ["ko", "킬조이 나노스웜 수류탄 및 포탑 셋업"],
    ["pl", "Lineupy Killjoy: Nanorój i Działko"],
    ["pt", "Lineups de Killjoy: Granada de Nanoenxame e Torre"],
    ["tr", "Killjoy Nanoswarm Bombası ve Taret Dizilimleri"],
    ["zh", "Killjoy 纳米蜂群手雷与炮塔摆放"],
    ["ar", "خطط كيلجوي: قنبلة النانو وسنتري السنتري"],
    ["it", "Lineup Killjoy: Granata Nanosciame e Torretta"],
    ["ru", "Сетапы Киллджой: Нанорой и Турель"],
    ["fil", "Killjoy Nanoswarm Grenade at Turret Setups"],
    ["vi", "Lineup Killjoy: Lựu đạn Nano và Súng tự động"],
    ["th", "เซ็ตอัพ Killjoy: ระเบิดนาโนสวอร์มและป้อมปืน"]
]);

const lineupsTag4Map = new Map([
    ["en", "Brimstone Incendiary & Orbital Strike Guide"],
    ["de", "Brimstone Brandgranaten und Orbitalschlag Guide"],
    ["es", "Guía de Incendiario y Golpe Orbital de Brimstone"],
    ["fr", "Guide Brimstone : Incendiaire et Frappe Orbitale"],
    ["id", "Panduan Incendiary dan Orbital Strike Brimstone"],
    ["ja", "Brimstone インセンディアリー・オービタルストライク"],
    ["ko", "브림스톤 소각탄 및 궤도 타격 가이드"],
    ["pl", "Przewodnik Brimstone: Granat Zapalający"],
    ["pt", "Guia de Brimstone: Incendiário e Ataque Orbital"],
    ["tr", "Brimstone Yakıcı ve Uydu Saldırısı Rehberi"],
    ["zh", "Brimstone 燃烧弹与卫星空袭指南"],
    ["ar", "دليل بريمستون: القنبلة الحارقة والضربة المدارية"],
    ["it", "Guida Brimstone: Incendiario e Attacco Orbitale"],
    ["ru", "Гайд по Бримстоуну: Зажигательная граната"],
    ["fil", "Brimstone Incendiary at Orbital Strike Guide"],
    ["vi", "Hướng dẫn Brimstone: Bom cháy và Không kích"],
    ["th", "คู่มือ Brimstone: ระเบิดเพลิงและการโจมตีทางอากาศ"]
]);

const lineupsTag5Map = new Map([
    ["en", "KAY/O Fragment & ZERO/point Lineups"],
    ["de", "KAY/O Fragment- und ZERO/punkt Lineups"],
    ["es", "Alineaciones de Fragmento y PUNTO/cero de KAY/O"],
    ["fr", "Lineups KAY/O : Frag/ment et POINT/zéro"],
    ["id", "Lineup Fragment dan ZERO/point KAY/O"],
    ["ja", "KAY/O フラグメント・ゼロ/ポイント定点"],
    ["ko", "케이오 플래그/먼트 및 제로/포인트 라인업"],
    ["pl", "Lineupy KAY/O: Frag/ment i Zero/punkt"],
    ["pt", "Lineups de KAY/O: Frag/mento e PONTO/zero"],
    ["tr", "KAY/O Parça/çık ve SIFIR/noktası Lineup'ları"],
    ["zh", "KAY/O 碎片/引擎与零度/节点定位点"],
    ["ar", "خطط كايو: الشظية ونقطة الصفر"],
    ["it", "Lineup KAY/O: Fram/mento e PUNTO/zero"],
    ["ru", "Лайнапы KAY/O: Фраг/мент и Эпицентр"],
    ["fil", "KAY/O Fragment at ZERO/point Lineups"],
    ["vi", "Lineup KAY/O: Lựu đạn nổ and Điểm không"],
    ["th", "ไลน์อัพ KAY/O: ระเบิดแรงอัดและมีดตัดการทำงาน"]
]);

const lineupsTag6Map = new Map([
    ["en", "Cypher Spycam & Trapwire Strategic Setups"],
    ["de", "Cypher Spionagekamera und Stolperdraht Setups"],
    ["es", "Setups de Cámara Espía y Cable de Trampa de Cypher"],
    ["fr", "Setups Cypher : Caméra Espion et Fil de Détente"],
    ["id", "Setup Spycam dan Trapwire Strategis Cypher"],
    ["ja", "Cypher スパイカメラ・トラップワイヤー設置"],
    ["ko", "사이퍼 스파이캠 및 함정 전략 셋업"],
    ["pl", "Strategiczne Setupy Cypher: Kamera i Potykacz"],
    ["pt", "Setups de Cypher: Câmara Espia e Fio de Instrução"],
    ["tr", "Cypher Gizli Kamera ve Tuzak Teli Dizilimleri"],
    ["zh", "Cypher 间谍摄像头与绊线战术摆放"],
    ["ar", "تجهيزات سايفر: كاميرا التجسس وسلك الفخ"],
    ["it", "Setup Cypher: Fotocamera Spia e Filo d'Inciampo"],
    ["ru", "Сетапы Сайфера: Камера и Растяжка"],
    ["fil", "Cypher Spycam at Trapwire Strategic Setups"],
    ["vi", "Setup Cypher: Máy quay do thám and Dây bẫy"],
    ["th", "เซ็ตอัพ Cypher: กล้องสอดแนมและกับดักเชือก"]
]);

const lineupsTag7Map = new Map([
    ["en", "Fade Haunt & Seize Utility Lineups"],
    ["de", "Fade Nachtmahr und Ergreifen Utility Lineups"],
    ["es", "Alineaciones de Atormentar y Capturar de Fade"],
    ["fr", "Lineups Fade : Hanteur and Capturer"],
    ["id", "Lineup Haunt dan Seize Utility Fade"],
    ["ja", "Fade ホウント・シーズのアビリティ定点"],
    ["ko", "페이드 귀신 및 포획 유틸리티 라인업"],
    ["pl", "Lineupy Fade: Nawiedzenie i Pochwycenie"],
    ["pt", "Lineups de Fade: Assombrar e Clausura"],
    ["tr", "Fade Musallat ve Mıhla Yetenek Lineup'ları"],
    ["zh", "Fade 邪眼与束缚技能定位点"],
    ["ar", "خطط فيد: الشبح والقبض"],
    ["it", "Lineup Fade: Tormento e Cattura"],
    ["ru", "Лайнапы Фейд: Приวрак и Захват"],
    ["fil", "Fade Haunt at Seize Utility Lineups"],
    ["vi", "Lineup Fade: Bóng ma and Bủa vây"],
    ["th", "ไลน์อัพ Fade: ปีศาจหลอนและพันธนาการ"]
]);

const lineupsTag8Map = new Map([
    ["en", "Gekko Mosh Pit & Dizzy Lineup Guide"],
    ["de", "Gekko Mosh Pit und Dizzy Lineup Guide"],
    ["es", "Guía de Alineaciones de Mosh Pit y Dizzy de Gekko"],
    ["fr", "Guide de Lineups Gekko : Mosh Pit et Dizzy"],
    ["id", "Panduan Lineup Mosh Pit dan Dizzy Gekko"],
    ["ja", "Gekko モッシュピット・ディジー定点ガイド"],
    ["ko", "게코 모쉬 피트 및 디지 라인업 가이드"],
    ["pl", "Przewodnik Gekko: Mosh Pit i Dizzy"],
    ["pt", "Guia de Lineups de Gekko: Mosh Pit e Dizzy"],
    ["tr", "Gekko Mosh Pit ve Dizzy Lineup Rehberi"],
    ["zh", "Gekko 嗨爆全场与眩晕定位点指南"],
    ["ar", "دليل جيكو: موش بيت ودزي"],
    ["it", "Guida Lineup Gekko: Mosh Pit e Dizzy"],
    ["ru", "Гайд по Гэкко: Мош-пит и Дизи"],
    ["fil", "Gekko Mosh Pit at Dizzy Lineup Guide"],
    ["vi", "Hướng dẫn Gekko: Bãi mìn Mosh and Dizzy"],
    ["th", "คู่มือไลน์อัพ Gekko: มอชพิตและดิซซี่"]
]);

const lineupsTag9Map = new Map([
    ["en", "Sage Barrier Orb & Slow Orb Placement"],
    ["de", "Sage Barriere-Sphäre und Verlangsamungs-Sphäre"],
    ["es", "Colocación de Orbe de Barrera y Orbe de Ralentización"],
    ["fr", "Placement Sage : Orbe de Barrière et Orbe de Lenteur"],
    ["id", "Penempatan Barrier Orb dan Slow Orb Sage"],
    ["ja", "Sage バリアオーブ・スロウオーブ設置ガイド"],
    ["ko", "세이지 장벽 구슬 및 둔화 구슬 배치"],
    ["pl", "Placement Sage: Kula Bariery i Spowalniająca"],
    ["pt", "Colocação de Orbe de Barreira e de Lentidão"],
    ["tr", "Sage Bariyer Küresi ve Yavaşlatma Küresi"],
    ["zh", "Sage 屏障灵球与减速灵球摆放指南"],
    ["ar", "أماكن وضع كرات سيج: الحاجز والتبطيء"],
    ["it", "Posizionamento Sfere Sage: Barriera e Rallentante"],
    ["ru", "Расстановка сфер Сейдж: Барьер и Замедление"],
    ["fil", "Sage Barrier Orb at Slow Orb Placement"],
    ["vi", "Vị trí đặt Ngọc tường chắn and Ngọc làm chậm"],
    ["th", "การวางเบ리어ออร์บและสโลว์ออร์บของ Sage"]
]);

const lineupsTag10Map = new Map([
    ["en", "Astra Gravity Well & Nova Pulse Tactics"],
    ["de", "Astra Gravitationsbrunnen und Nova-Puls Taktiken"],
    ["es", "Tácticas de Pozo de Gravedad y Pulso Nova de Astra"],
    ["fr", "Tactiques Astra : Puits de Gravité et Impulsion Nova"],
    ["id", "Taktik Gravity Well dan Nova Pulse Astra"],
    ["ja", "Astra グラビティウェル・ノヴァパルス戦術"],
    ["ko", "아스트라 중력 우물 및 노바 펄스 전술"],
    ["pl", "Taktyki Astra: Studnia Grawitacyjna i Puls Nowej"],
    ["pt", "Táticas de Astra: Poço de Gravidade e Pulso Nova"],
    ["tr", "Astra Çekim Alanı ve Nova Darbesi Taktikleri"],
    ["zh", "Astra 重力之源与新星脉冲战术"],
    ["ar", "تكتيكات أسترا: بئر الجاذبية ونبض النوفا"],
    ["it", "Tattiche Astra: Pozzo Gravitazionale e Impulso Nova"],
    ["ru", "Тактики Астры: Гравитационный колодец и Нова-импульс"],
    ["fil", "Astra Gravity Well at Nova Pulse Tactics"],
    ["vi", "Chiến thuật Astra: Giếng trọng lực and Xung kích Nova"],
    ["th", "แทคติก Astra: บ่อแรงดึงดูดและโนว่าพัลส์"]
]);

const lineupsTag11Map = new Map([
    ["en", "Phoenix Curveball & Hot Hands Lineups"],
    ["de", "Phoenix Curveball und Heiße Hände Lineups"],
    ["es", "Alineaciones de Bola Curva y Manos Calientes"],
    ["fr", "Lineups Phoenix : Balle Courbe et Mains Brûlantes"],
    ["id", "Lineup Curveball dan Hot Hands Phoenix"],
    ["ja", "Phoenix カーブボール・ホットハンド定点"],
    ["ko", "피닉스 커브볼 및 뜨거운 손 라인업"],
    ["pl", "Lineupy Phoenix: Podkręcona Piłka i Gorące Dłonie"],
    ["pt", "Lineups de Phoenix: Bola Curva e Mãos Quentes"],
    ["tr", "Phoenix Falso ve Sıcak Eller Lineup'ları"],
    ["zh", "Phoenix 弧光闪与赤手定位点"],
    ["ar", "خطط فينكس: الكرة المنحنية والأيدي الحارقة"],
    ["it", "Lineup Phoenix: Palla Curva e Mani Calde"],
    ["ru", "Лайнапы Феникса: Крученая подача и Горячие руки"],
    ["fil", "Phoenix Curveball at Hot Hands Lineups"],
    ["vi", "Lineup Phoenix: Bầu trời rực cháy and Bàn tay lửa"],
    ["th", "ไลน์อัพ Phoenix: ลูกไฟโค้งและมือเพลิง"]
]);

const lineupsTag12Map = new Map([
    ["en", "Raze Paint Shells & Blast Pack Satchel Jumps"],
    ["de", "Raze Farbenpatronen und Sprengstoffpack-Sprünge"],
    ["es", "Granadas de Pintura y Saltos con Fardo de Raze"],
    ["fr", "Grenades Peinture et Sauts de Sacoche Raze"],
    ["id", "Paint Shells dan Blast Pack Satchel Jump Raze"],
    ["ja", "Raze ペイントシェル・ブラストパックジャンプ"],
    ["ko", "레이즈 페인트탄 및 폭발 팩 점프"],
    ["pl", "Granaty Raze i Skoki na Paczkach Wybuchowych"],
    ["pt", "Granadas de Tinta e Saltos com Carga de Raze"],
    ["tr", "Raze Renk Tesiri ve Patlayıcı Çanta Zıplamaları"],
    ["zh", "Raze 油漆弹与炸药包起跳指南"],
    ["ar", "قنابل ريز الملونة وقفزات الحقيبة المتفجرة"],
    ["it", "Granate Raze e Salti con il Pacchetto Esplosivo"],
    ["ru", "Кассетные гранаты и прыжки на ранцах Рейз"],
    ["fil", "Raze Paint Shells at Blast Pack Satchel Jumps"],
    ["vi", "Lựu đạn sơn and Nhảy gói thuốc nổ của Raze"],
    ["th", "ระเบิดสีและเทคนิคการกระโดดด้วยระเบิด Raze"]
]);

const lineupsTag13Map = new Map([
    ["en", "Sova Shock Dart Post-Plant Lineups"],
    ["de", "Sova Schockdart Post-Plant Lineups"],
    ["es", "Alineaciones Post-plant de Dardos de Sova"],
    ["fr", "Lineups Sova Post-plant : Flèche Électrochoc"],
    ["id", "Lineup Shock Dart Sova untuk Post-Plant"],
    ["ja", "ソヴァ ショックダーツのポストプラント定点"],
    ["ko", "소바 충격 화살 포스트 플랜트 라인업"],
    ["pl", "Sova Post-plant: Strzały Wstrząsowe"],
    ["pt", "Lineups de Sova Pós-plant: Flecha de Choque"],
    ["tr", "Sova Şok Oku Kurulum Sonrası Lineup'ları"],
    ["zh", "Sova 震惊箭下包后防拆定位点"],
    ["ar", "خطط سوفا ما بعد الزرع: السهم الصاعق"],
    ["it", "Lineup Sova Post-plant: Dardo Shock"],
    ["ru", "Пост-плант Совы: Шоковые стрелы"],
    ["fil", "Sova Shock Dart Post-Plant Lineups"],
    ["vi", "Lineup Sova hậu đặt Spike: Tên sốc điện"],
    ["th", "ไลน์อัพ Sova หลังวางสไปค์: ลูกธนูไฟฟ้า"]
]);

const lineupsTag14Map = new Map([
    ["en", "Viper Snake Bite Post-Plant Utility Guide"],
    ["de", "Viper Schlangenbiss Post-Plant Utility Guide"],
    ["es", "Guía Post-plant de Veneno de Viper"],
    ["fr", "Guide Viper Post-plant : Morsure de Serpent"],
    ["id", "Panduan Post-Plant Snake Bite Viper"],
    ["ja", "Viper スネークバイトのポストプラント定点"],
    ["ko", "바이퍼 뱀 이빨 포스트 플랜트 가이드"],
    ["pl", "Post-plant Viper: Ukąszenie Węża"],
    ["pt", "Guia de Viper Pós-plant: Picada de Cobra"],
    ["tr", "Viper Yılan Isırığı Kurulum Sonrası Rehberi"],
    ["zh", "Viper 蛇咬下包后技能防拆指南"],
    ["ar", "دليل فايبر ما بعد الزرع: لدغة الثعبان"],
    ["it", "Guida Viper Post-plant: Morso del Serpente"],
    ["ru", "Пост-плант Вайпер: Укус змеи"],
    ["fil", "Viper Snake Bite Post-Plant Utility Guide"],
    ["vi", "Hướng dẫn Viper hậu đặt Spike: Răng nanh xà"],
    ["th", "คู่มือ Viper หลังวางสไปค์: เขี้ยวอสรพิษ"]
]);

const lineupsTag15Map = new Map([
    ["en", "Killjoy Nanoswarm Post-Plant Grenade Spots"],
    ["de", "Killjoy Nanoschwarm Post-Plant Granaten-Spots"],
    ["es", "Puntos Post-plant de Granadas de Killjoy"],
    ["fr", "Spots Killjoy Post-plant : Grenade Nanoswarm"],
    ["id", "Spot Post-Plant Nanoswarm Grenade Killjoy"],
    ["ja", "Killjoy ナノスワームのポストプラント設置場所"],
    ["ko", "킬조이 나노스웜 포스트 플랜트 수류탄 위치"],
    ["pl", "Post-plant Killjoy: Spoty na Nanorój"],
    ["pt", "Spots de Killjoy Pós-plant: Granada de Nanoenxame"],
    ["tr", "Killjoy Nanoswarm Kurulum Sonrası Bomba Noktaları"],
    ["zh", "Killjoy 纳米蜂群下包后防拆位置指南"],
    ["ar", "أماكن قنبلة النانو لكيلجوي بعد الزرع"],
    ["it", "Spot Killjoy Post-plant: Granata Nanosciame"],
    ["ru", "Пост-плант Киллджой: Споты для Нанороя"],
    ["fil", "Killjoy Nanoswarm Post-Plant Grenade Spots"],
    ["vi", "Vị trí đặt Lựu đạn Nano hậu đặt Spike"],
    ["th", "ตำแหน่งระเบิดนาโนสวอร์มหลังวางสไปค์"]
]);

const lineupsTag16Map = new Map([
    ["en", "Brimstone Incendiary Post-Plant Lineup Guide"],
    ["de", "Brimstone Brandgranaten Post-Plant Lineup Guide"],
    ["es", "Guía de Incendiario Post-plant de Brimstone"],
    ["fr", "Guide Brimstone Post-plant : Incendiaire"],
    ["id", "Panduan Lineup Incendiary Post-Plant Brimstone"],
    ["ja", "Brimstone インセンディアリーのポストプラント定点"],
    ["ko", "브림스톤 소각탄 포스트 플랜트 라인업 가이드"],
    ["pl", "Post-plant Brimstone: Granat Zapalający"],
    ["pt", "Guia de Brimstone Pós-plant: Incendiário"],
    ["tr", "Brimstone Yakıcı Kurulum Sonrası Rehberi"],
    ["zh", "Brimstone 燃烧弹下包后防拆定位点指南"],
    ["ar", "دليل بريمستون ما بعد الزرع: القنبلة الحارقة"],
    ["it", "Guida Brimstone Post-plant: Incendiario"],
    ["ru", "Пост-плант Бримстоуна: Зажигательная граната"],
    ["fil", "Brimstone Incendiary Post-Plant Lineup Guide"],
    ["vi", "Hướng dẫn Brimstone hậu đặt Spike: Bom cháy"],
    ["th", "คู่มือไลน์อัพ Brimstone หลังวางสไปค์"]
]);

const lineupsTag17Map = new Map([
    ["en", "Gekko Mosh Pit Post-Plant Utility Setups"],
    ["de", "Gekko Mosh Pit Post-Plant Utility Setups"],
    ["es", "Setups Post-plant de Mosh Pit de Gekko"],
    ["fr", "Setups Gekko Post-plant : Mosh Pit"],
    ["id", "Setup Post-Plant Mosh Pit Gekko"],
    ["ja", "Gekko モッシュピットのポストプラント活用"],
    ["ko", "게코 모쉬 피트 포스트 플랜트 유틸리티 셋업"],
    ["pl", "Post-plant Gekko: Mosh Pit Setups"],
    ["pt", "Setups de Gekko Pós-plant: Mosh Pit"],
    ["tr", "Gekko Mosh Pit Kurulum Sonrası Dizilimleri"],
    ["zh", "Gekko 嗨爆全场下包后防拆摆放指南"],
    ["ar", "تجهيزات جيكو ما بعد الزرع: موش بيت"],
    ["it", "Setup Gekko Post-plant: Mosh Pit"],
    ["ru", "Пост-плант Гэкко: Сетапы Мош-пита"],
    ["fil", "Gekko Mosh Pit Post-Plant Utility Setups"],
    ["vi", "Setup Gekko hậu đặt Spike: Bãi mìn Mosh"],
    ["th", "เซ็ตอัพสกิล Gekko หลังวางสไปค์: มอชพิต"]
]);

const lineupsTag18Map = new Map([
    ["en", "All Maps Valorant Agent Lineups Database"],
    ["de", "Datenbank für Valorant Agenten-Lineups auf allen Maps"],
    ["es", "Base de Datos de Alineaciones para Todos los Mapas"],
    ["fr", "Base de données des lineups Valorant par carte"],
    ["id", "Database Lineup Agen Valorant Semua Peta"],
    ["ja", "全マップ対応 Valorant 定点・スキルデータベース"],
    ["ko", "모든 맵 발로란트 요원 라인업 데이터베이스"],
    ["pl", "Baza Danych Lineupów dla Wszystkich Map"],
    ["pt", "Base de Dados de Lineups de Valorant para Todos os Mapas"],
    ["tr", "Tüm Haritalar İçin Valorant Lineup Veritabanı"],
    ["zh", "全地图 Valorant 英雄技能定位点数据库"],
    ["ar", "قاعدة بيانات خطط عملاء فالورانت لجميع الخرائط"],
    ["it", "Database Lineup Agenti Valorant per Tutte le Mappe"],
    ["ru", "База лайнапов Valorant для всех карт"],
    ["fil", "Valorant Agent Lineups Database sa Lahat ng Mapa"],
    ["vi", "Cơ sở dữ liệu Lineup Đặc vụ Valorant mọi bản đồ"],
    ["th", "ฐานข้อมูลไลน์อัพเอเย่นต์ Valorant สำหรับทุกแผนที่"]
]);

const lineupsTag19Map = new Map([
    ["en", "Newest Valorant Patch Utility & Lineup Updates"],
    ["de", "Neueste Valorant-Patch Utility & Lineup Updates"],
    ["es", "Actualizaciones de Alineaciones del Último Parche"],
    ["fr", "Mises à jour des lineups du dernier patch Valorant"],
    ["id", "Pembaruan Lineup & Utilitas Patch Terbaru Valorant"],
    ["ja", "最新パッチ対応 Valorant 定点・スキルアップデート"],
    ["ko", "최신 발로란트 패치 유틸리티 및 라인업 업데이트"],
    ["pl", "Aktualizacje Lineupów w Najnowszym Patchu"],
    ["pt", "Atualizações de Lineups e Utilitários do Último Patch"],
    ["tr", "En Yeni Valorant Yaması Lineup Güncellemeleri"],
    ["zh", "最新 Valorant 版本技能定位点更新公告"],
    ["ar", "تحديثات الخطط والمهارات لأحدث إصدار من فالورانت"],
    ["it", "Aggiornamenti Lineup e Utility Ultima Patch"],
    ["ru", "Обновления лайнапов в последнем патче Valorant"],
    ["fil", "Pinakabagong Patch Lineup Updates sa Valorant"],
    ["vi", "Cập nhật Lineup Patch mới nhất trong Valorant"],
    ["th", "อัปเดตไลน์อัพและสกิลล่าสุดของ Valorant"]
]);

const lineupsTagMaps = [lineupsTag1Map, lineupsTag2Map, lineupsTag3Map, lineupsTag4Map, lineupsTag5Map, lineupsTag6Map, lineupsTag7Map, lineupsTag8Map, lineupsTag9Map, lineupsTag10Map, lineupsTag11Map, lineupsTag12Map, lineupsTag13Map, lineupsTag14Map, lineupsTag15Map, lineupsTag16Map, lineupsTag17Map, lineupsTag18Map, lineupsTag19Map];

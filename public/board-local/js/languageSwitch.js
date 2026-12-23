let currentLanguageCode = 'en';

// Must stay in sync with the `langs` array in index.html's canonical script and
// with the hreflang links — a code missing here makes its pages fall through to
// the English tags AND self-canonicalise to the English homepage.
const languageCodes = ['de', 'es', 'fr', 'id', 'ja', 'ko', 'pl', 'pt', 'tr', 'zh', 'ar', 'it', 'ru', 'fil', 'th', 'vi'];

const titleMap = new Map([
    ["en", "ValoPlant - Valorant Strategies, Lineups, 2D Replays & AI Match Review"],
    ["de", "ValoPlant - Valorant Strategien, Lineups, 2D-Replays & KI-Matchanalyse"],
    ["es", "ValoPlant - Estrategias, Lineups, Repeticiones 2D y Análisis IA de Valorant"],
    ["fr", "ValoPlant - Stratégies, Lineups, Replays 2D et Analyse IA pour Valorant"],
    ["id", "ValoPlant - Strategi, Lineup, Replay 2D, dan Ulasan AI Valorant"],
    ["ja", "ValoPlant - Valorantの作戦・ラインアップ・2Dリプレイ・AI試合分析"],
    ["ko", "ValoPlant - 발로란트 전략, 라인업, 2D 리플레이 및 AI 경기 분석"],
    ["pl", "ValoPlant - Strategie, Lineupy, Powtórki 2D i Analiza AI do Valoranta"],
    ["pt", "ValoPlant - Estratégias, Lineups, Replays 2D e Análise IA do Valorant"],
    ["tr", "ValoPlant - Valorant Taktikleri, Lineuplar, 2B Tekrarlar ve Yapay Zekâ Maç Analizi"],
    ["zh", "ValoPlant - 无畏契约战术、lineup、2D 回放与 AI 比赛复盘"],
    ["ar", "ValoPlant - استراتيجيات وتشكيلات وإعادات ثنائية الأبعاد ومراجعة مباريات فالورانت بالذكاء الاصطناعي"],
    ["it", "ValoPlant - Strategie, formazioni, replay 2D e analisi IA di Valorant"],
    ["ru", "ValoPlant — стратегии, составы, 2D-реплеи и ИИ-разбор матчей Valorant"],
    ["fil", "ValoPlant - Mga Estratehiya, Lineup, 2D Replay at AI Match Review sa Valorant"],
    ["vi", "ValoPlant - Chiến lược, Lineup, Replay 2D & Phân tích AI Valorant"],
    ["th", "ValoPlant - กลยุทธ์ Lineup รีเพลย์ 2D และรีวิวแมตช์ด้วย AI ของ Valorant"],
]);

const descriptionMap = new Map([
    ["en", "Create Valorant strategies, learn lineups for any agent, and watch your matches back in 2D with an AI match review of every game from an AI coach - ValoPlant, the premier Valorant strategy, lineup and replay tool"],
    ["de", "Erstelle Valorant Strategien, lerne Lineups für jeden Agenten und sieh dir deine Matches in 2D an, mit einer KI-Matchanalyse jedes Spiels vom KI-Coach - mit ValoPlant, der Strategie-, Lineup- und Replay-App"],
    ["es", "Crea estrategias de Valorant, aprende lineups de cualquier agente y revive tus partidas en 2D con un análisis IA de cada partida por un coach de IA - ValoPlant, la mejor herramienta de estrategia, lineups y repeticiones"],
    ["fr", "Crée des stratégies Valorant, apprends des lineups pour chaque agent et revois tes matchs en 2D avec une analyse IA de chaque match par un coach IA - ValoPlant, l'outil de stratégie, de lineups et de replays Valorant"],
    ["id", "Buat strategi Valorant, pelajari lineup untuk setiap agen, dan tonton ulang pertandinganmu dalam 2D dengan ulasan AI untuk setiap pertandingan dari coach AI - ValoPlant, alat strategi, lineup, dan replay Valorant utama"],
    ["ja", "ValoPlant - Valorantの戦略・ラインアップ・リプレイツール。作戦を作り、あらゆるエージェントの定点を学び、AIコーチによる毎試合のAI試合分析とともに自分の試合を2Dで振り返りましょう"],
    ["ko", "ValoPlant로 발로란트 전략을 만들고, 모든 요원의 라인업을 배우고, AI 코치의 AI 경기 분석과 함께 내 경기를 2D로 다시 보세요 - 최고의 발로란트 전략, 라인업 및 리플레이 도구"],
    ["pl", "Twórz strategie do Valoranta, ucz się lineupów dla każdego agenta i oglądaj własne mecze w 2D z analizą AI każdego meczu od trenera AI - ValoPlant, narzędzie do strategii, lineupów i powtórek"],
    ["pt", "Cria estratégias do Valorant, aprende lineups para qualquer agente e revê as tuas partidas em 2D com uma análise IA de cada partida por um coach de IA - ValoPlant, a ferramenta de estratégias, lineups e replays"],
    ["tr", "ValoPlant ile Valorant stratejileri oluştur, her ajan için lineup öğren ve kendi maçlarını her maç için yapay zekâ koçundan yapay zekâ maç analiziyle 2B izle - bir numaralı Valorant strateji, lineup ve tekrar aracı"],
    ["zh", "使用 ValoPlant 创建无畏契约战术、学习各英雄的 lineup，并用 2D 重看你自己的比赛，每场比赛都有 AI 教练的 AI 比赛复盘 - 首屈一指的战术、lineup 与回放工具"],
    ["ar", "أنشئ استراتيجيات فالورانت، وتعلم التشكيلات لكل عميل، وشاهد مبارياتك بعرض ثنائي الأبعاد مع مراجعة بالذكاء الاصطناعي لكل مباراة من مدرّب الذكاء الاصطناعي، مع ValoPlant - أداة الاستراتيجية والتشكيلات والإعادات الأولى لفالورانت."],
    ["it", "Crea strategie Valorant, impara le formazioni per ogni agente e rivedi i tuoi match in 2D con un'analisi IA di ogni partita da un coach IA - ValoPlant, lo strumento di strategia, formazioni e replay di Valorant"],
    ["ru", "Создавайте стратегии Valorant, изучайте составы для любого агента и пересматривайте свои матчи в 2D с ИИ-разбором каждого матча от ИИ-тренера, — ValoPlant, инструмент стратегий, составов и реплеев."],
    ["fil", "Gumawa ng mga estratehiya, matuto ng lineup para sa kahit anong ahente, at panoorin ang sarili mong laban sa 2D na may AI match review ng bawat laban mula sa AI coach - ValoPlant, ang kasangkapan para sa estratehiya, lineup at replay ng Valorant"],
    ["vi", "Tạo chiến lược Valorant, học lineup cho mọi đặc vụ và xem lại trận đấu của bạn ở dạng 2D với phân tích AI cho mọi trận từ huấn luyện viên AI - ValoPlant, công cụ chiến lược, lineup và replay Valorant hàng đầu"],
    ["th", "สร้างกลยุทธ์ เรียนรู้ Lineup สำหรับทุกเอเจนต์ และดูแมตช์ของคุณย้อนหลังในมุมมอง 2D พร้อมรีวิวแมตช์ด้วย AI ทุกเกมจากโค้ช AI ด้วย ValoPlant - เครื่องมือกลยุทธ์ Lineup และรีเพลย์ Valorant ที่ดีที่สุด"],
]);

const keywordsMap = new Map([
    ["en", "valorant tactical whiteboard, interactive strategy maker, pro valorant strat board, valorant lineups tool, valorant 2d replay, vrf replay import, valorant replay viewer, team planning tool, valorant ai coach, ai match analysis, valorant ai match review, ai match review"],
    ["de", "valorant taktisches whiteboard, interaktiver strategie-planer, valorant strat board, valorant lineups tool, valorant 2d replay, vrf replay import, valorant replay viewer, team-planung, valorant ki coach, ki match analyse, valorant ki match review, ai match review"],
    ["es", "pizarra táctica de valorant, creador de estrategias interactivo, tablero de tácticas valorant, guía de alineaciones, repeticion 2d valorant, importar archivo vrf, visor de repeticiones, coach de ia valorant, analisis de partidas con ia, revision de partidas con ia valorant, ai match review"],
    ["fr", "tableau blanc tactique valorant, créateur de stratégie interactif, outil de lineups valorant, replay 2d valorant, importer fichier vrf, lecteur de replay valorant, planification d'équipe, coach ia valorant, analyse de match ia, revue de match ia valorant, ai match review"],
    ["id", "papan tulis taktis valorant, pembuat strategi interaktif, alat lineup valorant, replay 2d valorant, impor file vrf, penampil replay valorant, alat perencanaan tim, coach ai valorant, analisis pertandingan ai, ulasan pertandingan ai valorant, ai match review"],
    ["ja", "valorant タクティカルホワイトボード, 戦略作成ツール, 定点ツール, valorant 2dリプレイ, vrf インポート, リプレイビューア, チームプランニングツール, valorant aiコーチ, ai 試合分析, valorant ai 試合レビュー, ai match review"],
    ["ko", "발로란트 전술 화이트보드, 인터랙티브 전략 수립, 발로란트 라인업 툴, 발로란트 2d 리플레이, vrf 파일 가져오기, 리플레이 뷰어, 팀 계획 도구, 발로란트 ai 코치, ai 경기 분석, 발로란트 ai 경기 리뷰, ai match review"],
    ["pl", "tablica taktyczna valorant, kreator strategii, narzędzie do lineupów, powtorka 2d valorant, import pliku vrf, przegladarka powtorek valorant, planowanie drużynowe, trener ai valorant, analiza meczu ai, przeglad meczu ai valorant, ai match review"],
    ["pt", "quadro tático de valorant, criador de estratégias interativo, guia de lineups valorant, replay 2d valorant, importar ficheiro vrf, visualizador de replays, planeamento de equipa, coach de ia valorant, analise de partidas com ia, revisao de partidas com ia valorant, ai match review"],
    ["tr", "valorant taktik tahtası, etkileşimli strateji oluşturucu, valorant lineup aracı, valorant 2b tekrar, vrf dosyasi ice aktar, valorant tekrar izleyici, takım planlama aracı, valorant yapay zeka koc, yapay zeka mac analizi, valorant yapay zeka mac incelemesi, ai match review"],
    ["zh", "valorant 战术白板, 互动策略生成器, 定位点工具, valorant 2d 回放, vrf 文件导入, valorant 回放查看器, 团队规划工具, valorant ai 教练, ai 比赛分析, valorant ai 比赛复盘, ai match review"],
    ["ar", "لوحة فالورانت التكتيكية، صانع استراتيجيات تفاعلي، أداة خطط فالورانت، إعادة فالورانت ثنائية الأبعاد، استيراد ملف vrf، عارض إعادات فالورانت، أداة تخطيط الفريق، مدرب ذكاء اصطناعي فالورانت، تحليل المباريات بالذكاء الاصطناعي، مراجعة مباريات فالورانت بالذكاء الاصطناعي، ai match review"],
    ["it", "lavagna tattica valorant, creatore di strategie interattivo, strumento lineup valorant, replay 2d valorant, importa file vrf, visualizzatore replay valorant, pianificazione team, coach ia valorant, analisi match ia, revisione match ia valorant, ai match review"],
    ["ru", "тактическая доска valorant, создание стратегий, гайд по лайнапам, 2d реплей valorant, импорт файла vrf, просмотр реплеев valorant, командное планирование, ии тренер valorant, ии анализ матча, ии разбор матча valorant, ai match review"],
    ["fil", "valorant tactical whiteboard, tagagawa ng istratehiya, tool sa lineup ng valorant, valorant 2d replay, vrf file import, valorant replay viewer, tool sa pagpaplano ng team, valorant ai coach, ai match analysis, ai match review valorant, ai match review"],
    ["vi", "bảng trắng chiến thuật valorant, trình tạo chiến thuật tương tác, công cụ lineup valorant, replay 2d valorant, nhap file vrf, trinh xem replay valorant, công cụ lập kế hoạch đội, huan luyen vien ai valorant, phan tich tran dau ai, danh gia tran dau ai valorant, ai match review"],
    ["th", "กระดานไวท์บอร์ดแทคติก Valorant, เครื่องมือสร้างแผนการเล่น, เครื่องมือจัดไลน์อัพ, รีเพลย์ 2d valorant, นำเข้าไฟล์ vrf, โปรแกรมดูรีเพลย์ valorant, เครื่องมือวางแผนทีม, โค้ช ai valorant, วิเคราะห์แมตช์ด้วย ai, รีวิวแมตช์ด้วย ai valorant, ai match review"]
]);

const tag1Map = new Map([
    ["en", "Valorant Strategy Maker - Strategies and Lineups"],
    ["de", "Valorant Strategie Entwicklung - Strategien und Lineups"],
    ["es", "Creador de estrategias de Valorant - Estrategias y Lineup"],
    ["fr", "Créateur de stratégie Valorant - Stratégies et Lineups"],
    ["id", "Pembuat strategi Valorant - Strategi dan lineup"],
    ["ja", "Valorant戦術作成ツール - 戦略とラインアップ"],
    ["ko", "발로란트 전략 만들기 - 전략 및 구성"],
    ["pl", "Kreator strategii Valorant - Strategie i Lineupy"],
    ["pt", "Criador de estratégias para o Valorant - Estratégias e Lineups"],
    ["tr", "Valorant Strateji Oluşturucu - Stratejiler ve Lineuplar"],
    ["zh", "无畏契约战术制作工具 - 战术和lineup"],
    ["ar", "صانع استراتيجيات فالورانت - استراتيجيات وتشكيلات"],
    ["it", "Valorant Strategy Maker: strategie e formazioni"],
    ["ru", "Valorant Strategy Maker — стратегии и составы"],
    ["fil", "Tagagawa ng Estratehiya sa Valorant - Mga Estratehiya at Lineup"],
    ["vi", "Trình tạo chiến lược Valorant - Chiến lược và Lineup"],
    ["th", "ตัวสร้างกลยุทธ์ Valorant - กลยุทธ์และ Lineup"],
]);

const tag2Map = new Map([
    ["en", "Valorant Map Planner"],
    ["de", "Valorant Karten Planer"],
    ["es", "Planeador de mapa de Valorant"],
    ["fr", "Planificateur de cartes Valorant"],
    ["id", "Perencana peta Valorant"],
    ["ja", "Valorantマッププランナー"],
    ["ko", "발로란트 맵 플래너"],
    ["pl", "Planer map Valorant"],
    ["pt", "Planejador de Mapa do Valorant"],
    ["tr", "Valorant Harita Planlayıcı"],
    ["zh", "无畏契约地图规划工具"],
    ["ar", "مخطط الخرائط في فالورانت"],
    ["it", "Pianificatore di mappe Valorant"],
    ["ru", "Планировщик карт Valorant"],
    ["fil", "Plano ng Mapa ng Valorant"],
    ["vi", "Trình lập bản đồ Valorant"],
    ["th", "ตัววางแผนแผนที่ Valorant"],
]);

const tag3Map = new Map([
    ["en", "Valorant Strat Maker"],
    ["de", "Valorant Strategien Ersteller"],
    ["es", "Creador de estrategias de Valorant"],
    ["fr", "Planificateur de stratégies Valorant"],
    ["id", "Pembuat strategi Valorant"],
    ["ja", "Valorant戦術作成ツール"],
    ["ko", "발로란트 전략 만들기"],
    ["pl", "Kreator strategii do Valoranta"],
    ["pt", "Criador de estratégia do Valorant"],
    ["tr", "Valorant Strateji Oluşturucu"],
    ["zh", "无畏契约战术制作工具"],
    ["ar", "صانع الاستراتيجيات في فالورانت"],
    ["it", "Costruttore di Strat Valorant"],
    ["ru", "Доблестный производитель страт"],
    ["fil", "Tagagawa ng Strat sa Valorant"],
    ["vi", "Trình tạo chiến thuật Valorant"],
    ["th", "ตัวสร้าง Strat ของ Valorant"],
]);

const tag4Map = new Map([
    ["en", "Valorant Strategies and Lineups"],
    ["de", "Valorant Strategien und Lineups"],
    ["es", "Estrategias y lineups de Valorant"],
    ["fr", "Stratégies et Lineups Valorant"],
    ["id", "Strategi dan lineup Valorant"],
    ["ja", "Valorant戦略とラインアップ"],
    ["ko", "발로란트 전략 및 라인업"],
    ["pl", "Strategie i Lineupy do Valoranta"],
    ["pt", "Estratégias e Lineups do Valorant"],
    ["tr", "Valorant Stratejileri ve Lineuplar"],
    ["zh", "无畏契约战术和lineup"],
    ["ar", "استراتيجيات وتشكيلات فالورانت"],
    ["it", "Strategie e formazioni di Valorant"],
    ["ru", "Стратегии и составы Valorant"],
    ["fil", "Mga Estratehiya at Lineup sa Valorant"],
    ["vi", "Chiến lược và Lineup Valorant"],
    ["th", "กลยุทธ์และ Lineup ของ Valorant"],
]);

const tag5Map = new Map([
    ["en", "Valorant Strategies"],
    ["de", "Valorant Strategien"],
    ["es", "Estrategias de Valorant"],
    ["fr", "Stratégies Valorant"],
    ["id", "Strategi Valorant"],
    ["ja", "Valorant戦略"],
    ["ko", "발로란트 전략"],
    ["pl", "Strategie do Valoranta"],
    ["pt", "Estratégias do Valorant"],
    ["tr", "Valorant Stratejileri"],
    ["zh", "无畏契约战术"],
    ["ar", "استراتيجيات فالورانت"],
    ["it", "Valutare le strategie"],
    ["ru", "Valorant стратегий"],
    ["fil", "Mga Estratehiya sa Valorant"],
    ["vi", "Chiến lược Valorant"],
    ["th", "กลยุทธ์ของ Valorant"],
]);

const tag6Map = new Map([
    ["en", "Valorant Lineups"],
    ["de", "Valorant Lineups"],
    ["es", "Lineups de Valorant"],
    ["fr", "Lineups Valorant"],
    ["id", "Lineup Valorant"],
    ["ja", "Valorantラインアップ"],
    ["ko", "발로란트 라인업 구성"],
    ["pl", "Lineupydo Valoranta"],
    ["pt", "Lineups do Valorant"],
    ["tr", "Valorant Lineupları"],
    ["zh", "无畏契约lineup"],
    ["ar", "تشكيلات فالورانت"],
    ["it", "Valutazione delle formazioni"],
    ["ru", "Valorant составов"],
    ["fil", "Mga Lineup sa Valorant"],
    ["vi", "Lineup Valorant"],
    ["th", "Lineup ของ Valorant"],
]);

const tag7Map = new Map([
    ["en", "Valorant 2D Replays & AI Match Review"],
    ["de", "Valorant 2D-Replays & KI-Matchanalyse"],
    ["es", "Repeticiones 2D y Análisis IA de Valorant"],
    ["fr", "Replays 2D et Analyse IA de Match Valorant"],
    ["id", "Replay 2D & Ulasan Pertandingan AI Valorant"],
    ["ja", "Valorant 2DリプレイとAI試合分析"],
    ["ko", "발로란트 2D 리플레이 & AI 경기 분석"],
    ["pl", "Powtórki 2D i Analiza Meczu AI Valorant"],
    ["pt", "Replays 2D e Análise IA de Partidas do Valorant"],
    ["tr", "Valorant 2B Tekrarlar ve Yapay Zekâ Maç Analizi"],
    ["zh", "无畏契约 2D 回放与 AI 比赛复盘"],
    ["ar", "إعادات فالورانت ثنائية الأبعاد ومراجعة المباريات بالذكاء الاصطناعي"],
    ["it", "Replay 2D e Analisi IA dei Match di Valorant"],
    ["ru", "2D-реплеи и ИИ-разбор матчей Valorant"],
    ["fil", "Valorant 2D Replays at AI Match Review"],
    ["vi", "Replay 2D & Phân tích trận đấu bằng AI Valorant"],
    ["th", "รีเพลย์ 2D และรีวิวแมตช์ด้วย AI ของ Valorant"],
]);

const tag8Map = new Map([
    ["en", "Valorant Strategy App"],
    ["de", "Valorant Strategie App"],
    ["es", "App de Estrategia Valorant"],
    ["fr", "App de stratégie Valorant"],
    ["id", "App Strategi Valorant"],
    ["ja", "Valorant戦術アプリ"],
    ["ko", "발로란트 전략 앱"],
    ["pl", "App Strategia do Valoranta"],
    ["pt", "Estratégia do Valorant"],
    ["tr", "Valorant Stratejisi Uygulaması"],
    ["zh", "无畏契约战术"],
    ["ar", "تطبيق استراتيجيات فالورانت"],
    ["it", "App di strategia Valorant"],
    ["ru", "Приложение Valorant Strategy"],
    ["fil", "App ng Estratehiya sa Valorant"],
    ["vi", "Ứng dụng chiến lược Valorant"],
    ["th", "แอปกลยุทธ์ Valorant"],
]);

const tag9Map = new Map([
    ["en", "Valorant Map Tool"],
    ["de", "Valorant Karten Tool"],
    ["es", "Herramienta de mapa de Valorant"],
    ["fr", "Outil carte Valorant"],
    ["id", "Alat peta Valorant"],
    ["ja", "Valorantマップツール"],
    ["ko", "발로란트 맵 도구"],
    ["pl", "Narzędzie do map Valorant"],
    ["pt", "Ferramenta de mapa do Valorant"],
    ["tr", "Valorant Harita Aracı"],
    ["zh", "无畏契约地图工具"],
    ["ar", "أداة الخرائط في فالورانت"],
    ["it", "Strumento Mappa Valorant"],
    ["ru", "Инструмент карты Valorant"],
    ["fil", "Kasangkapan sa Mapa ng Valorant"],
    ["vi", "Công cụ bản đồ Valorant"],
    ["th", "เครื่องมือแผนที่ Valorant"],
]);

const tag10Map = new Map([
    ["en", "Valorant Map Strategy"],
    ["de", "Valorant Karten Strategie"],
    ["es", "Estregia de mapa de Valorant"],
    ["fr", "Strat carte Valorant"],
    ["id", "Strategi peta Valorant"],
    ["ja", "Valorantマップ戦略"],
    ["ko", "발로란트 맵 전략"],
    ["pl", "Strategia na mapie Valorant"],
    ["pt", "Estratégias de Mapa do Valorant"],
    ["tr", "Valorant Harita Stratejisi"],
    ["zh", "无畏契约地图战术"],
    ["ar", "استراتيجية الخريطة في فالورانت"],
    ["it", "Strategia della mappa valorosa"],
    ["ru", "Стратегия карты Valorant"],
    ["fil", "Estratehiya ng Mapa sa Valorant"],
    ["vi", "Chiến lược bản đồ Valorant"],
    ["th", "กลยุทธ์แผนที่ Valorant"],
]);

const tag11Map = new Map([
    ["en", "Valorant Tactics"],
    ["de", "Valorant Taktiken"],
    ["es", "Tácticas de Valorant"],
    ["fr", "Tactiques Valorant"],
    ["id", "Taktik Valorant"],
    ["ja", "Valorant戦術"],
    ["ko", "발로란트 전략"],
    ["pl", "Taktyki do Valoranta"],
    ["pt", "Táticas do Valorant"],
    ["tr", "Valorant Taktikleri"],
    ["zh", "无畏契约战术"],
    ["ar", "تكتيكات فالورانت"],
    ["it", "Valutazione delle tattiche"],
    ["ru", "Valorant тактики"],
    ["fil", "Mga Taktika sa Valorant"],
    ["vi", "Chiến thuật Valorant"],
    ["th", "ยุทธวิธีของ Valorant"],
]);

const tag12Map = new Map([
    ["en", "Valorant Tactics Board"],
    ["de", "Valorant Taktik Board"],
    ["es", "Tabla de tácticas de Valorant"],
    ["fr", "Panel de tactiques Valorant"],
    ["id", "Papan taktik Valorant"],
    ["ja", "Valorantタクティクスボード"],
    ["ko", "발로란트 전략 보드"],
    ["pl", "Tablica taktyk do Valoranta"],
    ["pt", "Quadro de táticas do Valorant"],
    ["tr", "Valorant Taktik Tahtası"],
    ["zh", "无畏契约战术板"],
    ["ar", "لوحة تكتيكات فالورانت"],
    ["it", "Tabellone Tattiche Valorant"],
    ["ru", "Доска Valorant Tactics"],
    ["fil", "Board ng Taktika sa Valorant"],
    ["vi", "Bảng chiến thuật Valorant"],
    ["th", "กระดานยุทธวิธีของ Valorant"],
]);

const tag13Map = new Map([
    ["en", "Valorant Tactics Maker"],
    ["de", "Valorant Taktik Entwicklung"],
    ["es", "Creador de tácticas de Valorant"],
    ["fr", "Créateur de tactiques Valorant"],
    ["id", "Pembuat taktik Valorant"],
    ["ja", "Valorantタクティクス作成ツール"],
    ["ko", "발로란트 전략 만들기"],
    ["pl", "Kreator taktyk do Valoranta"],
    ["pt", "Criador de táticas do Valorant"],
    ["tr", "Valorant Taktik Oluşturucu"],
    ["zh", "无畏契约战术制作工具"],
    ["ar", "صانع تكتيكات فالورانت"],
    ["it", "Creatore di tattiche valorose"],
    ["ru", "Valorant доблестной тактики"],
    ["fil", "Tagagawa ng Taktika sa Valorant"],
    ["vi", "Trình tạo chiến thuật Valorant"],
    ["th", "ตัวสร้างยุทธวิธีของ Valorant"],
]);

const tag14Map = new Map([
    ["en", "Valorant Interactive Map"],
    ["de", "Valorant Interaktive Karte"],
    ["es", "Mapa interactive de Valorant"],
    ["fr", "Carte interactive Valorant"],
    ["id", "Peta interaktif Valorant"],
    ["ja", "Valorantインタラクティブマップ"],
    ["ko", "발로란트 상호작용 맵"],
    ["pl", "Interaktywna mapa Valorant"],
    ["pt", "Mapa interativo do Valorant"],
    ["tr", "Valorant İnteraktif Haritası"],
    ["zh", "无畏契约互动地图"],
    ["ar", "الخريطة التفاعلية في فالورانت"],
    ["it", "Mappa interattiva Valorant"],
    ["ru", "Интерактивная карта Valorant"],
    ["fil", "Interaktibong Mapa ng Valorant"],
    ["vi", "Bản đồ tương tác Valorant"],
    ["th", "แผนที่แบบโต้ตอบของ Valorant"],
]);

const tag15Map = new Map([
    ["en", "Import Valorant .vrf Replays"],
    ["de", "Valorant .vrf-Replays importieren"],
    ["es", "Importar repeticiones .vrf de Valorant"],
    ["fr", "Importer des replays .vrf Valorant"],
    ["id", "Impor replay .vrf Valorant"],
    ["ja", "Valorant の .vrf リプレイをインポート"],
    ["ko", "발로란트 .vrf 리플레이 가져오기"],
    ["pl", "Importuj powtórki .vrf z Valoranta"],
    ["pt", "Importar replays .vrf do Valorant"],
    ["tr", "Valorant .vrf tekrarlarını içe aktar"],
    ["zh", "导入无畏契约 .vrf 回放文件"],
    ["ar", "استيراد إعادات فالورانت بصيغة .vrf"],
    ["it", "Importa i replay .vrf di Valorant"],
    ["ru", "Импорт .vrf реплеев Valorant"],
    ["fil", "Mag-import ng Valorant .vrf Replays"],
    ["vi", "Nhập replay .vrf của Valorant"],
    ["th", "นำเข้ารีเพลย์ .vrf ของ Valorant"],
]);

const tag16Map = new Map([
    ["en", "Learn Valorant Strategies"],
    ["de", "Lerne Valorant Strategien"],
    ["es", "Aprende estrategias de Valorant"],
    ["fr", "Apprends des stratégies sur Valorant"],
    ["id", "Belajar strategi Valorant"],
    ["ja", "Valorantの戦略を学ぶ"],
    ["ko", "발로란트 전략 배우기"],
    ["pl", "Ucz się strategii do Valoranta"],
    ["pt", "Aprenda Estratégias do Valorant"],
    ["tr", "Valorant Stratejilerini Öğren"],
    ["zh", "学习无畏契约战术"],
    ["ar", "تعلم استراتيجيات فالورانت"],
    ["it", "Impara le strategie Valorant"],
    ["ru", "Изучите стратегии Valorant"],
    ["fil", "Matuto ng mga Estratehiya sa Valorant"],
    ["vi", "Học các chiến lược Valorant"],
    ["th", "เรียนรู้กลยุทธ์ Valorant"],
]);

const tag17Map = new Map([
    ["en", "Learn Valorant Lineups"],
    ["de", "Lerne Valorant Lineups"],
    ["es", "Aprende lineups de Valorant"],
    ["fr", "Apprends des Lineups sur Valorant"],
    ["id", "Belajar lineup Valorant"],
    ["ja", "Valorantのラインアップを学ぶ"],
    ["ko", "발로란트 라인업 구성 배우기"],
    ["pl", "Ucz się lineupów do Valoranta"],
    ["pt", "Aprenda lineups do Valorant"],
    ["tr", "Valorant Lineup'larını Öğren"],
    ["zh", "学习无畏契约lineup"],
    ["ar", "تعلم تشكيلات فالورانت"],
    ["it", "Impara le formazioni Valorant"],
    ["ru", "Изучите составы Valorant"],
    ["fil", "Matuto ng mga Lineup sa Valorant"],
    ["vi", "Học các lineup Valorant"],
    ["th", "เรียนรู้ Lineup ของ Valorant"],
]);

const tag18Map = new Map([
    ["en", "Create Valorant strategies with ValoPlant - the Valorant map planning and strategy maker"],
    ["de", "Erstelle Valorant Strategien mit ValoPlant - der Valorant Planung und Strategie Erstellungs App"],
    ["es", "Crea estrategias de Valorant con ValoPlant - el planeador de mapa y creador de estrategias de Valorant"],
    ["fr", "Crée des stragégies sur Valorant avec ValoPlant - L'outil de création et planification de stratégies de Valorant"],
    ["id", "Buatlah strategi Valorant dengan ValoPlant - Pembuat dan perencana strategi Valorant"],
    ["ja", "ValoPlant - Valorantマッププランニング・戦略作成ツールで作戦を練りましょう"],
    ["ko", "ValoPlant를 통해 발로란트 전략들을 세워보세요 - 발로란트 맵 구성 및 전략 만들기"],
    ["pl", "Twórz strategie do Valoranta z ValoPlant - Kreatorem strategii i planów na mapach Valorant"],
    ["pt", "Crie estratégias para o Valroant com ValoPlant - o criador de estratégias e planejamento de mapas do Valorant"],
    ["tr", "ValoPlant ile Valorant stratejileri oluştur - Valorant harita planlama ve strateji oluşturucusu"],
    ["zh", "使用ValoPlant-无畏契约地图规划和战术制作工具来创建无畏契约战术"],
    ["ar", "إنشاء استراتيجيات فالورانت مع ValoPlant - أداة تخطيط الخرائط والاستراتيجية في فالورانت"],
    ["it", "Crea strategie Valorant con ValoPlant, il creatore di pianificazione e strategia di mappe Valorant"],
    ["ru", "Создавайте стратегии Valorant с помощью ValoPlant — инструмента планирования и разработки карт Valorant."],
    ["fil", "Gumawa ng mga estratehiya sa Valorant gamit ang ValoPlant - ang tagaplano ng mapa at tagagawa ng estratehiya sa Valorant"],
    ["vi", "Tạo chiến lược Valorant với ValoPlant - công cụ lập kế hoạch bản đồ và chiến lược Valorant"],
    ["th", "สร้างกลยุทธ์ Valorant ด้วย ValoPlant - เครื่องมือวางแผนแผนที่และกลยุทธ์ Valorant"],
]);

const tag19Map = new Map([
    ["en", "Learn hundreds of lineups with ValoPlant - the Valorant strategy and lineup tool"],
    ["de", "Lerne Hunderte von Lineups mit ValoPlant - der Valorant Stragie und Lineup App"],
    ["es", "Aprende cientos de lineups con ValoPlant - el creador de estrategias y herramienta de lineups de Valorant"],
    ["fr", "Apprends des centaines de Lineups avec ValoPlant - L'outil de Lineup et stratégies de Valorant"],
    ["id", "Pelajarilah ratusan lineups dengan ValoPlant - Alat lineup dan strategi Valorant"],
    ["ja", "ValoPlant - Valorant戦略・ラインアップツールで何百ものラインアップを学びましょう"],
    ["ko", "ValoPlant를 통해 수백 가지의 라인업을 배워보세요 - 발로란트 전략 및 라인업 도구"],
    ["pl", "Ucz się setek lineupów z ValoPlant - narzędziem do strategii i lineupów do Valorant"],
    ["pt", "Aprenda centenas de lineups com ValoPlant - a ferramenta de estratégias e lineups do Valorant"],
    ["tr", "ValoPlant ile yüzlerce lineup öğren - Valorant strateji ve lineup aracı"],
    ["zh", "使用ValoPlant-无畏契约战术和lineup工具来学习上百种地图点位"],
    ["ar", "تعلم مئات التشكيلات مع ValoPlant - أداة استراتيجية وتشكيلات فالورانت"],
    ["it", "Scopri centinaia di formazioni con ValoPlant, lo strumento di strategia e formazione di Valorant"],
    ["ru", "Изучите сотни составов с помощью ValoPlant — инструмента стратегии и составов Valorant."],
    ["fil", "Matuto ng daan-daang lineup gamit ang ValoPlant - ang kasangkapan para sa estratehiya at lineup sa Valorant"],
    ["vi", "Học hàng trăm lineup với ValoPlant - công cụ chiến lược và lineup Valorant"],
    ["th", "เรียนรู้ Lineup กว่าหลายร้อยด้วย ValoPlant - เครื่องมือกลยุทธ์และ Lineup ของ Valorant"],
]);

const tagMaps = [tag1Map, tag2Map, tag3Map, tag4Map, tag5Map, tag6Map, tag7Map, tag8Map, tag9Map, tag10Map, tag11Map, tag12Map, tag13Map, tag14Map, tag15Map, tag16Map, tag17Map, tag18Map, tag19Map];

const subpageRoutes = ['lineups', 'matches', 'playbook', 'community', 'affiliate'];

const subpageTagData = {
    'lineups': { titleMap: lineupsTitleMap, descriptionMap: lineupsDescriptionMap, keywordsMap: lineupsKeywordsMap, tagMaps: lineupsTagMaps },
    'matches': { titleMap: matchesTitleMap, descriptionMap: matchesDescriptionMap, keywordsMap: matchesKeywordsMap, tagMaps: matchesTagMaps },
    'playbook': { titleMap: playbookTitleMap, descriptionMap: playbookDescriptionMap, keywordsMap: playbookKeywordsMap, tagMaps: playbookTagMaps },
    'community': { titleMap: communityTitleMap, descriptionMap: communityDescriptionMap, keywordsMap: communityKeywordsMap, tagMaps: communityTagMaps },
    'affiliate': { titleMap: affiliateTitleMap, descriptionMap: affiliateDescriptionMap, keywordsMap: affiliateKeywordsMap, tagMaps: affiliateTagMaps },
};

var currentSubpage = '';

function getSubpage() {
    var parts = window.location.pathname.split('/').filter(Boolean);
    if (parts.length > 0 && languageCodes.includes(parts[0])) {
        return (parts.length > 1 && subpageRoutes.includes(parts[1])) ? parts[1] : '';
    }
    return (parts.length > 0 && subpageRoutes.includes(parts[0])) ? parts[0] : '';
}

if (!isPWA()) {
    checkLanguage();
    updateLinks(currentLanguageCode);

    window.addEventListener('locationchange', function () {
        checkLanguage();
    });
}

function checkLanguage() {
    var newLanguageCode = 'en';

    if (languageCodes.some((element, index, array) =>
        window.location.pathname.startsWith(`/${element}`)
    )) {
        const parsed = window.location.pathname.split('/')[1];
        if (languageCodes.includes(parsed)) {
            newLanguageCode = parsed;
        }
    }

    var newSubpage = getSubpage();

    currentLanguageCode = newLanguageCode;
    currentSubpage = newSubpage;

    setHtmlToLanguage(currentLanguageCode);
    updateLinks(currentLanguageCode);
}

function updateLinks(languageCode) {
    var el;
    var subpage = currentSubpage ? '/' + currentSubpage : '';
    var base = 'https://valoplant.gg';
    var canonicalHref = base + (languageCode == 'en' ? '' : `/${languageCode}`) + subpage;

    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical && canonical.href === canonicalHref) return;

    if (canonical) canonical.href = canonicalHref;
    if (el = document.querySelector('meta[property="og:url"]')) el.setAttribute("content", canonicalHref);
    if (el = document.querySelector('link[hreflang="x-default"]')) el.href = canonicalHref;
    if (el = document.querySelector('link[hreflang="en"]')) el.href = base + subpage;

    languageCodes.forEach(function(lang) {
        if (el = document.querySelector(`link[hreflang="${lang}"]`)) el.href = base + '/' + lang + subpage;
    });
}

function updateTags(languageCode) {
    var el;
    var data = currentSubpage ? subpageTagData[currentSubpage] : null;
    var activeTitleMap = data ? data.titleMap : titleMap;
    var activeDescriptionMap = data ? data.descriptionMap : descriptionMap;
    var activeKeywordsMap = data ? data.keywordsMap : keywordsMap;
    var activeTagMaps = data ? data.tagMaps : tagMaps;

    var activeTitle = activeTitleMap.get(languageCode);
    var activeDescription = activeDescriptionMap.get(languageCode);

    if (el = document.getElementById("title")) el.textContent = "ValoPlant - 无畏契约战术";
    if (el = document.getElementById("description")) el.setAttribute("content", activeDescription);
    if (el = document.getElementById("keywords")) el.setAttribute("content", activeKeywordsMap.get(languageCode));

    // Social cards read their own tags, not <title>/<meta name="description">, so
    // they have to be kept on the same per-page + per-language value or a shared
    // link would always preview the English homepage.
    if (el = document.querySelector('meta[property="og:title"]')) el.setAttribute("content", activeTitle);
    if (el = document.querySelector('meta[property="og:description"]')) el.setAttribute("content", activeDescription);
    if (el = document.querySelector('meta[property="og:locale"]')) el.setAttribute("content", languageCode);
    if (el = document.querySelector('meta[name="twitter:title"]')) el.setAttribute("content", activeTitle);
    if (el = document.querySelector('meta[name="twitter:description"]')) el.setAttribute("content", activeDescription);

    for (var i = 0; i < activeTagMaps.length; i++) {
        if (el = document.getElementById("tag" + (i + 1))) el.innerHTML = activeTagMaps[i].get(languageCode);
    }
}

function setHtmlToLanguage(languageCode) {
    document.documentElement.setAttribute("lang", languageCode);
    updateTags(languageCode);
    updateLinks(languageCode);
}


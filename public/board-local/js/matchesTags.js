const matchesTitleMap = new Map([
    ["en", "Valorant AI Coach & 2D Replay Viewer: Import .vrf | ValoPlant"],
    ["de", "Valorant KI-Coach & 2D-Replay-Viewer: .vrf importieren | ValoPlant"],
    ["es", "Coach IA y Visor de Repeticiones 2D de Valorant: importa .vrf | ValoPlant"],
    ["fr", "Coach IA et Lecteur de Replays 2D Valorant : importer .vrf | ValoPlant"],
    ["id", "AI Coach & Penampil Replay 2D Valorant: Impor .vrf | ValoPlant"],
    ["ja", "Valorant AIコーチ＆2Dリプレイビューア：.vrf インポート | ValoPlant"],
    ["ko", "발로란트 AI 코치 & 2D 리플레이 뷰어: .vrf 가져오기 | ValoPlant"],
    ["pl", "Trener AI i Przeglądarka Powtórek 2D Valorant: import .vrf | ValoPlant"],
    ["pt", "Coach IA e Visualizador de Replays 2D de Valorant: importar .vrf | ValoPlant"],
    ["tr", "Valorant Yapay Zekâ Koçu ve 2B Tekrar İzleyici: .vrf İçe Aktar | ValoPlant"],
    ["zh", "Valorant AI 教练与 2D 回放查看器：导入 .vrf | ValoPlant"],
    ["ar", "مدرب فالورانت بالذكاء الاصطناعي وعارض الإعادات ثنائي الأبعاد: استيراد .vrf | ValoPlant"],
    ["it", "Coach IA e Visualizzatore Replay 2D di Valorant: importa .vrf | ValoPlant"],
    ["ru", "ИИ-тренер и 2D-просмотр реплеев Valorant: импорт .vrf | ValoPlant"],
    ["fil", "Valorant AI Coach & 2D Replay Viewer: Mag-import ng .vrf | ValoPlant"],
    ["vi", "Huấn luyện viên AI & Trình xem Replay 2D Valorant: Nhập .vrf | ValoPlant"],
    ["th", "โค้ช AI และโปรแกรมดูรีเพลย์ 2D ของ Valorant: นำเข้า .vrf | ValoPlant"],
]);

const matchesDescriptionMap = new Map([
    ["en", "Valorant 2D replay viewer and AI coach in one: import .vrf replays, watch any round back in 2D and get an AI match review with every finding linked to its moment. Review with your team in a live lobby."],
    ["de", "Valorant 2D-Replay-Viewer und KI-Coach in einem: .vrf-Replays importieren, jede Runde in 2D ansehen und eine KI-Matchanalyse erhalten, in der jede Erkenntnis mit ihrem Moment verlinkt ist. Gemeinsam mit dem Team in der Lobby reviewen."],
    ["es", "Visor de repeticiones 2D y coach IA de Valorant en uno: importa repeticiones .vrf, revive cualquier ronda en 2D y recibe un análisis de la partida con IA con cada hallazgo enlazado a su momento. Analiza con tu equipo en una sala."],
    ["fr", "Lecteur de replays 2D et coach IA Valorant en un : importez vos replays .vrf, revoyez chaque manche en 2D et recevez une analyse IA du match, chaque constat relié à son moment. Analysez en équipe dans un lobby."],
    ["id", "Penampil replay 2D dan AI coach Valorant jadi satu: impor replay .vrf, tonton ulang setiap ronde dalam 2D, dan dapatkan ulasan pertandingan AI dengan setiap temuan tertaut ke momennya. Tinjau bersama tim di lobi."],
    ["ja", "Valorantの2DリプレイビューアとAIコーチをひとつに。.vrfリプレイをインポートして、どのラウンドも2Dで再生し、指摘をそれぞれの場面にリンクしたAI試合分析を受け取れます。ロビーでチーム全員と同期レビュー。"],
    ["ko", "발로란트 2D 리플레이 뷰어와 AI 코치를 하나로: .vrf 리플레이를 가져와 모든 라운드를 2D로 다시 보고, 모든 분석 항목이 해당 순간과 연결된 AI 경기 분석을 받아 보세요. 로비에서 팀과 함께 복기."],
    ["pl", "Przeglądarka powtórek 2D i trener AI Valorant w jednym: importuj powtórki .vrf, oglądaj każdą rundę w 2D i otrzymaj analizę meczu AI, w której każdy wniosek ma odnośnik do swojego momentu. Analizuj z drużyną w lobby."],
    ["pt", "Visualizador de replays 2D e coach IA de Valorant num só: importa replays .vrf, revê qualquer ronda em 2D e recebe uma análise da partida com IA, com cada observação ligada ao seu momento. Analisa com a tua equipa num lobby."],
    ["tr", "Valorant 2B tekrar izleyici ve yapay zekâ koçu bir arada: .vrf tekrarlarını içe aktarın, her raundu 2B izleyin ve her bulgusu anına bağlı bir yapay zekâ maç analizi alın. Lobide takımınızla inceleyin."],
    ["zh", "Valorant 2D 回放查看器与 AI 教练合二为一：导入 .vrf 回放，用 2D 重看任意回合，并获得每一条结论都链接到对应时刻的 AI 比赛复盘。在房间里与队友同步复盘。"],
    ["ar", "عارض إعادات فالورانت ثنائي الأبعاد ومدرّب ذكاء اصطناعي في أداة واحدة: استورد إعادات .vrf، وشاهد أي جولة بعرض ثنائي الأبعاد، واحصل على مراجعة للمباراة بالذكاء الاصطناعي مع ربط كل ملاحظة بلحظتها. راجع مع فريقك في غرفة واحدة."],
    ["it", "Visualizzatore replay 2D e coach IA Valorant in uno: importa i replay .vrf, rivedi ogni round in 2D e ricevi un'analisi IA del match con ogni osservazione collegata al suo momento. Analizza con il team in una lobby."],
    ["ru", "2D-просмотр реплеев и ИИ-тренер Valorant в одном: импортируйте .vrf реплеи, пересматривайте любой раунд в 2D и получайте ИИ-разбор матча, где каждый вывод ведёт на свой момент. Разбирайте матч с командой в лобби."],
    ["fil", "Valorant 2D replay viewer at AI coach sa isa: i-import ang mga .vrf replay, panoorin ang bawat round sa 2D, at kumuha ng AI match review na bawat natuklasan ay naka-link sa sandali nito. Mag-review kasama ang team sa lobby."],
    ["vi", "Trình xem replay 2D và huấn luyện viên AI Valorant trong một: nhập replay .vrf, xem lại mọi vòng đấu ở dạng 2D và nhận phân tích trận đấu bằng AI với mỗi nhận định được liên kết tới khoảnh khắc của nó. Cùng đội xem lại trong lobby."],
    ["th", "โปรแกรมดูรีเพลย์ 2D และโค้ช AI Valorant ในที่เดียว: นำเข้ารีเพลย์ .vrf ดูย้อนหลังทุกรอบในมุมมอง 2D และรับรีวิวแมตช์ด้วย AI ที่ทุกข้อสังเกตลิงก์ไปยังช่วงเวลานั้น รีวิวพร้อมทีมในล็อบบี้"]
]);

const matchesKeywordsMap = new Map([
    ["en", "valorant ai coach, ai coach valorant, valorant ai coaching, valorant coach ai, ai valorant coach, free valorant ai coach, valorant 2d replay, vrf file import, valorant replay viewer, watch valorant replays, valorant demo viewer, 2d match review, valorant vod review, round replay, valorant match history, valorant ai coach, ai match analysis, valorant match analysis, valorant ai match review, ai match review"],
    ["de", "valorant ki coach, valorant ai coach, ki coach valorant, ai coach valorant, valorant ki coaching, valorant coach ki, valorant 2d replay, vrf datei importieren, valorant replay viewer, valorant demo ansehen, 2d match analyse, vod review, runden-replay, valorant matchverlauf, valorant ki coach, ki match analyse, valorant match analyse, valorant ki match review, ai match review"],
    ["es", "coach ia valorant, coach ia de valorant, entrenador ia valorant, valorant ai coach, coaching ia valorant, repeticion 2d valorant, importar archivo vrf, visor de repeticiones valorant, ver demos valorant, analisis de partidas 2d, vod review, historial de partidas, coach de ia valorant, analisis de partidas con ia, analisis de partidas valorant, revision de partidas con ia valorant, ai match review"],
    ["fr", "coach ia valorant, valorant ai coach, coaching ia valorant, entraineur ia valorant, coach valorant ia, replay 2d valorant, importer fichier vrf, lecteur de replay valorant, voir demos valorant, analyse de match 2d, vod review, historique de match valorant, coach ia valorant, analyse de match ia, analyse de match valorant, revue de match ia valorant, ai match review"],
    ["id", "ai coach valorant, valorant ai coach, pelatih ai valorant, coaching ai valorant, replay 2d valorant, impor file vrf, penampil replay valorant, nonton demo valorant, analisis pertandingan 2d, vod review, riwayat pertandingan valorant, coach ai valorant, analisis pertandingan ai, analisis pertandingan valorant, ulasan pertandingan ai valorant, ai match review"],
    ["ja", "valorant aiコーチ, valorant ai コーチ, ヴァロラント aiコーチ, aiコーチ valorant, valorant aiコーチング, valorant 2dリプレイ, vrf インポート, リプレイビューア, デモ視聴, 2d 試合分析, VODレビュー, ラウンドリプレイ, 対戦履歴, valorant aiコーチ, ai 試合分析, valorant 試合分析, valorant ai 試合レビュー, ai match review"],
    ["ko", "발로란트 ai 코치, 발로란트 ai코치, valorant ai coach, ai 코치 발로란트, 발로란트 ai 코칭, 발로란트 2d 리플레이, vrf 파일 가져오기, 리플레이 뷰어, 발로란트 데모 보기, 2d 경기 분석, vod 리뷰, 라운드 리플레이, 경기 기록, 발로란트 ai 코치, ai 경기 분석, 발로란트 경기 분석, 발로란트 ai 경기 리뷰, ai match review"],
    ["pl", "trener ai valorant, valorant trener ai, ai coach valorant, valorant ai coach, coaching ai valorant, powtorka 2d valorant, import pliku vrf, przegladarka powtorek valorant, ogladanie dem valorant, analiza meczu 2d, vod review, historia meczow, trener ai valorant, analiza meczu ai, analiza meczu valorant, przeglad meczu ai valorant, ai match review"],
    ["pt", "coach ia valorant, coach de ia valorant, treinador ia valorant, valorant ai coach, coaching ia valorant, replay 2d valorant, importar ficheiro vrf, visualizador de replays valorant, ver demos valorant, analise de partidas 2d, vod review, historico de partidas, coach de ia valorant, analise de partidas com ia, analise de partidas valorant, revisao de partidas com ia valorant, ai match review"],
    ["tr", "valorant yapay zeka kocu, valorant ai koc, valorant ai coach, yapay zeka koc valorant, valorant yapay zeka koclugu, valorant 2b tekrar, vrf dosyasi ice aktar, valorant tekrar izleyici, valorant demo izleme, 2b mac analizi, vod inceleme, valorant mac gecmisi, valorant yapay zeka koc, yapay zeka mac analizi, valorant mac analizi, valorant yapay zeka mac incelemesi, ai match review"],
    ["zh", "valorant ai 教练, 无畏契约 ai 教练, 瓦罗兰特 ai 教练, ai 教练 valorant, valorant ai coach, valorant 2d 回放, vrf 文件导入, valorant 回放查看器, 观看 valorant 录像, 2d 比赛复盘, vod 复盘, 回合回放, valorant 比赛历史, valorant ai 教练, ai 比赛分析, valorant 比赛分析, valorant ai 比赛复盘, ai match review"],
    ["ar", "مدرب ذكاء اصطناعي فالورانت، مدرب فالورانت بالذكاء الاصطناعي، مدرب ai فالورانت، valorant ai coach، تدريب فالورانت بالذكاء الاصطناعي، إعادة فالورانت ثنائية الأبعاد، استيراد ملف vrf، عارض إعادات فالورانت، مشاهدة ديمو فالورانت، مراجعة المباريات ثنائية الأبعاد، سجل المباريات، مدرب ذكاء اصطناعي فالورانت، تحليل المباريات بالذكاء الاصطناعي، تحليل مباريات فالورانت، مراجعة مباريات فالورانت بالذكاء الاصطناعي، ai match review"],
    ["it", "coach ia valorant, allenatore ia valorant, valorant ai coach, coaching ia valorant, coach valorant ia, replay 2d valorant, importa file vrf, visualizzatore replay valorant, guardare demo valorant, analisi match 2d, vod review, cronologia match, coach ia valorant, analisi match ia, analisi partite valorant, revisione match ia valorant, ai match review"],
    ["ru", "ии тренер valorant, ии тренер валорант, нейросеть тренер валорант, valorant ai coach, ии коуч valorant, ии коучинг valorant, 2d реплей valorant, импорт файла vrf, просмотр реплеев valorant, демки valorant, разбор матча 2d, vod разбор, повтор раунда, история матчей valorant, ии тренер valorant, ии анализ матча, анализ матча valorant, ии разбор матча valorant, ai match review"],
    ["fil", "valorant ai coach, ai coach valorant, valorant ai coaching, ai coach para sa valorant, valorant 2d replay, vrf file import, valorant replay viewer, panoorin ang valorant demos, 2d match review, vod review, valorant match history, valorant ai coach, ai match analysis, pagsusuri ng laban valorant, ai match review valorant, ai match review"],
    ["vi", "huan luyen vien ai valorant, ai coach valorant, valorant ai coach, hlv ai valorant, coaching ai valorant, replay 2d valorant, nhap file vrf, trinh xem replay valorant, xem demo valorant, phan tich tran dau 2d, vod review, lich su tran dau valorant, huan luyen vien ai valorant, phan tich tran dau ai, phan tich tran dau valorant, danh gia tran dau ai valorant, ai match review"],
    ["th", "โค้ช ai valorant, valorant ai coach, ai coach valorant, โค้ชชิ่ง ai valorant, โค้ช ai วาโลแรนท์, รีเพลย์ 2d valorant, นำเข้าไฟล์ vrf, โปรแกรมดูรีเพลย์ valorant, ดูเดโม valorant, วิเคราะห์แมตช์ 2d, vod review, ประวัติการเล่น valorant, โค้ช ai valorant, วิเคราะห์แมตช์ด้วย ai, วิเคราะห์แมตช์ valorant, รีวิวแมตช์ด้วย ai valorant, ai match review"]
]);

const matchesTag1Map = new Map([
    ["en", "Valorant 2D Replay Viewer & AI Coach - Import .vrf Files, Get an AI Match Review"],
    ["de", "Valorant 2D-Replay-Viewer & KI-Coach - .vrf-Dateien importieren, KI-Matchanalyse erhalten"],
    ["es", "Visor de Repeticiones 2D y Coach IA de Valorant - Importa tus .vrf y recibe un análisis IA"],
    ["fr", "Lecteur de Replays 2D et Coach IA Valorant - Importez vos .vrf, recevez une analyse IA"],
    ["id", "Penampil Replay 2D & AI Coach Valorant - Impor File .vrf, Dapatkan Ulasan AI"],
    ["ja", "Valorant 2Dリプレイビューア＆AIコーチ - .vrf ファイルをインポートしてAI試合分析"],
    ["ko", "발로란트 2D 리플레이 뷰어 & AI 코치 - .vrf 파일 가져오기, AI 경기 분석 받기"],
    ["pl", "Przeglądarka Powtórek 2D i Trener AI Valorant - Importuj pliki .vrf, otrzymaj analizę AI"],
    ["pt", "Visualizador de Replays 2D e Coach IA de Valorant - Importa os teus .vrf e recebe uma análise IA"],
    ["tr", "Valorant 2B Tekrar İzleyici ve Yapay Zekâ Koçu - .vrf Dosyalarınızı Aktarın, Yapay Zekâ Analizi Alın"],
    ["zh", "Valorant 2D 回放查看器与 AI 教练 - 导入 .vrf 文件，获得 AI 比赛复盘"],
    ["ar", "عارض إعادات فالورانت ثنائي الأبعاد ومدرب بالذكاء الاصطناعي - استورد ملفات .vrf واحصل على مراجعة ذكية"],
    ["it", "Visualizzatore Replay 2D e Coach IA di Valorant - Importa i tuoi .vrf e ricevi un'analisi IA"],
    ["ru", "2D-просмотр реплеев и ИИ-тренер Valorant - импортируйте файлы .vrf и получите ИИ-разбор"],
    ["fil", "Valorant 2D Replay Viewer & AI Coach - I-import ang .vrf Files, Kumuha ng AI Match Review"],
    ["vi", "Trình xem Replay 2D & Huấn luyện viên AI Valorant - Nhập tệp .vrf, nhận phân tích AI"],
    ["th", "โปรแกรมดูรีเพลย์ 2D และโค้ช AI ของ Valorant - นำเข้าไฟล์ .vrf รับรีวิวแมตช์ด้วย AI"]
]);

const matchesTag2Map = new Map([
    ["en", "Sync Your Riot Games Account with ValoPlant"],
    ["de", "Synchronisiere dein Riot Games Konto mit ValoPlant"],
    ["es", "Sincroniza tu Cuenta de Riot Games con ValoPlant"],
    ["fr", "Synchronisez votre Compte Riot Games avec ValoPlant"],
    ["id", "Sinkronkan Akun Riot Games Anda dengan ValoPlant"],
    ["ja", "Riot Games アカウントを ValoPlant と同期"],
    ["ko", "라이엇 게임즈 계정을 ValoPlant와 동기화"],
    ["pl", "Zsynchronizuj swoje konto Riot Games z ValoPlant"],
    ["pt", "Sincroniza a tua Conta Riot Games com o ValoPlant"],
    ["tr", "Riot Games Hesabınızı ValoPlant ile Senkronize Edin"],
    ["zh", "将您的 Riot Games 账号与 ValoPlant 同步"],
    ["ar", "ربط حساب رايوت جيمز مع فالوبلانت"],
    ["it", "Sincronizza il tuo Account Riot Games con ValoPlant"],
    ["ru", "Синхронизация аккаунта Riot Games с ValoPlant"],
    ["fil", "I-sync ang Iyong Riot Games Account sa ValoPlant"],
    ["vi", "Đồng bộ Tài khoản Riot Games với ValoPlant"],
    ["th", "ซิงค์บัญชี Riot Games ของคุณกับ ValoPlant"]
]);

const matchesTag3Map = new Map([
    ["en", "How the Valorant AI Coach Works: Automatic Match Analysis With Moment Links"],
    ["de", "So arbeitet der Valorant KI-Coach: Automatische Matchanalyse mit Momenten-Links"],
    ["es", "Cómo Funciona el Coach IA de Valorant: Análisis Automático con Enlaces a Momentos"],
    ["fr", "Comment Fonctionne le Coach IA Valorant : Analyse Automatique avec Liens vers les Moments"],
    ["id", "Cara Kerja AI Coach Valorant: Analisis Otomatis dengan Tautan ke Momen"],
    ["ja", "Valorant AIコーチの仕組み：場面リンク付きの自動分析"],
    ["ko", "발로란트 AI 코치 작동 방식: 순간 링크가 포함된 자동 분석"],
    ["pl", "Jak Działa Trener AI Valorant: Automatyczna Analiza z Odnośnikami do Momentów"],
    ["pt", "Como Funciona o Coach IA de Valorant: Análise Automática com Ligações aos Momentos"],
    ["tr", "Valorant Yapay Zekâ Koçu Nasıl Çalışır: Anlara Bağlantılı Otomatik Analiz"],
    ["zh", "Valorant AI 教练如何工作：自动分析并链接到关键时刻"],
    ["ar", "كيف يعمل مدرب فالورانت بالذكاء الاصطناعي: تحليل تلقائي مع روابط إلى اللحظات"],
    ["it", "Come Funziona il Coach IA Valorant: Analisi Automatica con Link ai Momenti"],
    ["ru", "Как работает ИИ-тренер Valorant: автоматический анализ со ссылками на моменты"],
    ["fil", "Paano Gumagana ang Valorant AI Coach: Awtomatikong Pagsusuri na may Link sa mga Sandali"],
    ["vi", "Cách Huấn luyện viên AI Valorant Hoạt động: Phân tích Tự động với Liên kết tới Khoảnh khắc"],
    ["th", "โค้ช AI Valorant ทำงานอย่างไร: การวิเคราะห์อัตโนมัติพร้อมลิงก์ไปยังช่วงเวลา"]
]);

const matchesTag4Map = new Map([
    ["en", "Detailed Valorant Post-Match Review Tool"],
    ["de", "Detailliertes Valorant Post-Match Review Tool"],
    ["es", "Herramienta de Revisión Detallada Post-Partida"],
    ["fr", "Outil de Revue de Match Valorant Détaillé"],
    ["id", "Alat Tinjauan Pasca-Pertandingan Valorant Detail"],
    ["ja", "詳細な Valorant 試合後の振り返りツール"],
    ["ko", "상세한 발로란트 경기 복기 도구"],
    ["pl", "Szczegółowe Narzędzie do Przeglądu Meczu Valorant"],
    ["pt", "Ferramenta de Revisão Pós-Partida Detalhada"],
    ["tr", "Detaylı Valorant Maç Sonrası İnceleme Aracı"],
    ["zh", "详细的 Valorant 赛后回顾工具"],
    ["ar", "أداة مراجعة تفصيلية لما بعد مباراة فالورانت"],
    ["it", "Strumento di Revisione Post-Match Dettagliato"],
    ["ru", "Детальный инструмент для разбора матчей Valorant"],
    ["fil", "Detalyadong Tool sa Pag-review Pagkatapos ng Laban"],
    ["vi", "Công cụ Xem lại Trận đấu Valorant Chi tiết"],
    ["th", "เครื่องมือรีวิวหลังจบแมตช์ Valorant แบบละเอียด"]
]);

const matchesTag5Map = new Map([
    ["en", "Analyze Team Compositions and Win Rates"],
    ["de", "Team-Zusammensetzungen und Win-Rates analysieren"],
    ["es", "Analizar Composiciones de Equipo y Tasas de Victoria"],
    ["fr", "Analysez les Compos d'Équipe et les Taux de Victoire"],
    ["id", "Analisis Komposisi Tim dan Tingkat Kemenangan"],
    ["ja", "チーム編成と勝率の分析"],
    ["ko", "팀 조합 및 승률 분석"],
    ["pl", "Analizuj Kompozycje Drużyny i Współczynnik Wygranych"],
    ["pt", "Analisar Composições de Equipa e Taxas de Vitória"],
    ["tr", "Takım Kompozisyonlarını ve Kazanma Oranlarını Analiz Et"],
    ["zh", "分析阵容组合与胜率"],
    ["ar", "تحليل تشكيلات الفريق ونسب الفوز"],
    ["it", "Analizza le Composizioni della Squadra e i Win Rate"],
    ["ru", "Анализ составов команд и винрейтов"],
    ["fil", "Suriin ang Team Compositions at Win Rates"],
    ["vi", "Phân tích Đội hình và Tỷ lệ Thắng"],
    ["th", "วิเคราะห์การจัดทีมและอัตราการชนะ"]
]);

const matchesTag6Map = new Map([
    ["en", "Bulk Drag & Drop .vrf Replay Import"],
    ["de", "Mehrere .vrf-Replays per Drag & Drop importieren"],
    ["es", "Importación Masiva de Repeticiones .vrf por Arrastrar y Soltar"],
    ["fr", "Import Groupé de Replays .vrf par Glisser-Déposer"],
    ["id", "Impor Massal Replay .vrf dengan Seret dan Lepas"],
    ["ja", "複数の .vrf リプレイをドラッグ＆ドロップで一括インポート"],
    ["ko", "드래그 앤 드롭으로 .vrf 리플레이 일괄 가져오기"],
    ["pl", "Masowy Import Powtórek .vrf metodą Przeciągnij i Upuść"],
    ["pt", "Importação em Massa de Replays .vrf por Arrastar e Largar"],
    ["tr", "Sürükle Bırak ile Toplu .vrf Tekrar Aktarımı"],
    ["zh", "拖放批量导入 .vrf 回放文件"],
    ["ar", "استيراد جماعي لإعادات .vrf بالسحب والإفلات"],
    ["it", "Importazione in Blocco di Replay .vrf con Trascina e Rilascia"],
    ["ru", "Массовый импорт .vrf реплеев перетаскиванием"],
    ["fil", "Bulk na Drag & Drop na Pag-import ng .vrf Replay"],
    ["vi", "Nhập hàng loạt Replay .vrf bằng Kéo và Thả"],
    ["th", "นำเข้ารีเพลย์ .vrf ทีละหลายไฟล์ด้วยการลากและวาง"]
]);

const matchesTag7Map = new Map([
    ["en", "Map-Specific Win Rates and Performance Tracking"],
    ["de", "Map-spezifische Win-Rates und Performance-Tracking"],
    ["es", "Tasas de Victoria por Mapa y Seguimiento de Rendimiento"],
    ["fr", "Taux de Victoire par Carte et Suivi de Performance"],
    ["id", "Tingkat Kemenangan per Peta dan Pelacakan Performa"],
    ["ja", "マップごとの勝率とパフォーマンス追跡"],
    ["ko", "맵별 승률 및 성과 추적"],
    ["pl", "Współczynnik Wygranych na Mapach i Śledzenie Wyników"],
    ["pt", "Taxas de Vitória por Mapa e Acompanhamento de Desempenho"],
    ["tr", "Harita Bazlı Kazanma Oranları ve Performans Takibi"],
    ["zh", "特定地图的胜率与表现追踪"],
    ["ar", "نسب الفوز في خرائط محددة وتتبع الأداء"],
    ["it", "Win Rate per Mappa e Monitoraggio Prestazioni"],
    ["ru", "Статистика побед на конкретных картах и трекинг"],
    ["fil", "Map-Specific Win Rates at Performance Tracking"],
    ["vi", "Tỷ lệ Thắng theo Bản đồ và Theo dõi Hiệu suất"],
    ["th", "อัตราการชนะเฉพาะแผนที่และการติดตามผลงาน"]
]);

const matchesTag8Map = new Map([
    ["en", "Review Replays With Your Team in a Live Lobby"],
    ["de", "Replays gemeinsam mit deinem Team in einer Live-Lobby ansehen"],
    ["es", "Analiza Repeticiones con tu Equipo en una Sala en Directo"],
    ["fr", "Analysez les Replays en Équipe dans un Lobby en Direct"],
    ["id", "Tinjau Replay Bersama Tim Anda di Lobi Langsung"],
    ["ja", "ロビーでチーム全員と同期してリプレイを振り返る"],
    ["ko", "실시간 로비에서 팀과 함께 리플레이 복기"],
    ["pl", "Analizuj Powtórki z Drużyną w Lobby na Żywo"],
    ["pt", "Analisa Replays com a tua Equipa num Lobby ao Vivo"],
    ["tr", "Tekrarları Canlı Bir Lobide Takımınızla İnceleyin"],
    ["zh", "在实时房间中与队友一起复盘回放"],
    ["ar", "راجع الإعادات مع فريقك في غرفة مباشرة"],
    ["it", "Analizza i Replay con il tuo Team in una Lobby dal Vivo"],
    ["ru", "Разбирайте реплеи вместе с командой в общем лобби"],
    ["fil", "Mag-review ng Replay Kasama ang Team sa Live na Lobby"],
    ["vi", "Xem lại Replay cùng Đội của bạn trong Lobby trực tiếp"],
    ["th", "รีวิวรีเพลย์พร้อมทีมของคุณในล็อบบี้แบบเรียลไทม์"]
]);

const matchesTag9Map = new Map([
    ["en", "Jump to Any Round With the Round Selector"],
    ["de", "Mit der Rundenauswahl direkt zu jeder Runde springen"],
    ["es", "Salta a Cualquier Ronda con el Selector de Rondas"],
    ["fr", "Accédez à N'importe quelle Manche avec le Sélecteur"],
    ["id", "Lompat ke Ronde Mana Pun dengan Pemilih Ronde"],
    ["ja", "ラウンドセレクターで任意のラウンドへ即座にジャンプ"],
    ["ko", "라운드 선택기로 원하는 라운드로 바로 이동"],
    ["pl", "Przeskocz do Dowolnej Rundy dzięki Selektorowi Rund"],
    ["pt", "Salta para Qualquer Ronda com o Seletor de Rondas"],
    ["tr", "Raunt Seçici ile İstediğiniz Raunda Atlayın"],
    ["zh", "通过回合选择器直接跳转到任意回合"],
    ["ar", "انتقل إلى أي جولة عبر محدد الجولات"],
    ["it", "Salta a Qualsiasi Round con il Selettore di Round"],
    ["ru", "Переход к любому раунду через выбор раунда"],
    ["fil", "Lumundag sa Kahit Anong Round gamit ang Round Selector"],
    ["vi", "Chuyển tới Bất kỳ Vòng đấu nào bằng Bộ chọn Vòng"],
    ["th", "ข้ามไปยังรอบใดก็ได้ด้วยตัวเลือกรอบ"]
]);

const matchesTag10Map = new Map([
    ["en", "Valorant 2D Replays: Watch Every Round Back Top-Down"],
    ["de", "Valorant 2D-Replays: Jede Runde in der Draufsicht erneut ansehen"],
    ["es", "Repeticiones 2D de Valorant: Revive Cada Ronda en Vista Cenital"],
    ["fr", "Replays 2D Valorant : Revoyez Chaque Manche en Vue de Dessus"],
    ["id", "Replay 2D Valorant: Tonton Ulang Setiap Ronde dari Pandangan Atas"],
    ["ja", "Valorant 2Dリプレイ：すべてのラウンドを俯瞰視点で再生"],
    ["ko", "발로란트 2D 리플레이: 모든 라운드를 탑다운 시점으로 다시 보기"],
    ["pl", "Powtórki 2D Valorant: Obejrzyj Każdą Rundę w Widoku z Góry"],
    ["pt", "Replays 2D de Valorant: Revê Cada Ronda numa Vista Superior"],
    ["tr", "Valorant 2B Tekrarlar: Her Raundu Yukarıdan İzleyin"],
    ["zh", "Valorant 2D 回放：以俯视视角重看每一个回合"],
    ["ar", "إعادات فالورانت ثنائية الأبعاد: شاهد كل جولة من منظور علوي"],
    ["it", "Replay 2D di Valorant: Rivedi Ogni Round in Vista dall'Alto"],
    ["ru", "2D-реплеи Valorant: пересматривайте каждый раунд сверху"],
    ["fil", "Valorant 2D Replays: Panoorin ang Bawat Round nang Top-Down"],
    ["vi", "Replay 2D Valorant: Xem lại Mọi Vòng đấu từ Góc nhìn trên xuống"],
    ["th", "รีเพลย์ 2D ของ Valorant: ดูย้อนหลังทุกรอบจากมุมมองด้านบน"]
]);

const matchesTag11Map = new Map([
    ["en", "Secure Riot Games API Match Data Import"],
    ["de", "Sicherer Match-Daten Import via Riot Games API"],
    ["es", "Importación Segura de Datos de Partidas vía API de Riot"],
    ["fr", "Importation Sécurisée des Données via l'API Riot Games"],
    ["id", "Impor Data Pertandingan API Riot Games yang Aman"],
    ["ja", "Riot Games API による安全な試合データ取得"],
    ["ko", "라이엇 게임즈 API를 통한 안전한 경기 데이터 가져오기"],
    ["pl", "Bezpieczny Import Danych Meczu przez API Riot Games"],
    ["pt", "Importação Segura de Dados via API da Riot Games"],
    ["tr", "Güvenli Riot Games API Maç Verisi Aktarımı"],
    ["zh", "安全的 Riot Games API 比赛数据导入"],
    ["ar", "استيراد بيانات المباريات الآمن عبر API رايوت جيمز"],
    ["it", "Importazione Sicura Dati Match tramite API Riot Games"],
    ["ru", "Безопасный импорт данных матчей через Riot Games API"],
    ["fil", "Ligtas na Riot Games API Match Data Import"],
    ["vi", "Nhập Dữ liệu Trận đấu qua API Riot Games Bảo mật"],
    ["th", "การนำเข้าข้อมูลแมตช์ที่ปลอดภัยผ่าน Riot Games API"]
]);

const matchesTag12Map = new Map([
    ["en", "Analyze Your Combat and Economic Score"],
    ["de", "Analysiere deinen Kampf- und Wirtschafts-Score"],
    ["es", "Analiza tu Puntuación de Combate y Economía"],
    ["fr", "Analysez votre Score de Combat et d'Économie"],
    ["id", "Analisis Skor Tempur dan Ekonomi Anda"],
    ["ja", "戦闘スコアと経済スコアの分析"],
    ["ko", "전투 및 경제 점수 분석"],
    ["pl", "Analizuj swój Wynik Walki i Ekonomii"],
    ["pt", "Analisar a tua Pontuação de Combate e Economia"],
    ["tr", "Çatışma ve Ekonomi Puanınızı Analiz Edin"],
    ["zh", "分析您的战斗与经济得分"],
    ["ar", "تحليل نقاط القتال والاقتصاد الخاصة بك"],
    ["it", "Analizza il tuo Punteggio di Combattimento ed Economia"],
    ["ru", "Анализ ваших боевых и экономических показателей"],
    ["fil", "Suriin ang Iyong Combat at Economic Score"],
    ["vi", "Phân tích Điểm Chiến đấu và Kinh tế của bạn"],
    ["th", "วิเคราะห์คะแนนการต่อสู้และเศรษฐกิจของคุณ"]
]);

const matchesTag13Map = new Map([
    ["en", "Free Valorant 2D Replay Viewer - No Download Needed"],
    ["de", "Kostenloser Valorant 2D-Replay-Viewer - kein Download nötig"],
    ["es", "Visor de Repeticiones 2D de Valorant Gratis - Sin Descargas"],
    ["fr", "Lecteur de Replays 2D Valorant Gratuit - Sans Téléchargement"],
    ["id", "Penampil Replay 2D Valorant Gratis - Tanpa Unduhan"],
    ["ja", "無料の Valorant 2Dリプレイビューア - ダウンロード不要"],
    ["ko", "무료 발로란트 2D 리플레이 뷰어 - 다운로드 불필요"],
    ["pl", "Darmowa Przeglądarka Powtórek 2D Valorant - Bez Pobierania"],
    ["pt", "Visualizador de Replays 2D de Valorant Gratuito - Sem Download"],
    ["tr", "Ücretsiz Valorant 2B Tekrar İzleyici - İndirmeye Gerek Yok"],
    ["zh", "免费的 Valorant 2D 回放查看器 - 无需下载"],
    ["ar", "عارض إعادات فالورانت ثنائي الأبعاد المجاني - بدون أي تحميل"],
    ["it", "Visualizzatore Replay 2D di Valorant Gratuito - Nessun Download"],
    ["ru", "Бесплатный 2D-просмотр реплеев Valorant - без установки"],
    ["fil", "Libreng Valorant 2D Replay Viewer - Walang Kailangang I-download"],
    ["vi", "Trình xem Replay 2D Valorant Miễn phí - Không cần Tải về"],
    ["th", "โปรแกรมดูรีเพลย์ 2D ของ Valorant ฟรี - ไม่ต้องดาวน์โหลด"]
]);

const matchesTag14Map = new Map([
    ["en", "Valorant AI Coaching: Positioning, Trades and Utility Explained"],
    ["de", "Valorant KI-Coaching: Positionierung, Trades und Utility erklärt"],
    ["es", "Coaching IA para Valorant: Posicionamiento, Trades y Utilidad Explicados"],
    ["fr", "Coaching IA pour Valorant : Positionnement, Trades et Utilitaires Expliqués"],
    ["id", "AI Coaching Valorant: Posisi, Trade, dan Utility Dijelaskan"],
    ["ja", "Valorant AIコーチング：ポジショニング・トレード・ユーティリティを解説"],
    ["ko", "발로란트 AI 코칭: 포지셔닝, 트레이드, 유틸리티 설명"],
    ["pl", "Coaching AI w Valorant: Pozycjonowanie, Trade'y i Utility Wyjaśnione"],
    ["pt", "Coaching IA para Valorant: Posicionamento, Trades e Utilitários Explicados"],
    ["tr", "Valorant Yapay Zekâ Koçluğu: Pozisyon, Trade ve Yetenek Kullanımı Açıklandı"],
    ["zh", "Valorant AI 教练指导：站位、补枪与道具使用详解"],
    ["ar", "تدريب فالورانت بالذكاء الاصطناعي: شرح التمركز والتبادلات واستخدام القدرات"],
    ["it", "Coaching IA per Valorant: Posizionamento, Trade e Utility Spiegati"],
    ["ru", "ИИ-коучинг Valorant: позиционирование, размены и утилити с объяснениями"],
    ["fil", "Valorant AI Coaching: Positioning, Trades at Utility na Ipinaliwanag"],
    ["vi", "AI Coaching Valorant: Giải thích Vị trí, Trade và Kỹ năng"],
    ["th", "AI โค้ชชิ่ง Valorant: อธิบายการวางตำแหน่ง การเทรด และการใช้สกิล"]
]);

const matchesTag15Map = new Map([
    ["en", "Customize the Replay: Utility, Paths and Names"],
    ["de", "Replay anpassen: Utility, Laufwege und Namen einblenden"],
    ["es", "Personaliza la Repetición: Utilidad, Rutas y Nombres"],
    ["fr", "Personnalisez le Replay : Utilitaires, Trajets et Noms"],
    ["id", "Sesuaikan Replay: Utilitas, Jalur, dan Nama Pemain"],
    ["ja", "リプレイ表示をカスタマイズ：アビリティ・移動経路・名前"],
    ["ko", "리플레이 표시 설정: 유틸리티, 이동 경로, 이름"],
    ["pl", "Dostosuj Powtórkę: Umiejętności, Trasy i Nazwy Graczy"],
    ["pt", "Personaliza o Replay: Utilitários, Trajetos e Nomes"],
    ["tr", "Tekrarı Özelleştirin: Yetenekler, Rotalar ve İsimler"],
    ["zh", "自定义回放显示：技能、移动路径与玩家名称"],
    ["ar", "خصص الإعادة: المهارات ومسارات الحركة وأسماء اللاعبين"],
    ["it", "Personalizza il Replay: Utility, Percorsi e Nomi"],
    ["ru", "Настройте реплей: способности, маршруты и имена"],
    ["fil", "I-customize ang Replay: Utility, Paths at Pangalan"],
    ["vi", "Tùy chỉnh Replay: Kỹ năng, Đường di chuyển và Tên"],
    ["th", "ปรับแต่งรีเพลย์: สกิล เส้นทางเดิน และชื่อผู้เล่น"]
]);

const matchesTag16Map = new Map([
    ["en", "Improve Your Tactics with Match Data"],
    ["de", "Verbessere deine Taktiken mit Match-Daten"],
    ["es", "Mejora tus Tácticas con Datos de Partidas"],
    ["fr", "Améliorez vos Tactiques grâce aux Données de Match"],
    ["id", "Tingkatkan Taktik Anda dengan Data Pertandingan"],
    ["ja", "試合データに基づいて戦術を改善"],
    ["ko", "경기 데이터를 활용한 전술 개선"],
    ["pl", "Ulepszaj swoje Taktyki dzięki Danym z Meczów"],
    ["pt", "Melhora as tuas Táticas com Dados de Partidas"],
    ["tr", "Maç Verileriyle Taktiklerinizi Geliştirin"],
    ["zh", "利用比赛数据改进您的战术"],
    ["ar", "تحسين تكتيكاتك باستخدام بيانات المباريات"],
    ["it", "Migliora le tue Tattiche con i Dati dei Match"],
    ["ru", "Улучшение тактики на основе данных матчей"],
    ["fil", "Pagbutihin ang Iyong Tactics gamit ang Match Data"],
    ["vi", "Cải thiện Chiến thuật với Dữ liệu Trận đấu"],
    ["th", "ปรับปรุงแทคติกของคุณด้วยข้อมูลแมตช์"]
]);

const matchesTag17Map = new Map([
    ["en", "Track Your Progress Toward Radiant"],
    ["de", "Verfolge deinen Fortschritt Richtung Radiant"],
    ["es", "Rastrea tu Progreso hacia Radiant"],
    ["fr", "Suivez votre Progression vers Radiant"],
    ["id", "Pantau Progres Anda Menuju Radiant"],
    ["ja", "レディアントへの進捗を追跡"],
    ["ko", "레디언트 달성까지의 진척도 추적"],
    ["pl", "Śledź swoje Postępy w Stronę Radianta"],
    ["pt", "Rastreia o teu Progresso rumo a Radiant"],
    ["tr", "Radiant Yolundaki Gelişiminizi Takip Edin"],
    ["zh", "追踪您晋升赋能战神的进展"],
    ["ar", "تتبع تقدمك نحو رتبة راديانت"],
    ["it", "Traccia i tuoi Progressi verso Radiant"],
    ["ru", "Отслеживание вашего пути к рангу Радиант"],
    ["fil", "Subaybayan ang Iyong Progress Patungong Radiant"],
    ["vi", "Theo dõi Tiến trình hướng tới Radiant"],
    ["th", "ติดตามความก้าวหน้าของคุณสู่ระดับ Radiant"]
]);

const matchesTag18Map = new Map([
    ["en", "ValoPlant - the Valorant 2D Replay Viewer and AI Coach That Reviews Every Round You Import"],
    ["de", "ValoPlant - der Valorant 2D-Replay-Viewer und KI-Coach, der jede importierte Runde auswertet"],
    ["es", "ValoPlant - el visor de repeticiones 2D y coach IA de Valorant que revisa cada ronda que importas"],
    ["fr", "ValoPlant - le lecteur de replays 2D et coach IA Valorant qui analyse chaque manche que vous importez"],
    ["id", "ValoPlant - penampil replay 2D dan AI coach Valorant yang mengulas setiap ronde yang Anda impor"],
    ["ja", "ValoPlant - インポートした全ラウンドを分析するValorantの2DリプレイビューアとAIコーチ"],
    ["ko", "ValoPlant - 가져온 모든 라운드를 분석하는 발로란트 2D 리플레이 뷰어이자 AI 코치"],
    ["pl", "ValoPlant - przeglądarka powtórek 2D i trener AI Valorant, który analizuje każdą zaimportowaną rundę"],
    ["pt", "ValoPlant - o visualizador de replays 2D e coach IA de Valorant que analisa cada ronda que importas"],
    ["tr", "ValoPlant - içe aktardığınız her raundu inceleyen Valorant 2B tekrar izleyici ve yapay zekâ koçu"],
    ["zh", "ValoPlant - 逐回合复盘你导入的每一局的 Valorant 2D 回放查看器与 AI 教练"],
    ["ar", "ValoPlant - عارض إعادات فالورانت ثنائي الأبعاد ومدرب الذكاء الاصطناعي الذي يراجع كل جولة تستوردها"],
    ["it", "ValoPlant - il visualizzatore replay 2D e coach IA di Valorant che analizza ogni round che importi"],
    ["ru", "ValoPlant - 2D-просмотр реплеев и ИИ-тренер Valorant, который разбирает каждый импортированный раунд"],
    ["fil", "ValoPlant - ang Valorant 2D replay viewer at AI coach na nagre-review ng bawat round na iyong ini-import"],
    ["vi", "ValoPlant - trình xem replay 2D và huấn luyện viên AI Valorant phân tích mọi vòng đấu bạn nhập vào"],
    ["th", "ValoPlant - โปรแกรมดูรีเพลย์ 2D และโค้ช AI Valorant ที่รีวิวทุกรอบที่คุณนำเข้า"]
]);

const matchesTag19Map = new Map([
    ["en", "Import Valorant Demos Straight From Your Replay Folder"],
    ["de", "Valorant-Demos direkt aus deinem Replay-Ordner importieren"],
    ["es", "Importa Demos de Valorant desde tu Carpeta de Repeticiones"],
    ["fr", "Importez vos Démos Valorant depuis votre Dossier de Replays"],
    ["id", "Impor Demo Valorant Langsung dari Folder Replay Anda"],
    ["ja", "Valorant のデモをリプレイフォルダから直接インポート"],
    ["ko", "리플레이 폴더에서 발로란트 데모를 바로 가져오기"],
    ["pl", "Importuj Dema Valorant Prosto z Folderu Powtórek"],
    ["pt", "Importa Demos de Valorant a partir da tua Pasta de Replays"],
    ["tr", "Valorant Demolarını Doğrudan Tekrar Klasörünüzden Aktarın"],
    ["zh", "直接从你的回放文件夹导入 Valorant 录像"],
    ["ar", "استورد ديمو فالورانت مباشرة من مجلد الإعادات لديك"],
    ["it", "Importa le Demo di Valorant dalla tua Cartella Replay"],
    ["ru", "Импорт демок Valorant прямо из папки с реплеями"],
    ["fil", "Mag-import ng Valorant Demos Mula mismo sa Iyong Replay Folder"],
    ["vi", "Nhập Demo Valorant Trực tiếp từ Thư mục Replay của bạn"],
    ["th", "นำเข้าเดโม Valorant ตรงจากโฟลเดอร์รีเพลย์ของคุณ"]
]);

const matchesTagMaps = [matchesTag1Map, matchesTag2Map, matchesTag3Map, matchesTag4Map, matchesTag5Map, matchesTag6Map, matchesTag7Map, matchesTag8Map, matchesTag9Map, matchesTag10Map, matchesTag11Map, matchesTag12Map, matchesTag13Map, matchesTag14Map, matchesTag15Map, matchesTag16Map, matchesTag17Map, matchesTag18Map, matchesTag19Map];

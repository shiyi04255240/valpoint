const playbookTitleMap = new Map([
    ["en", "Valorant Playbook: Create & Manage Team Strats | ValoPlant"],
    ["de", "Valorant Playbook: Team-Strategien erstellen | ValoPlant"],
    ["es", "Playbook de Valorant: Crea y gestiona estrategias | ValoPlant"],
    ["fr", "Playbook Valorant : Créez vos stratégies d'équipe | ValoPlant"],
    ["id", "Playbook Valorant: Buat & Kelola Strategi Tim | ValoPlant"],
    ["ja", "Valorant プレイブック：チーム戦術の作成と管理 | ValoPlant"],
    ["ko", "발로란트 플레이북: 팀 전략 수립 및 관리 | ValoPlant"],
    ["pl", "Playbook Valorant: Twórz i zarządzaj strategiami | ValoPlant"],
    ["pt", "Playbook de Valorant: Crie e gira táticas de equipa | ValoPlant"],
    ["tr", "Valorant Playbook: Takım Stratejileri Oluştur | ValoPlant"],
    ["zh", "Valorant 战术本：创建与管理团队策略 | ValoPlant"],
    ["ar", "كتيب فالورانت: إنشاء وإدارة استراتيجيات الفريق | ValoPlant"],
    ["it", "Playbook Valorant: Crea e gestisci tattiche di team | ValoPlant"],
    ["ru", "Плейбук Valorant: Создание командных стратегий | ValoPlant"],
    ["fil", "Valorant Playbook: Gumawa at Mamahala ng Strats | ValoPlant"],
    ["vi", "Playbook Valorant: Tạo & Quản lý Chiến thuật Đội | ValoPlant"],
    ["th", "เพลย์บุ๊ก Valorant: สร้างและจัดการแผนการเล่นทีม | ValoPlant"],
]);

const playbookDescriptionMap = new Map([
    ["en", "Create and manage your professional Valorant playbook. Design custom team strategies, draw executes on interactive maps, and organize your tactical library."],
    ["de", "Erstellen und verwalten Sie Ihr professionelles Valorant Playbook. Entwerfen Sie Team-Strategien und organisieren Sie Ihre taktische Bibliothek."],
    ["es", "Crea y gestiona tu playbook profesional de Valorant. Diseña estrategias de equipo personalizadas y organiza tu biblioteca táctica en mapas interactivos."],
    ["fr", "Créez et gérez votre playbook Valorant professionnel. Concevez des stratégies d'équipe personnalisées et organisez votre bibliothèque tactique."],
    ["id", "Buat dan kelola playbook Valorant profesional Anda. Rancang strategi tim khusus dan atur perpustakaan taktis Anda di peta interaktif."],
    ["ja", "プロ仕様のValorantプレイブックを作成・管理。カスタムチーム戦略を設計し、インタラクティブなマップで戦術ライブラリを整理しましょう。"],
    ["ko", "전문적인 발로란트 플레이북을 제작하고 관리하세요. 맞춤형 팀 전략을 설계하고 인터랙티브 맵에서 전술 라이브러리를 정리할 수 있습니다."],
    ["pl", "Twórz i zarządzaj profesjonalnym playbookiem Valorant. Projektuj niestandardowe strategie zespołowe i organizuj swoją bibliotekę taktyczną."],
    ["pt", "Crie e gira o seu playbook profissional de Valorant. Desenhe estratégias de equipa personalizadas e organize a sua biblioteca tática."],
    ["tr", "Profesyonel Valorant playbook'unuzu oluşturun ve yönetin. Özel takım stratejileri tasarlayın ve taktik kütüphanenizi etkileşimli haritalarda düzenleyin."],
    ["zh", "创建并管理您的专业 Valorant 战术本。设计自定义团队策略，并在互动地图上整理您的战术库。"],
    ["ar", "قم بإنشاء وإدارة كتيب خطط فالورانت الاحترافي الخاص بك. صمم استراتيجيات فريق مخصصة ونظم مكتبتك التكتيكية على خرائط تفاعلية."],
    ["it", "Crea e gestisci il tuo playbook professionale di Valorant. Progetta strategie di squadra personalizzate e organizza la tua libreria tattica."],
    ["ru", "Создавайте и управляйте своим профессиональным плейбуком Valorant. Разрабатывайте командные стратегии и организуйте свою тактическую библиотеку."],
    ["fil", "Gumawa at mamahala ng iyong propesyonal na Valorant playbook. Magdisenyo ng mga custom na istratehiya ng team at ayusin ang iyong tactical library."],
    ["vi", "Tạo và quản lý playbook Valorant chuyên nghiệp của bạn. Thiết kế chiến thuật đội tùy chỉnh và sắp xếp thư viện chiến thuật trên bản đồ tương tác."],
    ["th", "สร้างและจัดการเพลย์บุ๊ก Valorant ระดับมือโปรของคุณ ออกแบบแผนการเล่นทีมแบบกำหนดเองและจัดระเบียบคลังแทคติกของคุณบนแผนที่แบบโต้ตอบ"]
]);

const playbookKeywordsMap = new Map([
    ["en", "valorant playbook, strat maker, tactical whiteboard, team strategy planner, valorant executes, coach tool, igl tools"],
    ["de", "valorant playbook, strat maker, taktisches whiteboard, team strategie planer, valorant executes, coaching tool, igl tools"],
    ["es", "playbook de valorant, creador de estrategias, pizarra táctica, planificador de tácticas, ejecuciones de valorant, herramientas para coach"],
    ["fr", "playbook valorant, créateur de strat, tableau blanc tactique, planificateur de stratégie, outils de coach, outils igl"],
    ["id", "playbook valorant, pembuat strategi, papan tulis taktis, perencana strategi tim, eksekusi valorant, alat pelatih, alat igl"],
    ["ja", "valorant プレイブック, 戦略作成, タクティカルホワイトボード, チーム戦術プランナー, コーチングツール, IGLツール"],
    ["ko", "발로란트 플레이북, 전략 메이커, 전술 화이트보드, 팀 전략 플래너, 발로란트 실행 전략, 코칭 도구, IGL 도구"],
    ["pl", "playbook valorant, kreator strategii, tablica taktyczna, planowanie strategii, narzędzia dla trenera, narzędzia igl"],
    ["pt", "playbook de valorant, criador de strats, quadro tático, planeador de estratégias, ferramentas de coach, ferramentas igl"],
    ["tr", "valorant playbook, strateji oluşturucu, taktik tahtası, takım strateji planlayıcı, koç araçları, igl araçları"],
    ["zh", "valorant 战术本, 战术生成器, 战术白板, 团队策略规划, 教练工具, IGL 工具"],
    ["ar", "كتيب خطط فالورانت، صانع الاستراتيجيات، لوحة تكتيكية، مخطط استراتيجية الفريق، أدوات المدرب، أدوات قائد الفريق"],
    ["it", "playbook valorant, creatore di strat, lavagna tattica, pianificatore di strategie, strumenti per coach, strumenti igl"],
    ["ru", "плейбук valorant, создание стратегий, тактическая доска, планировщик командных стратегий, инструменты тренера, инструменты капитана"],
    ["fil", "valorant playbook, strat maker, tactical whiteboard, tagaplano ng istratehiya ng team, mga tool sa coach, mga tool sa igl"],
    ["vi", "playbook valorant, trình tạo chiến thuật, bảng trắng chiến thuật, lập kế hoạch chiến thuật đội, công cụ huấn luyện viên, công cụ igl"],
    ["th", "เพลย์บุ๊ก valorant, เครื่องมือสร้างแผนการเล่น, กระดานไวท์บอร์ดแทคติก, ตัววางแผนกลยุทธ์ทีม, เครื่องมือโค้ช, เครื่องมือ IGL"]
]);

const playbookTag1Map = new Map([
    ["en", "Create Custom Valorant Team Playbooks"],
    ["de", "Erstellen Sie eigene Valorant Team-Playbooks"],
    ["es", "Crea Playbooks de Equipo Personalizados en Valorant"],
    ["fr", "Créez des Playbooks d'Équipe Valorant Personnalisés"],
    ["id", "Buat Playbook Tim Valorant Kustom"],
    ["ja", "カスタム Valorant チームプレイブック作成"],
    ["ko", "맞춤형 발로란트 팀 플레이북 제작"],
    ["pl", "Twórz Własne Playbooki Drużynowe Valorant"],
    ["pt", "Cria Playbooks de Equipa Personalizados no Valorant"],
    ["tr", "Özel Valorant Takım Playbook'ları Oluşturun"],
    ["zh", "创建自定义 Valorant 团队战术本"],
    ["ar", "إنشاء كتيب خطط فريق فالورانت مخصص"],
    ["it", "Crea Playbook di Squadra Personalizzati su Valorant"],
    ["ru", "Создание кастомных плейбуков для команд Valorant"],
    ["fil", "Gumawa ng Custom na Valorant Team Playbooks"],
    ["vi", "Tạo Playbook Đội Valorant Tùy chỉnh"],
    ["th", "สร้างเพลย์บุ๊กทีม Valorant แบบกำหนดเอง"]
]);

const playbookTag2Map = new Map([
    ["en", "Interactive Valorant Tactical Whiteboard"],
    ["de", "Interaktives taktisches Valorant-Whiteboard"],
    ["es", "Pizarra Táctica Interactiva de Valorant"],
    ["fr", "Tableau Blanc Tactique Valorant Interactif"],
    ["id", "Papan Tulis Taktis Valorant Interaktif"],
    ["ja", "対話型 Valorant タクティカルホワイトボード"],
    ["ko", "인터랙티브 발로란트 전술 화이트보드"],
    ["pl", "Interaktywna Tablica Taktyczna Valorant"],
    ["pt", "Quadro Tático Interativo de Valorant"],
    ["tr", "Etkileşimli Valorant Taktik Tahtası"],
    ["zh", "交互式 Valorant 战术白板"],
    ["ar", "لوحة فالورانت التكتيكية التفاعلية"],
    ["it", "Lavagna Tattica Interattiva di Valorant"],
    ["ru", "Интерактивная тактическая доска Valorant"],
    ["fil", "Interactive na Valorant Tactical Whiteboard"],
    ["vi", "Bảng trắng Chiến thuật Valorant Tương tác"],
    ["th", "กระดานไวท์บอร์ดแทคติก Valorant แบบโต้ตอบ"]
]);

const playbookTag3Map = new Map([
    ["en", "Professional Valorant Strategy Maker"],
    ["de", "Professioneller Valorant Strategie-Planer"],
    ["es", "Creador Profesional de Estrategias de Valorant"],
    ["fr", "Créateur de Stratégies Valorant Professionnel"],
    ["id", "Pembuat Strategi Valorant Profesional"],
    ["ja", "プロ仕様 Valorant 戦略作成ツール"],
    ["ko", "전문적인 발로란트 전략 수립 도구"],
    ["pl", "Profesjonalny Kreator Strategii Valorant"],
    ["pt", "Criador Profissional de Estratégias de Valorant"],
    ["tr", "Profesyonel Valorant Strateji Oluşturucu"],
    ["zh", "专业 Valorant 策略生成器"],
    ["ar", "صانع استراتيجيات فالورانت الاحترافي"],
    ["it", "Creatore Professionale di Strategie Valorant"],
    ["ru", "Профессиональный конструктор стратегий Valorant"],
    ["fil", "Propesyonal na Tagagawa ng Strategy sa Valorant"],
    ["vi", "Trình tạo Chiến thuật Valorant Chuyên nghiệp"],
    ["th", "เครื่องมือสร้างแผนการเล่น Valorant ระดับมือโปร"]
]);

const playbookTag4Map = new Map([
    ["en", "Collaborative Team Planning Tools"],
    ["de", "Tools für kollaborative Team-Planung"],
    ["es", "Herramientas de Planificación de Equipo Colaborativas"],
    ["fr", "Outils de Planification d'Équipe Collaboratifs"],
    ["id", "Alat Perencanaan Tim Kolaboratif"],
    ["ja", "共同チームプランニングツール"],
    ["ko", "협업 팀 계획 도구"],
    ["pl", "Narzędzia do Wspólnego Planowania Drużyny"],
    ["pt", "Ferramentas de Planeamento de Equipa Colaborativas"],
    ["tr", "İşbirlikçi Takım Planlama Araçları"],
    ["zh", "团队协作规划工具"],
    ["ar", "أدوات تخطيط الفريق التعاونية"],
    ["it", "Strumenti di Pianificazione Squadra Collaborativi"],
    ["ru", "Инструменты для совместного планирования команд"],
    ["fil", "Mga Tool sa Collaborative na Pagpaplano ng Team"],
    ["vi", "Công cụ Lập kế hoạch Đội Nhóm"],
    ["th", "เครื่องมือวางแผนทีมแบบประสานงานร่วมกัน"]
]);

const playbookTag5Map = new Map([
    ["en", "Draw Custom Valorant Site Executes"],
    ["de", "Eigene Valorant Site-Executes zeichnen"],
    ["es", "Dibuja Ejecuciones de Sitio en Valorant"],
    ["fr", "Dessinez des Exécutions de Site Valorant"],
    ["id", "Gambar Eksekusi Site Valorant"],
    ["ja", "Valorant サイト攻略・実行図の作成"],
    ["ko", "발로란트 사이트 실행 전략 그리기"],
    ["pl", "Rysuj Własne Ataki na Site'y Valorant"],
    ["pt", "Desenha Execuções de Site no Valorant"],
    ["tr", "Özel Valorant Site Baskınları Çizin"],
    ["zh", "绘制自定义 Valorant 包点进攻方案"],
    ["ar", "رسم عمليات اقتحام المواقع في فالورانت"],
    ["it", "Disegna Esecuzioni sui Site di Valorant"],
    ["ru", "Рисование экзекютов на точки в Valorant"],
    ["fil", "I-draw ang Custom na Valorant Site Executes"],
    ["vi", "Vẽ sơ đồ đánh Site Valorant Tùy chỉnh"],
    ["th", "เขียนแผนการบุกไซต์ Valorant แบบกำหนดเอง"]
]);

const playbookTag6Map = new Map([
    ["en", "Manage Your Valorant Tactical Library"],
    ["de", "Verwalten Sie Ihre taktische Valorant-Bibliothek"],
    ["es", "Gestiona tu Biblioteca Táctica de Valorant"],
    ["fr", "Gérez votre Bibliothèque Tactique Valorant"],
    ["id", "Kelola Perpustakaan Taktis Valorant Anda"],
    ["ja", "Valorant 戦術ライブラリの管理"],
    ["ko", "발로란트 전술 라이브러리 관리"],
    ["pl", "Zarządzaj Swoją Biblioteką Taktyczną Valorant"],
    ["pt", "Gere a tua Biblioteca Tática de Valorant"],
    ["tr", "Valorant Taktik Kütüphanenizi Yönetin"],
    ["zh", "管理您的 Valorant 战术库"],
    ["ar", "إدارة مكتبة تكتيكات فالورانت الخاصة بك"],
    ["it", "Gestisci la tua Libreria Tattica di Valorant"],
    ["ru", "Управление вашей тактической библиотекой Valorant"],
    ["fil", "Pamahalaan ang Iyong Valorant Tactical Library"],
    ["vi", "Quản lý Thư viện Chiến thuật Valorant của bạn"],
    ["th", "จัดการคลังแผนการเล่น Valorant ของคุณ"]
]);

const playbookTag7Map = new Map([
    ["en", "Real-Time Team Strat Management"],
    ["de", "Echtzeit-Verwaltung von Team-Strategien"],
    ["es", "Gestión de Estrategias de Equipo en Tiempo Real"],
    ["fr", "Gestion de Stratégies d'Équipe en Temps Réel"],
    ["id", "Manajemen Strategi Tim Real-Time"],
    ["ja", "リアルタイムのチーム戦略管理"],
    ["ko", "실시간 팀 전략 관리"],
    ["pl", "Zarządzanie Strategiami Drużyny w Czasie Rzeczywistym"],
    ["pt", "Gestão de Estratégias de Equipa em Tempo Real"],
    ["tr", "Gerçek Zamanlı Takım Strateji Yönetimi"],
    ["zh", "实时团队战术管理"],
    ["ar", "إدارة استراتيجيات الفريق في الوقت الفعلي"],
    ["it", "Gestione delle Strategie di Squadra in Tempo Reale"],
    ["ru", "Управление командными стратегиями в реальном времени"],
    ["fil", "Real-Time na Pamamahala ng Strategy ng Team"],
    ["vi", "Quản lý Chiến thuật Đội theo Thời gian Thực"],
    ["th", "การจัดการแผนการเล่นทีมแบบเรียลไทม์"]
]);

const playbookTag8Map = new Map([
    ["en", "Export and Share Valorant Playbooks"],
    ["de", "Valorant Playbooks exportieren und teilen"],
    ["es", "Exporta y Comparte Playbooks de Valorant"],
    ["fr", "Exportez et Partagez vos Playbooks Valorant"],
    ["id", "Ekspor dan Bagikan Playbook Valorant"],
    ["ja", "Valorant プレイブックの書き出しと共有"],
    ["ko", "발로란트 플레이북 내보내기 및 공유"],
    ["pl", "Eksportuj i Udostępniaj Playbooki Valorant"],
    ["pt", "Exporta e Partilha Playbooks de Valorant"],
    ["tr", "Valorant Playbook'larını Dışa Aktarın ve Paylaşın"],
    ["zh", "导出并分享 Valorant 战术本"],
    ["ar", "تصدير ومشاركة كتيبات خطط فالورانت"],
    ["it", "Esporta e Condividi i Playbook di Valorant"],
    ["ru", "Экспорт и совместное использование плейбуков Valorant"],
    ["fil", "I-export at Ibahagi ang Valorant Playbooks"],
    ["vi", "Xuất và Chia sẻ Playbook Valorant"],
    ["th", "ส่งออกและแบ่งปันเพลย์บุ๊ก Valorant"]
]);

const playbookTag9Map = new Map([
    ["en", "Valorant IGL & Coaching Planning Tools"],
    ["de", "Planungs-Tools für Valorant IGLs & Coaches"],
    ["es", "Herramientas de Planificación para IGL y Coaches"],
    ["fr", "Outils de Planification pour IGL et Coachs Valorant"],
    ["id", "Alat Perencanaan IGL & Pelatih Valorant"],
    ["ja", "Valorant IGL・コーチ向けプランニングツール"],
    ["ko", "발로란트 IGL 및 코칭 계획 도구"],
    ["pl", "Narzędzia Planowania dla IGL i Trenerów Valorant"],
    ["pt", "Ferramentas de Planeamento para IGL e Treinadores"],
    ["tr", "Valorant IGL ve Koç Planlama Araçları"],
    ["zh", "Valorant IGL 与教练规划工具"],
    ["ar", "أدوات تخطيط قادة الفرق والمدربين في فالورانت"],
    ["it", "Strumenti di Pianificazione per IGL e Coach di Valorant"],
    ["ru", "Инструменты планирования для капитанов и тренеров Valorant"],
    ["fil", "Mga Tool sa Pagpaplano para sa Valorant IGL at Coaching"],
    ["vi", "Công cụ Lập kế hoạch cho IGL và Huấn luyện viên"],
    ["th", "เครื่องมือวางแผนสำหรับ IGL และโค้ช Valorant"]
]);

const playbookTag10Map = new Map([
    ["en", "Custom Map Overlays for Team Strats"],
    ["de", "Eigene Map-Overlays für Team-Strategien"],
    ["es", "Capas de Mapa Personalizadas para Estrategias"],
    ["fr", "Overlays de Carte Personnalisés pour les Strats d'Équipe"],
    ["id", "Overlay Peta Kustom untuk Strategi Tim"],
    ["ja", "チーム戦略用カスタムマップオーバーレイ"],
    ["ko", "팀 전략용 맞춤형 맵 오버레이"],
    ["pl", "Niestandardowe Nakładki na Mapy dla Strategii"],
    ["pt", "Sobreposições de Mapa Personalizadas para Estratégias"],
    ["tr", "Takım Stratejileri için Özel Harita Katmanları"],
    ["zh", "团队战术自定义地图叠加层"],
    ["ar", "تراكبات خرائط مخصصة لاستراتيجيات الفريق"],
    ["it", "Overlay Mappa Personalizzati per le Strategie di Squadra"],
    ["ru", "Кастомные слои карты для командных стратегий"],
    ["fil", "Custom Map Overlays para sa mga Strategy ng Team"],
    ["vi", "Lớp phủ Bản đồ Tùy chỉnh cho Chiến thuật Đội"],
    ["th", "เลเยอร์แผนที่แบบกำหนดเองสำหรับแผนการเล่นทีม"]
]);

const playbookTag11Map = new Map([
    ["en", "Pro-Level Valorant Strategy Drafting"],
    ["de", "Valorant-Strategieentwürfe auf Pro-Niveau"],
    ["es", "Bocetos de Estrategia de Valorant de Nivel Pro"],
    ["fr", "Conception de Stratégies Valorant de Niveau Pro"],
    ["id", "Penyusunan Strategi Valorant Tingkat Pro"],
    ["ja", "プロレベルの Valorant 戦略ドラフト"],
    ["ko", "프로 수준의 발로란트 전략 초안 작성"],
    ["pl", "Tworzenie Strategii Valorant na Poziomie Pro"],
    ["pt", "Elaboração de Estratégias de Valorant de Nível Pro"],
    ["tr", "Profesyonel Seviye Valorant Strateji Taslağı"],
    ["zh", "职业级 Valorant 战术起草"],
    ["ar", "صياغة استراتيجيات فالورانت بمستوى المحترفين"],
    ["it", "Bozze di Strategie Valorant di Livello Pro"],
    ["ru", "Разработка стратегий Valorant профессионального уровня"],
    ["fil", "Pro-Level na Pag-draft ng Strategy sa Valorant"],
    ["vi", "Phác thảo Chiến thuật Valorant Cấp độ Chuyên nghiệp"],
    ["th", "การร่างแผนการเล่น Valorant ระดับโปร"]
]);

const playbookTag12Map = new Map([
    ["en", "Advanced Tactical Visualization Tools"],
    ["de", "Fortgeschrittene Tools zur taktischen Visualisierung"],
    ["es", "Herramientas Avanzadas de Visualización Táctica"],
    ["fr", "Outils de Visualisation Tactique Avancés"],
    ["id", "Alat Visualisasi Taktis Tingkat Lanjut"],
    ["ja", "高度なタクティカルビジュアライゼーションツール"],
    ["ko", "고급 전술 시각화 도구"],
    ["pl", "Zaawansowane Narzędzia Wizualizacji Taktycznej"],
    ["pt", "Ferramentas Avançadas de Visualização Tática"],
    ["tr", "Gelişmiş Taktiksel Görselleştirme Araçları"],
    ["zh", "高级战术可视化工具"],
    ["ar", "أدوات التصور التكتيكي المتقدمة"],
    ["it", "Strumenti Avanzati di Visualizzazione Tattica"],
    ["ru", "Продвинутые инструменты тактической визуализации"],
    ["fil", "Advanced na Tactical Visualization Tools"],
    ["vi", "Công cụ Trực quan hóa Chiến thuật Nâng cao"],
    ["th", "เครื่องมือแสดงภาพแทคติกขั้นสูง"]
]);

const playbookTag13Map = new Map([
    ["en", "Cloud-Synced Valorant Team Playbooks"],
    ["de", "Cloud-synchronisierte Valorant Team-Playbooks"],
    ["es", "Playbooks de Equipo Sincronizados en la Nube"],
    ["fr", "Playbooks d'Équipe Valorant Synchronisés sur le Cloud"],
    ["id", "Playbook Tim Valorant Tersinkronisasi Cloud"],
    ["ja", "クラウド同期対応 Valorant チームプレイブック"],
    ["ko", "클라우드 동기화 발로란트 팀 플레이북"],
    ["pl", "Playbooki Drużynowe Synchronizowane w Chmurze"],
    ["pt", "Playbooks de Equipa Sincronizados na Nuvem"],
    ["tr", "Bulut Senkronizasyonlu Valorant Takım Playbook'ları"],
    ["zh", "云同步 Valorant 团队战术本"],
    ["ar", "كتيبات خطط فريق فالورانت المتزامنة سحابياً"],
    ["it", "Playbook di Squadra Sincronizzati in Cloud"],
    ["ru", "Облачные плейбуки для команд Valorant"],
    ["fil", "Cloud-Synced na Valorant Team Playbooks"],
    ["vi", "Playbook Đội Valorant Đồng bộ Đám mây"],
    ["th", "เพลย์บุ๊กทีม Valorant ที่ซิงค์ผ่านคลาวด์"]
]);

const playbookTag14Map = new Map([
    ["en", "Secure Team Access and Permissions"],
    ["de", "Sicherer Team-Zugriff und Berechtigungen"],
    ["es", "Acceso de Equipo Seguro y Permisos"],
    ["fr", "Accès d'Équipe Sécurisé et Permissions"],
    ["id", "Akses dan Izin Tim yang Aman"],
    ["ja", "セキュアなチームアクセスと権限管理"],
    ["ko", "보안이 강화된 팀 액세스 및 권한"],
    ["pl", "Bezpieczny Dostęp Drużynowy i Uprawnienia"],
    ["pt", "Acesso de Equipa Seguro e Permissões"],
    ["tr", "Güvenli Takım Erişimi ve İzinleri"],
    ["zh", "安全的团队访问与权限管理"],
    ["ar", "وصول آمن للفريق وصلاحيات محكمة"],
    ["it", "Accesso di Squadra Sicuro e Permessi"],
    ["ru", "Безопасный доступ и права доступа для команд"],
    ["fil", "Ligtas na Access at Permissions ng Team"],
    ["vi", "Truy cập và Phân quyền Đội nhóm Bảo mật"],
    ["th", "การเข้าถึงและสิทธิ์ของทีมที่ปลอดภัย"]
]);

const playbookTag15Map = new Map([
    ["en", "Interactive Site Defense Planning"],
    ["de", "Interaktive Planung der Site-Verteidigung"],
    ["es", "Planificación de Defensa de Sitio Interactiva"],
    ["fr", "Planification de Défense de Site Interactive"],
    ["id", "Perencanaan Pertahanan Site Interaktif"],
    ["ja", "対話型サイト防衛プランニング"],
    ["ko", "인터랙티브 사이트 수비 계획"],
    ["pl", "Interaktywne Planowanie Obrony Site'u"],
    ["pt", "Planeamento de Defesa de Site Interativo"],
    ["tr", "Etkileşimli Site Savunma Planlaması"],
    ["zh", "交互式包点防守规划"],
    ["ar", "تخطيط تفاعلي للدفاع عن المواقع"],
    ["it", "Pianificazione Difesa Site Interattiva"],
    ["ru", "Интерактивное планирование обороны точек"],
    ["fil", "Interactive na Pagpaplano ng Defense sa Site"],
    ["vi", "Lập kế hoạch Phòng thủ Site Tương tác"],
    ["th", "การวางแผนป้องกันไซต์แบบโต้ตอบ"]
]);

const playbookTag16Map = new Map([
    ["en", "Master Your Custom Team Executes"],
    ["de", "Meistern Sie Ihre eigenen Team-Executes"],
    ["es", "Domina tus Ejecuciones de Equipo Personalizadas"],
    ["fr", "Maîtrisez vos Exécutions d'Équipe Personnalisées"],
    ["id", "Kuasai Eksekusi Tim Kustom Anda"],
    ["ja", "カスタムチームエグゼキュートの習得"],
    ["ko", "맞춤형 팀 실행 전략 마스터하기"],
    ["pl", "Opanuj Własne Ataki Drużynowe"],
    ["pt", "Domina as tuas Execuções de Equipa Personalizadas"],
    ["tr", "Özel Takım Baskınlarınızda Ustalaşın"],
    ["zh", "精通您的自定义团队同步方案"],
    ["ar", "إتقان عمليات تنفيذ الفريق المخصصة"],
    ["it", "Domina le tue Esecuzioni di Squadra Personalizzate"],
    ["ru", "Мастерство кастомных командных экзекютов"],
    ["fil", "I-master ang Iyong Custom na Executes ng Team"],
    ["vi", "Làm chủ các Bài đánh Đội tùy chỉnh của bạn"],
    ["th", "ฝึกฝนการบุกทีมแบบกำหนดเองของคุณให้เชี่ยวชาญ"]
]);

const playbookTag17Map = new Map([
    ["en", "Optimize Your Tactical Playbook Workflow"],
    ["de", "Optimieren Sie Ihren taktischen Playbook-Workflow"],
    ["es", "Optimiza tu Flujo de Trabajo en el Playbook"],
    ["fr", "Optimisez le Workflow de votre Playbook Tactique"],
    ["id", "Optimalkan Alur Kerja Playbook Taktis Anda"],
    ["ja", "戦術プレイブックのワークフロー最適化"],
    ["ko", "전술 플레이북 워크플로우 최적화"],
    ["pl", "Zoptymalizuj Swój System Pracy z Playbookiem"],
    ["pt", "Optimiza o Fluxo de Trabalho do teu Playbook"],
    ["tr", "Taktik Playbook İş Akışınızı Optimize Edin"],
    ["zh", "优化您的战术本工作流程"],
    ["ar", "تحسين سير عمل كتيب الخطط التكتيكية"],
    ["it", "Ottimizza il Flusso di Lavoro del tuo Playbook"],
    ["ru", "Оптимизация рабочего процесса тактического плейбука"],
    ["fil", "I-optimize ang Workflow ng Iyong Tactical Playbook"],
    ["vi", "Tối ưu hóa Quy trình làm việc của Playbook Chiến thuật"],
    ["th", "เพิ่มประสิทธิภาพขั้นตอนการทำงานเพลย์บุ๊กแทคติกของคุณ"]
]);

const playbookTag18Map = new Map([
    ["en", "Professional Valorant Coaching Platform"],
    ["de", "Professionelle Valorant Coaching-Plattform"],
    ["es", "Plataforma Profesional de Coaching de Valorant"],
    ["fr", "Plateforme de Coaching Valorant Professionnelle"],
    ["id", "Platform Pelatihan Valorant Profesional"],
    ["ja", "プロフェッショナル Valorant コーチングプラットフォーム"],
    ["ko", "전문 발로란트 코칭 플랫폼"],
    ["pl", "Profesjonalna Platforma Trenerska Valorant"],
    ["pt", "Plataforma Profissional de Treino de Valorant"],
    ["tr", "Profesyonel Valorant Koçluk Platformu"],
    ["zh", "专业 Valorant 教练平台"],
    ["ar", "منصة تدريب فالورانت الاحترافية"],
    ["it", "Piattaforma Professionale di Coaching Valorant"],
    ["ru", "Профессиональная платформа для обучения Valorant"],
    ["fil", "Propesyonal na Valorant Coaching Platform"],
    ["vi", "Nền tảng Huấn luyện Valorant Chuyên nghiệp"],
    ["th", "แพลตฟอร์มโค้ช Valorant ระดับมือโปร"]
]);

const playbookTag19Map = new Map([
    ["en", "Integrated Team Compositions and Tactics"],
    ["de", "Integrierte Team-Comps und Taktiken"],
    ["es", "Composiciones de Equipo y Tácticas Integradas"],
    ["fr", "Compositions d'Équipe et Tactiques Intégrées"],
    ["id", "Komposisi dan Taktik Tim yang Terintegrasi"],
    ["ja", "統合されたチーム編成と戦術"],
    ["ko", "통합된 팀 조합 및 전술"],
    ["pl", "Zintegrowane Kompozycje i Taktyki Drużynowe"],
    ["pt", "Composições de Equipa e Táticas Integradas"],
    ["tr", "Entegre Takım Kompozisyonları ve Taktikleri"],
    ["zh", "集成的阵容组合与战术规划"],
    ["ar", "تكوينات الفريق وتكتيكاته المتكاملة"],
    ["it", "Composizioni Squadra e Tattiche Integrate"],
    ["ru", "Интегрированные составы команд и тактики"],
    ["fil", "Integrated na Team Compositions at Tactics"],
    ["vi", "Tổ chức Đội hình và Chiến thuật Tích hợp"],
    ["th", "การจัดทีมและแทคติกที่ผสมผสานกันอย่างลงตัว"]
]);

const playbookTagMaps = [playbookTag1Map, playbookTag2Map, playbookTag3Map, playbookTag4Map, playbookTag5Map, playbookTag6Map, playbookTag7Map, playbookTag8Map, playbookTag9Map, playbookTag10Map, playbookTag11Map, playbookTag12Map, playbookTag13Map, playbookTag14Map, playbookTag15Map, playbookTag16Map, playbookTag17Map, playbookTag18Map, playbookTag19Map];

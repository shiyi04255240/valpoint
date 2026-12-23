const affiliateTitleMap = new Map([
    ["en", "ValoPlant Affiliate Program | Join Our Partner Network"],
    ["de", "ValoPlant Affiliate-Programm | Werden Sie Partner"],
    ["es", "Programa de Afiliados de ValoPlant | Únete a nosotros"],
    ["fr", "Programme d'Affiliation ValoPlant | Devenez Partenaire"],
    ["id", "Program Afiliasi ValoPlant | Gabung Jaringan Mitra"],
    ["ja", "ValoPlant アフィリエイトプログラム | パートナーになる"],
    ["ko", "발로란트 어필리에이트 프로그램 | 파트너 네트워크 가입"],
    ["pl", "Program Partnerski ValoPlant | Dołącz do nas"],
    ["pt", "Programa de Afiliados ValoPlant | Junte-se à nossa rede"],
    ["tr", "ValoPlant Ortaklık Programı | İş Ortağımız Olun"],
    ["zh", "ValoPlant 联盟营销计划 | 加入我们的合作伙伴网络"],
    ["ar", "برنامج فالورانت للتسويق بالعمولة | انضم إلى شبكة شركائنا"],
    ["it", "Programma di Affiliazione ValoPlant | Diventa Partner"],
    ["ru", "Партнерская программа ValoPlant | Стать партнером"],
    ["fil", "ValoPlant Affiliate Program | Sumali sa Aming Partner Network"],
    ["vi", "Chương trình Tiếp thị Liên kết ValoPlant | Tham gia Mạng lưới"],
    ["th", "โปรแกรมพันธมิตร ValoPlant | เข้าร่วมเครือข่ายพาร์ทเนอร์"],
]);

const affiliateDescriptionMap = new Map([
    ["en", "Join the ValoPlant Affiliate Program. Partner with the leading Valorant strategy tool, earn rewards, and grow your community with our creator network."],
    ["de", "Werden Sie Teil des ValoPlant Affiliate-Programms. Partnern Sie mit dem führenden Valorant-Strategie-Tool und verdienen Sie Belohnungen."],
    ["es", "Únete al programa de afiliados de ValoPlant. Colabora con la herramienta líder de estrategias de Valorant y obtén recompensas por tu contenido."],
    ["fr", "Rejoignez le programme d'affiliation ValoPlant. Devenez partenaire de l'outil de stratégie leader sur Valorant et gagnez des récompenses."],
    ["id", "Bergabunglah dengan Program Afiliasi ValoPlant. Bermitralah dengan alat strategi Valorant terkemuka dan dapatkan hadiah menarik."],
    ["ja", "ValoPlantアフィリエイトプログラムに参加しましょう。業界をリードする戦術ツールと提携し、特典を獲得してコミュニティを成長させましょう。"],
    ["ko", "발로플랜트 어필리에이트 프로그램에 참여하세요. 선도적인 발로란트 전략 도구와 파트너가 되어 보상을 받고 커뮤니티를 성장시키세요."],
    ["pl", "Dołącz do programu partnerskiego ValoPlant. Współpracuj z wiodącym narzędziem do strategii Valorant i zdobywaj nagrody dla twórców."],
    ["pt", "Junte-se ao Programa de Afiliados ValoPlant. Seja parceiro da ferramenta líder de estratégias de Valorant e ganhe recompensas exclusivas."],
    ["tr", "ValoPlant Ortaklık Programına katılın. Önde gelen Valorant strateji aracıyla ortak olun, ödüller kazanın ve topluluğunuzu büyütün."],
    ["zh", "加入 ValoPlant 联盟营销计划。与领先的 Valorant 战术工具合作，赢取奖励并与我们的创作者网络共同成长。"],
    ["ar", "انضم إلى برنامج فالورانت للتسويق بالعمولة. كن شريكاً لأداة الاستراتيجيات الرائدة، واحصل على مكافآت ونمِّ مجتمعك معنا."],
    ["it", "Unisciti al programma di affiliazione ValoPlant. Diventa partner del miglior strumento di strategia per Valorant e ottieni premi per i creatori."],
    ["ru", "Присоединяйтесь к партнерской программе ValoPlant. Сотрудничайте с ведущим тактическим инструментом Valorant и получайте вознаграждения."],
    ["fil", "Sumali sa ValoPlant Affiliate Program. Makipag-partner sa nangungunang tool sa istratehiya ng Valorant at makakuha ng mga reward."],
    ["vi", "Tham gia Chương trình Tiếp thị Liên kết ValoPlant. Hợp tác với công cụ chiến thuật Valorant hàng đầu và nhận phần thưởng dành cho người sáng tạo."],
    ["th", "เข้าร่วมโปรแกรมพันธมิตร ValoPlant ร่วมเป็นพาร์ทเนอร์กับเครื่องมือวางแผนกลยุทธ์ Valorant ชั้นนำ รับรางวัล และขยายชุมชนของคุณไปกับเรา"]
]);

const affiliateKeywordsMap = new Map([
    ["en", "valorant affiliate program, valoplant partner, gaming creator rewards, valorant sponsorship, gaming affiliate network, partner with valoplant"],
    ["de", "valorant affiliate programm, valoplant partner, gaming creator belohnungen, valorant sponsorship, gaming partner-netzwerk"],
    ["es", "programa de afiliados valorant, socio de valoplant, recompensas para creadores, patrocinio de valorant, red de afiliados gaming"],
    ["fr", "programme d'affiliation valorant, partenaire valoplant, récompenses créateurs, sponsoring valorant, réseau d'affiliation gaming"],
    ["id", "program afiliasi valorant, mitra valoplant, hadiah kreator game, sponsor valorant, jaringan afiliasi gaming"],
    ["ja", "valorant アフィリエイト, valoplant パートナー, クリエイター特典, ゲーミングスポンサーシップ, アフィリエイトネットワーク"],
    ["ko", "발로란트 어필리에이트, 발로플랜트 파트너, 크리에이터 보상, 발로란트 스폰서십, 게이밍 제휴 네트워크"],
    ["pl", "program partnerski valorant, partner valoplant, nagrody dla twórców, sponsoring valorant, sieć partnerska gaming"],
    ["pt", "programa de afiliados valorant, parceiro valoplant, recompensas para criadores, patrocínio valorant, rede de afiliados gaming"],
    ["tr", "valorant ortaklık programı, valoplant ortağı, yayıncı ödülleri, valorant sponsorluk, oyun ortaklık ağı"],
    ["zh", "valorant 联盟计划, valoplant 合作伙伴, 创作者奖励, valorant 赞助, 游戏联盟网络"],
    ["ar", "برنامج تسويق بالعمولة فالورانت، شريك فالوبلانت، مكافآت صناع المحتوى، رعاية فالورانت، شبكة شركاء الألعاب"],
    ["it", "programma affiliazione valorant, partner valoplant, premi per creator, sponsorizzazione valorant, network affiliazione gaming"],
    ["ru", "партнерская программа valorant, партнер valoplant, награды для создателей контента, спонсорство valorant, партнерская сеть"],
    ["fil", "valorant affiliate program, valoplant partner, gaming creator rewards, valorant sponsorship, affiliate network sa gaming"],
    ["vi", "chương trình liên kết valorant, đối tác valoplant, phần thưởng người sáng tạo, tài trợ valorant, mạng lưới tiếp thị liên kết"],
    ["th", "โปรแกรมพันธมิตร valorant, พาร์ทเนอร์ valoplant, รางวัลสำหรับครีเอเตอร์, สปอนเซอร์ valorant, เครือข่ายพันธมิตรเกม"]
]);

const affiliateTag1Map = new Map([
    ["en", "Join the Official ValoPlant Affiliate Program"],
    ["de", "Tritt dem offiziellen ValoPlant Affiliate-Programm bei"],
    ["es", "Únete al Programa de Afiliados Oficial de ValoPlant"],
    ["fr", "Rejoignez le Programme d'Affiliation Officiel ValoPlant"],
    ["id", "Bergabunglah dengan Program Afiliasi Resmi ValoPlant"],
    ["ja", "ValoPlant 公式アフィリエイトプログラムに参加"],
    ["ko", "공식 발로플랜트 어필리에이트 프로그램 가입"],
    ["pl", "Dołącz do Oficjalnego Programu Partnerskiego ValoPlant"],
    ["pt", "Junte-se ao Programa de Afiliados Oficial do ValoPlant"],
    ["tr", "Resmi ValoPlant Ortaklık Programına Katılın"],
    ["zh", "加入 ValoPlant 官方联盟营销计划"],
    ["ar", "انضم إلى برنامج فالوبلانت الرسمي للتسويق بالعمولة"],
    ["it", "Unisciti al Programma di Affiliazione Ufficiale ValoPlant"],
    ["ru", "Присоединяйтесь к официальной партнерской программе ValoPlant"],
    ["fil", "Sumali sa Opisyal na ValoPlant Affiliate Program"],
    ["vi", "Tham gia Chương trình Tiếp thị Liên kết Chính thức của ValoPlant"],
    ["th", "เข้าร่วมโปรแกรมพันธมิตรอย่างเป็นทางการของ ValoPlant"]
]);

const affiliateTag2Map = new Map([
    ["en", "Earn Rewards as a ValoPlant Content Creator"],
    ["de", "Verdiene Belohnungen als ValoPlant Content Creator"],
    ["es", "Gana Recompensas como Creador de Contenido de ValoPlant"],
    ["fr", "Gagnez des Récompenses en tant que Créateur ValoPlant"],
    ["id", "Dapatkan Hadiah sebagai Kreator Konten ValoPlant"],
    ["ja", "ValoPlant コンテンツクリエイターとして特典を獲得"],
    ["ko", "발로플랜트 콘텐츠 크리에이터가 되어 보상을 받으세요"],
    ["pl", "Zarabiaj Nagrody jako Twórca Treści ValoPlant"],
    ["pt", "Ganha Recompensas como Criador de Conteúdo do ValoPlant"],
    ["tr", "ValoPlant İçerik Üreticisi Olarak Ödüller Kazanın"],
    ["zh", "作为 ValoPlant 内容创作者赢取奖励"],
    ["ar", "احصل على مكافآت بصفتك صانع محتوى في فالوبلانت"],
    ["it", "Ottieni Premi come Creator di Contenuti ValoPlant"],
    ["ru", "Получайте вознаграждения как создатель контента ValoPlant"],
    ["fil", "Makakuha ng Rewards bilang ValoPlant Content Creator"],
    ["vi", "Nhận phần thưởng với tư cách là Người sáng tạo Nội dung ValoPlant"],
    ["th", "รับรางวัลในฐานะคอนเทนต์ครีเอเตอร์ของ ValoPlant"]
]);

const affiliateTag3Map = new Map([
    ["en", "Exclusive Benefits for ValoPlant Partners"],
    ["de", "Exklusive Vorteile für ValoPlant Partner"],
    ["es", "Beneficios Exclusivos para Socios de ValoPlant"],
    ["fr", "Avantages Exclusifs pour les Partenaires ValoPlant"],
    ["id", "Keuntungan Eksklusif bagi Mitra ValoPlant"],
    ["ja", "ValoPlant パートナー限定の特典"],
    ["ko", "발로플랜트 파트너를 위한 독점 혜택"],
    ["pl", "Ekskluzywne Korzyści dla Partnerów ValoPlant"],
    ["pt", "Benefícios Exclusivos para Parceiros do ValoPlant"],
    ["tr", "ValoPlant Ortakları İçin Özel Avantajlar"],
    ["zh", "ValoPlant 合作伙伴专属福利"],
    ["ar", "مزايا حصرية لشركاء فالوبلانت"],
    ["it", "Vantaggi Esclusivi per i Partner ValoPlant"],
    ["ru", "Эксклюзивные преимущества для партнеров ValoPlant"],
    ["fil", "Esklusibong Benepisyo para sa ValoPlant Partners"],
    ["vi", "Lợi ích Độc quyền dành cho Đối tác ValoPlant"],
    ["th", "สิทธิประโยชน์พิเศษสำหรับพาร์ทเนอร์ ValoPlant"]
]);

const affiliateTag4Map = new Map([
    ["en", "Partner with the #1 Valorant Strategy Tool"],
    ["de", "Partner der Nummer 1 Valorant Strategie-Software"],
    ["es", "Colabora con la Herramienta de Estrategia #1 de Valorant"],
    ["fr", "Devenez Partenaire de l'Outil de Stratégie #1 sur Valorant"],
    ["id", "Bermitralah dengan Alat Strategi Valorant No. 1"],
    ["ja", "No.1 の Valorant 戦略ツールと提携"],
    ["ko", "1위 발로란트 전략 도구와 파트너십을 맺으세요"],
    ["pl", "Zostań Partnerem Najlepszego Narzędzia do Strategii Valorant"],
    ["pt", "Seja Parceiro da Ferramenta de Estratégia #1 de Valorant"],
    ["tr", "1 Numaralı Valorant Strateji Aracıyla Ortak Olun"],
    ["zh", "与排名第一的 Valorant 战术工具合作"],
    ["ar", "كن شريكاً لأداة استراتيجيات فالورانت الأولى"],
    ["it", "Collabora con il Miglior Strumento di Strategia per Valorant"],
    ["ru", "Станьте партнером лучшего сервиса тактик Valorant"],
    ["fil", "Makipag-partner sa #1 Valorant Strategy Tool"],
    ["vi", "Hợp tác với Công cụ Chiến thuật Valorant số 1"],
    ["th", "ร่วมเป็นพาร์ทเนอร์กับเครื่องมือวางแผนกลยุทธ์ Valorant อันดับ 1"]
]);

const affiliateTag5Map = new Map([
    ["en", "Grow Your Valorant Community with Us"],
    ["de", "Lass deine Valorant Community mit uns wachsen"],
    ["es", "Haz Crecer tu Comunidad de Valorant con Nosotros"],
    ["fr", "Développez votre Communauté Valorant avec Nous"],
    ["id", "Kembangkan Komunitas Valorant Anda Bersama Kami"],
    ["ja", "私たちと一緒に Valorant コミュニティを広げましょう"],
    ["ko", "우리와 함께 발로란트 커뮤니티를 성장시키세요"],
    ["pl", "Rozwijaj swoją Społeczność Valorant z Nami"],
    ["pt", "Cresce a tua Comunidade de Valorant Connosco"],
    ["tr", "Valorant Topluluğunuzu Bizimle Büyütün"],
    ["zh", "与我们一起发展您的 Valorant 社区"],
    ["ar", "نمِّ مجتمع فالورانت الخاص بك معنا"],
    ["it", "Fai Crescere la tua Community di Valorant con Noi"],
    ["ru", "Развивайте свое сообщество Valorant вместе с нами"],
    ["fil", "Palaguin ang Iyong Valorant Community Kasama Kami"],
    ["vi", "Phát triển Cộng đồng Valorant của bạn cùng Chúng tôi"],
    ["th", "ขยายชุมชน Valorant ของคุณไปพร้อมกับเรา"]
]);

const affiliateTag6Map = new Map([
    ["en", "Monetize Your Valorant Content Today"],
    ["de", "Monetarisieren Sie noch heute Ihren Valorant-Content"],
    ["es", "Monetiza tu Contenido de Valorant Hoy Mismo"],
    ["fr", "Monétisez votre Contenu Valorant dès Aujourd'hui"],
    ["id", "Monetisasi Konten Valorant Anda Hari Ini"],
    ["ja", "Valorant コンテンツを今すぐ収益化"],
    ["ko", "지금 바로 발로란트 콘텐츠로 수익을 창출하세요"],
    ["pl", "Zacznij Zarabiać na Swoich Treściach z Valorant"],
    ["pt", "Monetiza o teu Conteúdo de Valorant Hoje"],
    ["tr", "Valorant İçeriğinizden Bugün Para Kazanın"],
    ["zh", "立即让您的 Valorant 内容变现"],
    ["ar", "ابدأ بتحقيق الربح من محتوى فالورانت الخاص بك اليوم"],
    ["it", "Monetizza i tuoi Contenuti Valorant Oggi Stesso"],
    ["ru", "Начните монетизировать свой контент по Valorant сегодня"],
    ["fil", "I-monetize ang Iyong Valorant Content Ngayon"],
    ["vi", "Kiếm tiền từ Nội dung Valorant của bạn Ngay hôm nay"],
    ["th", "สร้างรายได้จากคอนเทนต์ Valorant ของคุณวันนี้"]
]);

const affiliateTag7Map = new Map([
    ["en", "Custom Referral Links and Dashboards"],
    ["de", "Eigene Referral-Links und Dashboards"],
    ["es", "Enlaces de Referido Personalizados y Paneles"],
    ["fr", "Liens de Parrainage Personnalisés et Tableaux de Bord"],
    ["id", "Tautan Referal Kustom dan Dashboard"],
    ["ja", "カスタム紹介リンクとダッシュボード"],
    ["ko", "맞춤형 추천 링크 및 대시보드"],
    ["pl", "Niestandardowe Linki Polecające i Panele"],
    ["pt", "Links de Referência Personalizados e Painéis"],
    ["tr", "Özel Referans Bağlantıları ve Paneller"],
    ["zh", "自定义推广链接与仪表盘"],
    ["ar", "روابط إحالة مخصصة ولوحات تحكم"],
    ["it", "Link di Riferimento Personalizzati e Dashboard"],
    ["ru", "Персональные реферальные ссылки и панели управления"],
    ["fil", "Custom Referral Links at Dashboards"],
    ["vi", "Liên kết Giới thiệu Tùy chỉnh và Bảng điều khiển"],
    ["th", "ลิงก์แนะนำแบบกำหนดเองและแดชบอร์ด"]
]);

const affiliateTag8Map = new Map([
    ["en", "Early Access to New ValoPlant Features"],
    ["de", "Frühzeitiger Zugriff auf neue ValoPlant-Funktionen"],
    ["es", "Acceso Anticipado a Nuevas Funciones de ValoPlant"],
    ["fr", "Accès Anticipé aux Nouvelles Fonctions ValoPlant"],
    ["id", "Akses Awal ke Fitur-Fitur Baru ValoPlant"],
    ["ja", "ValoPlant の新機能への早期アクセス"],
    ["ko", "발로플랜트 신규 기능 우선 체험 권한"],
    ["pl", "Wczesny Dostęp do Nowych Funkcji ValoPlant"],
    ["pt", "Acesso Antecipado a Novas Funcionalidades do ValoPlant"],
    ["tr", "Yeni ValoPlant Özelliklerine Erken Erişim"],
    ["zh", "优先体验 ValoPlant 新功能"],
    ["ar", "وصول مبكر لميزات فالوبلانت الجديدة"],
    ["it", "Accesso Anticipato alle Nuove Funzioni ValoPlant"],
    ["ru", "Ранний доступ к новым функциям ValoPlant"],
    ["fil", "Early Access sa mga Bagong Feature ng ValoPlant"],
    ["vi", "Trải nghiệm sớm các Tính năng mới của ValoPlant"],
    ["th", "สิทธิ์เข้าถึงฟีเจอร์ใหม่ของ ValoPlant ก่อนใคร"]
]);

const affiliateTag9Map = new Map([
    ["en", "Professional Support for Our Partners"],
    ["de", "Professioneller Support für unsere Partner"],
    ["es", "Soporte Profesional para Nuestros Socios"],
    ["fr", "Support Professionnel pour nos Partenaires"],
    ["id", "Dukungan Profesional bagi Mitra Kami"],
    ["ja", "パートナー向けのプロフェッショナルサポート"],
    ["ko", "파트너를 위한 전문 지원 서비스"],
    ["pl", "Profesjonalne Wsparcie dla Naszych Partnerów"],
    ["pt", "Suporte Profissional para os Nossos Parceiros"],
    ["tr", "Ortaklarımız İçin Profesyonel Destek"],
    ["zh", "为我们的合作伙伴提供专业支持"],
    ["ar", "دعم احترافي لشركائنا"],
    ["it", "Supporto Professionale per i Nostri Partner"],
    ["ru", "Профессиональная поддержка для наших партнеров"],
    ["fil", "Propesyonal na Support para sa Aming Partners"],
    ["vi", "Hỗ trợ Chuyên nghiệp dành cho Đối tác"],
    ["th", "การสนับสนุนระดับมืออาชีพสำหรับพาร์ทเนอร์ของเรา"]
]);

const affiliateTag10Map = new Map([
    ["en", "Creator Networking and Collaboration"],
    ["de", "Networking und Zusammenarbeit für Creator"],
    ["es", "Networking y Colaboración entre Creadores"],
    ["fr", "Réseautage et Collaboration entre Créateurs"],
    ["id", "Jejaring dan Kolaborasi Kreator"],
    ["ja", "クリエイター同士のネットワークとコラボレーション"],
    ["ko", "크리에이터 네트워킹 및 협업"],
    ["pl", "Networking i Współpraca Twórców"],
    ["pt", "Networking e Colaboração de Criadores"],
    ["tr", "İçerik Üreticileri İçin Ağ Kurma ve İşbirliği"],
    ["zh", "创作者网络与合作机会"],
    ["ar", "التواصل والتعاون بين صناع المحتوى"],
    ["it", "Networking e Collaborazione per Creator"],
    ["ru", "Нетворкинг и сотрудничество между авторами"],
    ["fil", "Creator Networking at Collaboration"],
    ["vi", "Mạng lưới và Hợp tác giữa những Người sáng tạo"],
    ["th", "การสร้างเครือข่ายและการทำงานร่วมกันของครีเอเตอร์"]
]);

const affiliateTag11Map = new Map([
    ["en", "Promote ValoPlant on YouTube and Twitch"],
    ["de", "Bewerbe ValoPlant auf YouTube und Twitch"],
    ["es", "Promociona ValoPlant en YouTube y Twitch"],
    ["fr", "Promouvez ValoPlant sur YouTube et Twitch"],
    ["id", "Promosikan ValoPlant di YouTube dan Twitch"],
    ["ja", "YouTube や Twitch で ValoPlant を紹介"],
    ["ko", "유튜브 및 트위치에서 발로플랜트를 홍보하세요"],
    ["pl", "Promuj ValoPlant na YouTube i Twitchu"],
    ["pt", "Promove o ValoPlant no YouTube e Twitch"],
    ["tr", "ValoPlant'ı YouTube ve Twitch'te Tanıtın"],
    ["zh", "在 YouTube 和 Twitch 上推广 ValoPlant"],
    ["ar", "روج لفالوبلانت على يوتيوب وتويتش"],
    ["it", "Promuovi ValoPlant su YouTube e Twitch"],
    ["ru", "Продвигайте ValoPlant на YouTube и Twitch"],
    ["fil", "I-promote ang ValoPlant sa YouTube at Twitch"],
    ["vi", "Quảng bá ValoPlant trên YouTube và Twitch"],
    ["th", "โปรโมต ValoPlant บน YouTube และ Twitch"]
]);

const affiliateTag12Map = new Map([
    ["en", "High Conversion Rates for Strategy Tools"],
    ["de", "Hohe Conversion-Rates für Strategie-Tools"],
    ["es", "Altas Tasas de Conversión en Herramientas Tácticas"],
    ["fr", "Taux de Conversion Élevés pour les Outils Tactiques"],
    ["id", "Tingkat Konversi Tinggi untuk Alat Strategi"],
    ["ja", "戦略ツールとしての高い成約率"],
    ["ko", "전략 도구 분야의 높은 전환율"],
    ["pl", "Wysokie Współczynniki Konwersji Narzędzi Strategicznych"],
    ["pt", "Altas Taxas de Conversão para Ferramentas de Estratégia"],
    ["tr", "Strateji Araçları İçin Yüksek Dönüşüm Oranları"],
    ["zh", "战术工具类产品的高转化率"],
    ["ar", "نسب تحويل عالية لأدوات الاستراتيجية"],
    ["it", "Alti Tassi di Conversione per gli Strumenti Tattici"],
    ["ru", "Высокая конверсия для тактических инструментов"],
    ["fil", "High Conversion Rates para sa Strategy Tools"],
    ["vi", "Tỷ lệ Chuyển đổi Cao cho các Công cụ Chiến thuật"],
    ["th", "อัตราการเปลี่ยนเป็นลูกค้าที่สูงสำหรับเครื่องมือวางแผน"]
]);

const affiliateTag13Map = new Map([
    ["en", "ValoPlant Partner Badge and Verification"],
    ["de", "ValoPlant Partner-Badge und Verifizierung"],
    ["es", "Insignia de Socio y Verificación de ValoPlant"],
    ["fr", "Badge Partenaire et Vérification ValoPlant"],
    ["id", "Lencana dan Verifikasi Mitra ValoPlant"],
    ["ja", "ValoPlant パートナーバッジと認証"],
    ["ko", "발로플랜트 파트너 배지 및 인증"],
    ["pl", "Odznaka Partnera ValoPlant i Weryfikacja"],
    ["pt", "Crachá de Parceiro e Verificação do ValoPlant"],
    ["tr", "ValoPlant Ortak Rozeti ve Doğrulaması"],
    ["zh", "ValoPlant 合作伙伴徽章与认证"],
    ["ar", "شارة شريك فالوبلانت والتحقق"],
    ["it", "Badge Partner e Verifica ValoPlant"],
    ["ru", "Значок партнера и верификация ValoPlant"],
    ["fil", "ValoPlant Partner Badge at Verification"],
    ["vi", "Huy hiệu Đối tác và Xác minh ValoPlant"],
    ["th", "ตราสัญลักษณ์พาร์ทเนอร์ ValoPlant และการยืนยันตัวตน"]
]);

const affiliateTag14Map = new Map([
    ["en", "Transparent Commission and Payment Tracking"],
    ["de", "Transparente Provisionen und Zahlungsverfolgung"],
    ["es", "Comisiones Transparentes y Seguimiento de Pagos"],
    ["fr", "Commissions Transparentes et Suivi des Paiements"],
    ["id", "Komisi Transparan dan Pelacakan Pembayaran"],
    ["ja", "透明性の高い報酬と支払い追跡"],
    ["ko", "투명한 수수료 및 결제 추적"],
    ["pl", "Przejrzyste Prowizje i Śledzenie Płatności"],
    ["pt", "Comissões Transparentes e Acompanhamento de Pagamentos"],
    ["tr", "Şeffaf Komisyon ve Ödeme Takibi"],
    ["zh", "透明的佣金与款项追踪"],
    ["ar", "عمولات شفافة وتتبع للمدفوعات"],
    ["it", "Commissioni Trasparenti e Tracciamento Pagamenti"],
    ["ru", "Прозрачные комиссии и отслеживание выплат"],
    ["fil", "Transparent na Commission at Payment Tracking"],
    ["vi", "Hoa hồng Minh bạch và Theo dõi Thanh toán"],
    ["th", "ค่าคอมมิชชั่นที่โปร่งใสและการติดตามการชำระเงิน"]
]);

const affiliateTag15Map = new Map([
    ["en", "Access to Exclusive Marketing Assets"],
    ["de", "Zugriff auf exklusive Marketing-Materialien"],
    ["es", "Acceso a Recursos de Marketing Exclusivos"],
    ["fr", "Accès à des Ressources Marketing Exclusives"],
    ["id", "Akses ke Aset Pemasaran Eksklusif"],
    ["ja", "限定マーケティング素材へのアクセス"],
    ["ko", "독점 마케팅 자산 이용 권한"],
    ["pl", "Dostęp do Ekskluzywnych Materiałów Marketingowych"],
    ["pt", "Acesso a Recursos de Marketing Exclusivos"],
    ["tr", "Özel Pazarlama Materyallerine Erişim"],
    ["zh", "获取专属营销素材"],
    ["ar", "الوصول إلى أصول تسويقية حصرية"],
    ["it", "Accesso a Materiali di Marketing Esclusivi"],
    ["ru", "Доступ к эксклюзивным маркетинговым материалам"],
    ["fil", "Access sa Eksklusibong Marketing Assets"],
    ["vi", "Truy cập vào Tài sản Tiếp thị Độc quyền"],
    ["th", "สิทธิ์เข้าถึงสื่อการตลาดพิเศษ"]
]);

const affiliateTag16Map = new Map([
    ["en", "ValoPlant Ambassador Program Opportunities"],
    ["de", "Möglichkeiten im ValoPlant Ambassador-Programm"],
    ["es", "Oportunidades en el Programa de Embajadores"],
    ["fr", "Opportunités du Programme d'Ambassadeur ValoPlant"],
    ["id", "Peluang Program Duta (Ambassador) ValoPlant"],
    ["ja", "ValoPlant アンバサダープログラムの機会"],
    ["ko", "발로플랜트 앰배서더 프로그램 기회"],
    ["pl", "Możliwości w Programie Ambasadorskim ValoPlant"],
    ["pt", "Oportunidades no Programa de Embaixadores do ValoPlant"],
    ["tr", "ValoPlant Elçilik Programı Fırsatları"],
    ["zh", "ValoPlant 大使计划机会"],
    ["ar", "فرص برنامج سفراء فالوبلانت"],
    ["it", "Opportunità del Programma Ambassador ValoPlant"],
    ["ru", "Возможности программы амбассадоров ValoPlant"],
    ["fil", "ValoPlant Ambassador Program Opportunities"],
    ["vi", "Cơ hội trong Chương trình Đại sứ ValoPlant"],
    ["th", "โอกาสในโปรแกรมแอมบาสเดอร์ของ ValoPlant"]
]);

const affiliateTag17Map = new Map([
    ["en", "Build Your Personal Brand with ValoPlant"],
    ["de", "Baue deine persönliche Marke mit ValoPlant auf"],
    ["es", "Construye tu Marca Personal con ValoPlant"],
    ["fr", "Développez votre Marque Personnelle avec ValoPlant"],
    ["id", "Bangun Personal Branding Anda dengan ValoPlant"],
    ["ja", "ValoPlant でパーソナルブランドを構築"],
    ["ko", "발로플랜트와 함께 퍼스널 브랜드를 구축하세요"],
    ["pl", "Buduj swoją Markę Osobistą z ValoPlant"],
    ["pt", "Constrói a tua Marca Pessoal com o ValoPlant"],
    ["tr", "ValoPlant ile Kişisel Markanızı Oluşturun"],
    ["zh", "通过 ValoPlant 打造您的个人品牌"],
    ["ar", "ابنِ علامتك التجارية الشخصية مع فالوبلانت"],
    ["it", "Costruisci il tuo Personal Brand con ValoPlant"],
    ["ru", "Создайте свой личный бренд вместе с ValoPlant"],
    ["fil", "Bumuo ng Iyong Personal Brand Kasama ang ValoPlant"],
    ["vi", "Xây dựng Thương hiệu Cá nhân cùng ValoPlant"],
    ["th", "สร้างแบรนด์ส่วนตัวของคุณไปกับ ValoPlant"]
]);

const affiliateTag18Map = new Map([
    ["en", "Scale Your Influence in the Valorant Scene"],
    ["de", "Erweitere deinen Einfluss in der Valorant-Szene"],
    ["es", "Escala tu Influencia en la Escena de Valorant"],
    ["fr", "Augmentez votre Influence sur la Scène Valorant"],
    ["id", "Tingkatkan Pengaruh Anda di Kancah Valorant"],
    ["ja", "Valorant シーンでの影響力を拡大"],
    ["ko", "발로란트 씬에서 영향력을 확대하세요"],
    ["pl", "Zwiększ swoje Wpływy na Scenie Valorant"],
    ["pt", "Aumenta a tua Influência na Cena do Valorant"],
    ["tr", "Valorant Sahnesindeki Etkinizi Artırın"],
    ["zh", "提升您在 Valorant 圈内的影响力"],
    ["ar", "وسع نطاق تأثيرك في مجتمع فالورانت"],
    ["it", "Aumenta la tua Influenza nella Scena di Valorant"],
    ["ru", "Масштабируйте свое влияние в сообществе Valorant"],
    ["fil", "Palawakin ang Iyong Influence sa Valorant Scene"],
    ["vi", "Mở rộng Tầm ảnh hưởng trong Cộng đồng Valorant"],
    ["th", "ขยายอิทธิพลของคุณในวงการ Valorant"]
]);

const affiliateTag19Map = new Map([
    ["en", "Innovative Tools for Valorant Community Leaders"],
    ["de", "Innovative Tools für Valorant Community-Leader"],
    ["es", "Herramientas Innovadoras para Líderes de Comunidad"],
    ["fr", "Outils Innovants pour les Leaders de Communauté"],
    ["id", "Alat Inovatif bagi Pemimpin Komunitas Valorant"],
    ["ja", "Valorant コミュニティリーダー向け革新的ツール"],
    ["ko", "발로란트 커뮤니티 리더를 위한 혁신적 도구"],
    ["pl", "Innowacyjne Narzędzia dla Liderów Społeczności"],
    ["pt", "Ferramentas Inovadoras para Líderes de Comunidade"],
    ["tr", "Valorant Topluluk Liderleri İçin Yenilikçi Araçlar"],
    ["zh", "面向 Valorant 社区领袖的创新工具"],
    ["ar", "أدوات مبتكرة لقادة مجتمع فالورانت"],
    ["it", "Strumenti Innovativi per i Leader della Community"],
    ["ru", "Инновационные инструменты для лидеров сообществ"],
    ["fil", "Innovative Tools para sa mga Valorant Community Leaders"],
    ["vi", "Công cụ Đột phá dành cho Thủ lĩnh Cộng đồng Valorant"],
    ["th", "เครื่องมือนวัตกรรมสำหรับผู้นำชุมชน Valorant"]
]);

const affiliateTagMaps = [affiliateTag1Map, affiliateTag2Map, affiliateTag3Map, affiliateTag4Map, affiliateTag5Map, affiliateTag6Map, affiliateTag7Map, affiliateTag8Map, affiliateTag9Map, affiliateTag10Map, affiliateTag11Map, affiliateTag12Map, affiliateTag13Map, affiliateTag14Map, affiliateTag15Map, affiliateTag16Map, affiliateTag17Map, affiliateTag18Map, affiliateTag19Map];

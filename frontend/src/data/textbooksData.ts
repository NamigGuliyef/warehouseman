export interface TextbookTopic {
  id: string
  title: string
  readTime: string
  summary: string
  content: string
  keyPoints: string[]
}

export interface TextbookModule {
  id: string
  moduleNumber: number
  title: string
  duration: string
  quizId: string
  testCount: number
  topics: TextbookTopic[]
}

export interface TextbookCourse {
  id: string
  code: string
  category: string
  title: string
  subtitle: string
  instructor: string
  level: string
  totalReadTime: string
  image: string
  rating: string
  learnersCount: string
  whatYouWillLearn: string[]
  modules: TextbookModule[]
}

export const COMPLETED_TOPICS_STORAGE_KEY = "wm_completed_topics_v1"

export const TEXTBOOKS_COURSES: TextbookCourse[] = [
  {
    id: "anbar-idareetmesi",
    code: "DƏRSLİK 01",
    category: "Anbarların İdarə Olunması",
    title: "Anbarların İdarə Olunması",
    subtitle:
      "WMS memarlığı, adresli saxlama, FIFO/FEFO qaydaları, EOQ riyazi modelləri və inventarizasiya",
    instructor: "warehouseman.az Tədris Heyəti",
    level: "Fundamental • 2 Modul",
    totalReadTime: "65 dəq",
    image: "/assets/textbooks/warehouse-management.jpg",
    rating: "4.9",
    learnersCount: "342",
    whatYouWillLearn: [
      "WMS və 1C ERP sistemlərinin iş prinsipini və Zona-Koridor-Stelaj-Hücrə ünvanlamasını qurmaq",
      "ASN bildirişi və kor qəbul (Blind Receiving) protokolları ilə mal qəbulu aparmaq",
      "FIFO, LIFO və FEFO prinsipləri ilə yığım və Dövri Sayım (Cycle Count) icra etmək",
      "EOQ, Safety Stock, Reorder Point (ROP) və ABC/XYZ matrisi ilə ehtiyatları optimallaşdırmaq",
    ],
    modules: [
      {
        id: "anbar-mod-1",
        moduleNumber: 1,
        title: "Modul 1: WMS Əməliyyatları, Qəbul və İnventarizasiya",
        duration: "35 dəq",
        quizId: "quiz-weekly",
        testCount: 6,
        topics: [
          {
            id: "am1-t1",
            title: "WMS Sistemlərinin Memarlığı və 1C ERP ilə İnteqrasiya",
            readTime: "12 dəq",
            summary:
              "Hücrə səviyyəsində ünvanlama (Bin Location) və TSD barkod terminalları ilə tapşırıq idarəetməsi.",
            content:
              "ERP (1C, SAP) maliyyə və ümumi qalıq uçotunu aparır, WMS isə anbarı fiziki hücrə səviyyəsində idarə edir. Hər bir rəf hücrəsinə unikal koordinat (Zona-Koridor-Stelaj-Mərtəbə-Hücrə) verilir və TSD terminalları vasitəsilə operatorlara real vaxtda tapşırıqlar ötürülür.",
            keyPoints: [
              "Ünvan Kodu = Zona [A-Z] - Koridor [01-99] - Stelaj [01-50] - Mərtəbə [01-08] - Hücrə [A-D]",
              "1C ERP-dən gələn alış sifarişinin WMS qəbul tapşırığına çevrilməsi",
              "SSCC-18 palet etiketləmə və barkod skanlama intizamı",
            ],
          },
          {
            id: "am1-t2",
            title: "FIFO, LIFO və FEFO Qaydaları ilə Sifariş Yığımı",
            readTime: "12 dəq",
            summary:
              "Partiya fırlanması prinsipləri, Golden Zone yerləşdirməsi və yığım sürətinin artırılması.",
            content:
              "FIFO ilk daxil olan partiyanın ilk çıxmasını, FEFO isə son istifadə tarixi ən yaxın olan partiyanın ilk çıxmasını təmin edir. A-qrupu sürətli dövr edən mallar rampa çıxışına yaxın 1-2-ci mərtəbədə (Golden Zone) yerləşdirilir.",
            keyPoints: [
              "Qida və əczaçılıq anbarlarında FEFO prinsipinin məcburi tətbiqi",
              "Discrete, Batch və Wave Picking üsullarının müqayisəsi",
              "Zədəli malların dərhal Karantin (Hold) zonasına ayrılması",
            ],
          },
          {
            id: "am1-t3",
            title: "Dövri (Cycle Count) və İllik İnventarizasiya Metodikası",
            readTime: "11 dəq",
            summary:
              "Anbar əməliyyatlarını dayandırmadan sayım aparılması və 99.5%+ inventar dəqiqliyi.",
            content:
              "İllik tam sayım (Wall-to-Wall) anbarı 1-2 gün bağlamağı tələb edir. Cycle Counting (Dövri sayım) isə ABC qruplarına uyğun olaraq hər gün seçilmiş rəf və SKU-ların əməliyyat dayanmadan sayılmasıdır.",
            keyPoints: [
              "A qrupu malların ayda 1 dəfə, B qrupunun rübdə 1 dəfə sayılması",
              "İkiqat kor sayım və kəsir/artıqların kök səbəb (Root Cause) analizi",
              "İnventar dəqiqliyi (IRA ≥ 99.5%) hədəfinin qorunması",
            ],
          },
        ],
      },
      {
        id: "anbar-mod-2",
        moduleNumber: 2,
        title: "Modul 2: Ehtiyatların Riyazi İdarə Edilməsi və KPI",
        duration: "30 dəq",
        quizId: "quiz-kpi",
        testCount: 4,
        topics: [
          {
            id: "am2-t1",
            title: "EOQ (İqtisadi Sifariş Həcmi) və Reorder Point (ROP)",
            readTime: "15 dəq",
            summary:
              "Wilson EOQ düsturu, Safety Stock hesablanması və Stockout riskinin sıfırlanması.",
            content:
              "Wilson düsturu EOQ = √((2 × D × S) / H) vasitəsilə illik tələbat, sifariş xərci və saxlama xərcinə görə optimal partiya miqdarı tapılır. ROP = (Gündəlik Sərfiyyat × Lead Time) + Safety Stock həddinə düşdükdə yeni sifariş verilir.",
            keyPoints: [
              "Saxlama xərci (Holding Cost) ilə sifariş xərcinin balanslaşdırılması",
              "95% və 99% xidmət səviyyəsinə uyğun Safety Stock saxlanması",
              "Dinamik Lead Time dəyişkənliyinin sığortalanması",
            ],
          },
          {
            id: "am2-t2",
            title: "İnventar Dövriyyəsi (ITO), OTIF və Sahə Doluluq Əmsalları",
            readTime: "15 dəq",
            summary:
              "COGS əsaslı dövriyyə sürəti, tədarükçü OTIF performansı və 85% palet doluluq həddi.",
            content:
              "Inventory Turnover (ITO) = COGS / Orta Ehtiyat. Sahədən İstifadə Əmsalı = (Saxlama Sahəsi / Ümumi Sahə) × 100%. Palet doluluğunun 85%-dən yuxarı qalxması manevr dəhlizlərini daraldır və yerdəyişmə xərcini artırır.",
            keyPoints: [
              "Ölü stok (Dead Stock) və yavaş dönən (SLOB) malların aylıq hesabatı",
              "Tədarükçü SLA müqavilələrində OTIF ≥ 95% şərti",
              "Optimal 80-85% anbar doluluq intizamı",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "excel-derslikleri",
    code: "DƏRSLİK 02",
    category: "Excel Dərslikləri",
    title: "Excel Dərslikləri",
    subtitle:
      "Anbar uçotu cədvəlləri, təməl funksiyalar, VLOOKUP, SUMIFS, Pivot Table və ABC analizi",
    instructor: "warehouseman.az Tədris Heyəti",
    level: "Başlanğıc → Peşəkar • 2 Modul",
    totalReadTime: "60 dəq",
    image: "/assets/textbooks/excel-lessons.jpg",
    rating: "4.9",
    learnersCount: "285",
    whatYouWillLearn: [
      "Barkod və SKU kodlarının önündəki sıfırları qoruyaraq (Text formatı) cədvəl qurmaq",
      "SUM, COUNTA, F4 ($A$1) mütləq istinadı və SUBTOTAL(9,...) ilə hesabat hazırlamaq",
      "VLOOKUP (FALSE / 0) və SUMIFS ilə 1C qalığı və faktiki sayımı uzlaşdırmaq",
      "Pivot Table, TODAY() ilə FEFO rəngləməsi və 80/15/5 ABC analizi qurmaq",
    ],
    modules: [
      {
        id: "excel-mod-1",
        moduleNumber: 1,
        title: "Modul 1: Excel Başlanğıc — Anbar Cədvəlləri və Təməl Düsturlar",
        duration: "28 dəq",
        quizId: "quiz-excel-basic",
        testCount: 5,
        topics: [
          {
            id: "exm1-t1",
            title: "SKU, Barkod Formatları (Text) və Cədvəl Quruluşu (Ctrl+T)",
            readTime: "10 dəq",
            summary:
              "Öndəki sıfırların silinməməsi, başlıqların dondurulması (Freeze Panes) və Merge-dən qaçınmaq.",
            content:
              "Anbar cədvəllərində barkod və SKU kodları 'Text' formatında saxlanılır ki, '00458' kimi kodların önündəki sıfırlar silinməsin. View → Freeze Top Row əmri ilə başlıq sətri sabit saxlanır.",
            keyPoints: [
              "Ctrl + T ilə standart diapazonun dinamik Excel Table-a çevrilməsi",
              "Barkod və SSCC sütunlarına Text formatının verilməsi",
              "Birləşdirilmiş xanalardan (Merge Cells) baza cədvəllərində qaçınmaq",
            ],
          },
          {
            id: "exm1-t2",
            title: "SUM, COUNTA və F4 ($A$1) Mütləq İstinad Qaydası",
            readTime: "9 dəq",
            summary:
              "Ümumi mal qalığının cəmlənməsi, dolu xanaların sayılması və sabit xana kilidləməsi.",
            content:
              "=SUM(A2:A100) qalıqları cəmləyir, =COUNTA() isə mətn və ədəd olan bütün dolu SKU sətirlərini sayır. Düsturu aşağı sürüşdürərkən yekun xanasını sabit saxlamaq üçün F4 düyməsi ilə $A$1 istinadı qoyulur.",
            keyPoints: [
              "Alt + = qısa yolu ilə ani yekun cəm (AutoSum)",
              "F4 düyməsi ilə $B$2 mütləq istinadının yaradılması",
              "Filtrlənmiş cədvəllərdə SUBTOTAL(9, ...) istifadəsi",
            ],
          },
          {
            id: "exm1-t3",
            title: "Sıralama, Filtr və Sayım Vərəqinin A4 Çap Hazırlığı",
            readTime: "9 dəq",
            summary:
              "Ctrl+Shift+L ilə sürətli filtr və Page Layout ilə səhifə kəsilmədən çap tənzimləməsi.",
            content:
              "İnventarizasiya siyahısını çapa verərkən Page Layout → Fit All Columns on One Page və Print Titles seçilir ki, hər vərəqin yuxarısında sütun başlıqları təkrar çıxsın.",
            keyPoints: [
              "Ctrl + Shift + L ilə sürətli Filtr aktivləşdirilməsi",
              "Print Titles ilə hər səhifədə başlıq sətrinin təkrarlanması",
              "Sayım aktı üçün təmiz A4 çap şablonu",
            ],
          },
        ],
      },
      {
        id: "excel-mod-2",
        moduleNumber: 2,
        title: "Modul 2: VLOOKUP, SUMIFS, Pivot Table və FEFO Analizi",
        duration: "32 dəq",
        quizId: "quiz-excel-intermediate",
        testCount: 4,
        topics: [
          {
            id: "exm2-t1",
            title: "VLOOKUP (FALSE) və IFERROR ilə 1C Sayım Uzlaşdırılması",
            readTime: "11 dəq",
            summary:
              "Faktiki sayım cədvəli ilə 1C sistem qalığının birləşdirilməsi və #N/A xətasının gizlədilməsi.",
            content:
              "=IFERROR(VLOOKUP(A2, 1C_Baza!$A$2:$D$500, 3, FALSE), 0) düsturu iki cədvəl arasında dəqiq SKU axtarışı edir və kəsir/artıq fərqlərini saniyələr içində çıxarır.",
            keyPoints: [
              "VLOOKUP-da sonuncu arqumentin həmişə FALSE (0) seçilməsi",
              "IFERROR ilə #N/A xətalarının təmiz 0 və ya 'Tapılmadı' ilə əvəzlənməsi",
              "TRIM() funksiyası ilə gizli boşluqların təmizlənməsi",
            ],
          },
          {
            id: "exm2-t2",
            title: "SUMIFS və IF ilə Zona Hesabatı və Kritik Qalıq (ROP) Siqnalı",
            readTime: "10 dəq",
            summary:
              "Çoxşərtli cəmləmə və qalıq ROP-dan aşağı düşdükdə avtomatik 'SİFARİŞ VER' xəbərdarlığı.",
            content:
              "=SUMIFS() ilə eyni anda həm zona, həm də kateqoriya üzrə qalıq cəmlənir. =IF(C2<D2, \"SİFARİŞ VER\", \"NORMAL\") düsturu isə təchizat sifarişi vaxtını avtomatik göstərir.",
            keyPoints: [
              "SUMIFS ilə çoxşərtli zona və tarix hesabatları",
              "IF məntiqi düsturu ilə avtomatik ROP xəbərdarlığı",
              "Data Validation ilə ölçü vahidləri üçün açılan siyahı",
            ],
          },
          {
            id: "exm2-t3",
            title: "Pivot Table və TODAY() ilə FEFO Yararlılıq İzləmə",
            readTime: "11 dəq",
            summary:
              "10,000+ sətirdən icmal çıxarılması və =E2-TODAY() ilə son istifadə tarixinə nəzarət.",
            content:
              "Pivot Table heç bir düstur yazmadan minlərlə sətirlik məlumatı anbar və aylar üzrə qruplaşdırır. =E2-TODAY() düsturu və Conditional Formatting isə yararlılıq müddəti bitən partiyaları qırmızı rəngləyir.",
            keyPoints: [
              "Pivot Table və Slicer ilə interaktiv icmal paneli",
              "=Son_Tarix - TODAY() ilə canlı FEFO gün sayğacı",
              "Conditional Formatting → Duplicate Values ilə dublikat SKU tapmaq",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "setem-tehlukesizlik",
    code: "DƏRSLİK 03",
    category: "SƏTƏM",
    title: "SƏTƏM (Əməyin Mühafizəsi və Texniki Təhlükəsizlik)",
    subtitle:
      "EN 15635 stelaj normaları, forklift idarəetmə qaydaları, MSDS kimyəvi təhlükəsizlik və yanğın təxliyəsi",
    instructor: "warehouseman.az Tədris Heyəti",
    level: "Məcburi Standart • 2 Modul",
    totalReadTime: "42 dəq",
    image: "/assets/textbooks/hse-safety.jpg",
    rating: "4.9",
    learnersCount: "219",
    whatYouWillLearn: [
      "EN 15635 standartına uyğun stelajların yük hədlərini və zədə risklərini yoxlamaq",
      "Forklift və Reach Truck texnikasını təhlükəsiz çəngəl hündürlüyü və sürət rejimi ilə idarə etmək",
      "MSDS pasportları əsasında kimyəvi və tezalışan maddələri sızma vannaları ilə saxlamaq",
      "Sprinkler məsafəsi (50-60 sm), sarı-qara demarkasiya zolaqları və təxliyə qaydalarına əməl etmək",
    ],
    modules: [
      {
        id: "setem-mod-1",
        moduleNumber: 1,
        title: "Modul 1: Stelajlar və Forklift Təhlükəsizlik Qaydaları",
        duration: "22 dəq",
        quizId: "quiz-safety",
        testCount: 4,
        topics: [
          {
            id: "sm1-t1",
            title: "Stelajların Yüklənmə Hədləri və EN 15635 Təftiş Standartı",
            readTime: "11 dəq",
            summary:
              "Travers yük pasportları, qoruyucu dirəklər və əyilmiş rəf ayaqlarında təcili tədbirlər.",
            content:
              "Hər bir stelaj seksiyasında maksimum tonaj lövhəsi vurulmalıdır. Rəf ayaqlarında zərbə nəticəsində əyilmə (Qırmızı risk) aşkar edilərsə, həmin seksiya dərhal boşaldılmalı və zolaq bağlanmalıdır.",
            keyPoints: [
              "Yaşıl, Sarı və Qırmızı zədə risk səviyyələrinin fərqləndirilməsi",
              "Koridor künclərində polad qoruyucu (Rack Guard) quraşdırılması",
              "Həftəlik vizual stelaj təftiş jurnalının aparılması",
            ],
          },
          {
            id: "sm1-t2",
            title: "Forklift və Reach Truck İdarəetməsində SƏTƏM Qaydaları",
            readTime: "11 dəq",
            summary:
              "15-20 sm çəngəl hündürlüyü, 10-12 km/saat sürət həddi və rampada geriyə hərəkət.",
            content:
              "Yüklə hərəkət zamanı çəngəllər döşəmədən 15-20 sm hündürlükdə və maçta arxaya meyilli olmalıdır. Rampadan (yoxuş aşağı) yüklə enərkən yükün sürüşməməsi üçün forklift həmişə geriyə doğru hərəkət etməlidir.",
            keyPoints: [
              "Növbə əvvəli əyləc, çəngəl, hidravlika və siqnal yoxlanışı",
              "Qapalı anbarda 10-12 km/saat, piyada kəsişməsində 5 km/saat sürət limiti",
              "Blue Spot işıq xəbərdarlığı və yuxarı qaldırılmış çəngəllə hərəkətin qadağası",
            ],
          },
        ],
      },
      {
        id: "setem-mod-2",
        moduleNumber: 2,
        title: "Modul 2: Kimyəvi Maddələr (MSDS) və Yanğın Təxliyəsi",
        duration: "20 dəq",
        quizId: "quiz-safety",
        testCount: 4,
        topics: [
          {
            id: "sm2-t1",
            title: "Təhlükəli Kimyəvi Maddələrin (MSDS) Saxlanma Standartları",
            readTime: "10 dəq",
            summary:
              "ADR/GHS təhlükə sinifləri, sızma tutucu altlıqlar (Spill Pallet) və uyğunsuz maddələrin təcridi.",
            content:
              "Hər bir kimyəvi məhsulun MSDS pasportu anbarda əlçatan olmalıdır. Turşular və qələvilər, eləcə də tezalışan aerozollar ayrı ventilyasiyalı zonalarda və sızma vannaları üzərində saxlanılır.",
            keyPoints: [
              "MSDS təhlükəsizlik pasportlarının oxunması və nişanlama",
              "Maye kimyəvilər altında Spill Containment altlıqlarının istifadəsi",
              "Fərdi Mühafizə Vasitələri (FMV): dəbilqə, qoruyucu eynək, dəmir burunlu ayaqqabı",
            ],
          },
          {
            id: "sm2-t2",
            title: "Yanğın Təhlükəsizliyi, Sprinkler Məsafəsi və Təxliyə",
            readTime: "10 dəq",
            summary:
              "Sprinkler başlıqlarından 50-60 sm ara məsafəsi, yanğın şitləri və piyada demarkasiya xətləri.",
            content:
              "Ən üst mərtəbədəki yükün zirvəsi ilə tavan sprinkler başlıqları arasında minimum 50-60 sm açıq məsafə qalmalıdır. Yanğın şitləri, hidrantlar və təxliyə qapılarının qarşısı 100% açıq saxlanmalıdır.",
            keyPoints: [
              "Sprinkler başlıqları altında minimum 50-60 sm boşluq qaydası",
              "Yanğın şitləri və təxliyə çıxışlarının qarşısına palet qoyulmasının qadağası",
              "Sarı-qara demarkasiya zolaqları ilə piyada yollarının ayrılması",
            ],
          },
        ],
      },
    ],
  },
  {
    id: "ilkin-tibbi-yardim",
    code: "DƏRSLİK 04",
    category: "İlkin Tibbi Yardım",
    title: "İlkin Tibbi Yardım",
    subtitle:
      "Anbar qəzalarında təxirəsalınmaz ilk müdaxilə, qanaxma, kimyəvi yanıqlar və huş itirmə halları",
    instructor: "warehouseman.az Tədris Heyəti",
    level: "Həyati Bacarıq • 2 Modul",
    totalReadTime: "36 dəq",
    image: "/assets/textbooks/first-aid.jpg",
    rating: "4.9",
    learnersCount: "145",
    whatYouWillLearn: [
      "Arterial və venoz qanaxmalarda təzyiqli sarğı və turniket tətbiq etmək",
      "Kimyəvi maddə gözə və dəriyə düşdükdə 15 dəqiqəlik yuma protokolunu icra etmək",
      "Ağır yük qaldırma nəticəsində yaranan burxulma və sınıqlarda ilk yardım göstərmək",
      "Huşunu itirmiş zərərçəkmişi sabit yan vəziyyətə (Recovery Position) gətirmək",
    ],
    modules: [
      {
        id: "tibbi-mod-1",
        moduleNumber: 1,
        title: "Modul 1: Qanaxmalar, Kimyəvi Yanıqlar və Göz Zədələnmələri",
        duration: "18 dəq",
        quizId: "quiz-first-aid",
        testCount: 4,
        topics: [
          {
            id: "ft1-t1",
            title: "Arterial və Venoz Qanaxmalarda Təxirəsalınmaz Müdaxilə",
            readTime: "9 dəq",
            summary:
              "Yaranın üzərinə birbaşa təzyiq, sıxıcı sarğı və turniket tətbiqinin vaxt qaydaları.",
            content:
              "Al-qırmızı və fışqıran arterial qanaxmada qan itkisi çox sürətlidir. Steril tamponla yaranın üzərinə birbaşa təzyiq göstərilməli, lazım gəldikdə yaranın yuxarı hissəsinə turniket tətbiq edilərək qoyulma saatı qeyd edilməlidir.",
            keyPoints: [
              "Birbaşa təzyiq və sıxıcı sarğı ilə qanaxmanın dayandırılması",
              "Turniket qoyulduğu dəqiq vaxtın kağıza yazılması",
              "Zərərçəkmişə müdaxilədən əvvəl tibbi əlcək geyinilməsi",
            ],
          },
          {
            id: "ft1-t2",
            title: "Kimyəvi Yanıqlar və Göz Yuma Məntəqəsi (Eye Wash) Protokolu",
            readTime: "9 dəq",
            summary:
              "Turşu və qələvi sıçramalarında minimum 15 dəqiqə axar su ilə yuma qaydası.",
            content:
              "Kimyəvi maddə gözə sıçradıqda gözü əllə ovxalamaq qəti qadağandır. Dərhal göz yuma məntəqəsində (Eye Wash) göz qapaqları açıq saxlanılaraq ən azı 15 dəqiqə bol axar su ilə yuyulmalıdır.",
            keyPoints: [
              "Minimum 15 dəqiqə fasiləsiz təmiz axar su ilə yuma",
              "Yanıq yerinə yağ, diş məcunu və ya krem çəkməmək",
              "Təcili Tibbi Yardım (103) çağırılması və MSDS vərəqinin təqdim edilməsi",
            ],
          },
        ],
      },
      {
        id: "tibbi-mod-2",
        moduleNumber: 2,
        title: "Modul 2: Sınıq, Burxulma və Huş İtirmə Hallarında İlk Yardım",
        duration: "18 dəq",
        quizId: "quiz-first-aid",
        testCount: 4,
        topics: [
          {
            id: "ft2-t1",
            title: "Əzələ Burxulması, Çıxıq və Sınıqlarda Hərəkətsizləşdirmə (Şina)",
            readTime: "9 dəq",
            summary:
              "İlk 24-48 saatda soyuq kompres tətbiqi və zədələnmiş ətrafın sabit saxlanması.",
            content:
              "Burxulma və əzilmələrdə ilk 24-48 saatda parça üzərindən soyuq (buz) kompres şişkinliyi azaldır. Sınıq şübhəsi varsa, sümüyü yerinə salmağa çalışmadan şina ilə hərəkətsizləşdirmək lazımdır.",
            keyPoints: [
              "RICE qaydası: İstirahət, Soyuq kompres, Sıxıcı sarğı, Yuxarı qaldırma",
              "Sınıq və çıxıqları əllə düzəltməyə cəhd etməmək",
              "Onurğa zədəsi şübhəsində zərərçəkmişi yerindən tərpətməmək",
            ],
          },
          {
            id: "ft2-t2",
            title: "Huş İtirmə və Sabit Yan Vəziyyət (Recovery Position)",
            readTime: "9 dəq",
            summary:
              "Tənəffüsün yoxlanması, nəfəs yolunun açılması və təhlükəsiz yan vəziyyət texnikası.",
            content:
              "Huşunu itirmiş, lakin normal nəfəs alan zərərçəkmiş şəxs təcili yardım gələnə qədər sabit yan vəziyyətdə (Recovery Position) saxlanmalıdır ki, dil geriyə qaçıb nəfəs yolunu tutmasın.",
            keyPoints: [
              "Hadisə yerinin təhlükəsizliyinin yoxlanması (elektrik, forklift)",
              "Nəfəs almanın 10 saniyə ərzində 'Bax-Dinlə-Hiss et' üsulu ilə yoxlanması",
              "Normal nəfəs varsa sabit yan vəziyyətə (Recovery Position) gətirmə",
            ],
          },
        ],
      },
    ],
  },
]

import { AuthorProfile, BlogCategory, BlogPost, DictionaryTerm, Quiz } from "@/types"

export const BLOG_CATEGORIES: BlogCategory[] = [
  "Hamısı",
  "Anbar İdarəedilməsi (WMS)",
  "Logistika və Nəqliyyat",
  "Təchizat Zənciri",
  "İnventar və Ehtiyatlar",
  "Sənaye Trendləri",
]

export const AUTHOR_AVATAR = "/assets/design/namiq-avatar.png"

export const INITIAL_AUTHOR: AuthorProfile = {
  name: "Namiq Quliyev",
  role: "Anbar Əməliyyatları və SQL/Node.js Mütəxəssisi",
  shortBio:
    "Namiq Quliyev (Anbar Əməliyyatları və SQL/Node.js Mütəxəssisi) haqqında qısa, şəkilli mütəxəssis bloqu və sahə üzrə peşəkar təcrübə paylaşımları.",
  fullBio:
    "10 ildən artıq müasir anbar idarəçiliyi (WMS), təchizat zəncirinin optimallaşdırılması, ehtiyatların planlaşdırılması və logistika əməliyyatlarının rəqəmsallaşdırılması sahəsində təcrübəyə malik mütəxəssis. warehouseman.az layihəsinin təsisçisi olaraq məqsədim Azərbaycanda anbar və logistika sahəsində çalışan mütəxəssislər üçün vahid rəqəmsal hesablama, test və bilik bazası yaratmaqdır.",
  avatar: AUTHOR_AVATAR,
  linkedinUrl: "https://www.linkedin.com/in/namig-guliyev/",
  email: "info@warehouseman.az",
  phone: "(055) 953-30-73",
  experienceYears: 11,
  projectsCompleted: 38,
  trainedSpecialists: 450,
  skills: [
    "WMS (SAP EWM / 1C WMS / Odoo)",
    "Anbar Topologiyası və Slotting",
    "ABC / XYZ və EOQ Ehtiyat Analizi",
    "Lean Six Sigma & 5S",
    "Forklift Parkının Optimallaşdırılması",
    "İnventarizasiya və Audit",
  ],
  certifications: [
    "CSCP – Certified Supply Chain Professional",
    "CPIM – Certified in Planning and Inventory Management",
    "Lean Six Sigma Green Belt in Logistics",
    "IOSH Managing Safely – Anbar Təhlükəsizliyi",
  ],
  experiences: [
    {
      period: "2022 - Hazırda",
      role: "Baş Anbar Əməliyyatları və WMS Meneceri",
      company: "LogiTech Distribution Azerbaijan",
      description:
        "25,000 m² A-sinif mərkəzi distribusiya anbarının idarə edilməsi, WMS tətbiqi ilə yığım sürətinin 38% artırılması və inventar kənarlaşmasının 0.08%-ə endirilməsi.",
    },
    {
      period: "2018 - 2022",
      role: "Ehtiyatların Planlaşdırılması və Anbar Rəhbəri",
      company: "Caspian Supply Chain Group",
      description:
        "ABC/XYZ təsnifatı, EOQ və Safety Stock modellərinin qurulması, 140+ əməkdaşdan ibarət komandanın və 28 ədədlik texnika parkının idarə olunması.",
    },
    {
      period: "2015 - 2018",
      role: "Anbar Koordinatoru və İnventar Analitiki",
      company: "Baku Retail & Logistics",
      description:
        "Dövri sayım (Cycle Counting) sisteminin tətbiqi, barkod və RFID terminal əməliyyatlarının standartlaşdırılması.",
    },
  ],
}

export const INITIAL_BLOGS: BlogPost[] = [
  {
    id: "blog-1",
    slug: "anbarda-tehlukesizlik-qaydalari-nece-qorunmali",
    title: "Anbarda Təhlükəsizlik Qaydaları: Necə qorunmalı?",
    excerpt:
      "Müasir anbarlarda işçi sağlamlığı, rəf yüklənmə standartları, piyada və forklift zolaqlarının ayrılması üzrə əsas təhlükəsizlik protokolları.",
    category: "Anbar İdarəedilməsi (WMS)",
    badge: "Anbar",
    readTime: "5 dəq oxu",
    date: "12 Oktyabr 2026",
    image: "/assets/design/blog-1.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    isRecent: true,
    views: 1420,
    tags: ["Təhlükəsizlik", "HSE", "Anbar", "Forklift"],
    content: `
      <h2>Anbarda Əməyin Təhlükəsizliyi Niyə Birinci Prioritetdir?</h2>
      <p>Müasir logistika mərkəzlərində yüksək dövriyyə sürəti və ağır yükləmə texnikalarının intensiv hərəkəti təhlükəsizlik qaydalarına ciddi riayət olunmasını tələb edir. Statistikaya əsasən, anbar qəzalarının <strong>78%-i</strong> qabaqlayıcı tədbirlərlə tamamilə qarşısı alına bilən hallardır.</p>
      <h3>1. Piyada və Texnika Hərəkət Zolaqlarının Ayrılması</h3>
      <ul>
        <li>Anbar döşəməsində sarı və qırmızı epoksid xətlərlə piyada keçidləri aydın işarələnməlidir.</li>
        <li>Kor döngələrdə sferik güzgülər və səsli-işıqlı xəbərdarlıq sensorları (Blue Spot) quraşdırılmalıdır.</li>
        <li>Forkliftlərin maksimum sürət həddi daxili ərazidə <strong>10-12 km/saat</strong> ilə məhdudlaşdırılmalıdır.</li>
      </ul>
      <h3>2. Rəf Sistemlərinin (Pallet Racking) Gündəlik və İllik Auditi</h3>
      <p>Rəf ayaqlarında (upright) 3 mm-dən artıq əyilmə aşkarlandıqda həmin seksiya dərhal boşaldılmalı və qoruyucu "Rack Guard" elementləri yenilənməlidir.</p>
      <blockquote>Unutmayın: Təhlükəsiz anbar həm də ən məhsuldar anbardır. Hər bir qəzasız iş günü əməliyyat fasiləsizliyinin təminatıdır.</blockquote>
      <h3>3. Fərdi Mühafizə Vasitələri (FMV)</h3>
      <p>Dəmir burunlu ayaqqabı (S3 standartlı), yüksək görünürlüklü jilet və yükləmə zonasında qoruyucu dəbilqə istifadəsi bütün əməkdaşlar və qonaqlar üçün məcburidir.</p>
    `,
  },
  {
    id: "blog-2",
    slug: "effektiv-inventarizasiya-sayim-metodlari",
    title: "Effektiv İnventarizasiya (Sayım) Metodları",
    excerpt:
      "Anbar əməliyyatlarını dayandırmadan dəqiq sayım necə aparılır? Dövri sayım (Cycle Counting), ABC əsaslı sayım və WMS inteqrasiyası.",
    category: "İnventar və Ehtiyatlar",
    badge: "Təhlükəsizlik",
    readTime: "5 dəq oxu",
    date: "12 Oktyabr 2026",
    image: "/assets/design/blog-2.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    isRecent: true,
    views: 1185,
    tags: ["İnventarizasiya", "Sayım", "Cycle Counting", "ABC"],
    content: `
      <h2>İnventar Dəqiqliyi (IRA) və Onun Biznesə Təsiri</h2>
      <p>Anbardakı faktiki qalıq ilə ERP/WMS sistemindəki qalıq arasındakı fərq həm müştəri məmnuniyyətinə, həm də maliyyə hesabatlarına birbaşa təsir edir. Dünya standartlarına görə <strong>Inventory Record Accuracy (IRA)</strong> göstəricisi minimum <strong>99.2%</strong> olmalıdır.</p>
      <h3>Əsas Sayım Metodları:</h3>
      <ol>
        <li><strong>Tam İllik İnventarizasiya (Wall-to-Wall):</strong> İldə 1 və ya 2 dəfə bütün anbar əməliyyatları dayandırılaraq bütün SKU-lar sayılır.</li>
        <li><strong>Dövri Sayım (Cycle Counting):</strong> Əməliyyatları dayandırmadan hər gün müəyyən rəf və ya məhsul qruplarının planlı şəkildə sayılmasıdır.</li>
        <li><strong>ABC Qrupları üzrə Sayım Tezliyi:</strong>
          <ul>
            <li><strong>A qrupu (yüksək dövriyyəli):</strong> Ayda 1 dəfə</li>
            <li><strong>B qrupu (orta dövriyyəli):</strong> Rübdə 1 dəfə</li>
            <li><strong>C qrupu (aşağı dövriyyəli):</strong> Yarımildə 1 dəfə</li>
          </ul>
        </li>
      </ol>
      <blockquote>Kor sayım (Blind Count) metodu zamanı sayımçıya sistemdəki qalıq göstərilmir — bu, sayım dəqiqliyini 40% artırır.</blockquote>
    `,
  },
  {
    id: "blog-3",
    slug: "wms-sistemlerinin-inteqrasiyasi-ve-faydalari",
    title: "WMS Sistemlərinin İnteqrasiyası və Faydaları",
    excerpt:
      "Kağız əsaslı idarəetmədən müasir WMS-ə keçid: ünvanlı saxlama, FEFO/FIFO avtomatlaşdırılması və ERP ilə real-vaxt sinxronizasiyası.",
    category: "Anbar İdarəedilməsi (WMS)",
    badge: "WMS",
    readTime: "5 dəq oxu",
    date: "12 Oktyabr 2026",
    image: "/assets/design/blog-3.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    isRecent: true,
    views: 1640,
    tags: ["WMS", "ERP", "Avtomatlaşdırma", "Barkod"],
    content: `
      <h2>WMS (Warehouse Management System) Nədir?</h2>
      <p>WMS — anbara daxil olan yüklərin qəbulundan (Receiving), optimal ünvanlara yerləşdirilməsinə (Putaway), sifarişlərin toplanmasına (Picking) və yüklənməsinə (Shipping) qədər bütün prosesləri real vaxt rejimində idarə edən proqram təminatıdır.</p>
      <h3>WMS Tətbiqinin 5 Əsas Üstünlüyü</h3>
      <ul>
        <li><strong>Toplama (Picking) sürətində 35-45% artım:</strong> Optimal marşrutlaşdırma sayəsində işçilərin boş gəzmə məsafəsi minimuma enir.</li>
        <li><strong>FEFO və FIFO nəzarəti:</strong> Son istifadə tarixi yaxınlaşan məhsullar sistem tərəfindən avtomatik olaraq ilk növbədə çıxışa yönləndirilir.</li>
        <li><strong>İnsan faktorundan qaynaqlanan səhvlərin 90% azalması:</strong> Hər bir əməliyyat TSD (əl terminalı) vasitəsilə barkod oxunaraq təsdiqlənir.</li>
        <li><strong>Real-vaxt KPI izləmə:</strong> Hər bir operatorun saatlıq yığım norması ekranda izlənir.</li>
      </ul>
    `,
  },
  {
    id: "blog-4",
    slug: "techizat-zencirinde-risk-menecmenti",
    title: "Təchizat Zəncirində Risk Menecmenti",
    excerpt:
      "Qlobal logistika gecikmələri, tədarükçü riskləri və təhlükəsizlik ehtiyatı (Safety Stock) buferlərinin düzgün hesablanması strategiyaları.",
    category: "Təchizat Zənciri",
    badge: "WMS",
    readTime: "5 dəq oxu",
    date: "12 Oktyabr 2026",
    image: "/assets/design/blog-4.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    views: 940,
    tags: ["Təchizat Zənciri", "Risk", "Safety Stock", "Lead Time"],
    content: `
      <h2>Təchizat Zəncirində Gözlənilməz Kəsilmələrə Necə Hazır Olmalı?</h2>
      <p>Son illərdə qlobal daşımalarda baş verən gecikmələr (Lead Time dəyişkənliyi) şirkətləri tək tədarükçü asılılığından çıxmağa və elmi əsaslı <strong>Təhlükəsizlik Ehtiyatı (Safety Stock)</strong> saxlamağa məcbur edir.</p>
      <h3>Risklərin Azaldılması Üçün 4 Addım</h3>
      <ol>
        <li><strong>Multi-sourcing (Alternativ tədarükçülər):</strong> Kritik A-sinif məhsullar üçün ən azı 2 müstəqil tədarük mənbəyi saxlayın.</li>
        <li><strong>Dinamik Safety Stock:</strong> Tələb və çatdırılma müddətinin standart kənarlaşmasına uyğun ehtiyat düsturundan istifadə edin.</li>
        <li><strong>Tədarükçü OTIF (On-Time In-Full) reytinqi:</strong> Hər ay tədarükçülərin vaxtında və tam çatdırılma faizini ölçün.</li>
      </ol>
    `,
  },
  {
    id: "blog-5",
    slug: "forklift-suruculerinin-telimi-ve-sertifikatlasdirilmasi",
    title: "Forklift Sürücülərinin Təlimi və Sertifikatlaşdırılması",
    excerpt:
      "Reach truck, əks-tarazlıqlı forklift və elektrik transpalet operatorları üçün praktik imtahan meyarları, yük ağırlıq mərkəzi və gündəlik baxış.",
    category: "Logistika və Nəqliyyat",
    badge: "Anbar",
    readTime: "5 dəq oxu",
    date: "12 Oktyabr 2026",
    image: "/assets/design/blog-5.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    views: 1310,
    tags: ["Forklift", "Təlim", "Sertifikat", "Texnika"],
    content: `
      <h2>Peşəkar Forklift Operatoru Nələri Bilməlidir?</h2>
      <p>Forklift və Reach Truck texnikalarının düzgün idarə edilməsi həm bahalı rəf infrastrukturunun qorunması, həm də saatlıq palet dövriyyəsinin artırılması üçün həlledicidir.</p>
      <h3>Gündəlik Növbəöncəsi Yoxlama (Pre-shift Inspection)</h3>
      <ul>
        <li>Çəngəllərin (forks) çat və əyilmə vəziyyəti, hidravlik şlanqlarda yağ sızmasının olmaması.</li>
        <li>Əyləc sistemi, səs siqnalı, arxa hərəkət siqnalı və batareya/elektrolit səviyyəsi.</li>
        <li>Yük cədvəli (Load Capacity Data Plate): Hündürlük artdıqca qaldırıla bilən maksimum yükün azalması qaydası.</li>
      </ul>
    `,
  },
  {
    id: "blog-6",
    slug: "optimal-sifaris-hecminin-eoq-hesablanmasi",
    title: "Optimal Sifariş Həcminin (EOQ) Hesablanması",
    excerpt:
      "Sifariş xərcləri ilə anbarda saxlama xərcləri arasındakı qızıl balansı necə tapmalı? Wilson düsturu və praktik nümunələrlə EOQ hesablama bələdçisi.",
    category: "İnventar və Ehtiyatlar",
    badge: "Anbar",
    readTime: "5 dəq oxu",
    date: "12 Oktyabr 2026",
    image: "/assets/design/blog-6.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    views: 1890,
    tags: ["EOQ", "Ehtiyatlar", "Kalkulyator", "Optimallaşdırma"],
    content: `
      <h2>EOQ (Economic Order Quantity) Modeli Nə Üçün İstifadə Olunur?</h2>
      <p>Satınalma və inventar menecerlərinin ən böyük dilemması budur: <em>"Məhsulu böyük partiya ilə alıb sifariş/nəqliyyat xərcinə qənaət edək, yoxsa kiçik partiyalarla alıb anbar saxlama xərcini azaldaq?"</em></p>
      <p>Bu sualın riyazi cavabı <strong>EOQ (Optimal Sifariş Həcmi)</strong> düsturudur:</p>
      <blockquote>EOQ = √((2 × D × S) / H)<br/>Burada: D — İllik tələb (ədəd), S — Bir sifarişin rəsmiləşdirmə və çatdırılma xərci (AZN), H — 1 vahid məhsulun illik anbarda saxlama xərci (AZN).</blockquote>
      <h3>Praktik Nümunə</h3>
      <p>Əgər şirkətin illik tələbi 12,000 ədəd, hər sifariş xərci 150 AZN, bir məhsulun illik saxlama xərci isə 4 AZN olarsa, optimal sifariş həcmi <strong>949 ədəd</strong> təşkil edir. Saytımızın <strong>Hesablamalar</strong> bölməsindəki EOQ kalkulyatoru ilə öz rəqəmlərinizi dərhal hesablaya bilərsiniz!</p>
    `,
  },
  {
    id: "blog-7",
    slug: "cross-docking-emaliyyatlari-ve-ustunlukleri",
    title: "Cross-Docking Əməliyyatları: Saxlamadan Sürətli Dağıtım",
    excerpt:
      "Məhsulları rəflərə yerləşdirmədən birbaşa qəbul zonasından çıxış maşınlarına yönləndirməklə anbar xərclərinə 40%-ə qədər necə qənaət etmək olar?",
    category: "Logistika və Nəqliyyat",
    badge: "Logistika",
    readTime: "6 dəq oxu",
    date: "10 Oktyabr 2026",
    image: "/assets/design/blog-1.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    views: 870,
    tags: ["Cross-Docking", "FMCG", "Logistika", "Dağıtım"],
    content: `
      <h2>Cross-Docking Nədir?</h2>
      <p>Cross-Docking — daxil olan yüklərin uzunmüddətli saxlama rəflərinə qoyulmadan, maksimum 24 saat ərzində çeşidlənərək birbaşa çatdırılma nəqliyyat vasitələrinə yüklənməsi modelidir.</p>
      <p>Xüsusilə FMCG, qida zəncirləri və e-ticarət hablarında bu üsul anbar sahəsinə tələbatı kəskin azaldır.</p>
    `,
  },
  {
    id: "blog-8",
    slug: "anbarlarda-ai-ve-avtonom-mobil-robotlar-amr",
    title: "2026 Sənaye Trendləri: Anbarlarda AI və AMR Robotlar",
    excerpt:
      "Süni intellekt əsaslı tələb proqnozlaşdırması və Goods-to-Person avtonom mobil robotların müasir anbar məhsuldarlığına təsiri.",
    category: "Sənaye Trendləri",
    badge: "Trend",
    readTime: "7 dəq oxu",
    date: "08 Oktyabr 2026",
    image: "/assets/design/blog-3.png",
    authorName: "Namiq Quliyev",
    authorAvatar: AUTHOR_AVATAR,
    views: 1120,
    tags: ["Sənaye 4.0", "AMR", "AI", "Avtomatlaşdırma"],
    content: `
      <h2>Gələcəyin Anbarı Artıq Buradadır</h2>
      <p>Goods-to-Person (Məhsulun işçiyə gəlməsi) texnologiyası ilə işləyən AMR robotlar anbardarların gün ərzində 15-20 km piyada gəzmə ehtiyacını aradan qaldırır və yığım dəqiqliyini 99.99%-ə çatdırır.</p>
    `,
  },
]

export const INITIAL_TERMS: DictionaryTerm[] = [
  {
    id: "term-1",
    code: "WMS",
    termAz: "Anbar İdarəetmə Sistemi",
    termEn: "Warehouse Management System",
    category: "Sistemlər",
    shortDefinition:
      "Anbar daxilində qəbul, yerləşdirmə, yığım, qablaşdırma və göndəriş əməliyyatlarını avtomatlaşdıran və optimallaşdıran proqram təminatı.",
    detailedExplanation:
      "WMS sistemi anbarı hücrə (bin location) səviyyəsində ünvanlayır, TSD barkod terminalları vasitəsilə işçilərə real vaxtda tapşırıqlar göndərir və FIFO/FEFO qaydalarına avtomatik nəzarət edir.",
    example:
      "Məhsul qəbul edilərkən WMS avtomatik olaraq A-02-04-B ünvanını təyin edir və operatoru həmin rəfə yönləndirir.",
  },
  {
    id: "term-2",
    code: "FIFO",
    termAz: "İlk Daxil Olan İlk Çıxar",
    termEn: "First In, First Out",
    category: "Ehtiyat İdarəetməsi",
    shortDefinition:
      "Anbara birinci daxil olan məhsul partiyasının anbardan birinci olaraq satışa və ya istehsala göndərilməsi prinsipi.",
    detailedExplanation:
      "Məhsulların köhnəlməsinin qarşısını almaq üçün istifadə olunur. Axın tipli (Flow Rack) və ya iki tərəfli rəflərdə tətbiqi ən yüksək effektivlik verir.",
    example:
      "Yanvar ayında gələn palet, Fevral ayında gələn eyni SKU-lu paletdən əvvəl yüklənib göndərilir.",
  },
  {
    id: "term-3",
    code: "LIFO",
    termAz: "Son Daxil Olan İlk Çıxar",
    termEn: "Last In, First Out",
    category: "Ehtiyat İdarəetməsi",
    shortDefinition:
      "Anbara ən son daxil olan yükün birinci çıxarılması üsulu. Əsasən son istifadə tarixi olmayan tikinti və ya metal materiallarda tətbiq edilir.",
    detailedExplanation:
      "Drive-in və ya divara söykənən blok saxlama (Block Stacking) zonalarında fiziki olaraq son qoyulan palet qarşıda olduğu üçün ilk götürülür.",
    example:
      "Kərpic, qum, kömür və ya standart profil boruların blok halında saxlanması.",
  },
  {
    id: "term-4",
    code: "FEFO",
    termAz: "Son İstifadə Tarixi Yaxın Olan İlk Çıxar",
    termEn: "First Expired, First Out",
    category: "Ehtiyat İdarəetməsi",
    shortDefinition:
      "Qəbul tarixindən asılı olmayaraq, yararlılıq müddəti (Expiration Date) daha tez bitəcək məhsulun ilk növbədə anbardan çıxarılması.",
    detailedExplanation:
      "Qida, dərman (əczaçılıq) və kosmetika anbarlarında məcburi standartdır. WMS sistemində hər partiyanın (Lot/Batch) bitmə tarixi qeyd olunur.",
    example:
      "Daha gec gəlsə belə, son istifadə tarixi 15 May olan süd məhsulu, son tarixi 30 İyun olan partiyadan əvvəl çıxışa verilir.",
  },
  {
    id: "term-5",
    code: "EOQ",
    termAz: "Optimal (İqtisadi) Sifariş Həcmi",
    termEn: "Economic Order Quantity",
    category: "KPI və Metrikalar",
    shortDefinition:
      "Ümumi ehtiyat xərclərini (sifariş vermə + anbarda saxlama xərcləri) minimuma endirən ideal sifariş partiyası miqdarı.",
    detailedExplanation:
      "Ford W. Harris (Wilson) tərəfindən işlənmiş riyazi modeldir. Sifariş həcmi çox kiçik olduqda nəqliyyat/sifariş xərci artır, çox böyük olduqda isə anbar saxlama və dondurulmuş kapital xərci artır.",
    formula: "EOQ = √((2 × D × S) / H)",
    example:
      "İllik tələb D=10,000 ədəd, sifariş xərci S=100 AZN, saxlama xərci H=5 AZN olduqda EOQ = 632 ədəd olur.",
  },
  {
    id: "term-6",
    code: "PMS",
    termAz: "Palet İdarəetmə və Yük Planlama Sistemi",
    termEn: "Pallet Management System",
    category: "Sistemlər",
    shortDefinition:
      "Anbarlarda dövr edən EUR/EPAL və standart paletlərin uçotunu, yüklənmə sxemini və mübadilə balansını idarə edən alt-sistem.",
    detailedExplanation:
      "Tədarükçülər və müştərilər arasında qaytarılan taraların (palet, konteyner, yeşik) itkisinin qarşısını alır və palet üzərində qutuların optimal düzülüşünü (Palletization) hesablayır.",
  },
  {
    id: "term-7",
    code: "WIPO",
    termAz: "Prosesdə Olan Anbar Əməliyyatı",
    termEn: "Warehouse Inventory Process Optimization",
    category: "Əməliyyatlar",
    shortDefinition:
      "Anbar daxilində qəbul edilmiş, lakin hələ yekun rəf ünvanına yerləşdirilməmiş və ya komplektləşdirmə mərhələsində olan aktiv yük axınlarının optimallaşdırılması.",
    detailedExplanation:
      "Bufer zonalarda (Staging Area) gözləyən yüklərin emal müddətini (Dock-to-Stock Cycle Time) qısaltmaq üçün tətbiq edilən əməliyyat nəzarətidir.",
  },
  {
    id: "term-8",
    code: "SKU",
    termAz: "Anbar Uçot Vahidi",
    termEn: "Stock Keeping Unit",
    category: "Ehtiyat İdarəetməsi",
    shortDefinition:
      "Anbarda saxlanılan hər bir fərqli məhsul çeşidinə (rəng, ölçü, qablaşdırma fərqi daxil olmaqla) verilən unikal identifikator kod.",
    detailedExplanation:
      "Eyni model köynəyin M və L ölçüləri iki fərqli SKU sayılır. SKU sayının dəqiq idarə olunması slotting və rəf planlamasının təməlidir.",
  },
  {
    id: "term-9",
    code: "OTIF",
    termAz: "Vaxtında və Tam Həcmdə Çatdırılma",
    termEn: "On-Time In-Full",
    category: "KPI və Metrikalar",
    shortDefinition:
      "Sifarişlərin həm vəd edilən vaxtda, həm də sifariş olunan tam miqdarda qüsursuz çatdırılma faizini ölçən əsas logistika KPI göstəricisi.",
    detailedExplanation:
      "Təchizat zəncirinin və anbar yığım xidmətinin keyfiyyətini ölçən ən mühüm meyardır.",
    formula: "OTIF (%) = (Vaxtında və Tam Çatdırılan Sifarişlər / Ümumi Sifarişlər) × 100",
  },
  {
    id: "term-10",
    code: "ABC/XYZ",
    termAz: "ABC və XYZ Ehtiyat Matrisi",
    termEn: "ABC / XYZ Inventory Analysis",
    category: "KPI və Metrikalar",
    shortDefinition:
      "Məhsulları dövriyyə dəyərinə (ABC - Pareto 80/15/5) və tələbin sabitliyinə (XYZ - variasiya əmsalı) görə 9 qrupa bölən analitik metod.",
    detailedExplanation:
      "AX qrupu yüksək dövriyyəli və sabit tələbli məhsullardır (minimum ehtiyatla JIT idarə olunur), CZ qrupu isə aşağı dövriyyəli və qeyri-sabit tələbli məhsullardır.",
    formula: "CV (Variasiya Əmsalı) = (Standart Kənarlaşma / Orta Tələb) × 100%",
  },
  {
    id: "term-11",
    code: "ROP",
    termAz: "Yenidən Sifariş Nöqtəsi",
    termEn: "Reorder Point",
    category: "Ehtiyat İdarəetməsi",
    shortDefinition:
      "Anbardakı qalıq miqdarı bu həddə düşdükdə növbəti sifarişin dərhal verilməli olduğunu göstərən kritik ehtiyat səviyyəsi.",
    detailedExplanation:
      "Məhsulun tədarük müddəti (Lead Time) ərzində gözlənilən sərfiyyatı və təhlükəsizlik ehtiyatını nəzərə alır.",
    formula: "ROP = (Gündəlik Orta Sərfiyyat × Çatdırılma Müddəti) + Təhlükəsizlik Ehtiyatı",
  },
  {
    id: "term-12",
    code: "3PL",
    termAz: "Üçüncü Tərəf Logistika Provayderi",
    termEn: "Third-Party Logistics",
    category: "Beynəlxalq Logistika",
    shortDefinition:
      "Anbar saxlama, sifariş toplama, qablaşdırma və nəqliyyat əməliyyatlarının ixtisaslaşmış xarici logistika şirkətinə həvalə edilməsi.",
    detailedExplanation:
      "Şirkətlərə öz əsas bizneslərinə fokuslanmağa və kapital xərclərini (CAPEX) dəyişkən əməliyyat xərclərinə (OPEX) çevirməyə imkan verir.",
  },
]

export const INITIAL_QUIZZES: Quiz[] = [
  {
    id: "quiz-weekly",
    title: "Həftəlik Test: Peşəkar Anbardarlıq və WMS Bilikləri",
    subtitle: "Bu həftənin ən çox həll edilən anbardarlıq testi: Hazırsan?",
    category: "Anbar İdarəedilməsi",
    difficulty: "Orta",
    durationMinutes: 10,
    passingScore: 70,
    isWeekly: true,
    participantsCount: 342,
    questions: [
      {
        id: "q1",
        question:
          "Qida və dərman anbarlarında yararlılıq müddəti daha tez bitən məhsulun birinci çıxarılması hansı prinsip adlanır?",
        options: ["FIFO (First In, First Out)", "LIFO (Last In, First Out)", "FEFO (First Expired, First Out)", "JIT (Just In Time)"],
        correctIndex: 2,
        explanation:
          "FEFO (First Expired, First Out) prinsipinə əsasən qəbul tarixindən asılı olmayaraq son istifadə tarixi ən yaxın olan partiya ilk növbədə çıxışa verilir.",
      },
      {
        id: "q2",
        question:
          "Standart EUR (EPAL) paletin ölçüləri hansı bənddə düzgün göstərilmişdir?",
        options: ["1000 × 1000 mm", "800 × 1200 mm", "1000 × 1200 mm", "1200 × 1200 mm"],
        correctIndex: 1,
        explanation:
          "Avropa standartlı EUR/EPAL paletin ölçüsü 800 × 1200 mm-dir (FIN/Industrial palet isə 1000 × 1200 mm olur).",
      },
      {
        id: "q3",
        question:
          "İllik tələb D = 10,000 ədəd, bir sifarişin verilmə xərci S = 100 AZN və 1 ədədin illik saxlama xərci H = 2 AZN olarsa, EOQ (Optimal Sifariş Həcmi) nə qədərdir?",
        options: ["500 ədəd", "1,000 ədəd", "2,000 ədəd", "750 ədəd"],
        correctIndex: 1,
        explanation:
          "EOQ = √((2 × 10,000 × 100) / 2) = √1,000,000 = 1,000 ədəd.",
      },
      {
        id: "q4",
        question:
          "ABC analizində 'A' kateqoriyalı məhsullar adətən ümumi SKU sayının və ümumi dövriyyə dəyərinin neçə faizini təşkil edir?",
        options: [
          "SKU-ların ~80%-i, dəyərin ~20%-i",
          "SKU-ların ~20%-i, dəyərin ~80%-i",
          "SKU-ların ~50%-i, dəyərin ~50%-i",
          "SKU-ların ~5%-i, dəyərin ~15%-i",
        ],
        correctIndex: 1,
        explanation:
          "Pareto (80/20) qanununa əsasən A qrupu çeşidlərin təxminən 15-20%-ni, lakin ümumi dövriyyə dəyərinin 75-80%-ni təşkil edir.",
      },
      {
        id: "q5",
        question:
          "Anbar əməliyyatlarını dayandırmadan il boyu cədvəl üzrə seçilmiş rəf və məhsul qruplarının sayılması necə adlanır?",
        options: ["Wall-to-Wall İllik Sayım", "Cross-Docking", "Cycle Counting (Dövri Sayım)", "Slotting"],
        correctIndex: 2,
        explanation:
          "Cycle Counting (Dövri sayım) əməliyyatları dayandırmadan davamlı dəqiqlik təmin edən sayım metodudur.",
      },
      {
        id: "q6",
        question:
          "Gündəlik sərfiyyatı 50 ədəd, tədarük müddəti (Lead Time) 6 gün və təhlükəsizlik ehtiyatı (Safety Stock) 100 ədəd olan məhsulun Yenidən Sifariş Nöqtəsi (ROP) neçədir?",
        options: ["300 ədəd", "350 ədəd", "400 ədəd", "156 ədəd"],
        correctIndex: 2,
        explanation:
          "ROP = (Gündəlik sərfiyyat × Lead Time) + Safety Stock = (50 × 6) + 100 = 400 ədəd.",
      },
    ],
  },
  {
    id: "quiz-safety",
    title: "Anbar Təhlükəsizliyi (HSE) və Forklift İdarəetmə Testi",
    subtitle: "Forklift operatorları və anbar nəzarətçiləri üçün sertifikat testi",
    category: "Əməyin Təhlükəsizliyi",
    difficulty: "Başlanğıc",
    durationMinutes: 8,
    passingScore: 75,
    isWeekly: false,
    participantsCount: 219,
    questions: [
      {
        id: "s1",
        question:
          "Forklift yüklə hərəkət edərkən çəngəllərin (forks) döşəmədən optimal hündürlüyü nə qədər olmalıdır?",
        options: ["50 - 70 sm", "15 - 20 sm", "1 metr", "Döşəməyə tam toxunmalıdır"],
        correctIndex: 1,
        explanation:
          "Yüklə hərəkət zamanı ağırlıq mərkəzini aşağıda saxlamaq üçün çəngəllər yerdən 15-20 sm hündürlükdə və maçta arxaya meyilli olmalıdır.",
      },
      {
        id: "s2",
        question:
          "Yoxuş aşağı (rampadan enərkən) üzərində yük olan forklift necə hərəkət etməlidir?",
        options: [
          "İrəli istiqamətdə",
          "Arxaya (geriyə) doğru, yük yoxuşun yuxarı tərəfində qalmaqla",
          "Sürəti artıraraq diaqonal",
          "Neytral ötürmədə",
        ],
        correctIndex: 1,
        explanation:
          "Yüklü forklift yoxuşdan enərkən yükün çəngəldən sürüşməməsi üçün həmişə geriyə doğru hərəkət etməlidir.",
      },
      {
        id: "s3",
        question:
          "Rəf ayaqlarında (upright) güclü zərbə nəticəsində əyilmə aşkar edilərsə ilk addım nə olmalıdır?",
        options: [
          "Çəkiclə düzəltmək",
          "Həmin rəf seksiyasını dərhal boşaltmaq, zolağı bağlamaq və texniki xidmətə bildirmək",
          "Yalnız yuxarı mərtəbəyə yük qoymamaq",
          "Növbəti illik sayımı gözləmək",
        ],
        correctIndex: 1,
        explanation:
          "Zədələnmiş rəf ayağı domino effekti ilə uçqun yarada bilər, ona görə dərhal yükdən azad edilməli və təcrid olunmalıdır.",
      },
      {
        id: "s4",
        question:
          "Standart qapalı anbar daxilində forkliftlərin tövsiyə olunan maksimum sürət həddi nə qədərdir?",
        options: ["25 km/saat", "10 - 12 km/saat", "30 km/saat", "Məhdudiyyət yoxdur"],
        correctIndex: 1,
        explanation:
          "Qapalı anbar daxilində təhlükəsiz dayanma məsafəsini qorumaq üçün sürət həddi 10-12 km/saat (piyada zonalarında 5 km/saat) təşkil edir.",
      },
    ],
  },
  {
    id: "quiz-kpi",
    title: "Logistika Riyaziyyatı, KPI və Ehtiyatların Planlaşdırılması",
    subtitle: "Baş anbardarlar və təchizat zənciri analitikləri üçün peşəkar səviyyəli test",
    category: "İnventar və Ehtiyatlar",
    difficulty: "Peşəkar",
    durationMinutes: 12,
    passingScore: 80,
    isWeekly: false,
    participantsCount: 164,
    questions: [
      {
        id: "k1",
        question:
          "İllik satılan malların maya dəyəri (COGS) 2,400,000 AZN, orta anbar qalığı isə 300,000 AZN olarsa, İnventar Dövriyyəsi Əmsalı (Inventory Turnover) neçədir?",
        options: ["6 dəfə", "8 dəfə", "12 dəfə", "4 dəfə"],
        correctIndex: 1,
        explanation:
          "Inventory Turnover = COGS / Orta Ehtiyat = 2,400,000 / 300,000 = 8 dəfə.",
      },
      {
        id: "k2",
        question:
          "XYZ analizində tələbin Variasiya Əmsalı (CV) 0% - 10% aralığında olan məhsullar hansı qrupa daxildir?",
        options: [
          "X qrupu (Sabit və dəqiq proqnozlaşdırılan tələb)",
          "Y qrupu (Mövsümi dəyişkən tələb)",
          "Z qrupu (Stokastik, qeyri-müntəzəm tələb)",
          "C qrupu",
        ],
        correctIndex: 0,
        explanation:
          "CV < 10-15% olan məhsullar X qrupuna daxildir və ən yüksək proqnoz dəqiqliyinə malikdir.",
      },
      {
        id: "k3",
        question:
          "Ümumi sahəsi 5,000 m² olan anbarın 3,250 m² hissəsi bilavasitə rəflər və saxlama zonası üçün istifadə olunursa, Sahədən İstifadə Əmsalı neçə faizdir?",
        options: ["55%", "65%", "75%", "82%"],
        correctIndex: 1,
        explanation:
          "Sahədən istifadə faizi = (3,250 / 5,000) × 100 = 65%.",
      },
      {
        id: "k4",
        question:
          "100 sifarişdən 92-si vaxtında, həmin 92 sifarişin isə 85-i tam miqdarda (qüsursuz) təhvil verilmişdirsə, OTIF göstəricisi neçə faizdir?",
        options: ["92%", "85%", "88.5%", "78.2%"],
        correctIndex: 1,
        explanation:
          "Həm vaxtında, həm də tam həcmdə çatdırılan sifarişlərin sayı 85 olduğu üçün OTIF = 85 / 100 = 85%.",
      },
    ],
  },
  {
    id: "quiz-supply",
    title: "Təchizat Zənciri, ABC/XYZ Analizi və OTIF Performans Testi",
    subtitle: "Modul 3 üzrə tədarük zənciri və ehtiyatların optimallaşdırılması testi",
    category: "Təchizat Zənciri",
    difficulty: "Orta",
    durationMinutes: 10,
    passingScore: 80,
    isWeekly: false,
    participantsCount: 148,
    questions: [
      {
        id: "sc1",
        question:
          "ABC/XYZ matrisində yüksək dövriyyə dəyərinə və ən sabit proqnozlaşdırılan tələbə malik məhsul qrupu hansıdır?",
        options: ["CZ qrupu", "AX qrupu", "BY qrupu", "AZ qrupu"],
        correctIndex: 1,
        explanation:
          "AX qrupu həm dövriyyə dəyəri yüksək (A), həm də tələbi sabit (X) olan məhsullardır və gündəlik nəzarətlə idarə olunur.",
      },
      {
        id: "sc2",
        question:
          "Pərakəndə satışdakı kiçik tələb dəyişməsinin tədarük zəncirinin yuxarı pillələrində daha böyük sifariş dalğalanmaları yaratması necə adlanır?",
        options: [
          "Pareto Effekti",
          "Bullwhip (Qırmanc) Effekti",
          "Cross-Docking",
          "Kaizen Effekti",
        ],
        correctIndex: 1,
        explanation:
          "Bullwhip (Qırmanc) effekti məlumat gecikməsi və partiyalarla sifariş nəticəsində təchizat zəncirində tələb dalğasının böyüməsidir.",
      },
      {
        id: "sc3",
        question:
          "Tədarükçü ilə bağlanan SLA müqaviləsində OTIF ≥ 95% şərti nəyi ifadə edir?",
        options: [
          "Sifarişlərin ən azı 95%-nin həm vaxtında, həm də tam miqdarda çatdırılmasını",
          "Yalnız qiymət endiriminin 95% olmasını",
          "Anbar doluluğunun 95% olmasını",
          "Nəqliyyat vasitələrinin 95% yüklənməsini",
        ],
        correctIndex: 0,
        explanation:
          "OTIF (On-Time In-Full) sifarişlərin həm gecikmədən, həm də kəsirsiz/tam həcmdə təhvil verilmə faizidir.",
      },
      {
        id: "sc4",
        question:
          "Aşağı dövriyyə dəyərinə və qeyri-müntəzəm (stokastik) tələbə malik CZ qrupu mallar üçün hansı strategiya doğrudur?",
        options: [
          "Böyük həcmdə sığorta ehtiyatı yığmaq",
          "Sifariş əsasında (Make/Buy-to-Order) gətirmək və ya çeşidi azaltmaq",
          "Hər gün fiziki sayım etmək",
          "Rampa çıxışına ən yaxın A-zonasında saxlamaq",
        ],
        correctIndex: 1,
        explanation:
          "CZ qrupu mallar ölü stok (Dead Stock) yaratma riski yüksək olduğu üçün yalnız konkret sifariş əsasında gətirilir.",
      },
    ],
  },
  {
    id: "quiz-coldchain",
    title: "Soyuq Zəncir (Cold Chain), HACCP və FEFO Əməliyyatları Testi",
    subtitle: "Modul 5 üzrə temperatur rejimli anbarların idarə olunması testi",
    category: "Soyuq Zəncir",
    difficulty: "Orta",
    durationMinutes: 10,
    passingScore: 80,
    isWeekly: false,
    participantsCount: 132,
    questions: [
      {
        id: "cc1",
        question:
          "Dərin dondurucu (Deep Freeze) anbar kameralarında standart saxlama temperaturu neçə dərəcə olmalıdır?",
        options: [
          "+2°C ilə +8°C arası",
          "-18°C və daha aşağı",
          "0°C ilə +4°C arası",
          "+15°C ilə +25°C arası",
        ],
        correctIndex: 1,
        explanation:
          "Dərin dondurucu kameralarda məhsulun kristal strukturunu və mikrobioloji təhlükəsizliyini qorumaq üçün -18°C və ya daha aşağı temperatur tələb olunur.",
      },
      {
        id: "cc2",
        question:
          "Soyuq zəncir daşımalarında yol boyu temperatur tarixçəsini fasiləsiz qeydə alan cihaz necə adlanır?",
        options: ["Barkod Skaner", "Datalogger (Termoqraf)", "Hidrometr", "Takometr"],
        correctIndex: 1,
        explanation:
          "Datalogger daşıma və saxlama müddətində temperaturun hər dəqiqəlik qrafikini yaddaşda saxlayan rəqəmsal nəzarət cihazıdır.",
      },
      {
        id: "cc3",
        question:
          "Soyuducu kamerada paletlər ilə divar/tavan arasında sərbəst hava dövranı üçün minimum nə qədər məsafə saxlanmalıdır?",
        options: [
          "Tam divara sıxılmalıdır",
          "Minimum 30 - 50 sm",
          "Minimum 2 metr",
          "Məsafə tələb olunmur",
        ],
        correctIndex: 1,
        explanation:
          "Soyuq havanın paletlər ətrafında bərabər dövr etməsi və lokal qızma nöqtələrinin yaranmaması üçün divar və tavandan 30-50 sm ara saxlanılır.",
      },
      {
        id: "cc4",
        question:
          "Soyuq anbara iki partiya süd məhsulu daxil olub: 1-ci partiya 01 Mayda gəlib (son tarix: 25 May), 2-ci partiya 05 Mayda gəlib (son tarix: 18 May). Hansı partiya birinci çıxarılmalıdır?",
        options: [
          "1-ci partiya (FIFO qaydasına görə)",
          "2-ci partiya (FEFO qaydasına görə son istifadə tarixi 18 May olduğu üçün)",
          "Hər ikisi eyni vaxtda",
          "İstənilən partiya",
        ],
        correctIndex: 1,
        explanation:
          "FEFO (First Expired, First Out) qaydasına görə daha gec qəbul edilsə belə, son istifadə tarixi daha tez bitən (18 May) 2-ci partiya ilk çıxarılmalıdır.",
      },
    ],
  },
  {
    id: "quiz-excel-basic",
    title: "Excel Başlanğıc: Anbar Cədvəlləri və Təməl Düsturlar Testi",
    subtitle: "Anbar uçotu üçün təməl Excel bilikləri, xana formatları və riyazi funksiyalar",
    category: "Excel Proqramı",
    difficulty: "Başlanğıc",
    durationMinutes: 8,
    passingScore: 80,
    isWeekly: false,
    participantsCount: 285,
    questions: [
      {
        id: "exb1",
        question:
          "Excel-də A2:A100 diapazonundakı bütün mal qalıqlarının cəmini hesablamaq üçün hansı düstur yazılmalıdır?",
        options: [
          "=COUNT(A2:A100)",
          "=SUM(A2:A100)",
          "=AVERAGE(A2:A100)",
          "=MAX(A2:A100)",
        ],
        correctIndex: 1,
        explanation:
          "=SUM(A2:A100) funksiyası seçilmiş diapazondakı bütün ədədi dəyərlərin (anbar qalıqlarının) cəmini hesablayır.",
      },
      {
        id: "exb2",
        question:
          "Excel-də düsturu aşağı sətirlərə sürüşdürərkən (kopyalayarkən) xana ünvanının dəyişməz (mütləq istinad) qalması üçün hansı simvoldan istifadə olunur və hansı düymə sıxılır?",
        options: [
          "# simvolu (F2 düyməsi)",
          "$ simvolu — məsələn $B$2 (F4 düyməsi)",
          "& simvolu (F5 düyməsi)",
          "% simvolu (Ctrl+D)",
        ],
        correctIndex: 1,
        explanation:
          "F4 düyməsi ilə əlavə olunan $ simvolu ($B$2) xana ünvanını kilidləyir (mütləq istinad edir) və düstur sürükləndikdə ünvan dəyişmir.",
      },
      {
        id: "exb3",
        question:
          "Anbar siyahısında neçə sətirdə məhsul adının (mətn və ya ədəd olmasından asılı olmayaraq dolu xanaların) yazıldığını tapmaq üçün hansı funksiya istifadə olunur?",
        options: [
          "=COUNTA(B2:B500)",
          "=COUNTBLANK(B2:B500)",
          "=SUM(B2:B500)",
          "=MIN(B2:B500)",
        ],
        correctIndex: 0,
        explanation:
          "COUNT yalnız ədədləri sayır, COUNTA isə həm mətn (SKU adı, kod), həm də ədəd olan bütün dolu xanaları sayır.",
      },
      {
        id: "exb4",
        question:
          "Böyük anbar cədvəlində aşağı doğru hərəkət edərkən 1-ci başlıq sətrinin (Header) ekranda sabit qalması üçün hansı menyu əmri seçilir?",
        options: [
          "Data → Text to Columns",
          "View → Freeze Panes → Freeze Top Row",
          "Home → Wrap Text",
          "Insert → Table",
        ],
        correctIndex: 1,
        explanation:
          "View → Freeze Panes → Freeze Top Row əmri cədvəlin başlıq sətrini dondurur və minlərlə sətir aşağı düşdükdə belə sütun adları görünür.",
      },
      {
        id: "exb5",
        question:
          "Barkod və ya SKU kodlarının əvvəlindəki sıfırların (məsələn, 004582) Excel tərəfindən silinməməsi üçün xanaya hansı format verilməlidir?",
        options: [
          "Number (Ədəd)",
          "Currency (Valyuta)",
          "Text (Mətn formatı)",
          "Percentage (Faiz)",
        ],
        correctIndex: 2,
        explanation:
          "Ədəd formatında öndəki sıfırlar riyazi olaraq silinir. Barkod və SKU kodlarını qorumaq üçün sütun Text formatına keçirilir.",
      },
    ],
  },
  {
    id: "quiz-excel-intermediate",
    title: "Anbar Üçün Orta Excel: VLOOKUP, SUMIFS və Məntiqi Düsturlar Testi",
    subtitle: "SKU axtarışı, şərti cəmləmə və kritik qalıq xəbərdarlığı düsturları",
    category: "Excel Proqramı",
    difficulty: "Orta",
    durationMinutes: 10,
    passingScore: 80,
    isWeekly: false,
    participantsCount: 210,
    questions: [
      {
        id: "exi1",
        question:
          "=VLOOKUP(A2, Qiymetler!$A$2:$D$500, 3, FALSE) düsturundakı sonuncu FALSE (və ya 0) arqumenti nəyi bildirir?",
        options: [
          "Təxmini uyğunluğu",
          "Tam (dəqiq) uyğunluqla SKU kodunun axtarılmasını",
          "Sütunların azalan sıra ilə düzülməsini",
          "Xətanın gizlədilməsini",
        ],
        correctIndex: 1,
        explanation:
          "Anbar SKU və barkod axtarışlarında həmişə FALSE (0) yazılır ki, yalnız 100% dəqiq üst-üstə düşən kodun məlumatı gətirilsin.",
      },
      {
        id: "exi2",
        question:
          "Yalnız 'A-Zonası'nda yerləşən VƏ kateqoriyası 'Qida' olan məhsulların ümumi qalığını cəmləmək üçün hansı funksiya istifadə edilməlidir?",
        options: ["=SUM()", "=SUMIF()", "=SUMIFS()", "=COUNTIF()"],
        correctIndex: 2,
        explanation:
          "Birdən çox şərtə (həm Zona = A, həm də Kateqoriya = Qida) əsasən cəmləmə aparmaq üçün =SUMIFS() funksiyasından istifadə olunur.",
      },
      {
        id: "exi3",
        question:
          "Əgər C2 xanasındakı faktiki qalıq D2 xanasındakı Minimum Qalıqdan (ROP) azdırsa 'SİFARİŞ VER', əks halda 'NORMAL' yazılması üçün düzgün düstur hansıdır?",
        options: [
          "=IF(C2<D2, \"SİFARİŞ VER\", \"NORMAL\")",
          "=SUMIF(C2<D2, \"SİFARİŞ VER\")",
          "=VLOOKUP(C2, D2, \"NORMAL\")",
          "=AND(C2<D2, \"SİFARİŞ VER\")",
        ],
        correctIndex: 0,
        explanation:
          "=IF(şərt, doğru_olarsa, yanlış_olarsa) məntiqi funksiyası qalığı ROP ilə müqayisə edib avtomatik xəbərdarlıq mətni çıxarır.",
      },
      {
        id: "exi4",
        question:
          "VLOOKUP zamanı axtarılan SKU tapılmadıqda yaranan #N/A xətasının əvəzinə 'Tapılmadı' yazmaq üçün düstur hansı funksiya ilə əhatə olunmalıdır?",
        options: [
          "=ISNUMBER()",
          "=IFERROR(VLOOKUP(...), \"Tapılmadı\")",
          "=ROUND()",
          "=PROPER()",
        ],
        correctIndex: 1,
        explanation:
          "=IFERROR(düstur, xəta_mətni) funksiyası hesabatlarda #N/A və #DIV/0! kimi xətaları təmiz mətn və ya 0 ilə əvəz edir.",
      },
    ],
  },
  {
    id: "quiz-excel-pro",
    title: "Peşəkar Anbar Excel: Pivot Table, FIFO/FEFO və ABC Analizi Testi",
    subtitle: "Böyük həcmli anbar bazalarının təhlili, yararlılıq müddəti izlənməsi və stok analitikası",
    category: "Excel Proqramı",
    difficulty: "Peşəkar",
    durationMinutes: 12,
    passingScore: 80,
    isWeekly: false,
    participantsCount: 176,
    questions: [
      {
        id: "exp1",
        question:
          "10,000 sətirlik hərəkət jurnalından saniyələr içində anbarlar və aylar üzrə mədaxil/məxaric icmalını çıxarmaq üçün ən effektiv Excel aləti hansıdır?",
        options: [
          "Manual filtr və kalkulyator",
          "Pivot Table (Yekun Cədvəl)",
          "Find & Replace",
          "Goal Seek",
        ],
        correctIndex: 1,
        explanation:
          "Pivot Table heç bir düstur yazmadan minlərlə sətirlik məlumatı kateqoriya, anbar və tarixlər üzrə qruplaşdırıb hesabat verir.",
      },
      {
        id: "exp2",
        question:
          "Məhsulun son istifadə tarixinə (E2 xanası) bu gündən etibarən neçə gün qaldığını dinamik hesablamaq üçün hansı düstur yazılır?",
        options: [
          "=E2 - TODAY()",
          "=TODAY() + E2",
          "=YEAR(E2)",
          "=LEN(E2)",
        ],
        correctIndex: 0,
        explanation:
          "=E2 - TODAY() düsturu son istifadə tarixindən cari tarixi çıxaraq qalıq yararlılıq günlərini hər gün avtomatik yeniləyir.",
      },
      {
        id: "exp3",
        question:
          "1C-dən çıxarılmış cədvəldə təkrarlanan (dublikat) SKU kodlarını rəngləmək üçün hansı alətdən istifadə olunur?",
        options: [
          "Conditional Formatting → Highlight Cells Rules → Duplicate Values",
          "Page Layout → Margins",
          "Review → Protect Sheet",
          "Formulas → Name Manager",
        ],
        correctIndex: 0,
        explanation:
          "Conditional Formatting → Duplicate Values cədvəldəki bütün təkrarlanan SKU və ya partiya nömrələrini dərhal rəngləyib göstərir.",
      },
      {
        id: "exp4",
        question:
          "Excel-də ABC analizi qurarkən kumulyativ (artan) dövriyyə faizini hesablamaq üçün birinci sətirdən cari sətrə qədər genişlənən diapazon necə yazılır?",
        options: [
          "=SUM(C2:C2)/SUM(C2:C100)",
          "=SUM($C$2:C2)/$C$101",
          "=AVERAGE($C$2:$C$100)",
          "=COUNT($C$2:C2)",
        ],
        correctIndex: 1,
        explanation:
          "$C$2:C2 yazılışında başlanğıc xanası ($C$2) kilidlənir, bitiş xanası (C2) isə aşağı çəkildikcə C3, C4 olaraq genişlənib kumulyativ cəmi verir.",
      },
    ],
  },
  {
    id: "quiz-first-aid",
    title: "İlkin Tibbi Yardım və Anbar Qəzalarında İlk Müdaxilə Testi",
    subtitle: "Anbar sahəsində zədələnmə, yanıq, qanaxma və huş itirmə hallarında ilkin yardım",
    category: "İlkin Tibbi Yardım",
    difficulty: "Başlanğıc",
    durationMinutes: 8,
    passingScore: 80,
    isWeekly: false,
    participantsCount: 145,
    questions: [
      {
        id: "fa1",
        question:
          "Anbarda işçinin əlində güclü arterial (al-qırmızı, fışqıran) qanaxma baş verərsə ilk təxirəsalınmaz addım nə olmalıdır?",
        options: [
          "Yaranı su ilə yumaq",
          "Qanaxma yerindən yuxarı hissəyə sıxıcı sarğı / turniket tətbiq etmək və təcili yardım çağırmaq",
          "Yaranın üzərinə spirt tökmək",
          "İşçini ayaq üstə gəzdirmək",
        ],
        correctIndex: 1,
        explanation:
          "Arterial qanaxmada qan itkisi çox sürətli olduğu üçün dərhal yaranın üzərinə təzyiq göstərilməli, lazım gəldikdə yuxarı nahiyəyə turniket/sıxıcı sarğı qoyulmalıdır.",
      },
      {
        id: "fa2",
        question:
          "Kimyəvi maddə (turşu və ya qələvi) işçinin gözünə sıçrayarsa ilk nə edilməlidir?",
        options: [
          "Gözü əllə ovxalamaq",
          "Dərhal göz yuma məntəqəsində (Eye Wash) ən azı 15 dəqiqə bol axar su ilə yumaq",
          "Gözə yağlı krem çəkmək",
          "Sadəcə gözü bağlayıb gözləmək",
        ],
        correctIndex: 1,
        explanation:
          "Kimyəvi yanıqlarda vaxt itirmədən göz qapaqlarını açıq saxlayaraq minimum 15 dəqiqə təmiz axar su ilə yumaq korluq riskini aradan qaldırır.",
      },
      {
        id: "fa3",
        question:
          "Ağır palet qaldırarkən bel və ya əzələ burxulması (dartılması) zamanı ilk 24-48 saatda hansı müdaxilə düzgündür?",
        options: [
          "İsti kompres qoymaq",
          "İstirahət vermək və zədələnmiş nahiyəyə parça üzərindən soyuq (buz) kompres tətbiq etmək",
          "Güclü masaj etmək",
          "Ağır işə davam etmək",
        ],
        correctIndex: 1,
        explanation:
          "Burxulma və əzilmələrdə ilk 24-48 saatda soyuq kompres şişkinliyi və daxili qansızmanı azaldır; isti kompres isə şişi artırır.",
      },
      {
        id: "fa4",
        question:
          "Huşunu itirmiş, lakin normal nəfəs alan zərərçəkmiş şəxs təcili yardım gələnə qədər hansı vəziyyətdə saxlanmalıdır?",
        options: [
          "Üzüüstə tam düz",
          "Yan tərəfə çevrilmiş sabit bərpa vəziyyətində (Recovery Position)",
          "Oturmuş vəziyyətdə",
          "Başı aşağı sallanmış halda",
        ],
        correctIndex: 1,
        explanation:
          "Recovery Position (sabit yan vəziyyət) dilin geriyə qaçmasının və nəfəs yollarının tutulmasının qarşısını alır.",
      },
    ],
  },
]

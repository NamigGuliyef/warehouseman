import React, { useState, useEffect, useMemo } from "react"
import { useSearchParams, Link } from "react-router-dom"
import { motion, AnimatePresence, useScroll, useSpring } from "framer-motion"
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  ComposedChart,
  Area,
} from "recharts"
import {
  Warehouse,
  Truck,
  PackageCheck,
  BarChart3,
  Box,
  Users,
  Save,
  History,
  Trash2,
  CheckCircle2,
  Info,
  Sparkles,
  Printer,
  RotateCcw,
  ArrowUpRight,
  ShieldCheck,
  AlertTriangle,
  Layers,
  Calculator,
  Gauge,
} from "lucide-react"
import { useAddCalculationMutation, useCalculationsQuery } from "@/services/api"
import { storageService } from "@/services/storageService"
import { AwwwardsSelect } from "@/components/motion/AwwwardsSelect"
import { CrossRibbonsDivider } from "@/components/motion/VelocityRibbon"
import { cn, formatNumber } from "@/lib/utils"

export type CalculatorTabType =
  | "capacity"
  | "forklift"
  | "eoq"
  | "cbm"
  | "abc"
  | "picking"

interface PracticalCheckOption {
  id: string
  text: string
  correct: boolean
  explain: string
}

export const CalculatorsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialTab = (searchParams.get("tab") as CalculatorTabType) || "capacity"
  const [activeTab, setActiveTab] = useState<CalculatorTabType>(initialTab)
  const [savedToast, setSavedToast] = useState<string | null>(null)
  const [selectedPreset, setSelectedPreset] = useState<string>("fmcg")
  const [selectedQuizAnswer, setSelectedQuizAnswer] =
    useState<PracticalCheckOption | null>(null)

  // Scroll Progress Laser Bar
  const { scrollYProgress } = useScroll()
  const smoothScrollProgress = useSpring(scrollYProgress, {
    damping: 28,
    stiffness: 180,
    restDelta: 0.001,
  })

  const { data: history = [], refetch: refetchHistory } = useCalculationsQuery()
  const addCalcMutation = useAddCalculationMutation()

  useEffect(() => {
    const t = searchParams.get("tab") as CalculatorTabType
    if (
      t &&
      ["capacity", "forklift", "eoq", "cbm", "abc", "picking"].includes(t)
    ) {
      setActiveTab(t)
      setSelectedQuizAnswer(null)
    }
  }, [searchParams])

  const handleTabChange = (tab: CalculatorTabType) => {
    setActiveTab(tab)
    setSearchParams({ tab })
    setSelectedQuizAnswer(null)
  }

  const triggerSavedToast = (msg: string) => {
    setSavedToast(msg)
    setTimeout(() => setSavedToast(null), 3500)
  }

  // =========================================================================
  // 1. ANBAR TUTUMU VƏ PALET YERİ (CAPACITY) STATES
  // =========================================================================
  const [totalArea, setTotalArea] = useState<number>(4500)
  const [aisleAndDockPercent, setAisleAndDockPercent] = useState<number>(42)
  const [rackLevels, setRackLevels] = useState<number>(5)
  const [areaPerPallet, setAreaPerPallet] = useState<number>(1.4)
  const [targetUtilization, setTargetUtilization] = useState<number>(85)
  const [rackSystemType, setRackSystemType] = useState<string>("reach")

  // =========================================================================
  // 2. FORKLİFT VƏ REACH TRUCK PARKI (FORKLIFT) STATES
  // =========================================================================
  const [dailyPallets, setDailyPallets] = useState<number>(960)
  const [cycleTimeMinutes, setCycleTimeMinutes] = useState<number>(2.8)
  const [shiftHours, setShiftHours] = useState<number>(8)
  const [shiftsPerDay, setShiftsPerDay] = useState<number>(2)
  const [efficiencyPercent, setEfficiencyPercent] = useState<number>(82)
  const [forkliftBatteryType, setForkliftBatteryType] = useState<string>("li-ion")

  // =========================================================================
  // 3. EOQ (WILSON MODELİ), ROP VƏ SAFETY STOCK STATES
  // =========================================================================
  const [annualDemand, setAnnualDemand] = useState<number>(36000)
  const [orderCost, setOrderCost] = useState<number>(180)
  const [holdingCostPerUnit, setHoldingCostPerUnit] = useState<number>(6)
  const [leadTimeDays, setLeadTimeDays] = useState<number>(7)
  const [maxLeadTimeDays, setMaxLeadTimeDays] = useState<number>(12)
  const [serviceLevelZ, setServiceLevelZ] = useState<string>("1.65") // 95% SLA

  // =========================================================================
  // 4. CBM KUBATURA, AVRO-PALET VƏ TİR / KONTEYNER YÜKLƏMƏ STATES
  // =========================================================================
  const [boxLengthCm, setBoxLengthCm] = useState<number>(40)
  const [boxWidthCm, setBoxWidthCm] = useState<number>(30)
  const [boxHeightCm, setBoxHeightCm] = useState<number>(30)
  const [boxCount, setBoxCount] = useState<number>(420)
  const [boxWeightKg, setBoxWeightKg] = useState<number>(12)
  const [vehicleType, setVehicleType] = useState<string>("tir33")

  // =========================================================================
  // 5. ABC / XYZ VƏ EHTİYAT DÖVRİYYƏSİ (ITO / DSI) STATES
  // =========================================================================
  const [annualCOGS, setAnnualCOGS] = useState<number>(3600000)
  const [averageInventoryValue, setAverageInventoryValue] =
    useState<number>(420000)
  const [skuCountA, setSkuCountA] = useState<number>(180)
  const [skuCountB, setSkuCountB] = useState<number>(320)
  const [skuCountC, setSkuCountC] = useState<number>(700)
  const [demandStdDevPercent, setDemandStdDevPercent] = useState<number>(14)

  // =========================================================================
  // 6. SİFARİŞ YIĞIMI (ORDER PICKING), ŞTAT VƏ RAMPA (DOCK) STATES
  // =========================================================================
  const [dailyOrderLines, setDailyOrderLines] = useState<number>(4200)
  const [pickerLinesPerHour, setPickerLinesPerHour] = useState<number>(48)
  const [dailyTrucksCount, setDailyTrucksCount] = useState<number>(28)
  const [truckOrderCapacity, setTruckOrderCapacity] = useState<number>(350)
  const [truckDockMinutes, setTruckDockMinutes] = useState<number>(50)
  const [pickingShiftHours, setPickingShiftHours] = useState<number>(8)

  // =========================================================================
  // SECTOR PRESET HANDLER
  // =========================================================================
  const handleApplySectorPreset = (preset: string) => {
    setSelectedPreset(preset)
    setSelectedQuizAnswer(null)

    if (preset === "fmcg") {
      setTotalArea(4500)
      setAisleAndDockPercent(42)
      setRackLevels(5)
      setAreaPerPallet(1.4)
      setTargetUtilization(85)
      setDailyPallets(960)
      setCycleTimeMinutes(2.8)
      setAnnualDemand(36000)
      setOrderCost(180)
      setHoldingCostPerUnit(6)
      setLeadTimeDays(7)
      setMaxLeadTimeDays(12)
      setBoxLengthCm(40)
      setBoxWidthCm(30)
      setBoxHeightCm(30)
      setBoxCount(420)
      setBoxWeightKg(12)
      setAnnualCOGS(3600000)
      setAverageInventoryValue(420000)
      setDailyOrderLines(4200)
      setPickerLinesPerHour(48)
      setDailyTrucksCount(28)
    } else if (preset === "coldchain") {
      setTotalArea(3200)
      setAisleAndDockPercent(36)
      setRackLevels(6)
      setAreaPerPallet(1.3)
      setTargetUtilization(88)
      setDailyPallets(740)
      setCycleTimeMinutes(3.2)
      setAnnualDemand(64000)
      setOrderCost(250)
      setHoldingCostPerUnit(14)
      setLeadTimeDays(4)
      setMaxLeadTimeDays(7)
      setBoxLengthCm(50)
      setBoxWidthCm(40)
      setBoxHeightCm(25)
      setBoxCount(360)
      setBoxWeightKg(16)
      setAnnualCOGS(5400000)
      setAverageInventoryValue(380000)
      setDailyOrderLines(3100)
      setPickerLinesPerHour(42)
      setDailyTrucksCount(24)
    } else if (preset === "ecommerce") {
      setTotalArea(6800)
      setAisleAndDockPercent(48)
      setRackLevels(4)
      setAreaPerPallet(1.5)
      setTargetUtilization(82)
      setDailyPallets(1250)
      setCycleTimeMinutes(2.4)
      setAnnualDemand(52000)
      setOrderCost(120)
      setHoldingCostPerUnit(4.5)
      setLeadTimeDays(5)
      setMaxLeadTimeDays(9)
      setBoxLengthCm(35)
      setBoxWidthCm(25)
      setBoxHeightCm(20)
      setBoxCount(650)
      setBoxWeightKg(6.5)
      setAnnualCOGS(6200000)
      setAverageInventoryValue(510000)
      setDailyOrderLines(8500)
      setPickerLinesPerHour(65)
      setDailyTrucksCount(36)
    } else if (preset === "industrial") {
      setTotalArea(8000)
      setAisleAndDockPercent(45)
      setRackLevels(6)
      setAreaPerPallet(1.6)
      setTargetUtilization(85)
      setDailyPallets(580)
      setCycleTimeMinutes(3.8)
      setAnnualDemand(18000)
      setOrderCost(420)
      setHoldingCostPerUnit(18)
      setLeadTimeDays(14)
      setMaxLeadTimeDays(22)
      setBoxLengthCm(60)
      setBoxWidthCm(40)
      setBoxHeightCm(45)
      setBoxCount(180)
      setBoxWeightKg(28)
      setAnnualCOGS(4800000)
      setAverageInventoryValue(920000)
      setDailyOrderLines(1600)
      setPickerLinesPerHour(28)
      setDailyTrucksCount(16)
    } else if (preset === "pharma") {
      setTotalArea(2800)
      setAisleAndDockPercent(44)
      setRackLevels(5)
      setAreaPerPallet(1.35)
      setTargetUtilization(80)
      setDailyPallets(420)
      setCycleTimeMinutes(3.0)
      setAnnualDemand(28000)
      setOrderCost(310)
      setHoldingCostPerUnit(16)
      setLeadTimeDays(10)
      setMaxLeadTimeDays(15)
      setBoxLengthCm(30)
      setBoxWidthCm(25)
      setBoxHeightCm(22)
      setBoxCount(300)
      setBoxWeightKg(8)
      setAnnualCOGS(7500000)
      setAverageInventoryValue(840000)
      setDailyOrderLines(3800)
      setPickerLinesPerHour(52)
      setDailyTrucksCount(18)
    }
  }

  // =========================================================================
  // DERIVED ENGINEERING CALCULATIONS
  // =========================================================================

  // 1. Capacity Calculations
  const netStorageArea = Math.max(
    0,
    totalArea * (1 - aisleAndDockPercent / 100)
  )
  const aisleArea = Math.round(totalArea * (aisleAndDockPercent / 100) * 0.65)
  const dockStagingArea = Math.round(
    totalArea * (aisleAndDockPercent / 100) * 0.35
  )
  const groundPalletSlots = Math.floor(
    netStorageArea / Math.max(0.8, areaPerPallet)
  )
  const maxPhysicalPallets = groundPalletSlots * Math.max(1, rackLevels)
  const effectiveOperationalPallets = Math.floor(
    maxPhysicalPallets * (targetUtilization / 100)
  )
  const honeycombingBufferSlots =
    maxPhysicalPallets - effectiveOperationalPallets

  const capacityChartData = [
    {
      name: "Xalis Rəf Zonası",
      Sahe: Math.round(netStorageArea),
      Palet: effectiveOperationalPallets,
    },
    {
      name: "Keçid Koridorları",
      Sahe: aisleArea,
      Palet: honeycombingBufferSlots,
    },
    {
      name: "Qəbul & Dock Zonası",
      Sahe: dockStagingArea,
      Palet: groundPalletSlots,
    },
  ]

  // 2. Forklift Calculations
  const totalEffectiveMinutesPerForklift =
    shiftHours * 60 * shiftsPerDay * (efficiencyPercent / 100)
  const palletsPerForkliftPerDay = Math.max(
    1,
    totalEffectiveMinutesPerForklift / Math.max(0.5, cycleTimeMinutes)
  )
  const exactForklifts = dailyPallets / palletsPerForkliftPerDay
  const recommendedForklifts = Math.ceil(exactForklifts)
  const reserveFleetWithBuffer = Math.ceil(exactForklifts * 1.15)
  const palletsPerHourSingle = Math.round(
    (60 / Math.max(0.5, cycleTimeMinutes)) * (efficiencyPercent / 100)
  )
  const requiredOperators = recommendedForklifts * shiftsPerDay

  const forkliftChartData = Array.from({ length: 6 }, (_, i) => {
    const count = Math.max(1, recommendedForklifts - 2 + i)
    return {
      texnika: `${count} Texnika`,
      GundelikTutum: Math.round(count * palletsPerForkliftPerDay),
      Telebat: dailyPallets,
    }
  })

  // 3. EOQ & Safety Stock Calculations
  const eoqResult = Math.round(
    Math.sqrt(
      (2 * annualDemand * orderCost) / Math.max(0.1, holdingCostPerUnit)
    )
  )
  const dailyDemand = annualDemand / 365
  const zFactor = parseFloat(serviceLevelZ) || 1.65
  const safetyStock = Math.round(
    dailyDemand *
      Math.max(1, maxLeadTimeDays - leadTimeDays) *
      (zFactor / 1.65)
  )
  const reorderPoint = Math.round(dailyDemand * leadTimeDays + safetyStock)
  const annualOrdersCount = +(annualDemand / Math.max(1, eoqResult)).toFixed(1)
  const daysBetweenOrders = Math.round(365 / Math.max(0.5, annualOrdersCount))
  const totalAnnualInventoryCost = Math.round(
    (annualDemand / Math.max(1, eoqResult)) * orderCost +
      (eoqResult / 2) * holdingCostPerUnit
  )

  const eoqChartData = [0.5, 0.75, 1, 1.25, 1.5, 1.8].map((multiplier) => {
    const q = Math.max(10, Math.round(eoqResult * multiplier))
    const orderingCost = Math.round((annualDemand / q) * orderCost)
    const holdingCost = Math.round((q / 2) * holdingCostPerUnit)
    return {
      miqdar: `${q} əd`,
      SifarisXerci: orderingCost,
      SaxlamaXerci: holdingCost,
      UmumiXerc: orderingCost + holdingCost,
    }
  })

  // 4. CBM, Euro-Pallet & TIR/Container Calculations
  const singleBoxCbm = (boxLengthCm * boxWidthCm * boxHeightCm) / 1000000
  const totalCbm = +(singleBoxCbm * boxCount).toFixed(2)
  const totalGrossWeightKg = Math.round(boxCount * boxWeightKg)
  const euroPalletsRequired = Math.max(1, Math.ceil(totalCbm / 1.15))
  const weightPerPalletKg = Math.round(
    totalGrossWeightKg / Math.max(1, euroPalletsRequired)
  )
  const isRackOverload = weightPerPalletKg > 1100

  const vehicleSpecs = useMemo(() => {
    if (vehicleType === "container40") {
      return {
        name: "40ft High-Cube Konteyner",
        maxPallets: 25,
        maxCbm: 76,
        maxWeightKg: 26500,
      }
    }
    if (vehicleType === "container20") {
      return {
        name: "20ft Dry Konteyner",
        maxPallets: 11,
        maxCbm: 33,
        maxWeightKg: 21700,
      }
    }
    return {
      name: "Standart Tentli TİR (13.6m)",
      maxPallets: 33,
      maxCbm: 82,
      maxWeightKg: 22000,
    }
  }, [vehicleType])

  const palletFillPercent = Math.min(
    100,
    Math.round((euroPalletsRequired / vehicleSpecs.maxPallets) * 100)
  )
  const volumeFillPercent = Math.min(
    100,
    Math.round((totalCbm / vehicleSpecs.maxCbm) * 100)
  )
  const weightFillPercent = Math.min(
    100,
    Math.round((totalGrossWeightKg / vehicleSpecs.maxWeightKg) * 100)
  )
  const vehiclesNeeded = Math.max(
    1,
    Math.ceil(
      Math.max(
        euroPalletsRequired / vehicleSpecs.maxPallets,
        totalCbm / vehicleSpecs.maxCbm,
        totalGrossWeightKg / vehicleSpecs.maxWeightKg
      )
    )
  )

  const cbmChartData = [
    {
      kriteriya: "Palet Yeri Tutumu",
      Faktiki: palletFillPercent,
      BoşEhtiyat: Math.max(0, 100 - palletFillPercent),
    },
    {
      kriteriya: "Həcm (CBM) Tutumu",
      Faktiki: volumeFillPercent,
      BoşEhtiyat: Math.max(0, 100 - volumeFillPercent),
    },
    {
      kriteriya: "Tonaj (Çəki) Limiti",
      Faktiki: weightFillPercent,
      BoşEhtiyat: Math.max(0, 100 - weightFillPercent),
    },
  ]

  // 5. ABC / XYZ & Inventory Turnover Calculations
  const inventoryTurnover = +(
    annualCOGS / Math.max(1, averageInventoryValue)
  ).toFixed(2)
  const daysSalesOfInventory = Math.round(
    365 / Math.max(0.1, inventoryTurnover)
  )
  const totalSkus = skuCountA + skuCountB + skuCountC
  const xyzClassLetter =
    demandStdDevPercent <= 15 ? "X" : demandStdDevPercent <= 35 ? "Y" : "Z"
  const xyzCategoryLabel =
    demandStdDevPercent <= 15
      ? "X (Sabit tələb — Yüksək proqnoz dəqiqliyi)"
      : demandStdDevPercent <= 35
      ? "Y (Mövsümi dalğalanan tələb)"
      : "Z (Stokastik / Qeyri-müntəzəm tələb)"

  const abcChartData = [
    {
      qrup: "A Qrupu (80% Dəyər)",
      PayDeyer: 80,
      PaySKU: Math.round((skuCountA / Math.max(1, totalSkus)) * 100),
      DovrMeblegi: Math.round(annualCOGS * 0.8),
    },
    {
      qrup: "B Qrupu (15% Dəyər)",
      PayDeyer: 15,
      PaySKU: Math.round((skuCountB / Math.max(1, totalSkus)) * 100),
      DovrMeblegi: Math.round(annualCOGS * 0.15),
    },
    {
      qrup: "C Qrupu (5% Dəyər)",
      PayDeyer: 5,
      PaySKU: Math.round((skuCountC / Math.max(1, totalSkus)) * 100),
      DovrMeblegi: Math.round(annualCOGS * 0.05),
    },
  ]

  // 6. Order Picking & Dock Door Calculations
  const effectivePickHours = pickingShiftHours * 0.85 // 85% labor utilization
  const linesPerPickerPerDay = Math.max(
    1,
    Math.round(pickerLinesPerHour * effectivePickHours)
  )
  const requiredPickers = Math.ceil(dailyOrderLines / linesPerPickerPerDay)
  const requiredPackersAndCheckers = Math.max(
    1,
    Math.ceil(requiredPickers * 0.35)
  )
  const avgLinesPerTruck = Math.round(
    dailyOrderLines / Math.max(1, dailyTrucksCount)
  )
  const requiredTrucksByVolume = Math.max(
    1,
    Math.ceil(dailyOrderLines / Math.max(1, truckOrderCapacity))
  )
  const isTruckCapacityExceeded = avgLinesPerTruck > truckOrderCapacity
  const totalDockMinutesNeeded = dailyTrucksCount * truckDockMinutes
  const availableMinutesPerDockDoor = pickingShiftHours * 60 * 0.85
  const requiredDockDoors = Math.max(
    1,
    Math.ceil(totalDockMinutesNeeded / availableMinutesPerDockDoor)
  )
  const dockUtilizationPercent = Math.min(
    100,
    Math.round(
      (totalDockMinutesNeeded /
        (requiredDockDoors * availableMinutesPerDockDoor)) *
        100
    )
  )

  const pickingChartData = [
    {
      saat: "09:00-11:00",
      YigilanSetir: Math.round(dailyOrderLines * 0.28),
      Norma: Math.round((dailyOrderLines / pickingShiftHours) * 2),
    },
    {
      saat: "11:00-13:00",
      YigilanSetir: Math.round(dailyOrderLines * 0.32),
      Norma: Math.round((dailyOrderLines / pickingShiftHours) * 2),
    },
    {
      saat: "14:00-16:00",
      YigilanSetir: Math.round(dailyOrderLines * 0.24),
      Norma: Math.round((dailyOrderLines / pickingShiftHours) * 2),
    },
    {
      saat: "16:00-18:00",
      YigilanSetir: Math.round(dailyOrderLines * 0.16),
      Norma: Math.round((dailyOrderLines / pickingShiftHours) * 2),
    },
  ]

  // =========================================================================
  // DYNAMIC AI PRACTICAL LEARNER SCENARIO PER TAB
  // =========================================================================
  const activePracticalScenario = useMemo(() => {
    if (activeTab === "capacity") {
      return {
        title: "Anbar Tutumu və 85% Doluluq Qaydası Yoxlaması",
        question: `Hesablamaya əsasən anbarın maksimum fiziki tutumu ${maxPhysicalPallets.toLocaleString()} palet yeri, optimal operativ tutumu isə (${targetUtilization}%) ${effectiveOperationalPallets.toLocaleString()} paletdir. Niyə ${honeycombingBufferSlots.toLocaleString()} palet hücrəsi ehtiyat bufer kimi boş saxlanılır?`,
        options: [
          {
            id: "cap-1",
            text: `Yeni gələn partiyaların (Put-Away) gecikmədən yerləşdirilməsi və 'Honeycombing' tıxacının qarşısını almaq üçün (${honeycombingBufferSlots.toLocaleString()} bufer yeri)`,
            correct: true,
            explain: `Tamamilə doğrudur! Anbar doluluğu 85-90%-i keçdikdə forklift operatorları boş hücrə tapmaq üçün əlavə məsafə qət edir və əməliyyat sürəti 35%-ə qədər düşür.`,
          },
          {
            id: "cap-2",
            text: "Yalnız yanğın təhlükəsizliyi sensorlarının işləməsi üçün üst mərtəbələr boş qalmalıdır",
            correct: false,
            explain:
              "Yanlışdır. Sprinklers üçün rəf üstü məsafə layihələndirmə zamanı nəzərə alınır; 15% bufer birbaşa operativ manevr üçündür.",
          },
          {
            id: "cap-3",
            text: "Boş saxlanılan yerlər yalnız brak və karantin mallar üçün ayrılır",
            correct: false,
            explain:
              "Yanlışdır. Karantin zonası ayrıca rəflərdə olur, operativ bufer isə aktiv dövriyyə üçündür.",
          },
        ],
      }
    }

    if (activeTab === "forklift") {
      return {
        title: "Forklift Parkı və Pik Yüklənmə Yoxlaması",
        question: `Gündəlik ${dailyPallets} palet dövriyyəsi üçün ${recommendedForklifts} ədəd aktiv forklift (${palletsPerHourSingle} palet/saat) hesablandı. Bəs niyə mühəndis standartına görə parkda ${reserveFleetWithBuffer} ədəd texnika nəzərdə tutulmalıdır?`,
        options: [
          {
            id: "fl-1",
            text: `15% texniki servis, batareya şarjı və pik mövsüm dayanmalarını sığortalamaq üçün (${reserveFleetWithBuffer} ədəd)`,
            correct: true,
            explain: `Mükəmməl! Hətta 1 forkliftin planlaşdırılmamış təmirə dayanması gündəlik ${Math.round(
              palletsPerForkliftPerDay
            )} paletin gecikməsinə səbəb ola bilər.`,
          },
          {
            id: "fl-2",
            text: "Hər növbədə texnikaların yarısı istirahət etməlidir",
            correct: false,
            explain:
              "Yanlışdır. Li-Ion texnikalar fasiləsiz işləyə bilir, ehtiyat yalnız servis və pik bufer üçündür.",
          },
          {
            id: "fl-3",
            text: "Forkliftlər yalnız 1-ci mərtəbəyə yük qaldıra bildiyi üçün əlavə texnika lazımdır",
            correct: false,
            explain:
              "Yanlışdır. Reach Truck-lar 10-12 metr hündürlüyə qədər bütün mərtəbələrə xidmət edir.",
          },
        ],
      }
    }

    if (activeTab === "eoq") {
      return {
        title: "ROP və Safety Stock Sığorta Qalığı Yoxlaması",
        question: `Hazırkı hesablamada Sifariş Nöqtəsi (ROP) = ${reorderPoint.toLocaleString()} ədəd və Safety Stock = ${safetyStock.toLocaleString()} ədəddir. Əgər 1C/WMS-də qalıq ${reorderPoint.toLocaleString()} ədədə düşərsə və tədarükçü malı vaxtında (${leadTimeDays} günə) çatdırarsa, mal qəbul edilən anda rəfdə neçə ədəd sığorta qalığı qalacaq?`,
        options: [
          {
            id: "eoq-1",
            text: `Tam ${safetyStock.toLocaleString()} ədəd (Safety Stock buferi qədər)`,
            correct: true,
            explain: `Mükəmməl! ${leadTimeDays} günlük normal çatdırılma müddətində ${Math.round(
              dailyDemand * leadTimeDays
            ).toLocaleString()} ədəd satılır və yeni maşın çatanda rəfdə toxunulmaz ${safetyStock.toLocaleString()} ədəd Safety Stock qalır.`,
          },
          {
            id: "eoq-2",
            text: "0 ədəd (Anbar tamamilə sıfırlanır)",
            correct: false,
            explain:
              "Yanlışdır. Anbar yalnız tədarükçü normal müddətdən çox gecikdikdə Safety Stock-u xərcləməyə başlayır.",
          },
          {
            id: "eoq-3",
            text: `${eoqResult.toLocaleString()} ədəd qalır`,
            correct: false,
            explain:
              "Yanlışdır. EOQ yeni gələn sifariş partiyasının həcmidir, rəfdəki sığorta qalığı deyil.",
          },
        ],
      }
    }

    if (activeTab === "cbm") {
      return {
        title: "Avro-Palet Çəkisi və Rəf Travers Yük Həddi Yoxlaması",
        question: `Hazırkı partiyanın ümumi həcmi ${totalCbm} m³ (${euroPalletsRequired} Avro-palet) və 1 paletə düşən orta çəki ${weightPerPalletKg} kq-dır. Standart rəf traversinin 1 palet yeri üçün pasport limiti 1100 kq olduqda hansı qərar verilməlidir?`,
        options: [
          {
            id: "cbm-1",
            text: isRackOverload
              ? `1 palet çəkisi (${weightPerPalletKg} kq) 1100 kq həddi aşdığı üçün yük yalnız 1-ci mərtəbə (döşəmə) hücrələrə qoyulmalı və ya palet yarıya bölünməlidir!`
              : `1 palet çəkisi (${weightPerPalletKg} kq ≤ 1100 kq) norma daxilindədir, bütün rəf mərtəbələrinə təhlükəsiz qaldırıla bilər.`,
            correct: true,
            explain: isRackOverload
              ? `Tamamilə doğrudur! ${weightPerPalletKg} kq yükü üst mərtəbə traversinə qoymaq rəfin əyilməsi və çökməsi riski yaradır.`
              : `Doğrudur! ${weightPerPalletKg} kq çəki 1100 kq pasport limitindən aşağı olduğu üçün üst yaruslarda təhlükəsiz saxlanıla bilər.`,
          },
          {
            id: "cbm-2",
            text: "Travers limitinə baxmadan bütün paletlər ən üst mərtəbəyə yığılmalıdır",
            correct: false,
            explain:
              "Təhlükəlidir! Rəf pasport limitini aşmaq anbarda ən ağır qəza səbəblərindən biridir.",
          },
          {
            id: "cbm-3",
            text: "Avro-palet ölçüsü yalnız 200×200 sm olduqda rəfə qoyula bilər",
            correct: false,
            explain:
              "Yanlışdır. Standart EUR/EPAL palet ölçüsü 120×80 sm-dir.",
          },
        ],
      }
    }

    if (activeTab === "abc") {
      return {
        title: "ABC / XYZ Matrisi və Rəf Ünvanlama (Slotting) Yoxlaması",
        question: `İllik dövriyyə əmsalı ITO = ${inventoryTurnover}x (${daysSalesOfInventory} gün DSI) və tələb variasiyası CV = ${demandStdDevPercent}% (${xyzClassLetter} sinfi) olduqda, A${xyzClassLetter} qrupuna düşən məhsullar anbarın hansı zonasında yerləşdirilməlidir?`,
        options: [
          {
            id: "abc-1",
            text: "Yükləmə/Çıxış (Expedition) qapısına ən yaxın koridorların 1-ci və 2-ci mərtəbələrində (Golden Zone)",
            correct: true,
            explain: `Mükəmməl! A qrupu dövriyyənin 80%-ni verdiyi üçün onları çıxış rampasına yaxın yerləşdirmək yığıcıların yürüş məsafəsini 40%-ə qədər azaldır.`,
          },
          {
            id: "abc-2",
            text: "Anbarın ən uzaq küncündə və ən hündür 6-cı mərtəbə rəflərində",
            correct: false,
            explain:
              "Yanlışdır. Uzaq və üst rəflər ildə çox nadir hərəkət edən CZ qrupu mallar üçündür.",
          },
          {
            id: "abc-3",
            text: "Əlifba sırası ilə rəflərə təsadüfi paylanmalıdır",
            correct: false,
            explain:
              "Yanlışdır. Əlifba sırası ilə yerləşdirmə WMS-də marşrut optimallaşdırmasını pozur.",
          },
        ],
      }
    }

    return {
      title: "Sifariş Yığımı (Picking) və Rampa Balansı Yoxlaması",
      question: `Gündəlik ${dailyOrderLines.toLocaleString()} sifariş sətrini yığmaq üçün ${requiredPickers} nəfər komplektləşdirici və ${dailyTrucksCount} maşını yola salmaq üçün ${requiredDockDoors} rampa qapısı hesablandı. Yığım sürətini artırmaq üçün hansı WMS metodu tətbiq edilməlidir?`,
      options: [
        {
          id: "pick-1",
          text: "Wave / Batch Picking (Dalğavari və qrup şəklində TSD marşrutu ilə yığım)",
          correct: true,
          explain: `Doğrudur! Bir neçə sifarişi tək marşrutda birləşdirmək (Batch/Wave Picking) komplektləşdiricinin boş gəzmə vaxtını 50% azaldır.`,
        },
        {
          id: "pick-2",
          text: "Kağız qaimə ilə hər sifarişi tək-tək anbarın başından sonuna gəzərək yığmaq",
          correct: false,
          explain:
            "Yanlışdır. Kağızla tək-tək yığım həm sürəti aşağı salır, həm də səhv yığım faizini artırır.",
        },
        {
          id: "pick-3",
          text: "Bütün malları rampa ağzında yerə töküb oradan seçmək",
          correct: false,
          explain:
            "Yanlışdır. Rampanın qarşısını bağlamaq maşınların yüklənməsini iflic edir.",
        },
      ],
    }
  }, [
    activeTab,
    maxPhysicalPallets,
    targetUtilization,
    effectiveOperationalPallets,
    honeycombingBufferSlots,
    dailyPallets,
    recommendedForklifts,
    palletsPerHourSingle,
    reserveFleetWithBuffer,
    palletsPerForkliftPerDay,
    reorderPoint,
    safetyStock,
    leadTimeDays,
    dailyDemand,
    eoqResult,
    totalCbm,
    euroPalletsRequired,
    weightPerPalletKg,
    isRackOverload,
    inventoryTurnover,
    daysSalesOfInventory,
    demandStdDevPercent,
    xyzClassLetter,
    dailyOrderLines,
    requiredPickers,
    dailyTrucksCount,
    requiredDockDoors,
  ])

  // =========================================================================
  // SAVE TO LOCALSTORAGE HANDLER
  // =========================================================================
  const handleSaveCurrentCalculation = () => {
    const timestamp = new Date().toLocaleString("az-AZ", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })

    if (activeTab === "capacity") {
      addCalcMutation.mutate({
        id: `calc-${Date.now()}`,
        type: "capacity",
        title: `Anbar Tutumu (${totalArea} m²)`,
        summary: `${effectiveOperationalPallets.toLocaleString()} optimal palet • ${rackLevels} mərtəbə`,
        createdAt: timestamp,
        inputs: {
          totalArea,
          aisleAndDockPercent,
          rackLevels,
          areaPerPallet,
          targetUtilization,
        },
        outputs: {
          effectiveOperationalPallets,
          maxPhysicalPallets,
          netStorageArea,
        },
      })
    } else if (activeTab === "forklift") {
      addCalcMutation.mutate({
        id: `calc-${Date.now()}`,
        type: "forklift",
        title: `Forklift Parkı (${dailyPallets} palet/gün)`,
        summary: `${recommendedForklifts} aktiv (${reserveFleetWithBuffer} ehtiyatla) • ${palletsPerHourSingle} pal/saat`,
        createdAt: timestamp,
        inputs: {
          dailyPallets,
          cycleTimeMinutes,
          shiftHours,
          shiftsPerDay,
          efficiencyPercent,
        },
        outputs: {
          recommendedForklifts,
          reserveFleetWithBuffer,
          palletsPerHourSingle,
        },
      })
    } else if (activeTab === "eoq") {
      addCalcMutation.mutate({
        id: `calc-${Date.now()}`,
        type: "eoq",
        title: `EOQ & ROP Modeli (D=${annualDemand.toLocaleString()})`,
        summary: `EOQ: ${eoqResult} əd • ROP: ${reorderPoint} əd • SS: ${safetyStock} əd`,
        createdAt: timestamp,
        inputs: {
          annualDemand,
          orderCost,
          holdingCostPerUnit,
          leadTimeDays,
          maxLeadTimeDays,
        },
        outputs: {
          eoqResult,
          reorderPoint,
          safetyStock,
          totalAnnualInventoryCost,
        },
      })
    } else if (activeTab === "cbm") {
      addCalcMutation.mutate({
        id: `calc-${Date.now()}`,
        type: "cbm",
        title: `CBM & TİR Simulyatoru (${boxCount} qutu)`,
        summary: `${totalCbm} m³ • ${euroPalletsRequired} Avro-palet • ${palletFillPercent}% doluluq`,
        createdAt: timestamp,
        inputs: {
          boxLengthCm,
          boxWidthCm,
          boxHeightCm,
          boxCount,
          boxWeightKg,
          vehicleType,
        },
        outputs: {
          totalCbm,
          euroPalletsRequired,
          weightPerPalletKg,
          palletFillPercent,
        },
      })
    } else if (activeTab === "abc") {
      addCalcMutation.mutate({
        id: `calc-${Date.now()}`,
        type: "abc",
        title: `ABC/XYZ və Dövriyyə Analizi`,
        summary: `Dövriyyə: ${inventoryTurnover}x (${daysSalesOfInventory} gün DSI) • ${xyzClassLetter} sinfi`,
        createdAt: timestamp,
        inputs: {
          annualCOGS,
          averageInventoryValue,
          skuCountA,
          skuCountB,
          skuCountC,
          demandStdDevPercent,
        },
        outputs: { inventoryTurnover, daysSalesOfInventory, xyzCategoryLabel },
      })
    } else {
      addCalcMutation.mutate({
        id: `calc-${Date.now()}`,
        type: "picking",
        title: `Sifariş Yığımı & Rampa (${dailyOrderLines} sətir)`,
        summary: `${requiredPickers} yığıcı • ${requiredDockDoors} rampa qapısı (${dockUtilizationPercent}% yük)`,
        createdAt: timestamp,
        inputs: {
          dailyOrderLines,
          pickerLinesPerHour,
          dailyTrucksCount,
          truckDockMinutes,
          pickingShiftHours,
        },
        outputs: {
          requiredPickers,
          requiredDockDoors,
          dockUtilizationPercent,
        },
      })
    }

    triggerSavedToast(
      "Hesablama nəticəsi uğurla LocalStorage tarixçəsinə əlavə edildi!"
    )
  }

  const CALCULATOR_TABS = [
    {
      id: "capacity" as const,
      code: "CALC-01",
      title: "Anbar Tutumu & Palet Yeri",
      sub: "Sahə, rəf mərtəbəsi və 85% optimal doluluq",
      metric: `${effectiveOperationalPallets.toLocaleString()} palet`,
      icon: Warehouse,
    },
    {
      id: "forklift" as const,
      code: "CALC-02",
      title: "Forklift & Reach Truck Parkı",
      sub: "Texnika sayı, Cycle Time və OEE gücü",
      metric: `${recommendedForklifts} texnika`,
      icon: Truck,
    },
    {
      id: "eoq" as const,
      code: "CALC-03",
      title: "EOQ, ROP & Safety Stock",
      sub: "Wilson modeli, sifariş nöqtəsi və bufer",
      metric: `EOQ: ${eoqResult.toLocaleString()}`,
      icon: PackageCheck,
    },
    {
      id: "cbm" as const,
      code: "CALC-04",
      title: "CBM Kubatura & TİR Yükləmə",
      sub: "Avro-palet (120×80), TİR/Konteyner və 1100 kq limit",
      metric: `${totalCbm} m³ • ${euroPalletsRequired} pal`,
      icon: Box,
    },
    {
      id: "abc" as const,
      code: "CALC-05",
      title: "ABC / XYZ & Ehtiyat Dövriyyəsi",
      sub: "Pareto 80/15/5, ITO əmsalı və DSI günləri",
      metric: `${inventoryTurnover}x dövriyyə`,
      icon: BarChart3,
    },
    {
      id: "picking" as const,
      code: "CALC-06",
      title: "Sifariş Yığımı & Rampa (Dock)",
      sub: "Komplektləşdirici ştatı və rampa qapısı sayı",
      metric: `${requiredPickers} işçi • ${requiredDockDoors} rampa`,
      icon: Users,
    },
  ]

  return (
    <div className="min-h-screen bg-[#EDE5D0] text-[#262019] font-sans antialiased selection:bg-[#B87D3B] selection:text-white">
      {/* TOP SCROLL LASER PROGRESS BAR */}
      <motion.div
        style={{ scaleX: smoothScrollProgress }}
        className="fixed top-0 left-0 right-0 z-50 h-1 origin-left bg-gradient-to-r from-[#D49B54] via-[#B87D3B] to-[#87541B] shadow-[0_0_14px_rgba(184,125,59,0.65)]"
      />

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@500;600;700&display=swap');

        .font-display-condensed {
          font-family: 'Oswald', sans-serif;
          letter-spacing: -0.015em;
        }
        .font-mono-tech {
          font-family: 'JetBrains Mono', monospace;
        }
        input[type=range].gold-slider {
          -webkit-appearance: none;
          background: rgba(184, 125, 59, 0.22);
          height: 6px;
          border-radius: 999px;
        }
        input[type=range].gold-slider::-webkit-slider-thumb {
          -webkit-appearance: none;
          height: 18px;
          width: 18px;
          border-radius: 50%;
          background: #B87D3B;
          border: 2.5px solid #FFFFFF;
          box-shadow: 0 2px 8px rgba(135, 84, 27, 0.45);
          cursor: pointer;
          transition: transform 0.15s ease;
        }
        input[type=range].gold-slider::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
      `}</style>

      {/* =====================================================================
          1. SPATIAL ARCHITECTURAL HERO HEADER
      ====================================================================== */}
      <section className="relative overflow-hidden border-b border-[#D8CEB8] bg-gradient-to-b from-[#E6DEC8] via-[#EDE5D0] to-[#EDE5D0] pt-8 pb-10">
        {/* Subtle Architectural Blueprint Grid */}
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,rgba(154,99,36,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(154,99,36,0.05)_1px,transparent_1px)] bg-[size:44px_44px]" />

        <div className="relative z-10 mx-auto max-w-[1620px] px-4 sm:px-6 lg:px-8">
          {/* Main Hero Title + Sector Preset Selector */}
          <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-7">
              <h1 className="font-display-condensed text-4xl sm:text-6xl font-bold uppercase tracking-tight text-[#262019] leading-[0.96]">
                ANBAR VƏ EHTİYAT{" "}
                <span className="text-[#9A6324]">HESABLAMA ALƏTLƏRİ</span>
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#5C5040] max-w-2xl leading-relaxed">
                Anbar və logistika əməliyyatları üçün hazırlanmış peşəkar
                hesablama alətləri və mühəndis kalkulyatorları — tutum, texnika,
                ehtiyat planlaması və səmərəlilik göstəricilərini real vaxtda
                hesablayın.
              </p>
            </div>

            <div className="lg:col-span-5 flex flex-col sm:flex-row lg:justify-end items-start sm:items-center gap-3">
              <div className="w-full sm:w-auto">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#7A6B56] mb-1.5">
                  Sənaye Sektoru Şablonu Seçin:
                </div>
                <AwwwardsSelect
                  value={selectedPreset}
                  onChange={handleApplySectorPreset}
                  prefixLabel="Sektor"
                  variant="gold-light"
                  options={[
                    {
                      value: "fmcg",
                      label: "FMCG & Qida Paylama",
                      badge: "4,500 m²",
                      sublabel: "Yüksək dövriyyə, 5 mərtəbə rəf",
                    },
                    {
                      value: "coldchain",
                      label: "Soyuq Zəncir (Cold Chain)",
                      badge: "+2°C / -18°C",
                      sublabel: "Sıx rəf, sürətli FEFO dövriyyəsi",
                    },
                    {
                      value: "ecommerce",
                      label: "E-Ticarət & Fulfilment",
                      badge: "8,500 sətir/gün",
                      sublabel: "Yüksək Order Picking intensivliyi",
                    },
                    {
                      value: "industrial",
                      label: "Sənaye & Ehtiyat Hissələri",
                      badge: "Ağır Yük",
                      sublabel: "8,000 m², yüksək tonajlı paletlər",
                    },
                    {
                      value: "pharma",
                      label: "Əczaçılıq (GDP Standartı)",
                      badge: "FEFO & Karantin",
                      sublabel: "Yüksək dəqiqlikli seriya izləmə",
                    },
                  ]}
                />
              </div>
            </div>
          </div>

          {savedToast && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-5 flex items-center gap-2.5 rounded-2xl border border-emerald-400 bg-emerald-50/90 px-4 py-3 text-xs font-bold text-emerald-900 shadow-xs"
            >
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{savedToast}</span>
            </motion.div>
          )}

          {/* =================================================================
              6 INTERACTIVE CALCULATOR SELECTOR CARDS
          ================================================================== */}
          <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {CALCULATOR_TABS.map((item) => {
              const Icon = item.icon
              const active = activeTab === item.id
              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleTabChange(item.id)}
                  className={cn(
                    "group relative flex flex-col justify-between rounded-2xl border-2 p-4 text-left transition-all cursor-pointer",
                    active
                      ? "border-[#B87D3B] bg-gradient-to-br from-[#F3ECE0] via-[#F5EFE2] to-[#EBE0CC] shadow-[0_12px_30px_rgba(154,99,36,0.16)]"
                      : "border-[#D6C5A7] bg-[#F2EAD9] hover:border-[#C5924C] shadow-2xs"
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <div
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                          active
                            ? "bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white shadow-xs"
                            : "bg-[#F4EFE5] text-[#87541B] group-hover:bg-[#EAE0CE]"
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="font-mono-tech text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F4ECE0] border border-[#D8C8AC] text-[#87541B]">
                        {item.code}
                      </span>
                    </div>

                    <div className="font-display text-xs sm:text-sm font-extrabold text-[#262019] leading-snug">
                      {item.title}
                    </div>
                    <p className="mt-1 text-[11px] text-[#6B5E4C] line-clamp-2 leading-relaxed">
                      {item.sub}
                    </p>
                  </div>

                  <div className="mt-3 pt-2.5 border-t border-[#EAE2D3] flex items-center justify-between">
                    <span className="text-[10px] font-semibold text-[#7A6B56]">
                      Canlı Nəticə:
                    </span>
                    <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                      {item.metric}
                    </span>
                  </div>
                </motion.button>
              )
            })}
          </div>
        </div>
      </section>

      {/* =====================================================================
          2. ACTIVE CALCULATOR STUDIO WORKSPACE
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
          {/* -----------------------------------------------------------------
              LEFT 5 COLS: INTERACTIVE INPUTS (SLIDERS + NUMERIC FIELDS)
          ------------------------------------------------------------------ */}
          <div className="lg:col-span-5 h-full flex flex-col justify-between rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-7 shadow-[0_16px_40px_rgba(60,45,20,0.06)]">
            <AnimatePresence mode="wait">
              {/* TAB 1: CAPACITY INPUTS */}
              {activeTab === "capacity" && (
                <motion.div
                  key="form-capacity"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-3.5">
                    <div>
                      <h2 className="font-display text-lg font-extrabold text-[#262019]">
                        Anbar Tutumu Parametrləri
                      </h2>
                    </div>
                    <Warehouse className="w-6 h-6 text-[#B87D3B]" />
                  </div>

                  {/* Total Area */}
                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Ümumi Anbar Sahəsi (m²)
                      </label>
                      <input
                        type="number"
                        min={100}
                        max={100000}
                        value={totalArea}
                        onChange={(e) =>
                          setTotalArea(Math.max(100, Number(e.target.value)))
                        }
                        className="w-24 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-right font-mono-tech text-xs font-extrabold text-[#262019] focus:border-[#B87D3B] focus:outline-none"
                      />
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={25000}
                      step={250}
                      value={totalArea}
                      onChange={(e) => setTotalArea(Number(e.target.value))}
                      className="w-full gold-slider"
                    />
                  </div>

                  {/* Aisle and Dock Percent */}
                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Keçid Koridorları və Dock Zonası Payı (%)
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {aisleAndDockPercent}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={65}
                      value={aisleAndDockPercent}
                      onChange={(e) =>
                        setAisleAndDockPercent(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-[#7A6B56]">
                      <span>VNA Dar Koridor (25-32%)</span>
                      <span>Standart Reach (40-45%)</span>
                    </div>
                  </div>

                  {/* Rack Levels & Area per Pallet */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          Rəf Mərtəbəsi (Tier)
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {rackLevels} yarus
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        value={rackLevels}
                        onChange={(e) => setRackLevels(Number(e.target.value))}
                        className="w-full gold-slider"
                      />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          1 Palet Yeri (m²)
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {areaPerPallet} m²
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1.0}
                        max={2.4}
                        step={0.1}
                        value={areaPerPallet}
                        onChange={(e) =>
                          setAreaPerPallet(Number(e.target.value))
                        }
                        className="w-full gold-slider"
                      />
                    </div>
                  </div>

                  {/* Target Utilization */}
                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Hədəf Operativ Doluluq Əmsalı (%) — Norma: 85%
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {targetUtilization}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={65}
                      max={98}
                      value={targetUtilization}
                      onChange={(e) =>
                        setTargetUtilization(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>

                  {/* Rack System Type */}
                  <div className="pt-1">
                    <div className="text-xs font-bold text-[#3D3326] mb-1.5">
                      Rəf Konstruksiyası Tipi:
                    </div>
                    <AwwwardsSelect
                      value={rackSystemType}
                      onChange={(val) => {
                        setRackSystemType(val)
                        if (val === "vna") setAisleAndDockPercent(30)
                        if (val === "reach") setAisleAndDockPercent(42)
                        if (val === "wide") setAisleAndDockPercent(50)
                      }}
                      prefixLabel="Rəf"
                      variant="gold-light"
                      options={[
                        {
                          value: "reach",
                          label: "Reach Truck Selektiv Rəf (2.8m koridor)",
                          badge: "42% Koridor",
                        },
                        {
                          value: "vna",
                          label: "VNA Dar Dəhliz İnduktiv Rəf (1.7m)",
                          badge: "30% Koridor",
                        },
                        {
                          value: "wide",
                          label: "Standart Geniş Koridor (3.5m Counterbalance)",
                          badge: "50% Koridor",
                        },
                      ]}
                    />
                  </div>
                </motion.div>
              )}

              {/* TAB 2: FORKLIFT INPUTS */}
              {activeTab === "forklift" && (
                <motion.div
                  key="form-forklift"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-3.5">
                    <div>
                      {/* Removed MODUL 02 */}
                      <h2 className="font-display text-lg font-extrabold text-[#262019]">
                        Forklift və Reach Truck Girişi
                      </h2>
                    </div>
                    <Truck className="w-6 h-6 text-[#B87D3B]" />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Gündəlik Emal Olunan Palet (Qəbul + Yığım + Çıxış)
                      </label>
                      <input
                        type="number"
                        value={dailyPallets}
                        onChange={(e) =>
                          setDailyPallets(Math.max(10, Number(e.target.value)))
                        }
                        className="w-24 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-right font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <input
                      type="range"
                      min={100}
                      max={3500}
                      step={50}
                      value={dailyPallets}
                      onChange={(e) => setDailyPallets(Number(e.target.value))}
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        1 Paletin Orta Dövr Vaxtı (Cycle Time — dəqiqə)
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {cycleTimeMinutes} dəq
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1.2}
                      max={8.0}
                      step={0.2}
                      value={cycleTimeMinutes}
                      onChange={(e) =>
                        setCycleTimeMinutes(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          Növbə Saatı
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {shiftHours} saat
                        </span>
                      </div>
                      <input
                        type="range"
                        min={6}
                        max={12}
                        value={shiftHours}
                        onChange={(e) => setShiftHours(Number(e.target.value))}
                        className="w-full gold-slider"
                      />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          Gündəlik Növbə
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {shiftsPerDay} növbə
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={3}
                        value={shiftsPerDay}
                        onChange={(e) =>
                          setShiftsPerDay(Number(e.target.value))
                        }
                        className="w-full gold-slider"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Texnika və Operator OEE Effektivliyi (%)
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {efficiencyPercent}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={55}
                      max={95}
                      value={efficiencyPercent}
                      onChange={(e) =>
                        setEfficiencyPercent(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="pt-1">
                    <div className="text-xs font-bold text-[#3D3326] mb-1.5">
                      Enerji və Batareya Texnologiyası:
                    </div>
                    <AwwwardsSelect
                      value={forkliftBatteryType}
                      onChange={(val) => {
                        setForkliftBatteryType(val)
                        if (val === "li-ion") setEfficiencyPercent(85)
                        if (val === "lead-acid") setEfficiencyPercent(76)
                      }}
                      prefixLabel="Park"
                      variant="gold-light"
                      options={[
                        {
                          value: "li-ion",
                          label: "Li-Ion Reach Truck (Sürətli Opportunity Şarj)",
                          badge: "85% OEE",
                        },
                        {
                          value: "lead-acid",
                          label: "Qurğuşun-Turşu (Batareya Dəyişmə Otağı ilə)",
                          badge: "76% OEE",
                        },
                      ]}
                    />
                  </div>
                </motion.div>
              )}

              {/* TAB 3: EOQ & SAFETY STOCK INPUTS */}
              {activeTab === "eoq" && (
                <motion.div
                  key="form-eoq"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-3.5">
                    <div>
                      {/* Removed MODUL 03 */}
                      <h2 className="font-display text-lg font-extrabold text-[#262019]">
                        EOQ, ROP və Safety Stock Girişi
                      </h2>
                    </div>
                    <PackageCheck className="w-6 h-6 text-[#B87D3B]" />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        İllik Tələb Həcmi (D — ədəd/il)
                      </label>
                      <input
                        type="number"
                        value={annualDemand}
                        onChange={(e) =>
                          setAnnualDemand(Math.max(100, Number(e.target.value)))
                        }
                        className="w-28 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-right font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <input
                      type="range"
                      min={2000}
                      max={120000}
                      step={1000}
                      value={annualDemand}
                      onChange={(e) => setAnnualDemand(Number(e.target.value))}
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          1 Sifariş Xərci (S)
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {orderCost} ₼
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={800}
                        step={10}
                        value={orderCost}
                        onChange={(e) => setOrderCost(Number(e.target.value))}
                        className="w-full gold-slider"
                      />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          İllik Saxlama (H)
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {holdingCostPerUnit} ₼/əd
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={30}
                        step={0.5}
                        value={holdingCostPerUnit}
                        onChange={(e) =>
                          setHoldingCostPerUnit(Number(e.target.value))
                        }
                        className="w-full gold-slider"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          Orta Lead Time
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {leadTimeDays} gün
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={45}
                        value={leadTimeDays}
                        onChange={(e) => {
                          const v = Number(e.target.value)
                          setLeadTimeDays(v)
                          if (maxLeadTimeDays <= v) setMaxLeadTimeDays(v + 3)
                        }}
                        className="w-full gold-slider"
                      />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          Maks. Gecikmə
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {maxLeadTimeDays} gün
                        </span>
                      </div>
                      <input
                        type="range"
                        min={leadTimeDays + 1}
                        max={60}
                        value={maxLeadTimeDays}
                        onChange={(e) =>
                          setMaxLeadTimeDays(Number(e.target.value))
                        }
                        className="w-full gold-slider"
                      />
                    </div>
                  </div>

                  <div className="pt-1">
                    <div className="text-xs font-bold text-[#3D3326] mb-1.5">
                      Hədəf Xidmət Səviyyəsi (SLA & Z-Əmsalı):
                    </div>
                    <AwwwardsSelect
                      value={serviceLevelZ}
                      onChange={setServiceLevelZ}
                      prefixLabel="SLA"
                      variant="gold-light"
                      options={[
                        {
                          value: "1.28",
                          label: "90% Xidmət Səviyyəsi (Standart C Qrupu)",
                          badge: "Z = 1.28",
                        },
                        {
                          value: "1.65",
                          label: "95% Xidmət Səviyyəsi (Optimal B/A Qrupu)",
                          badge: "Z = 1.65",
                        },
                        {
                          value: "2.05",
                          label: "98% Xidmət Səviyyəsi (Kritik FMCG)",
                          badge: "Z = 2.05",
                        },
                        {
                          value: "2.33",
                          label: "99% Xidmət Səviyyəsi (Strateji / Tibbi)",
                          badge: "Z = 2.33",
                        },
                      ]}
                    />
                  </div>
                </motion.div>
              )}

              {/* TAB 4: CBM & TIR SIMULATOR INPUTS */}
              {activeTab === "cbm" && (
                <motion.div
                  key="form-cbm"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-3.5">
                    <div>
                      {/* Removed MODUL 04 */}
                      <h2 className="font-display text-lg font-extrabold text-[#262019]">
                        CBM, Avro-Palet və TİR Yükləmə
                      </h2>
                    </div>
                    <Box className="w-6 h-6 text-[#B87D3B]" />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex justify-between text-[11px] font-bold text-[#3D3326]">
                        <span>Uzunluq</span>
                        <span className="font-mono-tech text-[#9A6324]">
                          {boxLengthCm} sm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={120}
                        value={boxLengthCm}
                        onChange={(e) => setBoxLengthCm(Number(e.target.value))}
                        className="w-full mt-2 gold-slider"
                      />
                    </div>

                    <div className="p-3 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex justify-between text-[11px] font-bold text-[#3D3326]">
                        <span>En</span>
                        <span className="font-mono-tech text-[#9A6324]">
                          {boxWidthCm} sm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={15}
                        max={80}
                        value={boxWidthCm}
                        onChange={(e) => setBoxWidthCm(Number(e.target.value))}
                        className="w-full mt-2 gold-slider"
                      />
                    </div>

                    <div className="p-3 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex justify-between text-[11px] font-bold text-[#3D3326]">
                        <span>Hündürlük</span>
                        <span className="font-mono-tech text-[#9A6324]">
                          {boxHeightCm} sm
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={80}
                        value={boxHeightCm}
                        onChange={(e) => setBoxHeightCm(Number(e.target.value))}
                        className="w-full mt-2 gold-slider"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Partiyadakı Ümumi Qutu Sayı (ədəd)
                      </label>
                      <input
                        type="number"
                        value={boxCount}
                        onChange={(e) =>
                          setBoxCount(Math.max(1, Number(e.target.value)))
                        }
                        className="w-24 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-right font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={1500}
                      step={10}
                      value={boxCount}
                      onChange={(e) => setBoxCount(Number(e.target.value))}
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        1 Qutunun Brutto Çəkisi (kq)
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {boxWeightKg} kq
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={50}
                      step={0.5}
                      value={boxWeightKg}
                      onChange={(e) => setBoxWeightKg(Number(e.target.value))}
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="pt-1">
                    <div className="text-xs font-bold text-[#3D3326] mb-1.5">
                      Nəqliyyat Vasitəsi / Konteyner Tipi:
                    </div>
                    <AwwwardsSelect
                      value={vehicleType}
                      onChange={setVehicleType}
                      prefixLabel="Nəqliyyat"
                      variant="gold-light"
                      options={[
                        {
                          value: "tir33",
                          label: "Standart Tentli TİR (13.6m)",
                          badge: "33 Palet / 82 m³",
                          sublabel: "Maks. 22,000 kq yük",
                        },
                        {
                          value: "container40",
                          label: "40ft High-Cube Dəniz Konteyneri",
                          badge: "25 Palet / 76 m³",
                          sublabel: "Maks. 26,500 kq yük",
                        },
                        {
                          value: "container20",
                          label: "20ft Standart Dry Konteyner",
                          badge: "11 Palet / 33 m³",
                          sublabel: "Maks. 21,700 kq yük",
                        },
                      ]}
                    />
                  </div>
                </motion.div>
              )}

              {/* TAB 5: ABC / XYZ & TURNOVER INPUTS */}
              {activeTab === "abc" && (
                <motion.div
                  key="form-abc"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-3.5">
                    <div>
                      {/* Removed MODUL 05 */}
                      <h2 className="font-display text-lg font-extrabold text-[#262019]">
                        ABC / XYZ və Dövriyyə (ITO) Girişi
                      </h2>
                    </div>
                    <BarChart3 className="w-6 h-6 text-[#B87D3B]" />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        İllik Satılan Malların Maya Dəyəri — COGS (AZN)
                      </label>
                      <input
                        type="number"
                        value={annualCOGS}
                        onChange={(e) =>
                          setAnnualCOGS(Math.max(10000, Number(e.target.value)))
                        }
                        className="w-28 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-right font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <input
                      type="range"
                      min={200000}
                      max={15000000}
                      step={100000}
                      value={annualCOGS}
                      onChange={(e) => setAnnualCOGS(Number(e.target.value))}
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Orta Anbar Ehtiyatı Qalığı (AZN)
                      </label>
                      <input
                        type="number"
                        value={averageInventoryValue}
                        onChange={(e) =>
                          setAverageInventoryValue(
                            Math.max(5000, Number(e.target.value))
                          )
                        }
                        className="w-28 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-right font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <input
                      type="range"
                      min={50000}
                      max={3000000}
                      step={25000}
                      value={averageInventoryValue}
                      onChange={(e) =>
                        setAverageInventoryValue(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <div className="p-3 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <label className="block text-[11px] font-bold text-[#3D3326]">
                        A-Qrup SKU
                      </label>
                      <input
                        type="number"
                        value={skuCountA}
                        onChange={(e) =>
                          setSkuCountA(Math.max(1, Number(e.target.value)))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2 py-1 font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <div className="p-3 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <label className="block text-[11px] font-bold text-[#3D3326]">
                        B-Qrup SKU
                      </label>
                      <input
                        type="number"
                        value={skuCountB}
                        onChange={(e) =>
                          setSkuCountB(Math.max(1, Number(e.target.value)))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2 py-1 font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <div className="p-3 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <label className="block text-[11px] font-bold text-[#3D3326]">
                        C-Qrup SKU
                      </label>
                      <input
                        type="number"
                        value={skuCountC}
                        onChange={(e) =>
                          setSkuCountC(Math.max(1, Number(e.target.value)))
                        }
                        className="mt-1.5 w-full rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2 py-1 font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Tələbin Variasiya Əmsalı CV (%) — XYZ Sinifi
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {demandStdDevPercent}% ({xyzClassLetter})
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={65}
                      value={demandStdDevPercent}
                      onChange={(e) =>
                        setDemandStdDevPercent(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                    <div className="mt-1 flex justify-between text-[10px] text-[#7A6B56]">
                      <span>X: 0–15% (Sabit)</span>
                      <span>Y: 16–35% (Mövsümi)</span>
                      <span>Z: &gt;35% (Təsadüfi)</span>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* TAB 6: ORDER PICKING & DOCK DOOR INPUTS */}
              {activeTab === "picking" && (
                <motion.div
                  key="form-picking"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-[#EAE2D3] pb-3.5">
                    <div>
                      {/* Removed MODUL 06 */}
                      <h2 className="font-display text-lg font-extrabold text-[#262019]">
                        Order Picking və Dock Qapısı Girişi
                      </h2>
                    </div>
                    <Users className="w-6 h-6 text-[#B87D3B]" />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Gündəlik Sifariş Sətirləri (Order Lines / gün)
                      </label>
                      <input
                        type="number"
                        value={dailyOrderLines}
                        onChange={(e) =>
                          setDailyOrderLines(
                            Math.max(100, Number(e.target.value))
                          )
                        }
                        className="w-24 rounded-lg border border-[#D8C8AC] bg-[#F2EAD9] px-2.5 py-1 text-right font-mono-tech text-xs font-extrabold text-[#262019]"
                      />
                    </div>
                    <input
                      type="range"
                      min={500}
                      max={15000}
                      step={250}
                      value={dailyOrderLines}
                      onChange={(e) =>
                        setDailyOrderLines(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        1 Yığıcının Saatlıq Norması ( sətir / saat )
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {pickerLinesPerHour} sətir/saat
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={110}
                      value={pickerLinesPerHour}
                      onChange={(e) =>
                        setPickerLinesPerHour(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          Günlük TİR / Maşın
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {dailyTrucksCount} maşın
                        </span>
                      </div>
                      <input
                        type="range"
                        min={4}
                        max={80}
                        value={dailyTrucksCount}
                        onChange={(e) =>
                          setDailyTrucksCount(Number(e.target.value))
                        }
                        className="w-full gold-slider"
                      />
                    </div>

                    <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-bold text-[#3D3326]">
                          1 Maşın Vaxtı
                        </label>
                        <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                          {truckDockMinutes} dəq
                        </span>
                      </div>
                      <input
                        type="range"
                        min={20}
                        max={120}
                        step={5}
                        value={truckDockMinutes}
                        onChange={(e) =>
                          setTruckDockMinutes(Number(e.target.value))
                        }
                        className="w-full gold-slider"
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        1 Maşının Sifariş Tutumu (maks. sətir / maşın)
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {truckOrderCapacity} sətir/maşın
                      </span>
                    </div>
                    <input
                      type="range"
                      min={50}
                      max={1000}
                      step={10}
                      value={truckOrderCapacity}
                      onChange={(e) =>
                        setTruckOrderCapacity(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#E5DCCB]">
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-[#3D3326]">
                        Aktiv Operasiya Növbə Uzunluğu (saat/gün)
                      </label>
                      <span className="font-mono-tech text-xs font-extrabold text-[#9A6324]">
                        {pickingShiftHours} saat
                      </span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={16}
                      value={pickingShiftHours}
                      onChange={(e) =>
                        setPickingShiftHours(Number(e.target.value))
                      }
                      className="w-full gold-slider"
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* -----------------------------------------------------------------
              RIGHT 7 COLS: LIVE KPI CARDS + INTERACTIVE SCHEMATICS + RECHARTS
          ------------------------------------------------------------------ */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. CAPACITY KPI + RACK TIER VISUALIZER */}
            {activeTab === "capacity" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-[#D6C5A7] bg-[#F2EAD9] p-4 shadow-2xs">
                    <span className="text-xs font-semibold text-[#6B5E4C]">
                      Xalis Rəf Sahəsi
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#262019]">
                      {Math.round(netStorageArea).toLocaleString()} m²
                    </div>
                    <span className="text-[11px] text-emerald-700 font-bold">
                      Ümumi sahənin {100 - aisleAndDockPercent}%-i
                    </span>
                  </div>

                  <div className="rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-4 text-white shadow-sm">
                    <span className="text-xs font-bold text-[#FAF3E6]">
                      Optimal Operativ Tutum
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-white">
                      {effectiveOperationalPallets.toLocaleString()} palet
                    </div>
                    <span className="text-[11px] text-[#F5E6CE]">
                      {targetUtilization}% hədəf doluluqla
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#D8C8AC] bg-[#F5EFE4] p-4">
                    <span className="text-xs font-bold text-[#6B5E4C]">
                      Maksimum Fiziki Hücrə
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#87541B]">
                      {maxPhysicalPallets.toLocaleString()} yer
                    </div>
                    <span className="text-[11px] text-[#6B5E4C]">
                      {groundPalletSlots.toLocaleString()} döşəmə × {rackLevels}{" "}
                      mərtəbə
                    </span>
                  </div>
                </div>

                {/* Interactive Warehouse Floor Zone & Rack Tier Visualizer */}
                <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-2xs">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-[#9A6324]" />
                      <h4 className="text-sm font-extrabold text-[#262019]">
                        Anbar Sahəsi Topologiyası və {rackLevels}-Mərtəbəli Rəf
                        Kəsiyi
                      </h4>
                    </div>
                    <span className="font-mono-tech text-xs font-bold text-[#87541B]">
                      Bufer: {honeycombingBufferSlots.toLocaleString()} boş hücrə
                    </span>
                  </div>

                  {/* Proportional Floor Allocation Bar */}
                  <div className="h-9 w-full rounded-xl overflow-hidden flex border border-[#D8C8AC] text-[11px] font-bold">
                    <div
                      style={{ width: `${100 - aisleAndDockPercent}%` }}
                      className="bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white flex items-center justify-center truncate px-2"
                    >
                      Rəf Zonası ({100 - aisleAndDockPercent}%)
                    </div>
                    <div
                      style={{
                        width: `${Math.round(aisleAndDockPercent * 0.65)}%`,
                      }}
                      className="bg-[#EAE0CE] text-[#3D3326] flex items-center justify-center truncate px-2 border-l border-[#D8C8AC]"
                    >
                      Koridorlar ({Math.round(aisleAndDockPercent * 0.65)}%)
                    </div>
                    <div
                      style={{
                        width: `${Math.round(aisleAndDockPercent * 0.35)}%`,
                      }}
                      className="bg-[#F3ECE0] text-[#6B5E4C] flex items-center justify-center truncate px-2 border-l border-[#D8C8AC]"
                    >
                      Dock ({Math.round(aisleAndDockPercent * 0.35)}%)
                    </div>
                  </div>

                  {/* Visual Rack Tiers Stack */}
                  <div className="mt-4 grid grid-cols-2 sm:grid-cols-5 gap-2">
                    {Array.from({ length: Math.min(10, rackLevels) }).map(
                      (_, idx) => {
                        const tierNum = rackLevels - idx
                        return (
                          <div
                            key={tierNum}
                            className="p-2.5 rounded-xl bg-[#F3ECE0] border border-[#DFD3BC] flex flex-col justify-between"
                          >
                            <div className="flex items-center justify-between text-[10px] font-bold text-[#87541B]">
                              <span>Yarus #{tierNum}</span>
                              <span>{tierNum === 1 ? "Picking" : "Rezerv"}</span>
                            </div>
                            <div className="mt-1 font-mono-tech text-xs font-extrabold text-[#262019]">
                              {groundPalletSlots.toLocaleString()} palet
                            </div>
                          </div>
                        )
                      }
                    )}
                  </div>
                </div>
              </>
            )}

            {/* 2. FORKLIFT KPI CARDS */}
            {activeTab === "forklift" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-4 text-white shadow-sm">
                  <span className="text-xs font-bold text-[#FAF3E6]">
                    Tələb Olunan Aktiv Park
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-white">
                    {recommendedForklifts} ədəd Forklift
                  </div>
                  <span className="text-[11px] text-[#F5E6CE]">
                    15% ehtiyatla: {reserveFleetWithBuffer} ədəd
                  </span>
                </div>

                <div className="rounded-2xl border border-[#D6C5A7] bg-[#F2EAD9] p-4 shadow-2xs">
                  <span className="text-xs font-semibold text-[#6B5E4C]">
                    1 Texnikanın Saatlıq Gücü
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#262019]">
                    {palletsPerHourSingle} palet/saat
                  </div>
                  <span className="text-[11px] text-emerald-700 font-bold">
                    {efficiencyPercent}% OEE effektivliyi ilə
                  </span>
                </div>

                <div className="rounded-2xl border border-[#D8C8AC] bg-[#F5EFE4] p-4">
                  <span className="text-xs font-bold text-[#6B5E4C]">
                    Növbəlik Operator Ştatı
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#87541B]">
                    {requiredOperators} operator
                  </div>
                  <span className="text-[11px] text-[#6B5E4C]">
                    {shiftsPerDay} növbə × {shiftHours} saat
                  </span>
                </div>
              </div>
            )}

            {/* 3. EOQ & SAFETY STOCK KPI CARDS */}
            {activeTab === "eoq" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-4 text-white shadow-sm">
                  <span className="text-xs font-bold text-[#FAF3E6]">
                    Optimal Sifariş Partiyası (EOQ)
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-white">
                    {eoqResult.toLocaleString()} ədəd
                  </div>
                  <span className="text-[11px] text-[#F5E6CE]">
                    İldə {annualOrdersCount} sifariş (hər {daysBetweenOrders}{" "}
                    gündən bir)
                  </span>
                </div>

                <div className="rounded-2xl border border-[#D8C8AC] bg-[#F5EFE4] p-4">
                  <span className="text-xs font-bold text-[#6B5E4C]">
                    Yenidən Sifariş Nöqtəsi (ROP)
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#87541B]">
                    {reorderPoint.toLocaleString()} ədəd
                  </div>
                  <span className="text-[11px] text-emerald-800 font-bold">
                    Safety Stock: {safetyStock.toLocaleString()} ədəd daxil
                  </span>
                </div>

                <div className="rounded-2xl border border-[#D6C5A7] bg-[#F2EAD9] p-4 shadow-2xs">
                  <span className="text-xs font-semibold text-[#6B5E4C]">
                    İllik Optimal Ehtiyat Xərci
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#262019]">
                    {totalAnnualInventoryCost.toLocaleString()} ₼
                  </div>
                  <span className="text-[11px] text-[#6B5E4C]">
                    Sifariş + Saxlama balansı
                  </span>
                </div>
              </div>
            )}

            {/* 4. CBM & TIR / CONTAINER SIMULATOR KPI + SLOT GRID */}
            {activeTab === "cbm" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-4 text-white shadow-sm">
                    <span className="text-xs font-bold text-[#FAF3E6]">
                      Ümumi Həcm və Çəki
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-white">
                      {totalCbm} m³
                    </div>
                    <span className="text-[11px] text-[#F5E6CE]">
                      Brutto çəki: {totalGrossWeightKg.toLocaleString()} kq
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#D8C8AC] bg-[#F5EFE4] p-4">
                    <span className="text-xs font-bold text-[#6B5E4C]">
                      Tələb Olunan Avro-Palet
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#87541B]">
                      {euroPalletsRequired} palet
                    </div>
                    <span className="text-[11px] text-[#6B5E4C]">
                      1 palet orta çəkisi: {weightPerPalletKg} kq
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#D6C5A7] bg-[#F2EAD9] p-4 shadow-2xs">
                    <span className="text-xs font-semibold text-[#6B5E4C]">
                      {vehicleSpecs.name}
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#262019]">
                      {palletFillPercent}% doluluq
                    </div>
                    <span className="text-[11px] font-bold text-[#9A6324]">
                      Tələb olunan nəqliyyat: {vehiclesNeeded} ədəd
                    </span>
                  </div>
                </div>

                {/* Interactive 33-Pallet TIR / Container Slot Blueprint & Rack Beam Safety Alert */}
                <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-2xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Gauge className="w-4 h-4 text-[#9A6324]" />
                      <h4 className="text-sm font-extrabold text-[#262019]">
                        {vehicleSpecs.name} — Palet Döşəmə Planı (
                        {Math.min(euroPalletsRequired, vehicleSpecs.maxPallets)}{" "}
                        / {vehicleSpecs.maxPallets} Palet Yeri)
                      </h4>
                    </div>

                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold",
                        isRackOverload
                          ? "bg-red-50 text-red-800 border border-red-300"
                          : "bg-emerald-50 text-emerald-800 border border-emerald-300"
                      )}
                    >
                      {isRackOverload ? (
                        <>
                          <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
                          <span>
                            Diqqət: {weightPerPalletKg} kq &gt; 1100 kq Rəf
                            Limiti!
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>
                            Rəf Təhlükəsizdir ({weightPerPalletKg} kq ≤ 1100 kq)
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  {/* Visual Pallet Slot Grid inside Trailer */}
                  <div className="p-3.5 rounded-2xl bg-[#F3ECE0] border border-[#DFD3BC]">
                    <div className="grid grid-cols-11 gap-1.5">
                      {Array.from({ length: vehicleSpecs.maxPallets }).map(
                        (_, idx) => {
                          const isLoaded = idx < euroPalletsRequired
                          return (
                            <div
                              key={idx}
                              className={cn(
                                "h-8 rounded-md flex items-center justify-center font-mono-tech text-[10px] font-bold transition-all border",
                                isLoaded
                                  ? "bg-gradient-to-br from-[#B87D3B] to-[#9A6324] text-white border-[#87541B] shadow-2xs"
                                  : "bg-[#F2EAD9] text-[#9C8D78] border-[#E5DCCB]"
                              )}
                              title={`Palet Yeri #${idx + 1}`}
                            >
                              P{idx + 1}
                            </div>
                          )
                        }
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* 5. ABC / XYZ KPI CARDS + 9-CELL SLOTTING MATRIX */}
            {activeTab === "abc" && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-4 text-white shadow-sm">
                    <span className="text-xs font-bold text-[#FAF3E6]">
                      İnventar Dövriyyəsi (ITO)
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-white">
                      {inventoryTurnover} dəfə / il
                    </div>
                    <span className="text-[11px] text-[#F5E6CE]">
                      COGS / Orta Ehtiyat Qalığı
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#D8C8AC] bg-[#F5EFE4] p-4">
                    <span className="text-xs font-bold text-[#6B5E4C]">
                      Ehtiyatın Günlərlə Ömrü (DSI)
                    </span>
                    <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#87541B]">
                      {daysSalesOfInventory} gün
                    </div>
                    <span className="text-[11px] text-emerald-800 font-bold">
                      Orta anbarda qalma müddəti
                    </span>
                  </div>

                  <div className="rounded-2xl border border-[#D6C5A7] bg-[#F2EAD9] p-4 shadow-2xs">
                    <span className="text-xs font-semibold text-[#6B5E4C]">
                      Aktiv XYZ Tələb Sinifi
                    </span>
                    <div className="mt-1 font-mono-tech text-xl font-extrabold text-[#262019]">
                      {xyzClassLetter} Qrupu (CV={demandStdDevPercent}%)
                    </div>
                    <span className="text-[11px] text-[#6B5E4C]">
                      Cəmi {totalSkus.toLocaleString()} aktiv SKU
                    </span>
                  </div>
                </div>

                {/* 9-Cell ABC/XYZ Warehouse Slotting Matrix */}
                <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-5 sm:p-6 shadow-2xs">
                  <h4 className="text-sm font-extrabold text-[#262019] mb-3">
                    9-Xanalı ABC / XYZ Rəf Ünvanlama (Slotting) Matrisi
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                    {[
                      {
                        code: "AX",
                        zone: "Rampa önü • 1-ci yarus",
                        rule: "Avtomatik JIT / ROP",
                        highlight: xyzClassLetter === "X",
                      },
                      {
                        code: "AY",
                        zone: "Yaxın koridor • 1-2 yarus",
                        rule: "Həftəlik Safety Stock",
                        highlight: xyzClassLetter === "Y",
                      },
                      {
                        code: "AZ",
                        zone: "Yaxın koridor • 2-ci yarus",
                        rule: "Gücləndirilmiş bufer",
                        highlight: xyzClassLetter === "Z",
                      },
                      {
                        code: "BX",
                        zone: "Orta koridor • 2-ci yarus",
                        rule: "Standart EOQ sifarişi",
                        highlight: false,
                      },
                      {
                        code: "BY",
                        zone: "Orta koridor • 2-3 yarus",
                        rule: "Mövsümi planlama",
                        highlight: false,
                      },
                      {
                        code: "BZ",
                        zone: "Orta koridor • 3-4 yarus",
                        rule: "Sifarişlə təminat",
                        highlight: false,
                      },
                      {
                        code: "CX",
                        zone: "Uzaq koridor • 3-4 yarus",
                        rule: "Böyük partiya (Aylıq)",
                        highlight: false,
                      },
                      {
                        code: "CY",
                        zone: "Uzaq koridor • 4-5 yarus",
                        rule: "Minimum ehtiyat",
                        highlight: false,
                      },
                      {
                        code: "CZ",
                        zone: "Ən uzaq / Üst yarus",
                        rule: "Yalnız sifariş gəldikdə",
                        highlight: false,
                      },
                    ].map((cell) => (
                      <div
                        key={cell.code}
                        className={cn(
                          "p-3 rounded-xl border transition-all",
                          cell.highlight
                            ? "bg-gradient-to-br from-[#F3ECE0] to-[#EFE4CE] border-[#B87D3B] shadow-2xs"
                            : "bg-[#F3ECE0] border-[#E5DCCB]"
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <span className="px-2 py-0.5 rounded-md bg-gradient-to-r from-[#B87D3B] to-[#9A6324] text-white font-mono-tech text-[11px] font-bold">
                            {cell.code}
                          </span>
                          <span className="text-[11px] font-bold text-[#87541B]">
                            {cell.zone}
                          </span>
                        </div>
                        <p className="mt-1.5 text-[11px] text-[#5C5040]">
                          {cell.rule}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* 6. ORDER PICKING & DOCK DOOR KPI CARDS */}
            {activeTab === "picking" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl bg-gradient-to-br from-[#B87D3B] to-[#9A6324] p-4 text-white shadow-sm">
                  <span className="text-xs font-bold text-[#FAF3E6]">
                    Komplektləşdirici (Picker) Ştatı
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-white">
                    {requiredPickers} nəfər
                  </div>
                  <span className="text-[11px] text-[#F5E6CE]">
                    +{requiredPackersAndCheckers} nəfər Yoxlayıcı / Qablaşdırıcı
                  </span>
                </div>

                <div className="rounded-2xl border border-[#D8C8AC] bg-[#F5EFE4] p-4">
                  <span className="text-xs font-bold text-[#6B5E4C]">
                    Tələb Olunan Rampa (Dock)
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#87541B]">
                    {requiredDockDoors} qapı
                  </div>
                  <span className="text-[11px] text-emerald-800 font-bold">
                    Rampa yüklənməsi: {dockUtilizationPercent}%
                  </span>
                </div>

                <div
                  className={cn(
                    "rounded-2xl border p-4 shadow-2xs",
                    isTruckCapacityExceeded
                      ? "border-rose-300 bg-rose-50/80"
                      : "border-[#D6C5A7] bg-[#F2EAD9]"
                  )}
                >
                  <span className="text-xs font-semibold text-[#6B5E4C]">
                    1 Maşına Düşən Yük
                  </span>
                  <div
                    className={cn(
                      "mt-1 font-mono-tech text-2xl font-extrabold",
                      isTruckCapacityExceeded
                        ? "text-rose-700"
                        : "text-[#262019]"
                    )}
                  >
                    {avgLinesPerTruck} sətir
                  </div>
                  <span
                    className={cn(
                      "text-[11px] font-bold",
                      isTruckCapacityExceeded
                        ? "text-rose-700"
                        : "text-emerald-700"
                    )}
                  >
                    {isTruckCapacityExceeded
                      ? `Tutum aşılır! Min. ${requiredTrucksByVolume} maşın`
                      : `Tutum daxilində (min. ${requiredTrucksByVolume} maşın)`}
                  </span>
                </div>

                <div className="rounded-2xl border border-[#D6C5A7] bg-[#F2EAD9] p-4 shadow-2xs">
                  <span className="text-xs font-semibold text-[#6B5E4C]">
                    1 İşçinin Günlük Norması
                  </span>
                  <div className="mt-1 font-mono-tech text-2xl font-extrabold text-[#262019]">
                    {linesPerPickerPerDay} sətir
                  </div>
                  <span className="text-[11px] text-[#6B5E4C]">
                    {pickerLinesPerHour} sətir/saat × {pickingShiftHours} saat
                  </span>
                </div>
              </div>
            )}

            {/* ===============================================================
                RECHARTS INTERACTIVE GRAPH CONTAINER (WARM ARCHITECTURAL STONE)
            ================================================================ */}
            <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 shadow-[0_16px_40px_rgba(60,45,20,0.05)]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                <h3 className="font-display text-base font-extrabold text-[#262019]">
                  {activeTab === "capacity" &&
                    "Anbar Sahəsi Bölgüsü və Palet Tutumu Qrafiki"}
                  {activeTab === "forklift" &&
                    "Forklift Sayına Görə Gündəlik Ötürücülük vs Tələbat Qrafiki"}
                  {activeTab === "eoq" &&
                    "EOQ Xərc Əyrisi: Sifariş Xərci vs Saxlama Xərci Balansı"}
                  {activeTab === "cbm" &&
                    "Nəqliyyat Vasitəsinin Palet, Həcm (CBM) və Çəki Doluluq Balansı (%)"}
                  {activeTab === "abc" &&
                    "ABC Pareto Analizi: Dövriyyə Payı (%) vs SKU Çeşid Payı (%)"}
                  {activeTab === "picking" &&
                    "Saatlar Üzrə Sifariş Yığımı (Order Lines) İntensivliyi"}
                </h3>
                <span className="font-mono-tech text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#F5EFE4] border border-[#D8C8AC] text-[#87541B]">
                  Canlı Recharts Analitika
                </span>
              </div>

              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  {activeTab === "capacity" ? (
                    <BarChart data={capacityChartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E5DCCB"
                        opacity={0.7}
                      />
                      <XAxis
                        dataKey="name"
                        tick={{ fontSize: 12, fill: "#4A3E30" }}
                      />
                      <YAxis tick={{ fontSize: 12, fill: "#4A3E30" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FAF8F4",
                          borderColor: "#D8C8AC",
                          borderRadius: "12px",
                          color: "#262019",
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="Sahe"
                        name="Sahə (m²)"
                        fill="#B87D3B"
                        radius={[8, 8, 0, 0]}
                      />
                      <Bar
                        dataKey="Palet"
                        name="Palet Yeri"
                        fill="#4A3E30"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  ) : activeTab === "forklift" ? (
                    <ComposedChart data={forkliftChartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E5DCCB"
                        opacity={0.7}
                      />
                      <XAxis
                        dataKey="texnika"
                        tick={{ fontSize: 12, fill: "#4A3E30" }}
                      />
                      <YAxis tick={{ fontSize: 12, fill: "#4A3E30" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FAF8F4",
                          borderColor: "#D8C8AC",
                          borderRadius: "12px",
                          color: "#262019",
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="GundelikTutum"
                        name="Parkın Gücü (palet/gün)"
                        fill="#B87D3B"
                        radius={[8, 8, 0, 0]}
                      />
                      <Line
                        type="monotone"
                        dataKey="Telebat"
                        name="Gündəlik Tələbat"
                        stroke="#059669"
                        strokeWidth={3}
                      />
                    </ComposedChart>
                  ) : activeTab === "eoq" ? (
                    <LineChart data={eoqChartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E5DCCB"
                        opacity={0.7}
                      />
                      <XAxis
                        dataKey="miqdar"
                        tick={{ fontSize: 12, fill: "#4A3E30" }}
                      />
                      <YAxis tick={{ fontSize: 12, fill: "#4A3E30" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FAF8F4",
                          borderColor: "#D8C8AC",
                          borderRadius: "12px",
                          color: "#262019",
                        }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="SifarisXerci"
                        name="Sifariş Xərci (AZN)"
                        stroke="#87541B"
                        strokeWidth={2.5}
                      />
                      <Line
                        type="monotone"
                        dataKey="SaxlamaXerci"
                        name="Saxlama Xərci (AZN)"
                        stroke="#059669"
                        strokeWidth={2.5}
                      />
                      <Line
                        type="monotone"
                        dataKey="UmumiXerc"
                        name="Ümumi Xərc (AZN)"
                        stroke="#B87D3B"
                        strokeWidth={3.5}
                      />
                    </LineChart>
                  ) : activeTab === "cbm" ? (
                    <BarChart data={cbmChartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E5DCCB"
                        opacity={0.7}
                      />
                      <XAxis
                        dataKey="kriteriya"
                        tick={{ fontSize: 12, fill: "#4A3E30" }}
                      />
                      <YAxis
                        domain={[0, 100]}
                        tick={{ fontSize: 12, fill: "#4A3E30" }}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FAF8F4",
                          borderColor: "#D8C8AC",
                          borderRadius: "12px",
                          color: "#262019",
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="Faktiki"
                        name="Doluluq Faizi (%)"
                        fill="#B87D3B"
                        radius={[8, 8, 0, 0]}
                      />
                      <Bar
                        dataKey="BoşEhtiyat"
                        name="Boş Ehtiyat (%)"
                        fill="#DFD3BC"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  ) : activeTab === "abc" ? (
                    <BarChart data={abcChartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E5DCCB"
                        opacity={0.7}
                      />
                      <XAxis
                        dataKey="qrup"
                        tick={{ fontSize: 12, fill: "#4A3E30" }}
                      />
                      <YAxis tick={{ fontSize: 12, fill: "#4A3E30" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FAF8F4",
                          borderColor: "#D8C8AC",
                          borderRadius: "12px",
                          color: "#262019",
                        }}
                      />
                      <Legend />
                      <Bar
                        dataKey="PayDeyer"
                        name="Dövriyyə Dəyər Payı (%)"
                        fill="#B87D3B"
                        radius={[8, 8, 0, 0]}
                      />
                      <Bar
                        dataKey="PaySKU"
                        name="SKU Çeşid Payı (%)"
                        fill="#4A3E30"
                        radius={[8, 8, 0, 0]}
                      />
                    </BarChart>
                  ) : (
                    <ComposedChart data={pickingChartData}>
                      <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#E5DCCB"
                        opacity={0.7}
                      />
                      <XAxis
                        dataKey="saat"
                        tick={{ fontSize: 12, fill: "#4A3E30" }}
                      />
                      <YAxis tick={{ fontSize: 12, fill: "#4A3E30" }} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "#FAF8F4",
                          borderColor: "#D8C8AC",
                          borderRadius: "12px",
                          color: "#262019",
                        }}
                      />
                      <Legend />
                      <Area
                        type="monotone"
                        dataKey="YigilanSetir"
                        name="Yığılan Sifariş Sətirləri"
                        fill="#F4ECE0"
                        stroke="#B87D3B"
                        strokeWidth={2.5}
                      />
                      <Line
                        type="monotone"
                        dataKey="Norma"
                        name="Bərabər Saatlıq Norma"
                        stroke="#059669"
                        strokeWidth={2.5}
                      />
                    </ComposedChart>
                  )}
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>

        {/* ===============================================================
            WORKED EXAMPLE & PRACTICAL EXPLANATION CARD (NÜMUNƏ MİSAL)
        ================================================================ */}
        {(() => {
          const correctOpt =
            activePracticalScenario.options.find((o) => o.correct) ||
            activePracticalScenario.options[0]
          return (
            <div className="mt-8 rounded-3xl bg-gradient-to-br from-[#F3ECE0] via-[#F5EFE2] to-[#EDE3D0] border-2 border-[#D8C8AC] p-6 sm:p-7 text-[#262019] shadow-[0_16px_40px_rgba(60,45,20,0.07)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-[#EFE7D8] border border-[#D8C8AC] px-2.5 py-1 font-mono-tech text-[11px] font-extrabold text-[#87541B]">
                  Nümunə Misal • {activeTab.toUpperCase()}
                </span>
              </div>

              <div>
                <h4 className="text-lg sm:text-xl font-extrabold text-[#262019]">
                  {activePracticalScenario.title}
                </h4>
                <p className="mt-2 text-xs sm:text-sm text-[#4A3E30] leading-relaxed">
                  {activePracticalScenario.question}
                </p>
              </div>

              {correctOpt && (
                <div className="rounded-2xl bg-[#FAF5EA] border border-[#D8C8AC] border-l-4 border-l-[#9A6324] p-4 space-y-2">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#87541B]">
                    Praktiki Həll və İzah:
                  </div>
                  <p className="text-xs sm:text-sm font-bold text-[#262019] leading-relaxed">
                    {correctOpt.text}
                  </p>
                  <p className="text-xs text-[#4A3E30] leading-relaxed">
                    {correctOpt.explain}
                  </p>
                </div>
              )}
            </div>
          )
        })()}
      </section>

      {/* =====================================================================
          3. MID-PAGE KINETIC RIBBON DIVIDER
      ====================================================================== */}
      <CrossRibbonsDivider
        topItems={[
          "EOQ = √((2×D×S)/H)",
          "ROP = D×LT + SAFETY STOCK",
          "AVRO-PALET 120×80 SM",
          "85% OPTİMAL ANBAR DOLULUĞU",
          "ABC / XYZ SLOTTING MATRİSİ",
        ]}
        bottomItems={[
          "REACH TRUCK OEE 85%",
          "1100 KQ TRAVERS YÜK HƏDDİ",
          "33 PALETLİK STANDART TİR",
          "WAVE & BATCH PICKING",
          "WMS REAL-TIME TELEMETRY",
        ]}
      />

      {/* =====================================================================
          4. SAVED CALCULATIONS HISTORY IN LOCALSTORAGE
      ====================================================================== */}
      <section className="mx-auto max-w-[1620px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border-2 border-[#D6C5A7] bg-[#F2EAD9] p-6 sm:p-8 shadow-[0_16px_40px_rgba(60,45,20,0.05)]">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EAE2D3] pb-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F4ECE0] border border-[#D8C8AC] flex items-center justify-center text-[#9A6324]">
                <History className="h-5 w-5" />
              </div>
              <div>
                <h3 className="font-display text-lg font-extrabold text-[#262019]">
                  Yadda Saxlanılan Hesablamalar Tarixçəsi (LocalStorage)
                </h3>
                <p className="text-xs text-[#6B5E4C]">
                  İstənilən kartın üzərinə klikləyərək həmin kalkulyator
                  moduluna keçə bilərsiniz.
                </p>
              </div>
            </div>

            {history.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  storageService.clearCalculations()
                  refetchHistory()
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-red-50 border border-red-200 text-xs font-bold text-red-700 hover:bg-red-100 transition cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Tarixçəni Təmizlə</span>
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-[#6B5E4C]">
                Hələ heç bir hesablama yadda saxlanılmayıb.
              </p>
              <p className="mt-1 text-xs text-[#8C7B65]">
                Yuxarıdakı &ldquo;Nəticəni Tarixçədə Saxla&rdquo; düyməsini
                sıxaraq cari hesablamanı yaddaşa əlavə edin.
              </p>
            </div>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {history.map((item) => (
                <div
                  key={item.id}
                  onClick={() =>
                    handleTabChange(item.type as CalculatorTabType)
                  }
                  className="group cursor-pointer rounded-2xl border border-[#DFD3BC] bg-[#F3ECE0] p-4 hover:bg-[#F4EDE0] hover:border-[#B87D3B] transition-all shadow-2xs"
                >
                  <div className="flex items-center justify-between text-[10px] font-mono-tech font-bold uppercase text-[#9A6324]">
                    <span className="px-2 py-0.5 rounded bg-[#EFE7D8] border border-[#D8C8AC]">
                      {item.type.toUpperCase()}
                    </span>
                    <span className="text-[#7A6B56]">{item.createdAt}</span>
                  </div>
                  <div className="mt-2 font-display text-sm font-extrabold text-[#262019] group-hover:text-[#9A6324] transition-colors">
                    {item.title}
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[#5C5040]">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

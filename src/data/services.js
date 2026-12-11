export const HERO_SLIDES = [
  {
    src: '/src/assets/images/hero_smart_residence_1796741451413.jpg',
    alt: 'Contemporary limestone and glass residence integrated with rooftop solar and landscaped courtyard',
    caption: 'Gulberg Residence VII — Integrated MEP & Envelope Retrofit',
    captionUr: 'گلبرگ ریزیڈنس VII — مکمل ایم ای پی اور سولر ریٹروفٹ',
    meta: 'Lahore · 8,200 sq ft · Completed in 18 Days',
  },
  {
    src: '/src/assets/images/slide_solar_rooftop_1796742903567.jpg',
    alt: 'Twilight view of flush monocrystalline solar roof tiles integrated on a modern limestone residence',
    caption: 'DHA Phase 6 Pavilion — Flush Monocrystalline Solar Roof',
    captionUr: 'ڈی ایچ اے فیز 6 پویلین — فلش مونو کرسٹلائن سولر روف',
    meta: 'Lahore · 18.4 kW Array · -38% Grid Draw',
  },
  {
    src: '/src/assets/images/slide_acoustic_lounge_1796742903930.jpg',
    alt: 'Modern residence lounge featuring fluted walnut acoustic wall slats and concealed linear cove lighting',
    caption: 'F-7/2 Executive Lounge — Acoustic Walnut & Concealed Climate',
    captionUr: 'ایف-7/2 ایگزیکٹو لاؤنج — اکوسٹک وال نٹ اور خفیہ کلائمیٹ سسٹم',
    meta: 'Islamabad · 24 dBA Floor · Double Low-E Glazing',
  },
  {
    src: '/src/assets/images/slide_thermal_audit_1796742902181.jpg',
    alt: 'Licensed electrical engineer inspecting residential power wall and breaker cabinet using a thermal imaging meter',
    caption: 'Clifton Block 4 Diagnostic — Infrared Load & Breaker Audit',
    captionUr: 'کلفٹن بلاک 4 تشخیص — انفراریڈ لوڈ اور بریکر آڈٹ',
    meta: 'Karachi · Type 1+2 Surge · Zero Hotspot Verification',
  },
];

export const ENGINEERING_SERVICES = [
  {
    id: 'srv-solar',
    code: '01',
    modelId: 'solar-grid',
    categoryKey: 'energy',
    categoryLabel: 'Electrical & Hybrid Solar',
    categoryLabelUr: 'الیکٹریکل اور ہائبرڈ سولر',
    title: 'Smart Load Distribution & Hybrid Solar Architecture',
    titleUr: 'اسمارٹ لوڈ ڈسٹری بیوشن اور ہائبرڈ سولر آرکیٹیکچر',
    subtitle: 'Zero-transfer-lag power continuity with thermal-monitored distribution boards',
    subtitleUr: 'تھرمل مانیٹرڈ ڈسٹری بیوشن بورڈز کے ساتھ بلاتعطل بجلی کی فراہمی',
    description:
      'Engineered three-phase balancing, surge-protected copper busbar panels, and lithium-ready hybrid inverters calibrated for uninterrupted residential and studio loads.',
    descriptionUr:
      'رہائشی اور اسٹوڈیو لوڈز کے لیے تھری فیز بیلنسنگ، سرج پروٹیکٹڈ کاپر بس بار پینلز اور لیتھیم ہائبرڈ انورٹرز کی معیاری تنصیب۔',
    duration: '1–2 Days',
    warranty: '24-Month Workmanship',
    startingRate: 'From PKR 18,500',
    slides: [
      {
        src: '/src/assets/images/service_electrical_solar_1796741451953.jpg',
        alt: 'Smart hybrid solar inverter and precision residential electrical distribution panel',
        caption: 'Dual-Bus Hybrid Inverter & Distribution Array',
        captionUr: 'ڈوئل بس ہائبرڈ انورٹر اور ڈسٹری بیوشن ایرے',
        meta: '8.2 kW Continuous · < 10 ms Switchover',
      },
      {
        src: '/src/assets/images/slide_inverter_battery_1796743529834.jpg',
        alt: 'Modular lithium iron phosphate battery bank alongside brushed titanium hybrid inverter',
        caption: 'Stacked LiFePO4 Storage & Concealed EMT Conduits',
        captionUr: 'ماڈیولر لیتھیم بیٹری بینک اور خفیہ وائرنگ',
        meta: '15 kWh Backup · IP65 Enclosure',
      },
      {
        src: '/src/assets/images/slide_smart_switchgear_1796742902775.jpg',
        alt: 'Close-up of modular circuit breakers, copper busbars, and digital power meter',
        caption: 'Modular DIN-Rail Switchgear & Copper Busbars',
        captionUr: 'ماڈیولر ڈن ریل سوئچ گیئر اور کاپر بس بارز',
        meta: '250 A Rated · Live kWh Telemetry',
      },
      {
        src: '/src/assets/images/slide_thermal_audit_1796742902181.jpg',
        alt: 'Engineer performing infrared thermal imaging scan on residential power distribution panel',
        caption: 'Post-Commissioning Infrared Thermal Verification',
        captionUr: 'تنصیب کے بعد انفراریڈ تھرمل تصدیق',
        meta: 'Zero Load Imbalance · PEC Certified',
      },
    ],
    highlights: [
      'Infrared thermal load audit & phase balancing',
      'Sub-10ms automatic grid-to-battery changeover',
      'IEC-compliant earthing & surge arrestor verification',
    ],
    highlightsUr: [
      'انفراریڈ تھرمل لوڈ آڈٹ اور فیز بیلنسنگ',
      '10 ملی سیکنڈ سے کم میں خودکار گرڈ ٹو بیٹری منتقلی',
      'آئی ای سی معیار کے مطابق ارتھنگ اور سرج پروٹیکشن',
    ],
    featured: true,
  },
  {
    id: 'srv-hvac',
    code: '02',
    modelId: 'hvac-core',
    categoryKey: 'climate',
    categoryLabel: 'Climate & HVAC',
    categoryLabelUr: 'کلائمیٹ اور ایچ وی اے سی',
    title: 'Concealed Inverter HVAC & Acoustic Airflow',
    titleUr: 'کنسیلڈ انورٹر ایچ وی اے سی اور خاموش ایئر فلو',
    subtitle: 'Precision duct balancing and whisper-quiet linear diffuser calibration',
    subtitleUr: 'ڈکٹ بیلنسنگ اور انتہائی خاموش لینیئر ڈفیوزر کیلیبریشن',
    description:
      'Full refrigerant pressure diagnostics, antimicrobial coil restoration, and variable-speed inverter commissioning built to lower peak summer kilowatt draw.',
    descriptionUr:
      'گرمیوں میں بجلی کے خرچ کو کم کرنے کے لیے ریفریجرینٹ پریشر تشخیص، کوائل سروسنگ اور ویری ایبل اسپیڈ انورٹر کمیشننگ۔',
    duration: '4–6 Hours',
    warranty: '12-Month Performance',
    startingRate: 'From PKR 9,200',
    slides: [
      {
        src: '/src/assets/images/service_hvac_climate_1796741452536.jpg',
        alt: 'Minimalist living space with concealed linear slot HVAC diffuser and walnut paneling',
        caption: 'Concealed Linear Slot Diffuser Integration',
        captionUr: 'کنسیلڈ لینیئر سلاٹ ڈفیوزر کی تنصیب',
        meta: '24 dBA Acoustic Floor · MERV 13',
      },
      {
        src: '/src/assets/images/slide_hvac_ductwork_1796743530396.jpg',
        alt: 'Precision insulated circular HVAC ductwork with anodized brass dampers',
        caption: 'Insulated Circular Ductwork & Brass Dampers',
        captionUr: 'انسولیٹڈ ڈکٹ ورک اور براس بیلنسنگ ڈیمپرز',
        meta: 'Zero Condensation · Static Tuned',
      },
      {
        src: '/src/assets/images/slide_acoustic_lounge_1796742903930.jpg',
        alt: 'Contemporary lounge with acoustic timber ceiling plenum and cove lighting',
        caption: 'Zoned Plenum & Cove Airflow Balancing',
        captionUr: 'زونڈ پلینم اور کوو ایئر فلو بیلنسنگ',
        meta: '-27% Summer kWh Draw',
      },
    ],
    highlights: [
      'Static pressure & CFM airflow calibration per room',
      'Eco-safe coil deep flush & drain line sanitization',
      'Smart thermostat zoning & humidity threshold tuning',
    ],
    highlightsUr: [
      'ہر کمرے کے لیے اسٹیٹک پریشر اور ایئر فلو کیلیبریشن',
      'ماحول دوست کوائل کلیننگ اور ڈرین لائن سینیٹائزیشن',
      'اسمارٹ تھرموسٹیٹ زوننگ اور نمی کا توازن',
    ],
  },
  {
    id: 'srv-hydro',
    code: '03',
    modelId: 'hydro-array',
    categoryKey: 'climate',
    categoryLabel: 'Hydro & Filtration',
    categoryLabelUr: 'ہائیڈرو اور واٹر فلٹریشن',
    title: 'Pressurized Copper Manifolds & Smart Water Guard',
    titleUr: 'پریشرائزڈ کاپر مینی فولڈز اور اسمارٹ واٹر گارڈ',
    subtitle: 'Constant-pressure distribution with real-time leak and TDS telemetry',
    subtitleUr: 'ریئل ٹائم لیکج اور ٹی ڈی ایس مانیٹرنگ کے ساتھ متوازن پانی کا دباؤ',
    description:
      'Multi-zone brass manifold retrofits, silent booster pump isolation, and multi-stage sediment and mineral filtration engineered for spotless utility reliability.',
    descriptionUr:
      'ملٹی زون براس مینی فولڈز، خاموش بوسٹر پمپ آئسولیشن اور جدید ملٹی اسٹیج واٹر فلٹریشن نظام۔',
    duration: '1 Day',
    warranty: '18-Month Seal Guarantee',
    startingRate: 'From PKR 12,400',
    slides: [
      {
        src: '/src/assets/images/service_plumbing_hydro_1796741452712.jpg',
        alt: 'Precision copper and brass plumbing manifold with digital water pressure gauges',
        caption: '4-Zone Forged Brass Header & Pressure Gauges',
        captionUr: '4-زون براس مینی فولڈ اور ڈیجیٹل پریشر گیجز',
        meta: '3.8 bar Balanced · 10 bar Proof Tested',
      },
      {
        src: '/src/assets/images/slide_copper_brazing_1796743530558.jpg',
        alt: 'Symmetrical brazed copper risers with brass pressure-reducing valves and inline sediment strainers',
        caption: 'Brazed Copper Risers & Inline Sediment Strainers',
        captionUr: 'بریزڈ کاپر پائپنگ اور ان لائن اسٹرینر والوز',
        meta: 'C36000 Forged Brass · Anti-Scale',
      },
      {
        src: '/src/assets/images/slide_water_filtration_1796742901861.jpg',
        alt: 'Twin brushed stainless steel pressurized water filtration cylinders in slate utility room',
        caption: 'Twin Stainless Filtration Vessels & Backflow Guard',
        captionUr: 'دوہرا اسٹینلیس فلٹریشن اور بیک فلو پروٹیکشن',
        meta: '5 Micron Filtration · Automated Shutoff',
      },
    ],
    highlights: [
      'Acoustic & pressure-drop concealed leak detection',
      '4-zone independent brass shutoff manifold assembly',
      'Automated high-pressure & backflow protection',
    ],
    highlightsUr: [
      'خفیہ لیکج کی صوتی اور پریشر ڈراپ تشخیص',
      'چار آزاد براس شٹ آف والو زونز',
      'ہائی پریشر اور بیک فلو سے خودکار تحفظ',
    ],
  },
  {
    id: 'srv-craft',
    code: '04',
    modelId: 'smart-pavilion',
    categoryKey: 'interiors',
    categoryLabel: 'Architectural Craft',
    categoryLabelUr: 'آرکیٹیکچرل کرافٹ اور جوائنری',
    title: 'Bespoke Joinery, Acoustic Panels & Envelope Sealing',
    titleUr: 'مخصوص ووڈ ورک، اکوسٹک پینلز اور تھرمل سیلنگ',
    subtitle: 'Millimeter-accurate timber joinery and thermal window weatherproofing',
    subtitleUr: 'ملی میٹر درستگی کے ساتھ ووڈ ورک اور کھڑکیوں کی تھرمل سیلنگ',
    description:
      'Custom fluted oak installations, concealed hardware alignment, and high-grade perimeter glazing seals that cut indoor dust ingress and solar heat gain.',
    descriptionUr:
      'کسٹم فلوٹڈ اوک پینلنگ، کنسیلڈ ہارڈویئر الائنمنٹ اور ڈبل گیزکٹ تھرمل گلیزنگ جو گرد و غبار اور گرمی کو روکے۔',
    duration: '2–4 Days',
    warranty: '12-Month Structural',
    startingRate: 'From PKR 15,000',
    slides: [
      {
        src: '/src/assets/images/service_interior_craft_1796741452999.jpg',
        alt: 'Craftsperson measuring custom fluted oak joinery with brass calipers',
        caption: 'Precision Caliper-Verified Fluted Oak Joinery',
        captionUr: 'درست پیمائش کے ساتھ فلوٹڈ اوک کرافٹ ورک',
        meta: '0.85 Acoustic NRC · Concealed Hinges',
      },
      {
        src: '/src/assets/images/slide_acoustic_lounge_1796742903930.jpg',
        alt: 'Finished acoustic walnut lounge opening onto landscaped residential courtyard',
        caption: 'Acoustic Timber Wall & Double Low-E Glazing',
        captionUr: 'اکوسٹک ٹمبر وال اور ڈبل لو-ای گلیزنگ',
        meta: 'EPDM Weatherproofing · Dust Sealed',
      },
      {
        src: '/src/assets/images/slide_solar_rooftop_1796742903567.jpg',
        alt: 'Completed architectural residence exterior at twilight with flush solar roof',
        caption: 'Full Exterior Envelope & Roof Integration',
        captionUr: 'مکمل بیرونی انویلوپ اور سولر روف ہم آہنگی',
        meta: '1.1 W/m²K Thermal Rating',
      },
    ],
    highlights: [
      'Laser-leveled acoustic slat & cabinetry alignment',
      'EPDM double-gasket thermal window sealing',
      'Moisture-cured matte architectural timber finishes',
    ],
    highlightsUr: [
      'لیزر لیولڈ اکوسٹک سلیٹ اور کیبنٹ الائنمنٹ',
      'ای پی ڈی ایم ڈبل گیزکٹ تھرمل ونڈو سیلنگ',
      'نمی سے محفوظ میٹ آرکیٹیکچرل لکڑی کی فنشنگ',
    ],
    featured: true,
  },
  {
    id: 'srv-automation',
    code: '05',
    modelId: 'smart-pavilion',
    categoryKey: 'interiors',
    categoryLabel: 'Smart Security & Telemetry',
    categoryLabelUr: 'اسمارٹ سیکیورٹی اور آٹومیشن',
    title: 'Biometric Access, KNX Lighting & Mesh Fiber Infrastructure',
    titleUr: 'بایومیٹرک ایکسس، اسمارٹ لائٹنگ اور فائبر نیٹ ورکنگ',
    subtitle: 'Architectural wall consoles, dead-spot-free Wi-Fi 7, and encrypted perimeter cameras',
    subtitleUr: 'وال کنسولز، مکمل وائی فائی کوریج اور محفوظ سیکیورٹی کیمرہ نیٹ ورک',
    description:
      'Flush-mounted limestone and walnut smart panels uniting scene dimming, motorized shading, biometric locks, and PoE++ structured Cat6A cabling.',
    descriptionUr:
      'لائم اسٹون اور وال نٹ وال پینلز کے ذریعے لائٹنگ کنٹرول، آٹومیٹڈ پردے، بایومیٹرک لاکس اور کیٹ-6 اے اسٹرکچرڈ نیٹ ورکنگ۔',
    duration: '2–3 Days',
    warranty: '24-Month Hardware & Support',
    startingRate: 'From PKR 24,000',
    slides: [
      {
        src: '/src/assets/images/service_smart_automation_1796743529056.jpg',
        alt: 'Flush-mounted smart home biometric and energy wall touch console set into honed limestone',
        caption: 'Flush Wall Telemetry & Biometric Console',
        captionUr: 'وال ماؤنٹڈ بایومیٹرک اور انرجی کنسول',
        meta: 'PoE++ Powered · Local Edge Privacy',
      },
      {
        src: '/src/assets/images/slide_smart_switchgear_1796742902775.jpg',
        alt: 'Precision DIN-rail smart relay and metering module inside distribution enclosure',
        caption: 'Smart Load Relay & Circuit Scheduling Core',
        captionUr: 'اسمارٹ لوڈ ریلے اور سرکٹ شیڈولنگ ماڈیول',
        meta: 'Per-Zone kWh Metering',
      },
      {
        src: '/src/assets/images/hero_smart_residence_1796741451413.jpg',
        alt: 'Integrated modern smart residence with perimeter security lighting',
        caption: 'Whole-Villa Perimeter & Scene Automation',
        captionUr: 'مکمل رہائشی سیکیورٹی اور لائٹنگ آٹومیشن',
        meta: 'Zero Cloud Dependency',
      },
    ],
    highlights: [
      'Recessed Cat6A & fiber optic backbone termination',
      'Local-first encrypted NVR & biometric door controllers',
      'Adaptive solar-surplus EV & appliance load scheduling',
    ],
    highlightsUr: [
      'خفیہ کیٹ-6 اے اور فائبر آپٹک نیٹ ورک تنصیب',
      'مقامی انکرپٹڈ این وی آر اور بایومیٹرک سیکیورٹی',
      'سولر سرپلس کے مطابق خودکار لوڈ مینجمنٹ',
    ],
  },
  {
    id: 'srv-roofing',
    code: '06',
    modelId: 'solar-grid',
    categoryKey: 'energy',
    categoryLabel: 'Thermal Shield & Standby Power',
    categoryLabelUr: 'تھرمل روفنگ اور اسٹینڈ بائی پاور',
    title: 'Cool-Roof Waterproofing & Acoustic Generator Enclosures',
    titleUr: 'کول روف واٹر پروفنگ اور سائلنٹ جنریٹر انکلوژر',
    subtitle: 'UV-reflective elastomeric roof membranes and sub-52 dBA baffled power housings',
    subtitleUr: 'گرمی روکنے والی واٹر پروف روف کوٹنگ اور انتہائی خاموش جنریٹر باکس',
    description:
      'Engineered multi-coat polyurethane thermal roof barriers paired with vibration-isolated aluminum acoustic enclosures for standby generators and compressors.',
    descriptionUr:
      'چھت کی گرمی اور سیم سے بچاؤ کے لیے پولی یوریتھین کول کوٹنگ اور جنریٹر کے لیے آواز جذب کرنے والا المونیم انکلوژر۔',
    duration: '2–3 Days',
    warranty: '36-Month Membrane & Seal',
    startingRate: 'From PKR 21,500',
    slides: [
      {
        src: '/src/assets/images/service_thermal_roofing_1796743530582.jpg',
        alt: 'Heat-reflective matte white elastomeric roof waterproofing with brushed aluminum acoustic enclosure',
        caption: 'Elastomeric Cool-Roof & Acoustic Baffle Housing',
        captionUr: 'الاسٹومیرک کول روف اور اکوسٹک جنریٹر انکلوژر',
        meta: '-8.5°C Slab Drop · -22 dBA Attenuation',
      },
      {
        src: '/src/assets/images/slide_solar_rooftop_1796742903567.jpg',
        alt: 'Clean architectural flat roof prepared with integrated flush solar mounting tiles',
        caption: 'Waterproofed Solar-Ready Roof Assembly',
        captionUr: 'واٹر پروف سولر ریڈی چھت کی تیاری',
        meta: 'SRI 104 Solar Reflectance',
      },
      {
        src: '/src/assets/images/slide_thermal_audit_1796742902181.jpg',
        alt: 'Infrared verification scan measuring surface temperature drop',
        caption: 'Before & After Infrared Slab Delta Audit',
        captionUr: 'انفراریڈ درجہ حرارت کمی کا تصدیقی آڈٹ',
        meta: 'FLIR Certified Documentation',
      },
    ],
    highlights: [
      'Seamless elastomeric UV-reflective waterproofing coat',
      'Anti-vibration neoprene pads & acoustic intake louvers',
      'IR-verified top-floor ceiling temperature reduction',
    ],
    highlightsUr: [
      'یو وی ریفلیکٹو سیملیس واٹر پروفنگ کوٹنگ',
      'وائبریشن فری پیڈز اور آواز روکنے والے ایئر لوورز',
      'تھرمل کیمرے سے چھت کی ٹھنڈک کی تصدیق',
    ],
  },
];

export const VIDEO_CHAPTERS = [
  {
    id: 'vid-01',
    index: '01',
    modelId: 'smart-pavilion',
    title: 'Whole-Residence Envelope & Solar Integration',
    titleUr: 'مکمل رہائشی انویلوپ اور سولر انضمام',
    discipline: 'Architectural Systems',
    disciplineUr: 'آرکیٹیکچرل سسٹمز',
    durationSec: 18,
    image: '/src/assets/images/hero_smart_residence_1796741451413.jpg',
    summary:
      'Walkthrough of coordinated rooftop PV generation, thermal glass glazing, and passive courtyard cooling across a modern 8,200 sq ft residence.',
    summaryUr:
      'جدید 8,200 مربع فٹ رہائش گاہ میں روف ٹاپ سولر، تھرمل گلیزنگ اور قدرتی کولنگ سسٹم کا عملی جائزہ۔',
    specs: [
      { label: 'Peak Array Output', value: '18.4 kW' },
      { label: 'Envelope U-Value', value: '1.1 W/m²K' },
      { label: 'Commissioning', value: '18 Days' },
    ],
    hotspot: {
      xPct: 36,
      yPct: 34,
      label: 'Flush Solar Roof Array',
      detail: 'Monocrystalline N-type cells mounted on anodized low-profile rails with concealed DC conduit routing.',
    },
  },
  {
    id: 'vid-02',
    index: '02',
    modelId: 'solar-grid',
    title: 'Smart Load Panel & Hybrid Inverter Commissioning',
    titleUr: 'اسمارٹ لوڈ پینل اور ہائبرڈ انورٹر کمیشننگ',
    discipline: 'Electrical Engineering',
    disciplineUr: 'الیکٹریکل انجینئرنگ',
    durationSec: 16,
    image: '/src/assets/images/service_electrical_solar_1796741451953.jpg',
    summary:
      'Step-by-step load segregation, copper busbar torque calibration, and zero-flicker lithium storage synchronization under peak grid demand.',
    summaryUr:
      'لوڈ کی تقسیم، کاپر بس بار ٹارک کیلیبریشن اور بلاتعطل بیٹری سوئچنگ کی مرحلہ وار تنصیب۔',
    specs: [
      { label: 'Transfer Latency', value: '8.2 ms' },
      { label: 'Busbar Rating', value: '250 A' },
      { label: 'Surge Protection', value: 'Type 1+2' },
    ],
    hotspot: {
      xPct: 62,
      yPct: 48,
      label: 'Dual-Bus Distribution Core',
      detail: 'Segregated essential and heavy-appliance circuits with RCBO fault isolation per zone.',
    },
  },
  {
    id: 'vid-03',
    index: '03',
    modelId: 'hvac-core',
    title: 'Concealed Linear Diffuser & Airflow Balancing',
    titleUr: 'کنسیلڈ لینیئر ڈفیوزر اور ایئر فلو بیلنسنگ',
    discipline: 'Climate Control',
    disciplineUr: 'کلائمیٹ کنٹرول',
    durationSec: 16,
    image: '/src/assets/images/service_hvac_climate_1796741452536.jpg',
    summary:
      'Commissioning silent concealed ducted climate zones with acoustic plenum dampening and calibrated room-by-room static pressure.',
    summaryUr:
      'ہر کمرے کے لیے متوازن ایئر پریشر اور انتہائی خاموش کنسیلڈ کلائمیٹ زونز کی تکمیل۔',
    specs: [
      { label: 'Acoustic Floor', value: '24 dBA' },
      { label: 'Energy Reduction', value: '-27% kWh' },
      { label: 'Air Filtration', value: 'MERV 13' },
    ],
    hotspot: {
      xPct: 50,
      yPct: 28,
      label: 'Linear Slot Plenum',
      detail: 'Aerodynamic insulated supply plenum eliminating draft noise across open living spans.',
    },
  },
  {
    id: 'vid-04',
    index: '04',
    modelId: 'hydro-array',
    title: 'Pressurized Copper Manifold & TDS Diagnostics',
    titleUr: 'پریشرائزڈ کاپر مینی فولڈ اور ٹی ڈی ایس تشخیص',
    discipline: 'Hydro-Plumbing',
    disciplineUr: 'ہائیڈرو پلمبنگ',
    durationSec: 16,
    image: '/src/assets/images/service_plumbing_hydro_1796741452712.jpg',
    summary:
      'Precision-brazed copper riser manifold with digital inline flow telemetry and balanced 3.8 bar multi-story water pressure.',
    summaryUr:
      'ڈیجیٹل فلو ٹیلی میٹری اور کثیر منزلہ عمارتوں کے لیے 3.8 بار متوازن واٹر پریشر سسٹم۔',
    specs: [
      { label: 'Working Pressure', value: '3.8 bar' },
      { label: 'Filtration Grade', value: '5 Micron' },
      { label: 'Zone Valves', value: '4 Independent' },
    ],
    hotspot: {
      xPct: 51,
      yPct: 42,
      label: 'Digital Telemetry Gauges',
      detail: 'Real-time line pressure and micro-leak flow sensors with automated solenoid shutoff.',
    },
  },
];

export const LIFECYCLE_STAGES = [
  {
    id: 'lc-01',
    step: '01',
    phase: 'Site Diagnostic & Thermal Audit',
    phaseUr: 'سائٹ معائنہ اور تھرمل آڈٹ',
    duration: 'Day 1 · 90 Mins',
    durationUr: 'پہلا دن · 90 منٹ',
    summary:
      'Licensed field engineers scan existing breaker panels, duct static pressures, and hydraulic risers using calibrated FLIR thermal and ultrasonic sensors.',
    summaryUr:
      'مصدقہ انجینئرز جدید تھرمل اور الٹراسونک آلات کی مدد سے موجودہ الیکٹریکل، ایئر فلو اور پلمبنگ لائنوں کا تفصیلی معائنہ کرتے ہیں۔',
    deliverables: [
      'Infrared hotspot & load-balance report',
      'Line pressure & TDS baseline reading',
      'Fixed-cost itemized engineering quotation',
    ],
    deliverablesUr: [
      'انفراریڈ ہاٹ اسپاٹ اور لوڈ بیلنس رپورٹ',
      'پانی کے دباؤ اور ٹی ڈی ایس کی بنیادی پیمائش',
      'مکمل اور طے شدہ لاگت کا تخمینہ',
    ],
    image: '/src/assets/images/slide_thermal_audit_1796742902181.jpg',
    modelId: 'solar-grid',
  },
  {
    id: 'lc-02',
    step: '02',
    phase: '3D System Modeling & Pre-Build Sign-Off',
    phaseUr: 'تھری ڈی ماڈلنگ اور ڈیزائن منظوری',
    duration: 'Day 2–3 · Digital Review',
    durationUr: 'دن 2–3 · ڈیجیٹل جائزہ',
    summary:
      'Every manifold, busbar layout, and concealed diffuser route is modeled in 3D so homeowners and architects approve exact placements before tools touch the wall.',
    summaryUr:
      'تعمیر شروع کرنے سے پہلے تمام مینی فولڈز، پینلز اور ڈفیوزرز کے تھری ڈی ماڈلز تیار کر کے مالک مکان سے منظوری لی جاتی ہے۔',
    deliverables: [
      'Exploded 3D assembly & clearance blueprint',
      'Finish & hardware specification lock',
      'Zero-surprise execution schedule',
    ],
    deliverablesUr: [
      'تھری ڈی اسمبلی اور کلیئرنس بلیو پرنٹ',
      'میٹریل اور فنشنگ کی حتمی منظوری',
      'طے شدہ ٹائم لائن شیڈول',
    ],
    image: '/src/assets/images/slide_smart_switchgear_1796742902775.jpg',
    modelId: 'hvac-core',
  },
  {
    id: 'lc-03',
    step: '03',
    phase: 'Precision MEP Fabrication & Installation',
    phaseUr: 'معیاری تنصیب اور فیبریکیشن',
    duration: 'Day 4–10 · On-Site Execution',
    durationUr: 'دن 4–10 · سائٹ پر تنصیب',
    summary:
      'Dedicated MEP squads execute clean-site copper brazing, DIN-rail termination, acoustic ducting, and bespoke joinery with daily progress logs in your Customer Portal.',
    summaryUr:
      'ماہر ٹیمیں صفائی اور حفاظت کے ساتھ کاپر پائپنگ، سوئچ گیئر اور اکوسٹک پینلز نصب کرتی ہیں جس کی روزانہ اپ ڈیٹ پورٹل پر ملتی ہے۔',
    deliverables: [
      'Torque-calibrated copper & brass fittings',
      'Daily photo & milestone verification in Portal',
      'Dust-contained clean-room work protocol',
    ],
    deliverablesUr: [
      'ٹارک کیلیبریٹڈ کاپر اور براس فٹنگز',
      'کسٹمر پورٹل میں روزانہ تصاویر اور پیشرفت',
      'گرد و غبار سے پاک صاف ستھرا کام',
    ],
    image: '/src/assets/images/slide_water_filtration_1796742901861.jpg',
    modelId: 'hydro-array',
  },
  {
    id: 'lc-04',
    step: '04',
    phase: 'Stress Testing & Certified Handover',
    phaseUr: 'اسٹریس ٹیسٹنگ اور مصدقہ ہینڈ اوور',
    duration: 'Final Day · Warranty Activation',
    durationUr: 'آخری دن · وارنٹی کا اجرا',
    summary:
      'Systems undergo 10-bar hydrostatic proof testing, 8ms failover checks, and 24 dBA acoustic validation before issuing your digital 12–24 month Sahulat Warranty Dossier.',
    summaryUr:
      '10 بار ہائیڈرو اسٹیٹک ٹیسٹ، 8 ملی سیکنڈ بیک اپ سوئچ اور صوتی جانچ کے بعد 12 سے 24 ماہ کا ڈیجیٹل وارنٹی سرٹیفکیٹ جاری کیا جاتا ہے۔',
    deliverables: [
      'Signed PEC / Sahulat commissioning certificate',
      'Digital as-built 3D schematics & maintenance calendar',
      '12–24 month rapid-response warranty coverage',
    ],
    deliverablesUr: [
      'مصدقہ کمیشننگ سرٹیفکیٹ',
      'ڈیجیٹل تھری ڈی اسکیمیٹکس اور مینٹیننس کیلنڈر',
      '12 تا 24 ماہ کی فوری وارنٹی سروس',
    ],
    image: '/src/assets/images/slide_acoustic_lounge_1796742903930.jpg',
    modelId: 'smart-pavilion',
  },
];

export const CASE_METRICS = [
  {
    id: 'cm-01',
    metric: '-38%',
    claim: 'Grid electricity dependency reduced over 12 months',
    claimUr: '12 ماہ میں گرڈ بجلی کے انحصار میں نمایاں کمی',
    project: 'DHA Phase 6 Residence Hybrid Retrofit',
    location: 'Lahore',
  },
  {
    id: 'cm-02',
    metric: '24 dBA',
    claim: 'Indoor acoustic floor achieved after duct rebalancing',
    claimUr: 'ڈکٹ بیلنسنگ کے بعد انتہائی پرسکون اندرونی ماحول',
    project: 'F-7/2 Executive Studio & Living Suite',
    location: 'Islamabad',
  },
  {
    id: 'cm-03',
    metric: '99.6%',
    claim: 'Zero-leak manifold integrity across multi-story villas',
    claimUr: 'کثیر منزلہ گھروں میں صفر لیکج مینی فولڈ کارکردگی',
    project: 'Clifton Block 4 Hydro Standardization',
    location: 'Karachi',
  },
];

export const MODEL_DESCRIPTIONS = {
  'solar-grid': {
    code: '01',
    name: 'Hybrid Solar & Smart Distribution Unit',
    nameUr: 'ہائبرڈ سولر اور اسمارٹ ڈسٹری بیوشن یونٹ',
    subtitle: 'Dual-MPPT inverter chassis, copper busbars, cooling fin array & rotary isolator',
    partsCount: '9 Sub-Assemblies',
    specs: [
      { label: 'Rated Output', value: '8.0 kW Continuous' },
      { label: 'Transfer Switch', value: '< 10 ms Solid-State' },
      { label: 'Enclosure', value: 'IP65 Die-Cast Alloy' },
    ],
  },
  'hvac-core': {
    code: '02',
    name: 'Inverter Climate & Heat-Pump Core',
    nameUr: 'انورٹر کلائمیٹ اور ہیٹ پمپ کور',
    subtitle: '8-blade axial impeller, helical copper condenser coil & acoustic linear grille',
    partsCount: '8 Sub-Assemblies',
    specs: [
      { label: 'Compressor', value: 'Variable Twin-Rotary' },
      { label: 'Sound Pressure', value: '24–38 dBA' },
      { label: 'Coil Geometry', value: 'Helical Rifled Copper' },
    ],
  },
  'hydro-array': {
    code: '03',
    name: 'Pressurized Copper Hydro-Manifold',
    nameUr: 'پریشرائزڈ کاپر ہائیڈرو مینی فولڈ',
    subtitle: '4-port CNC brass header, twin stainless pressure vessels & digital telemetry dials',
    partsCount: '10 Sub-Assemblies',
    specs: [
      { label: 'Nominal Flow', value: '68 L/min Balanced' },
      { label: 'Manifold Body', value: 'Forged C36000 Brass' },
      { label: 'Proof Pressure', value: '10 bar Tested' },
    ],
  },
  'smart-pavilion': {
    code: '04',
    name: 'Smart Residence Structural Envelope',
    nameUr: 'اسمارٹ ریزیڈنس اسٹرکچرل انویلوپ',
    subtitle: 'Travertine plinth, fluted oak acoustic wall, solar roof array & glass pavilion',
    partsCount: '8 Sub-Assemblies',
    specs: [
      { label: 'Glazing Spec', value: 'Double Low-E Argon' },
      { label: 'Acoustic NRC', value: '0.85 Fluted Timber' },
      { label: 'Solar Roof Tilt', value: '18° Azimuth Tuned' },
    ],
  },
};

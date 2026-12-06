import type { CropRecommendation, DiseaseInfo } from '../types';

export const INDIA_STATES_DISTRICTS: Record<string, string[]> = {
  Maharashtra: [
    'Nashik',
    'Pune',
    'Nagpur',
    'Amravati',
    'Jalgaon',
    'Solapur',
    'Kolhapur',
    'Ahmednagar',
    'Satara',
    'Wardha',
    'Yavatmal',
    'Latur',
  ],
  'Madhya Pradesh': ['Indore', 'Ujjain', 'Bhopal', 'Sehore', 'Khargone'],
  Karnataka: ['Belagavi', 'Kalaburagi', 'Dharwad', 'Raichur', 'Vijayapura'],
  Telangana: ['Nizamabad', 'Adilabad', 'Warangal', 'Karimnagar'],
  Gujarat: ['Surat', 'Vadodara', 'Rajkot', 'Bharuch'],
};

export const HERO_IMAGE_PATH = '/src/assets/images/hero_farmland_sunrise_1796305509782.jpg';

export const DISEASES_DATA: DiseaseInfo[] = [
  {
    id: 'leaf_blight',
    name: {
      en: 'Alternaria & Bacterial Leaf Blight',
      hi: 'अल्टरनेरिया और जीवाणु पत्ती झुलसा (लीफ ब्लाइट)',
      mr: 'अल्टरनेरिया व जिवाणूजन्य करपा (लीफ ब्लाइट)',
    },
    cropsAffected: {
      en: 'Cotton, Paddy (Rice), Soybean',
      hi: 'कपास, धान (चावल), सोयाबीन',
      mr: 'कापूस, भात, सोयाबीन',
    },
    symptoms: {
      en: 'Elongated brown necrotic lesions with yellow halos spreading along leaf margins.',
      hi: 'पत्तियों के किनारों पर पीले घेरे के साथ लंबे भूरे धब्बे और झुलसना।',
      mr: 'पानांच्या कडांवर पिवळ्या कडांसह लांबट तपकिरी ठिपके आणि पाने करपणे.',
    },
    description: {
      en: 'Fungal and bacterial blight thrives in warm humid monsoon conditions, reducing photosynthesis and yield by 20–40% if left unchecked.',
      hi: 'गर्म और नम मानसूनी मौसम में यह फफूंद/जीवाणु रोग तेजी से फैलता है और पैदावार 20-40% तक घटा सकता है।',
      mr: 'उबदार व दमट पावसाळी हवामानात हा रोग वेगाने पसरतो आणि वेळेवर उपाय न केल्यास २०-४०% नुकसान होऊ शकते.',
    },
    preventionAndTreatment: {
      en: 'Use certified disease-tolerant seed. Spray Azoxystrobin 23% SC (1 ml/L water) or Copper Oxychloride at early symptom appearance.',
      hi: 'प्रमाणित रोग-रोधी बीज बोएं। शुरुआती लक्षण पर एज़ोक्सिस्ट्रोबिन 23% SC (1 मिली/लीटर पानी) का छिड़काव करें।',
      mr: 'प्रमाणित रोग-प्रतिकारक बियाणे वापरा. सुरुवातीच्या लक्षणावर अ‍ॅझोक्सिस्ट्रोबिन २३% SC (१ मिली/लिटर पाणी) फवारावे.',
    },
    imagePath: '/src/assets/images/leaf_blight_symptom_1796305506527.jpg',
    severity: 'High',
  },
  {
    id: 'powdery_mildew',
    name: {
      en: 'Powdery Mildew',
      hi: 'चूर्णिल आसिता (पाउडरी मिल्ड्यू)',
      mr: 'भुरी रोग (पावडरी मिल्ड्यू)',
    },
    cropsAffected: {
      en: 'Wheat, Gram (Chickpea), Soybean, Vegetables',
      hi: 'गेहूं, चना, सोयाबीन, सब्जियां',
      mr: 'गहू, हरभरा, सोयाबीन, भाजीपाला',
    },
    symptoms: {
      en: 'White chalky powder patches covering upper leaf surfaces and young stems.',
      hi: 'पत्तियों की ऊपरी सतह और कोमल तनों पर सफेद चूर्ण जैसी परत जमना।',
      mr: 'पानांच्या वरच्या पृष्ठभागावर व कोवळ्या फांद्यांवर पांढरी भुकटी साचलेली दिसते.',
    },
    description: {
      en: 'Caused by Erysiphe fungi in dry, cool mornings followed by warm days. Leaves curl, yellow, and drop prematurely.',
      hi: 'ठंडी सुबह और गर्म दिन के मौसम में यह फफूंद फैलती है। पत्तियां मुड़कर पीली पड़ने लगती हैं।',
      mr: 'सकाळी गारवा आणि दिवसा उष्णता असलेल्या हवामानात ही बुरशी वाढते. पाने पिवळी पडून गळतात.',
    },
    preventionAndTreatment: {
      en: 'Avoid excess nitrogen. Apply Wettable Sulphur (2 g/L) or Azoxystrobin 23% SC at first white spot visibility.',
      hi: 'अधिक नाइट्रोजन से बचें। पहला सफेद धब्बा दिखते ही घुलनशील गंधक (2 ग्राम/लीटर) या एज़ोक्सिस्ट्रोबिन का छिड़काव करें।',
      mr: 'जास्त नत्र खत टाळा. पहिले पांढरे डाग दिसताच पाण्यात विरघळणारे गंधक (२ ग्रॅम/लिटर) किंवा अ‍ॅझोक्सिस्ट्रोबिन फवारावे.',
    },
    imagePath: '/src/assets/images/powdery_mildew_symptom_1796305506409.jpg',
    severity: 'Moderate',
  },
  {
    id: 'wheat_rust',
    name: {
      en: 'Wheat Leaf & Stem Rust',
      hi: 'गेहूं का गेरुआ / रतुआ रोग (रस्ट)',
      mr: 'गव्हावरील तांबेरा रोग (रस्ट)',
    },
    cropsAffected: {
      en: 'Wheat, Barley',
      hi: 'गेहूं, जौ',
      mr: 'गहू, बार्ली',
    },
    symptoms: {
      en: 'Orange-brown powdery pustules arranged in linear streaks along leaves and stems.',
      hi: 'पत्तियों और तनों पर नारंगी-भूरे रंग के पाउडर जैसे उभरे हुए दाने की कतारें।',
      mr: 'पानांवर व खोडावर नारिंगी-तपकिरी रंगाचे भुकटीसारखे फोड ओळीने दिसतात.',
    },
    description: {
      en: 'A rapidly spreading wind-borne fungal disease during Rabi season that shrivels wheat grain filling.',
      hi: 'रबी सीजन में हवा से तेजी से फैलने वाला फफूंद रोग, जिससे गेहूं के दाने सिकुड़ जाते हैं।',
      mr: 'रबी हंगामात वाऱ्याद्वारे वेगाने पसरणारा बुरशीजन्य रोग, ज्यामुळे गव्हाचे दाणे पोचट राहतात.',
    },
    preventionAndTreatment: {
      en: 'Sow rust-resistant varieties (e.g. Lokwan Elite). Spray Azoxystrobin 23% SC or Propiconazole 25% EC (1 ml/L).',
      hi: 'रतुआ-रोधी किस्में (जैसे लोकवन एलीट) बोएं। एज़ोक्सिस्ट्रोबिन 23% SC या प्रोपिकोनाज़ोल 25% EC (1 मिली/लीटर) छिड़कें।',
      mr: 'तांबेरा-प्रतिकारक वाण (उदा. लोकवन एलिट) पेरा. अ‍ॅझोक्सिस्ट्रोबिन २३% SC किंवा प्रोपिकोनाझोल २५% EC (१ मिली/लिटर) फवारा.',
    },
    imagePath: '/src/assets/images/wheat_rust_symptom_1796305507886.jpg',
    severity: 'High',
  },
  {
    id: 'fusarium_wilt',
    name: {
      en: 'Fusarium Wilt',
      hi: 'उकठा / म्लानि रोग (फ्यूजेरियम विल्ट)',
      mr: 'मर रोग (फ्युजारियम विल्ट)',
    },
    cropsAffected: {
      en: 'Cotton, Pigeon Pea (Tur), Gram, Soybean',
      hi: 'कपास, अरहर (तूर), चना, सोयाबीन',
      mr: 'कापूस, तूर, हरभरा, सोयाबीन',
    },
    symptoms: {
      en: 'Sudden drooping of lower leaves, yellowing margins, and dark brown vascular streaking inside stem.',
      hi: 'निचली पत्तियों का अचानक मुरझाना, पीला पड़ना और तने के अंदर भूरापन दिखना।',
      mr: 'खालची पाने अचानक कोमेजणे, कडा पिवळ्या होणे आणि खोड कापल्यास आत तपकिरी रेषा दिसणे.',
    },
    description: {
      en: 'Soil-borne fungus blocking water transport vessels in black cotton soils, causing whole plant collapse.',
      hi: 'मिट्टी जनित फफूंद जो पौधे की जल वाहिनियों को बंद कर देती है, जिससे पूरा पौधा सूख जाता है।',
      mr: 'जमिनीतील बुरशीमुळे पाण्याच्या नलिका बंद होतात आणि संपूर्ण रोप सुकून मरते.',
    },
    preventionAndTreatment: {
      en: 'Practice 3-year crop rotation, avoid waterlogging, treat seed with Trichoderma viride, and choose wilt-resistant BG-II/certified seeds.',
      hi: 'फसल चक्र अपनाएं, जलभराव रोकें, ट्राइकोडर्मा से बीज उपचार करें और उकठा-रोधी प्रमाणित बीज चुनें।',
      mr: 'पीक फेरपालट करा, पाणी साचू देऊ नका, ट्रायकोडर्मा बीजप्रक्रिया करा आणि मर-प्रतिकारक प्रमाणित बियाणे वापरा.',
    },
    imagePath: '/src/assets/images/fusarium_wilt_symptom_1796305507810.jpg',
    severity: 'High',
  },
  {
    id: 'aphid_infestation',
    name: {
      en: 'Aphids & Sucking Pests',
      hi: 'माहू / मोयला (एफिड कीट)',
      mr: 'मावा व रस शोषक किडी (अ‍ॅफिड्स)',
    },
    cropsAffected: {
      en: 'Mustard, Cotton, Gram, Groundnut',
      hi: 'सरसों, कपास, चना, मूंगफली',
      mr: 'मोहरी, कापूस, हरभरा, भुईमूग',
    },
    symptoms: {
      en: 'Dense clusters of green/black insects on tender shoots, curled leaves, and sticky honeydew.',
      hi: 'कोमल तनों और मुड़ी पत्तियों के नीचे हरे/काले कीड़ों के झुंड और चिपचिपा पदार्थ।',
      mr: 'कोवळ्या शेंड्यांवर व वाकलेल्या पानांच्या खाली हिरव्या/काळ्या किडींचे थवे आणि चिकट द्रव.',
    },
    description: {
      en: 'Sucking insects drain plant sap rapidly during cloudy weather and transmit viral leaf curl diseases.',
      hi: 'बादल वाले मौसम में ये रस चूसकर पौधे को कमजोर करते हैं और वायरस रोग फैलाते हैं।',
      mr: 'ढगाळ हवामानात या किडी रस शोषून पीक कमकुवत करतात आणि विषाणूजन्य रोग पसरवतात.',
    },
    preventionAndTreatment: {
      en: 'Install yellow sticky traps (10/acre). Maintain balanced NPK nutrition; spray Neem oil (3 ml/L) or verified systemic insecticide if threshold crossed.',
      hi: 'प्रति एकड़ 10 पीले चिपचिपे ट्रैप लगाएं। संतुलित NPK खाद दें और आवश्यकता होने पर नीम तेल (3 मिली/लीटर) का छिड़काव करें।',
      mr: 'एकराला १० पिवळे चिकट सापळे लावा. संतुलित NPK खत द्या आणि गरज भासल्यास निंबोळी तेल (३ मिली/लिटर) फवारा.',
    },
    imagePath: '/src/assets/images/aphid_infestation_symptom_1796305507825.jpg',
    severity: 'Moderate',
  },
  {
    id: 'bacterial_boll_rot',
    name: {
      en: 'Cotton Boll Rot & Angular Spot',
      hi: 'कपास बॉल रॉट और कोणीय धब्बा',
      mr: 'कापूस बोंड सड व कोनीय ठिपके',
    },
    cropsAffected: {
      en: 'Cotton',
      hi: 'कपास',
      mr: 'कापूस',
    },
    symptoms: {
      en: 'Water-soaked angular spots on leaves and dark sunken rotting patches on developing cotton bolls.',
      hi: 'पत्तियों पर पानी से भीगे कोणीय धब्बे और विकसित हो रहे टिंडों पर गहरे सड़ते धब्बे।',
      mr: 'पानांवर पाण्याने भिजलेले कोनीय डाग आणि वाढणाऱ्या बोंडांवर काळे सडणारे डाग.',
    },
    description: {
      en: 'Occurs during late monsoon when heavy rain coincides with boll formation, spoiling lint quality.',
      hi: 'देर मानसून में टिंडे बनते समय भारी बारिश होने पर यह रोग रेशे की गुणवत्ता खराब कर देता है।',
      mr: 'परतीच्या पावसाच्या काळात बोंडे भरताना हा रोग उद्भवतो व कापसाची प्रत खराब होते.',
    },
    preventionAndTreatment: {
      en: 'Ensure wide row spacing for airflow, avoid excess irrigation, and use certified Kisan Gold BG-II seed.',
      hi: 'हवा के प्रवाह के लिए उचित दूरी रखें, अधिक सिंचाई से बचें और प्रमाणित किसान गोल्ड BG-II बीज उपयोग करें।',
      mr: 'हवा खेळती राहण्यासाठी योग्य अंतर ठेवा, अतिरिक्त पाणी टाळा आणि प्रमाणित किसान गोल्ड BG-II बियाणे वापरा.',
    },
    imagePath: undefined, // Rendered via bespoke botanical SVG illustration
    severity: 'Moderate',
  },
];

// 12 realistic crop recommendations based on Indian agricultural guidelines (Black/Red/Alluvial x Kharif/Rabi)
export const CROP_RECOMMENDATIONS: CropRecommendation[] = [
  // Black Soil - Kharif (3)
  {
    id: 'rec_blk_khr_1',
    soil: 'Black',
    season: 'Kharif',
    rank: 1,
    cropName: { en: 'Bt Cotton (BG-II)', hi: 'बीटी कपास (BG-II)', mr: 'बीटी कापूस (BG-II)' },
    seedVariety: 'Kisan Gold BG-II Hybrid',
    seedRatePerAcre: { en: '900 g – 1.1 kg / acre', hi: '900 ग्राम – 1.1 किग्रा / एकड़', mr: '९०० ग्रॅम – १.१ किलो / एकर' },
    fertilizerName: 'DAP + Urea + MOP (NPK 40:20:20 basal)',
    fertilizerDosagePerAcre: {
      en: '50 kg DAP + 25 kg MOP basal; 45 kg Urea split at 30 & 60 DAS',
      hi: '50 किग्रा DAP + 25 किग्रा MOP बुवाई पर; 45 किग्रा यूरिया 30 व 60 दिन पर',
      mr: 'पेरणीला ५० किलो DAP + २५ किलो MOP; ३० व ६० दिवसांनी ४५ किलो युरिया',
    },
    applicationTiming: {
      en: 'Basal at sowing + top-dress at square & boll formation',
      hi: 'बुवाई के समय बेसल + 30 और 60 दिन पर टॉप ड्रेसिंग',
      mr: 'पेरणीच्या वेळी बेसल व पाते/बोंडे धरताना वरखत',
    },
    yieldPotential: '10–14 q/acre',
    linkedDiseaseId: 'fusarium_wilt',
  },
  {
    id: 'rec_blk_khr_2',
    soil: 'Black',
    season: 'Kharif',
    rank: 2,
    cropName: { en: 'Soybean', hi: 'सोयाबीन', mr: 'सोयाबीन' },
    seedVariety: 'Sahyadri JS-335 Certified',
    seedRatePerAcre: { en: '28 – 30 kg / acre', hi: '28 – 30 किग्रा / एकड़', mr: '२८ – ३० किलो / एकर' },
    fertilizerName: 'SSP + Urea + Potash + Rhizobium',
    fertilizerDosagePerAcre: {
      en: '75 kg SSP + 20 kg Urea + 15 kg MOP + 250 g Rhizobium seed coat',
      hi: '75 किग्रा SSP + 20 किग्रा यूरिया + 15 किग्रा पोटाश + राइजोबियम बीजोपचार',
      mr: '७५ किलो SSP + २० किलो युरिया + १५ किलो पोटॅश + रायझोबियम बीजप्रक्रिया',
    },
    applicationTiming: {
      en: 'Full basal dose in furrow before onset of monsoon sowing',
      hi: 'मानसून बुवाई से ठीक पहले कूंड़ में पूरा बेसल डोज़',
      mr: 'पेरणीच्या वेळी संपूर्ण खत सरीतून द्यावे',
    },
    yieldPotential: '8–11 q/acre',
    linkedDiseaseId: 'leaf_blight',
  },
  {
    id: 'rec_blk_khr_3',
    soil: 'Black',
    season: 'Kharif',
    rank: 3,
    cropName: { en: 'Pigeon Pea (Tur)', hi: 'अरहर (तूर)', mr: 'तूर (पीजन पी)' },
    seedVariety: 'ICPL-87119 (Asha)',
    seedRatePerAcre: { en: '5 – 6 kg / acre', hi: '5 – 6 किग्रा / एकड़', mr: '५ – ६ किलो / एकर' },
    fertilizerName: 'DAP + Sulphur',
    fertilizerDosagePerAcre: {
      en: '45 kg DAP + 10 kg Bentonite Sulphur / acre',
      hi: '45 किग्रा DAP + 10 किग्रा सल्फर / एकड़',
      mr: '४५ किलो DAP + १० किलो गंधक / एकर',
    },
    applicationTiming: {
      en: 'Single basal application at sowing time',
      hi: 'बुवाई के समय एक साथ बेसल प्रयोग',
      mr: 'पेरणीच्या वेळी एकदाच संपूर्ण मात्रा द्यावी',
    },
    yieldPotential: '7–9 q/acre',
  },

  // Black Soil - Rabi (2+) -> let's give 2-3 per combo (total 12+ entries, let's do 2 each = 12, or top 3 via matching logic! Wait: prompt says "Show the TOP 3 suitable seeds" so having 2-3 per combo or fallback secondary matches ensures 3 cards always show, or 2 per combo * 6 combos = 12 entries and we supplement or 3 for key combos. Let's make 12 exact core entries and ensure every Soil+Season has 2-3, or let's check: 6 combos * 2 = 12, and if a combo has 2 direct + 1 secondary soil/season compatible entry, Top 3 always shows 3!)
  // Actually let's check: Black+Rabi (2), Red+Kharif (2), Red+Rabi (2), Alluvial+Kharif (2), Alluvial+Rabi (2), Black+Kharif (2 or 3) = 12–13 entries. Let's make 2 primary per combo (12 entries) and let SmartAdvice show primary matches + compatible secondary matches up to Top 3, OR 3 entries for the most common ones. Even better: 2 exact matches + 1 compatible match = always Top 3 without bloated file, or 12 entries where 2 per combo + smart matching! Let's include 12 rich entries and ensure each Soil+Season yields Top 3 cleanly.
  {
    id: 'rec_blk_rab_1',
    soil: 'Black',
    season: 'Rabi',
    rank: 1,
    cropName: { en: 'Desi Chickpea (Gram)', hi: 'देसी चना', mr: 'हरभरा (देशी)' },
    seedVariety: 'Jaki-9218 / Vijay',
    seedRatePerAcre: { en: '30 – 35 kg / acre', hi: '30 – 35 किग्रा / एकड़', mr: '३० – ३५ किलो / एकर' },
    fertilizerName: 'DAP + NPK 19:19:19 Foliar',
    fertilizerDosagePerAcre: {
      en: '45 kg DAP basal + 1 kg NPK 19:19:19 foliar spray at pre-flowering',
      hi: '45 किग्रा DAP बुवाई पर + फूल आने से पहले 1 किग्रा NPK 19:19:19 छिड़काव',
      mr: 'पेरणीला ४५ किलो DAP + फुलोऱ्यापूर्वी १ किलो NPK १९:१९:१९ फवारणी',
    },
    applicationTiming: {
      en: 'DAP at sowing + foliar boost at 35 days',
      hi: 'बुवाई पर DAP + 35 दिन बाद पत्तियों पर छिड़काव',
      mr: 'पेरणीवेळी DAP + ३५ दिवसांनी फवारणी',
    },
    yieldPotential: '8–10 q/acre',
  },
  {
    id: 'rec_blk_rab_2',
    soil: 'Black',
    season: 'Rabi',
    rank: 2,
    cropName: { en: 'Rabi Sorghum (Jowar)', hi: 'रबी ज्वार', mr: 'रबी ज्वारी (मालदांडी)' },
    seedVariety: 'Maldandi M 35-1',
    seedRatePerAcre: { en: '4 – 5 kg / acre', hi: '4 – 5 किग्रा / एकड़', mr: '४ – ५ किलो / एकर' },
    fertilizerName: 'Urea + SSP',
    fertilizerDosagePerAcre: {
      en: '25 kg Urea + 50 kg SSP at sowing; 20 kg Urea at 35 DAS',
      hi: '25 किग्रा यूरिया + 50 किग्रा SSP बुवाई पर; 20 किग्रा यूरिया 35 दिन पर',
      mr: 'पेरणीला २५ किलो युरिया + ५० किलो SSP; ३५ दिवसांनी २० किलो युरिया',
    },
    applicationTiming: {
      en: 'Split nitrogen after first protective irrigation',
      hi: 'पहली सिंचाई के बाद दूसरी यूरिया खुराक',
      mr: 'पहिल्या पाण्यानंतर युरियाचा दुसरा हप्ता',
    },
    yieldPotential: '9–12 q/acre',
  },
  {
    id: 'rec_blk_rab_3',
    soil: 'Black',
    season: 'Rabi',
    rank: 3,
    cropName: { en: 'Durum / Lokwan Wheat', hi: 'लोकवन गेहूं', mr: 'लोकवन गहू' },
    seedVariety: 'Lokwan Wheat Elite',
    seedRatePerAcre: { en: '40 kg / acre', hi: '40 किग्रा / एकड़', mr: '४० किलो / एकर' },
    fertilizerName: 'NPK 12:32:16 + Urea',
    fertilizerDosagePerAcre: {
      en: '50 kg NPK 12:32:16 basal + 40 kg Urea at crown root stage (21 DAS)',
      hi: '50 किग्रा NPK 12:32:16 बुवाई पर + 40 किग्रा यूरिया 21 दिन पर',
      mr: 'पेरणीला ५० किलो NPK १२:३२:१६ + २१ दिवसांनी ४० किलो युरिया',
    },
    applicationTiming: {
      en: 'Basal + CRI stage (21 days after sowing)',
      hi: 'बुवाई पर + ताज जड़ अवस्था (21 दिन बाद)',
      mr: 'पेरणीवेळी + मुकुटमुळे फुटण्याच्या अवस्थेत (२१ दिवस)',
    },
    yieldPotential: '16–20 q/acre',
    linkedDiseaseId: 'wheat_rust',
  },

  // Red Soil - Kharif (2)
  {
    id: 'rec_red_khr_1',
    soil: 'Red',
    season: 'Kharif',
    rank: 1,
    cropName: { en: 'Groundnut (Peanut)', hi: 'मूंगफली', mr: 'भुईमूग' },
    seedVariety: 'TAG-24 / JL-24',
    seedRatePerAcre: { en: '40 – 45 kg kernels / acre', hi: '40 – 45 किग्रा दाने / एकड़', mr: '४० – ४५ किलो बियाणे / एकर' },
    fertilizerName: 'SSP + Gypsum + MOP',
    fertilizerDosagePerAcre: {
      en: '75 kg SSP + 25 kg MOP basal; 150 kg Gypsum at pegging (35 DAS)',
      hi: '75 किग्रा SSP + 25 किग्रा पोटाश बुवाई पर; 150 किग्रा जिप्सम 35 दिन पर',
      mr: 'पेरणीला ७५ किलो SSP + २५ किलो पोटॅश; आऱ्या सुटताना १५० किलो जिप्सम',
    },
    applicationTiming: {
      en: 'Basal NPK + Gypsum side-dressed at flowering/pegging',
      hi: 'बुवाई पर बेसल + फूल व खूंटी बनते समय जिप्सम',
      mr: 'पेरणीवेळी बेसल + आऱ्या सुटताना जिप्सम',
    },
    yieldPotential: '9–12 q/acre',
  },
  {
    id: 'rec_red_khr_2',
    soil: 'Red',
    season: 'Kharif',
    rank: 2,
    cropName: { en: 'Finger Millet (Ragi / Nachni)', hi: 'रागी (मडुआ)', mr: 'नाचणी (रागी)' },
    seedVariety: 'GPU-28 / Phule Nachani',
    seedRatePerAcre: { en: '3 – 4 kg / acre', hi: '3 – 4 किग्रा / एकड़', mr: '३ – ४ किलो / एकर' },
    fertilizerName: 'Urea + DAP',
    fertilizerDosagePerAcre: {
      en: '35 kg DAP basal + 25 kg Urea top-dress at 25 DAT',
      hi: '35 किग्रा DAP बुवाई पर + 25 किग्रा यूरिया रोपाई के 25 दिन बाद',
      mr: 'लागवडीला ३५ किलो DAP + २५ दिवसांनी २५ किलो युरिया',
    },
    applicationTiming: {
      en: 'At transplanting + 25 days after transplanting',
      hi: 'रोपाई के समय + 25 दिन बाद',
      mr: 'पुनर्लागवडीवेळी व २५ दिवसांनी',
    },
    yieldPotential: '10–13 q/acre',
  },

  // Red Soil - Rabi (2)
  {
    id: 'rec_red_rab_1',
    soil: 'Red',
    season: 'Rabi',
    rank: 1,
    cropName: { en: 'Rabi Maize', hi: 'रबी मक्का', mr: 'रबी मका' },
    seedVariety: 'DHM-117 Hybrid',
    seedRatePerAcre: { en: '8 kg / acre', hi: '8 किग्रा / एकड़', mr: '८ किलो / एकर' },
    fertilizerName: 'DAP + Urea + Zinc Sulphate',
    fertilizerDosagePerAcre: {
      en: '50 kg DAP + 10 kg Zinc Sulphate basal; 65 kg Urea in 2 splits',
      hi: '50 किग्रा DAP + 10 किग्रा जिंक सल्फेट बुवाई पर; 65 किग्रा यूरिया 2 बार में',
      mr: 'पेरणीला ५० किलो DAP + १० किलो झिंक; ६५ किलो युरिया दोन हप्त्यांत',
    },
    applicationTiming: {
      en: 'Basal + knee-high (30 DAS) + tasseling (55 DAS)',
      hi: 'बुवाई पर + 30 दिन + 55 दिन (मंजरी अवस्था)',
      mr: 'पेरणीवेळी + ३० दिवस + ५५ दिवसांनी (तुरा अवस्था)',
    },
    yieldPotential: '22–26 q/acre',
  },
  {
    id: 'rec_red_rab_2',
    soil: 'Red',
    season: 'Rabi',
    rank: 2,
    cropName: { en: 'Sunflower', hi: 'सूरजमुखी', mr: 'सूर्यफूल' },
    seedVariety: 'KBSH-44 Hybrid',
    seedRatePerAcre: { en: '2 – 2.5 kg / acre', hi: '2 – 2.5 किग्रा / एकड़', mr: '२ – २.५ किलो / एकर' },
    fertilizerName: 'NPK 19:19:19 + Boron',
    fertilizerDosagePerAcre: {
      en: '40 kg DAP + 20 kg MOP basal + 0.2% Boron spray at star-bud stage',
      hi: '40 किग्रा DAP + 20 किग्रा पोटाश बुवाई पर + कली अवस्था पर बोरॉन छिड़काव',
      mr: 'पेरणीला ४० किलो DAP + २० किलो पोटॅश + कळी अवस्थेत बोरॉन फवारणी',
    },
    applicationTiming: {
      en: 'Basal at sowing + foliar Boron at 35–40 DAS',
      hi: 'बुवाई पर बेसल + 35-40 दिन पर बोरॉन स्प्रे',
      mr: 'पेरणीवेळी बेसल + ३५-४० दिवसांनी बोरॉन फवारणी',
    },
    yieldPotential: '7–9 q/acre',
  },

  // Alluvial Soil - Kharif (2)
  {
    id: 'rec_all_khr_1',
    soil: 'Alluvial',
    season: 'Kharif',
    rank: 1,
    cropName: { en: 'Paddy (Basmati / High Yield Rice)', hi: 'धान (चावल)', mr: 'भात (तांदूळ)' },
    seedVariety: 'MTU-1010 / Indrayani',
    seedRatePerAcre: { en: '12 – 15 kg / acre (transplanted)', hi: '12 – 15 किग्रा / एकड़ (रोपाई)', mr: '१२ – १५ किलो / एकर (लावणी)' },
    fertilizerName: 'Urea + DAP + Zinc Sulphate',
    fertilizerDosagePerAcre: {
      en: '45 kg DAP + 10 kg Zinc basal; 60 kg Urea split at tillering & panicle',
      hi: '45 किग्रा DAP + 10 किग्रा जिंक रोपाई पर; 60 किग्रा यूरिया कल्ले व बाली बनते समय',
      mr: 'लावणीला ४५ किलो DAP + १० किलो झिंक; फुटवे व लोंबी अवस्थेत ६० किलो युरिया',
    },
    applicationTiming: {
      en: 'Basal + 21 days (tillering) + 45 days (panicle initiation)',
      hi: 'रोपाई पर + 21 दिन (कल्ले) + 45 दिन (गभोट अवस्था)',
      mr: 'लावणीवेळी + २१ दिवसांनी + ४५ दिवसांनी',
    },
    yieldPotential: '20–24 q/acre',
  },
  {
    id: 'rec_all_khr_2',
    soil: 'Alluvial',
    season: 'Kharif',
    rank: 2,
    cropName: { en: 'Pearl Millet (Bajra)', hi: 'बाजरा', mr: 'बाजरी' },
    seedVariety: 'HHB-67 Improved / Mahyco',
    seedRatePerAcre: { en: '1.5 – 2 kg / acre', hi: '1.5 – 2 किग्रा / एकड़', mr: '१.५ – २ किलो / एकर' },
    fertilizerName: 'DAP + Urea',
    fertilizerDosagePerAcre: {
      en: '35 kg DAP basal + 30 kg Urea at 25–30 DAS',
      hi: '35 किग्रा DAP बुवाई पर + 30 किग्रा यूरिया 25-30 दिन पर',
      mr: 'पेरणीला ३५ किलो DAP + २५-३० दिवसांनी ३० किलो युरिया',
    },
    applicationTiming: {
      en: 'Basal + single top-dressing after weeding',
      hi: 'बुवाई पर + निराई के बाद एक बार टॉप ड्रेसिंग',
      mr: 'पेरणीवेळी + खुरपणीनंतर एकदा वरखत',
    },
    yieldPotential: '10–13 q/acre',
  },

  // Alluvial Soil - Rabi (2)
  {
    id: 'rec_all_rab_1',
    soil: 'Alluvial',
    season: 'Rabi',
    rank: 1,
    cropName: { en: 'Wheat (Irrigated)', hi: 'सिंचित गेहूं', mr: 'बागायती गहू' },
    seedVariety: 'HD-2967 / Lokwan Elite',
    seedRatePerAcre: { en: '40 kg / acre', hi: '40 किग्रा / एकड़', mr: '४० किलो / एकर' },
    fertilizerName: 'DAP + MOP + Urea',
    fertilizerDosagePerAcre: {
      en: '55 kg DAP + 20 kg MOP basal; 65 kg Urea split at 21 & 45 DAS',
      hi: '55 किग्रा DAP + 20 किग्रा पोटाश बुवाई पर; 65 किग्रा यूरिया 21 व 45 दिन पर',
      mr: 'पेरणीला ५५ किलो DAP + २० किलो पोटॅश; २१ व ४५ दिवसांनी ६५ किलो युरिया',
    },
    applicationTiming: {
      en: 'Basal + 1st irrigation (21 DAS) + 2nd irrigation (45 DAS)',
      hi: 'बुवाई पर + पहली सिंचाई (21 दिन) + दूसरी सिंचाई (45 दिन)',
      mr: 'पेरणीवेळी + पहिले पाणी (२१ दिवस) + दुसरे पाणी (४५ दिवस)',
    },
    yieldPotential: '18–22 q/acre',
    linkedDiseaseId: 'wheat_rust',
  },
  {
    id: 'rec_all_rab_2',
    soil: 'Alluvial',
    season: 'Rabi',
    rank: 2,
    cropName: { en: 'Mustard (Sarson)', hi: 'सरसों', mr: 'मोहरी' },
    seedVariety: 'Pusa Bold / RH-749',
    seedRatePerAcre: { en: '1.5 – 2 kg / acre', hi: '1.5 – 2 किग्रा / एकड़', mr: '१.५ – २ किलो / एकर' },
    fertilizerName: 'SSP + Urea + Sulphur',
    fertilizerDosagePerAcre: {
      en: '60 kg SSP + 15 kg Sulphur basal; 35 kg Urea at first irrigation (30 DAS)',
      hi: '60 किग्रा SSP + 15 किग्रा सल्फर बुवाई पर; 35 किग्रा यूरिया पहली सिंचाई पर',
      mr: 'पेरणीला ६० किलो SSP + १५ किलो गंधक; पहिल्या पाण्याला ३५ किलो युरिया',
    },
    applicationTiming: {
      en: 'Basal for oil content + Nitrogen after 1st irrigation',
      hi: 'तेल गुणवत्ता के लिए बेसल + पहली सिंचाई पर यूरिया',
      mr: 'तेलाच्या प्रमाणसाठी बेसल + पहिल्या पाण्याला युरिया',
    },
    yieldPotential: '7–9 q/acre',
  },
];


import type { Language, LocalizedText, ProductType, Season, SellerStatus, SoilType } from '../types';

export interface TranslationDictionary {
  appName: string;
  tagline: string;
  switchRole: string;
  close: string;
  copy: string;
  copied: string;
  // Landing / Roles
  chooseRoleTitle: string;
  chooseRoleSubtitle: string;
  roleFarmer: string;
  roleFarmerDesc: string;
  roleSeller: string;
  roleSellerDesc: string;
  roleAdmin: string;
  roleAdminDesc: string;
  enterPortal: string;
  heroTitle: string;
  heroSubtitle: string;
  // Navigation
  navVerify: string;
  navAdvice: string;
  navDiseases: string;
  navHistory: string;
  navSeller: string;
  navAdmin: string;
  // Farmer Verification
  verifyTitle: string;
  verifySubtitle: string;
  step1Label: string;
  step2Label: string;
  scanCameraBtn: string;
  stopCameraBtn: string;
  uploadQrBtn: string;
  pasteQrLabel: string;
  pasteQrPlaceholder: string;
  verifyQrBtn: string;
  preliminaryResult: string;
  preliminaryValidMsg: string;
  expiredWarningTitle: string;
  expiredWarningMsg: string;
  sellerBlockedTitle: string;
  sellerBlockedMsg: string;
  possiblyFakeTitle: string;
  possiblyFakeMsg: string;
  unsuitableSoilSeasonTitle: string;
  unsuitableSoilSeasonMsg: string;
  yourProfile: string;
  changeSoilSeason: string;
  productName: string;
  companyName: string;
  productType: string;
  batchNumber: string;
  mfgDate: string;
  expiryDate: string;
  dosageLabel: string;
  suitableFor: string;
  treatsDiseases: string;
  scratchCardTitle: string;
  scratchCardHint: string;
  enterScratchCodeLabel: string;
  enterScratchCodePlaceholder: string;
  verifyScratchBtn: string;
  scanAnotherBtn: string;
  // Outcomes
  genuineTitle: string;
  genuineSubtitle: string;
  redeemedNowAt: string;
  alreadyUsedTitle: string;
  alreadyUsedSubtitle: string;
  previouslyRedeemedAt: string;
  invalidCodeTitle: string;
  invalidCodeSubtitle: string;
  // Report Fake
  reportFakeBtn: string;
  reportModalTitle: string;
  reportShopName: string;
  reportState: string;
  reportDistrict: string;
  reportNote: string;
  reportPhoto: string;
  submitReportBtn: string;
  reportSuccessMsg: string;
  // Scan History
  historyTitle: string;
  historyEmpty: string;
  clearHistory: string;
  // Smart Recommendation
  adviceTitle: string;
  adviceSubtitle: string;
  selectSoil: string;
  selectSeason: string;
  top3Recommendations: string;
  recommendedSeed: string;
  seedRate: string;
  matchingFertilizer: string;
  fertilizerDosage: string;
  applicationTime: string;
  expectedYield: string;
  // Disease Library
  diseaseTitle: string;
  diseaseSubtitle: string;
  searchDiseasesPlaceholder: string;
  cropsAffectedLabel: string;
  symptomsLabel: string;
  treatmentLabel: string;
  recommendedProductsLabel: string;
  noDiseasesFound: string;
  // Seller Portal
  sellerPortalTitle: string;
  sellerRegisterTab: string;
  sellerProductsTab: string;
  sellerRegistrationTitle: string;
  businessName: string;
  ownerName: string;
  gstNumber: string;
  licenseNumber: string;
  phone: string;
  address: string;
  submitRegistration: string;
  registrationPendingMsg: string;
  sellerStatusPendingBanner: string;
  sellerStatusBlockedBanner: string;
  sellerStatusApprovedBanner: string;
  addProductTitle: string;
  packetQuantity: string;
  generatePacketsBtn: string;
  printableSheetTitle: string;
  printDownloadBtn: string;
  outerQrLabel: string;
  scratchSlipLabel: string;
  scratchOverlayText: string;
  statusUnused: string;
  statusUsed: string;
  // Admin Dashboard
  adminTitle: string;
  adminSubtitle: string;
  kpiTotalSellers: string;
  kpiSellerBreakdown: string;
  kpiTotalProducts: string;
  kpiTotalPackets: string;
  kpiVerifiedGenuine: string;
  kpiFakeDetections: string;
  kpiFakeReports: string;
  tabOverview: string;
  tabPipeline: string;
  tabSellers: string;
  tabProducts: string;
  tabReports: string;
  pipelineTitle: string;
  pipelineSubtitle: string;
  stageReported: string;
  stageInspection: string;
  stageLab: string;
  stageResolved: string;
  advanceStage: string;
  moveBack: string;
  inspectorNotePlaceholder: string;
  saveNoteBtn: string;
  blockMatchedSeller: string;
  sellerAlreadyBlocked: string;
  sampleIdLabel: string;
  approveBtn: string;
  blockBtn: string;
  sellerCol: string;
  licenseGstCol: string;
  locationCol: string;
  statusCol: string;
  actionsCol: string;
  filterState: string;
  filterDistrict: string;
  filterProduct: string;
  filterDate: string;
  allOption: string;
  heatmapTitle: string;
  heatmapSubtitle: string;
  chartTitle: string;
  // Auth & RBAC
  farmerLoginCard: string;
  manufacturerLoginCard: string;
  governmentLoginCard: string;
  loginLandingSubtitle: string;
  signInBtn: string;
  googleSignInBtn: string;
  signUpBtn: string;
  createAccountBtn: string;
  backToPortals: string;
  logoutBtn: string;
  accessDeniedMsg: string;
  sessionExpiredMsg: string;
  // Batch Recall & Analytics
  tabAnalyticsRecall: string;
  batchRecalledTitle: string;
  batchRecalledMsg: string;
  issueRecallBtn: string;
  liftRecallBtn: string;
  recalledStatus: string;
  // Soil, Season, Types, Statuses
  soils: Record<SoilType, string>;
  seasons: Record<Season, string>;
  productTypes: Record<ProductType, string>;
  sellerStatuses: Record<SellerStatus, string>;
}

export const TRANSLATIONS: Record<Language, TranslationDictionary> = {
  en: {
    appName: 'Agri Secure',
    tagline: 'Dual-QR Seed & Input Verification',
    switchRole: 'Switch Role',
    close: 'Close',
    copy: 'Copy',
    copied: 'Copied',
    chooseRoleTitle: 'Select Your Portal',
    chooseRoleSubtitle:
      'Verify genuine seeds and agro-inputs, generate dual-QR tamper-proof packets, or monitor regional compliance.',
    roleFarmer: 'Farmer',
    roleFarmerDesc: 'Scan outer QR, verify scratch code, get soil-season crop advice & disease help.',
    roleSeller: 'Seller / Company',
    roleSellerDesc: 'Register agro business, add approved inputs, and print dual-QR + scratch packets.',
    roleAdmin: 'Government Admin',
    roleAdminDesc: 'Approve or block sellers, inspect product batches, and track counterfeit hotspots.',
    enterPortal: 'Open Portal',
    heroTitle: 'Protect every harvest from counterfeit seeds and inputs.',
    heroSubtitle:
      'Two-step verification pairs an encrypted outer packet QR with a hidden one-time scratch code inside every bag.',
    navVerify: 'Verify Input',
    navAdvice: 'Crop Advice',
    navDiseases: 'Diseases',
    navHistory: 'History',
    navSeller: 'Seller Desk',
    navAdmin: 'Govt Monitor',
    verifyTitle: 'Verify Agricultural Input',
    verifySubtitle: 'Step 1 checks the outer packet QR. Step 2 verifies the hidden scratch code after opening.',
    step1Label: 'Step 1: Outer Packet QR',
    step2Label: 'Step 2: Inner Scratch Code',
    scanCameraBtn: 'Scan with Camera',
    stopCameraBtn: 'Stop Camera',
    uploadQrBtn: 'Upload QR Image',
    pasteQrLabel: 'Or paste encrypted QR text',
    pasteQrPlaceholder: 'Paste U2FsdGVkX1... QR payload',
    verifyQrBtn: 'Check Outer QR',
    preliminaryResult: 'Preliminary Check',
    preliminaryValidMsg: 'Outer QR valid — now scratch and verify the 12-character code inside after opening the packet.',
    expiredWarningTitle: 'Warning: Product Expired',
    expiredWarningMsg: 'The expiry date on this batch has passed. Do not apply on crops.',
    sellerBlockedTitle: 'Alert: Seller Blocked by Department',
    sellerBlockedMsg: 'This manufacturer or seller has been blocked by agricultural authorities.',
    possiblyFakeTitle: 'Possibly FAKE Input',
    possiblyFakeMsg: 'This QR code could not be decrypted or does not match any registered batch in the registry.',
    unsuitableSoilSeasonTitle: 'Soil / Season Mismatch Advisory',
    unsuitableSoilSeasonMsg: 'This product is not recommended for your selected soil and season profile.',
    yourProfile: 'Your Farm Profile',
    changeSoilSeason: 'Update in Crop Advice',
    productName: 'Product',
    companyName: 'Company',
    productType: 'Category',
    batchNumber: 'Batch No.',
    mfgDate: 'Mfg Date',
    expiryDate: 'Expiry Date',
    dosageLabel: 'Recommended Dosage',
    suitableFor: 'Suitable Soil & Season',
    treatsDiseases: 'Target Diseases / Protection',
    scratchCardTitle: 'Scratch Code Verification',
    scratchCardHint: 'Gently scratch the silver foil inside the opened packet to reveal the 12-character code.',
    enterScratchCodeLabel: 'Enter 12-Character Scratch Code',
    enterScratchCodePlaceholder: 'e.g. ABCD-EFGH-JKLM',
    verifyScratchBtn: 'Verify Scratch Code',
    scanAnotherBtn: 'Verify Another Packet',
    genuineTitle: 'GENUINE PRODUCT',
    genuineSubtitle: 'Verified authentic batch. This scratch code has now been marked as redeemed for your packet.',
    redeemedNowAt: 'Verified at',
    alreadyUsedTitle: 'FAKE / ALREADY USED',
    alreadyUsedSubtitle:
      'Warning! This scratch code was already redeemed earlier. The packet may be refilled or duplicated.',
    previouslyRedeemedAt: 'Previously redeemed at',
    invalidCodeTitle: 'FAKE / INVALID CODE',
    invalidCodeSubtitle: 'This 12-character code does not exist for this product batch.',
    reportFakeBtn: 'Report This Seller / Product',
    reportModalTitle: 'Report Counterfeit Input',
    reportShopName: 'Shop / Seller Name',
    reportState: 'State',
    reportDistrict: 'District',
    reportNote: 'Additional Note (optional)',
    reportPhoto: 'Packet / Bill Photo (optional)',
    submitReportBtn: 'Submit Fake Report',
    reportSuccessMsg: 'Report logged with the Agriculture Monitoring Cell.',
    historyTitle: 'Your Verification History',
    historyEmpty: 'No packets verified yet. Scan an outer QR in Verify Input to begin.',
    clearHistory: 'Clear History',
    adviceTitle: 'Smart Soil & Season Advisory',
    adviceSubtitle: 'Select your soil type and cropping season for ICAR-aligned Top 3 seed and fertilizer guidance.',
    selectSoil: 'Soil Type',
    selectSeason: 'Cropping Season',
    top3Recommendations: 'Top 3 Recommended Seeds & Fertilizers',
    recommendedSeed: 'Recommended Seed Variety',
    seedRate: 'Seed Rate / Acre',
    matchingFertilizer: 'Matching Fertilizer',
    fertilizerDosage: 'Dosage (Per Acre)',
    applicationTime: 'Application Timing',
    expectedYield: 'Expected Yield',
    diseaseTitle: 'Crop Disease & Pest Library',
    diseaseSubtitle: 'Identify field symptoms early and see verified Agri Secure inputs that help control them.',
    searchDiseasesPlaceholder: 'Search disease, crop, or symptom...',
    cropsAffectedLabel: 'Crops Affected',
    symptomsLabel: 'Visible Symptoms',
    treatmentLabel: 'Prevention & Treatment',
    recommendedProductsLabel: 'Verified Products That Treat This',
    noDiseasesFound: 'No diseases match your search.',
    sellerPortalTitle: 'Seller & Manufacturer Desk',
    sellerRegisterTab: 'Register Business',
    sellerProductsTab: 'Products & Dual-QR Packets',
    sellerRegistrationTitle: 'New Agro-Input Seller Registration',
    businessName: 'Business / Company Name',
    ownerName: 'Owner / Director Name',
    gstNumber: 'GSTIN Number',
    licenseNumber: 'Seed / Pesticide License No.',
    phone: 'Mobile Phone',
    address: 'Business Address',
    submitRegistration: 'Submit for Govt Approval',
    registrationPendingMsg: 'Registration submitted with status Pending. Your portal activates after Department of Agriculture approval.',
    sellerStatusPendingBanner: 'Account Pending Approval — Admin approval is required before adding products.',
    sellerStatusBlockedBanner: 'Account Blocked — You cannot add new products or generate packets.',
    sellerStatusApprovedBanner: 'Verified Approved Seller — Authorized to register products and print dual-QR sheets.',
    addProductTitle: 'Add Product & Generate Dual-QR Packets',
    packetQuantity: 'Packets to Generate',
    generatePacketsBtn: 'Generate Packets',
    printableSheetTitle: 'Printable Dual-QR & Scratch Slip Sheet',
    printDownloadBtn: 'Print / Save PDF',
    outerQrLabel: 'Outer Packet QR (AES-256)',
    scratchSlipLabel: 'Inner Scratch Slip',
    scratchOverlayText: 'SCRATCH HERE',
    statusUnused: 'Unused',
    statusUsed: 'Redeemed',
    adminTitle: 'Government Agriculture Monitor',
    adminSubtitle: 'Real-time oversight of licensed agro-dealers, dual-QR batches, and counterfeit incident reports.',
    kpiTotalSellers: 'Total Sellers',
    kpiSellerBreakdown: 'Approved / Pending / Blocked',
    kpiTotalProducts: 'Registered Products',
    kpiTotalPackets: 'Issued Packets',
    kpiVerifiedGenuine: 'Verified Genuine',
    kpiFakeDetections: 'Fake Detections',
    kpiFakeReports: 'Farmer Fake Reports',
    tabOverview: 'Overview & Heatmap',
    tabPipeline: 'Inspection Pipeline',
    tabSellers: 'Sellers',
    tabProducts: 'Products',
    tabReports: 'Fake Reports',
    pipelineTitle: 'Field Enforcement & Inspection Pipeline',
    pipelineSubtitle: 'Track counterfeit farmer reports from intake through field seizure, lab assay, and legal resolution.',
    stageReported: 'Reported',
    stageInspection: 'Field Inspection',
    stageLab: 'Lab Analysis',
    stageResolved: 'Resolved',
    advanceStage: 'Advance',
    moveBack: 'Back',
    inspectorNotePlaceholder: 'Add field officer / lab note...',
    saveNoteBtn: 'Save Note',
    blockMatchedSeller: 'Block Seller',
    sellerAlreadyBlocked: 'Seller Blocked',
    sampleIdLabel: 'Sample ID',
    approveBtn: 'Approve',
    blockBtn: 'Block',
    sellerCol: 'Seller',
    licenseGstCol: 'License & GST',
    locationCol: 'Location',
    statusCol: 'Status',
    actionsCol: 'Action',
    filterState: 'State',
    filterDistrict: 'District',
    filterProduct: 'Product',
    filterDate: 'From Date',
    allOption: 'All',
    heatmapTitle: 'Counterfeit Reports Regional Heatmap',
    heatmapSubtitle: 'District intensity across Maharashtra and neighbouring agricultural states.',
    chartTitle: 'Fake Reports by State',
    farmerLoginCard: 'Farmer Login',
    manufacturerLoginCard: 'Manufacturer Login',
    governmentLoginCard: 'Government Login',
    loginLandingSubtitle: 'Select your role to sign in securely. Each portal is strictly isolated by role credentials.',
    signInBtn: 'Sign In',
    googleSignInBtn: 'Continue with Google',
    signUpBtn: 'Sign Up',
    createAccountBtn: 'Complete Registration',
    backToPortals: 'Back to Role Selection',
    logoutBtn: 'Logout',
    accessDeniedMsg: 'Access denied: you cannot open another role’s portal.',
    sessionExpiredMsg: 'Your session timed out after 30 minutes of inactivity. Please sign in again.',
    tabAnalyticsRecall: 'Analytics & Recalls',
    batchRecalledTitle: 'URGENT: Batch Recalled — Do Not Use',
    batchRecalledMsg: 'This batch has been recalled due to a quality or safety notice. Do not sow or spray; return sealed packets to the dealer.',
    issueRecallBtn: 'Issue Recall',
    liftRecallBtn: 'Reinstate Batch',
    recalledStatus: 'Recalled',
    soils: {
      Black: 'Black Cotton Soil (Regur)',
      Red: 'Red Loamy Soil',
      Alluvial: 'Alluvial Soil',
    },
    seasons: {
      Kharif: 'Kharif (Monsoon)',
      Rabi: 'Rabi (Winter)',
    },
    productTypes: {
      seed: 'Seed',
      pesticide: 'Pesticide',
      fertilizer: 'Fertilizer',
    },
    sellerStatuses: {
      Approved: 'Approved',
      Pending: 'Pending',
      Blocked: 'Blocked',
    },
  },
  hi: {
    appName: 'एग्री सिक्योर',
    tagline: 'डुअल-QR बीज और कृषि इनपुट सत्यापन',
    switchRole: 'भूमिका बदलें',
    close: 'बंद करें',
    copy: 'कॉपी करें',
    copied: 'कॉपी हुआ',
    chooseRoleTitle: 'अपना पोर्टल चुनें',
    chooseRoleSubtitle:
      'असली बीज और कीटनाशक जांचें, डुअल-QR पैकेट बनाएं, या नकली रिपोर्ट की निगरानी करें।',
    roleFarmer: 'किसान',
    roleFarmerDesc: 'बाहरी QR स्कैन करें, स्क्रैच कोड जांचें, फसल और रोग सलाह पाएं।',
    roleSeller: 'विक्रेता / कंपनी',
    roleSellerDesc: 'व्यवसाय पंजीकृत करें, उत्पाद जोड़ें और डुअल-QR स्क्रैच शीट प्रिंट करें।',
    roleAdmin: 'सरकारी एडमिन',
    roleAdminDesc: 'विक्रेताओं को मंजूरी दें या ब्लॉक करें और नकली रिपोर्ट हॉटस्पॉट देखें।',
    enterPortal: 'पोर्टल खोलें',
    heroTitle: 'नकली बीज और कृषि दवाओं से हर फसल की रक्षा करें।',
    heroSubtitle:
      'दो-चरणीय सुरक्षा: पैकेट के बाहर एन्क्रिप्टेड QR और अंदर एक बार उपयोग होने वाला गुप्त स्क्रैच कोड।',
    navVerify: 'सत्यापन',
    navAdvice: 'फसल सलाह',
    navDiseases: 'रोग ज्ञान',
    navHistory: 'इतिहास',
    navSeller: 'विक्रेता डेस्क',
    navAdmin: 'सरकारी मॉनिटर',
    verifyTitle: 'कृषि इनपुट सत्यापित करें',
    verifySubtitle: 'चरण 1 में बाहरी QR जांचें। चरण 2 में पैकेट खोलकर अंदर का स्क्रैच कोड डालें।',
    step1Label: 'चरण 1: बाहरी पैकेट QR',
    step2Label: 'चरण 2: अंदरूनी स्क्रैच कोड',
    scanCameraBtn: 'कैमरे से स्कैन करें',
    stopCameraBtn: 'कैमरा बंद करें',
    uploadQrBtn: 'QR फोटो अपलोड करें',
    pasteQrLabel: 'या एन्क्रिप्टेड QR टेक्स्ट पेस्ट करें',
    pasteQrPlaceholder: 'U2FsdGVkX1... QR कोड पेस्ट करें',
    verifyQrBtn: 'बाहरी QR जांचें',
    preliminaryResult: 'प्रारंभिक जांच',
    preliminaryValidMsg: 'बाहरी QR सही है — अब पैकेट खोलकर अंदर का 12-अक्षरों वाला स्क्रैच कोड जांचें।',
    expiredWarningTitle: 'चेतावनी: उत्पाद की समय-सीमा समाप्त',
    expiredWarningMsg: 'इस बैच की एक्सपायरी डेट निकल चुकी है। फसल पर उपयोग न करें।',
    sellerBlockedTitle: 'चेतावनी: विक्रेता विभाग द्वारा ब्लॉक है',
    sellerBlockedMsg: 'कृषि विभाग ने इस विक्रेता या कंपनी को प्रतिबंधित कर दिया है।',
    possiblyFakeTitle: 'संभवतः नकली उत्पाद (FAKE)',
    possiblyFakeMsg: 'यह QR डिक्रिप्ट नहीं हो सका या पंजीकृत बैच से मेल नहीं खाता।',
    unsuitableSoilSeasonTitle: 'मिट्टी / मौसम असंगत चेतावनी',
    unsuitableSoilSeasonMsg: 'यह उत्पाद आपकी चुनी गई मिट्टी और मौसम के लिए उपयुक्त नहीं है।',
    yourProfile: 'आपकी खेती प्रोफ़ाइल',
    changeSoilSeason: 'फसल सलाह में बदलें',
    productName: 'उत्पाद',
    companyName: 'कंपनी',
    productType: 'श्रेणी',
    batchNumber: 'बैच नंबर',
    mfgDate: 'निर्माण तिथि',
    expiryDate: 'समाप्ति तिथि',
    dosageLabel: 'अनुशंसित मात्रा',
    suitableFor: 'उपयुक्त मिट्टी और मौसम',
    treatsDiseases: 'लक्षित रोग / सुरक्षा',
    scratchCardTitle: 'स्क्रैच कोड सत्यापन',
    scratchCardHint: 'पैकेट खोलने के बाद अंदर छपे सिल्वर लेयर को खुरचकर 12-अक्षरों का कोड देखें।',
    enterScratchCodeLabel: '12-अक्षरों का स्क्रैच कोड दर्ज करें',
    enterScratchCodePlaceholder: '12-अक्षरों का कोड दर्ज करें',
    verifyScratchBtn: 'स्क्रैच कोड सत्यापित करें',
    scanAnotherBtn: 'दूसरा पैकेट जांचें',
    genuineTitle: 'असली उत्पाद (GENUINE)',
    genuineSubtitle: 'प्रमाणित बैच। यह स्क्रैच कोड अब आपके पैकेट के लिए उपयोग किया गया चिह्नित है।',
    redeemedNowAt: 'सत्यापन समय',
    alreadyUsedTitle: 'नकली / पहले उपयोग किया गया',
    alreadyUsedSubtitle: 'सावधान! यह स्क्रैच कोड पहले ही उपयोग हो चुका है। पैकेट दोबारा भरा हो सकता है।',
    previouslyRedeemedAt: 'पिछला उपयोग समय',
    invalidCodeTitle: 'नकली / अमान्य कोड',
    invalidCodeSubtitle: 'यह 12-अक्षरों का कोड इस उत्पाद बैच में मौजूद नहीं है।',
    reportFakeBtn: 'इस विक्रेता / उत्पाद की रिपोर्ट करें',
    reportModalTitle: 'नकली उत्पाद की शिकायत करें',
    reportShopName: 'दुकान / विक्रेता का नाम',
    reportState: 'राज्य',
    reportDistrict: 'जिला',
    reportNote: 'अतिरिक्त विवरण (वैकल्पिक)',
    reportPhoto: 'पैकेट / बिल की फोटो (वैकल्पिक)',
    submitReportBtn: 'शिकायत दर्ज करें',
    reportSuccessMsg: 'आपकी शिकायत कृषि निगरानी केंद्र में दर्ज कर ली गई है।',
    historyTitle: 'आपका सत्यापन इतिहास',
    historyEmpty: 'अभी तक कोई पैकेट नहीं जांचा गया है। शुरू करने के लिए QR स्कैन करें।',
    clearHistory: 'इतिहास साफ करें',
    adviceTitle: 'स्मार्ट मिट्टी और मौसम सलाह',
    adviceSubtitle: 'शीर्ष 3 उपयुक्त बीज और खाद की मात्रा जानने के लिए अपनी मिट्टी और मौसम चुनें।',
    selectSoil: 'मिट्टी का प्रकार',
    selectSeason: 'फसल का मौसम',
    top3Recommendations: 'शीर्ष 3 अनुशंसित बीज और उर्वरक',
    recommendedSeed: 'अनुशंसित बीज किस्म',
    seedRate: 'बीज दर / एकड़',
    matchingFertilizer: 'उपयुक्त उर्वरक',
    fertilizerDosage: 'मात्रा (प्रति एकड़)',
    applicationTime: 'उपयोग का समय',
    expectedYield: 'अनुमानित उपज',
    diseaseTitle: 'फसल रोग एवं कीट पुस्तकालय',
    diseaseSubtitle: 'खेत में लक्षण पहचानें और नियंत्रण के लिए सत्यापित उत्पाद देखें।',
    searchDiseasesPlaceholder: 'रोग, फसल या लक्षण खोजें...',
    cropsAffectedLabel: 'प्रभावित फसलें',
    symptomsLabel: 'मुख्य लक्षण',
    treatmentLabel: 'रोकथाम और उपचार',
    recommendedProductsLabel: 'उपचार के लिए सत्यापित उत्पाद',
    noDiseasesFound: 'आपकी खोज से कोई रोग नहीं मिला।',
    sellerPortalTitle: 'विक्रेता एवं निर्माता डेस्क',
    sellerRegisterTab: 'व्यवसाय पंजीकरण',
    sellerProductsTab: 'उत्पाद और डुअल-QR पैकेट',
    sellerRegistrationTitle: 'नया कृषि विक्रेता पंजीकरण',
    businessName: 'व्यवसाय / कंपनी का नाम',
    ownerName: 'मालिक / निदेशक का नाम',
    gstNumber: 'GSTIN नंबर',
    licenseNumber: 'बीज / कीटनाशक लाइसेंस नं.',
    phone: 'मोबाइल नंबर',
    address: 'व्यवसाय का पता',
    submitRegistration: 'सरकारी मंजूरी के लिए भेजें',
    registrationPendingMsg: 'पंजीकरण लंबित (Pending) स्थिति में दर्ज हुआ। कृषि विभाग की मंजूरी के बाद पोर्टल सक्रिय होगा।',
    sellerStatusPendingBanner: 'खाता मंजूरी के लिए लंबित — उत्पाद जोड़ने के लिए एडमिन की स्वीकृति आवश्यक है।',
    sellerStatusBlockedBanner: 'खाता ब्लॉक किया गया — आप नए उत्पाद या पैकेट नहीं बना सकते।',
    sellerStatusApprovedBanner: 'सत्यापित स्वीकृत विक्रेता — उत्पाद जोड़ने और डुअल-QR शीट प्रिंट करने के लिए अधिकृत।',
    addProductTitle: 'उत्पाद जोड़ें और डुअल-QR पैकेट बनाएं',
    packetQuantity: 'पैकेट की संख्या',
    generatePacketsBtn: 'पैकेट बनाएं',
    printableSheetTitle: 'प्रिंट करने योग्य डुअल-QR और स्क्रैच शीट',
    printDownloadBtn: 'प्रिंट / PDF सेव करें',
    outerQrLabel: 'बाहरी पैकेट QR (AES-256)',
    scratchSlipLabel: 'अंदरूनी स्क्रैच पर्ची',
    scratchOverlayText: 'यहाँ खुरचें',
    statusUnused: 'अप्रयुक्त',
    statusUsed: 'उपयोगित',
    adminTitle: 'सरकारी कृषि निगरानी डैशबोर्ड',
    adminSubtitle: 'लाइसेंस प्राप्त विक्रेताओं, डुअल-QR बैच और नकली शिकायतों की लाइव निगरानी।',
    kpiTotalSellers: 'कुल विक्रेता',
    kpiSellerBreakdown: 'स्वीकृत / लंबित / ब्लॉक',
    kpiTotalProducts: 'पंजीकृत उत्पाद',
    kpiTotalPackets: 'जारी पैकेट',
    kpiVerifiedGenuine: 'असली सत्यापित',
    kpiFakeDetections: 'नकली पहचान',
    kpiFakeReports: 'किसान शिकायतें',
    tabOverview: 'अवलोकन और हीटमैप',
    tabPipeline: 'निरीक्षण पाइपलाइन',
    tabSellers: 'विक्रेता',
    tabProducts: 'उत्पाद',
    tabReports: 'नकली शिकायतें',
    pipelineTitle: 'फील्ड प्रवर्तन एवं निरीक्षण पाइपलाइन',
    pipelineSubtitle: 'नकली शिकायतों को दर्ज होने से लेकर फील्ड निरीक्षण, लैब जांच और समाधान तक ट्रैक करें।',
    stageReported: 'शिकायत दर्ज',
    stageInspection: 'फील्ड निरीक्षण',
    stageLab: 'लैब जांच',
    stageResolved: 'निस्तारित',
    advanceStage: 'आगे बढ़ाएं',
    moveBack: 'पीछे',
    inspectorNotePlaceholder: 'निरीक्षक / लैब टिप्पणी लिखें...',
    saveNoteBtn: 'सहेजें',
    blockMatchedSeller: 'विक्रेता ब्लॉक करें',
    sellerAlreadyBlocked: 'विक्रेता ब्लॉक है',
    sampleIdLabel: 'सैंपल नं.',
    approveBtn: 'स्वीकृत करें',
    blockBtn: 'ब्लॉक करें',
    sellerCol: 'विक्रेता',
    licenseGstCol: 'लाइसेंस व GST',
    locationCol: 'स्थान',
    statusCol: 'स्थिति',
    actionsCol: 'कार्रवाई',
    filterState: 'राज्य',
    filterDistrict: 'जिला',
    filterProduct: 'उत्पाद',
    filterDate: 'तिथि से',
    allOption: 'सभी',
    heatmapTitle: 'नकली शिकायतों का क्षेत्रीय हीटमैप',
    heatmapSubtitle: 'महाराष्ट्र और पड़ोसी राज्यों में जिला-वार शिकायत तीव्रता।',
    chartTitle: 'राज्यवार नकली शिकायतें',
    farmerLoginCard: 'किसान लॉगिन',
    manufacturerLoginCard: 'निर्माता / विक्रेता लॉगिन',
    governmentLoginCard: 'सरकारी अधिकारी लॉगिन',
    loginLandingSubtitle: 'सुरक्षित रूप से साइन इन करने के लिए अपनी भूमिका चुनें। प्रत्येक पोर्टल पूरी तरह अलग है।',
    signInBtn: 'लॉगिन करें',
    googleSignInBtn: 'Google से जारी रखें',
    signUpBtn: 'नया पंजीकरण',
    createAccountBtn: 'पंजीकरण पूरा करें',
    backToPortals: 'भूमिका चयन पर लौटें',
    logoutBtn: 'लॉगआउट',
    accessDeniedMsg: 'अनुमति अस्वीकृत: आप किसी अन्य भूमिका का पोर्टल नहीं खोल सकते।',
    sessionExpiredMsg: '30 मिनट की निष्क्रियता के कारण सत्र समाप्त हो गया। कृपया पुनः लॉगिन करें।',
    tabAnalyticsRecall: 'विश्लेषण और रिकॉल',
    batchRecalledTitle: 'तत्काल चेतावनी: यह बैच वापस लिया गया है (Recalled)',
    batchRecalledMsg: 'गुणवत्ता या सुरक्षा कारणों से यह बैच वापस बुलाया गया है। कृपया इसका उपयोग न करें और सीलबंद पैकेट विक्रेता को लौटाएं।',
    issueRecallBtn: 'रिकॉल जारी करें',
    liftRecallBtn: 'बैच बहाल करें',
    recalledStatus: 'रिकॉल किया गया',
    soils: {
      Black: 'काली मिट्टी (रेगुर)',
      Red: 'लाल दोमट मिट्टी',
      Alluvial: 'जलोढ़ मिट्टी',
    },
    seasons: {
      Kharif: 'खरीफ (मानसून)',
      Rabi: 'रबी (सर्दियां)',
    },
    productTypes: {
      seed: 'बीज',
      pesticide: 'कीटनाशक',
      fertilizer: 'उर्वरक',
    },
    sellerStatuses: {
      Approved: 'स्वीकृत',
      Pending: 'लंबित',
      Blocked: 'ब्लॉक',
    },
  },
  mr: {
    appName: 'ॲग्री सिक्युअर',
    tagline: 'ड्युअल-QR बियाणे व कृषी निविष्ठा पडताळणी',
    switchRole: 'भूमिका बदला',
    close: 'बंद करा',
    copy: 'कॉपी करा',
    copied: 'कॉपी झाले',
    chooseRoleTitle: 'तुमचे पोर्टल निवडा',
    chooseRoleSubtitle:
      'अस्सल बियाणे व कीटकनाशके तपासा, ड्युअल-QR पॅकेट तयार करा किंवा बनावट तक्रारींवर लक्ष ठेवा.',
    roleFarmer: 'शेतकरी',
    roleFarmerDesc: 'बाहेरील QR स्कॅन करा, स्क्रॅच कोड तपासा, पीक सल्ला व रोग मार्गदर्शन मिळवा.',
    roleSeller: 'विक्रेता / कंपनी',
    roleSellerDesc: 'व्यवसाय नोंदणी करा, उत्पादने जोडा आणि ड्युअल-QR स्क्रॅच शीट प्रिंट करा.',
    roleAdmin: 'शासकीय अ‍ॅडमिन',
    roleAdminDesc: 'विक्रेत्यांना मंजुरी द्या किंवा ब्लॉक करा आणि बनावट हॉटस्पॉट तपासा.',
    enterPortal: 'पोर्टल उघडा',
    heroTitle: 'बनावट बियाणे आणि कृषी निविष्ठांपासून प्रत्येक पिकाचे रक्षण करा.',
    heroSubtitle:
      'दोन-टप्प्यांची सुरक्षा: पॅकेटबाहेर एन्क्रिप्टेड QR आणि आत एकदाच वापरता येणारा गुप्त स्क्रॅच कोड.',
    navVerify: 'पडताळणी',
    navAdvice: 'पीक सल्ला',
    navDiseases: 'रोग माहिती',
    navHistory: 'इतिहास',
    navSeller: 'विक्रेता डेस्क',
    navAdmin: 'शासकीय कक्ष',
    verifyTitle: 'कृषी निविष्ठा पडताळणी',
    verifySubtitle: 'पायरी १ मध्ये बाहेरील QR तपासा. पायरी २ मध्ये पॅकेट उघडून आतील स्क्रॅच कोड टाका.',
    step1Label: 'पायरी १: बाहेरील पॅकेट QR',
    step2Label: 'पायरी २: आतील स्क्रॅच कोड',
    scanCameraBtn: 'कॅमेऱ्याने स्कॅन करा',
    stopCameraBtn: 'कॅमेरा बंद करा',
    uploadQrBtn: 'QR फोटो अपलोड करा',
    pasteQrLabel: 'किंवा एन्क्रिप्टेड QR मजकूर पेस्ट करा',
    pasteQrPlaceholder: 'U2FsdGVkX1... QR कोड पेस्ट करा',
    verifyQrBtn: 'बाहेरील QR तपासा',
    preliminaryResult: 'प्राथमिक तपासणी',
    preliminaryValidMsg: 'बाहेरील QR वैध आहे — आता पॅकेट उघडून आतील १२-अक्षरी स्क्रॅच कोड तपासा.',
    expiredWarningTitle: 'इशारा: उत्पादनाची मुदत संपली आहे',
    expiredWarningMsg: 'या बॅचची मुदत (Expiry) संपली आहे. पिकावर वापर करू नका.',
    sellerBlockedTitle: 'इशारा: विक्रेता विभागाकडून ब्लॉक आहे',
    sellerBlockedMsg: 'कृषी विभागाने या कंपनीवर किंवा विक्रेत्यावर बंदी घातली आहे.',
    possiblyFakeTitle: 'संभाव्य बनावट उत्पादन (FAKE)',
    possiblyFakeMsg: 'हा QR कोड डिक्रिप्ट होऊ शकला नाही किंवा नोंदणीकृत बॅचशी जुळत नाही.',
    unsuitableSoilSeasonTitle: 'माती / हंगाम अयोग्य इशारा',
    unsuitableSoilSeasonMsg: 'हे उत्पादन तुमच्या निवडलेल्या माती आणि हंगामासाठी शिफारस केलेले नाही.',
    yourProfile: 'तुमची शेती माहिती',
    changeSoilSeason: 'पीक सल्ल्यामध्ये बदला',
    productName: 'उत्पादन',
    companyName: 'कंपनी',
    productType: 'प्रकार',
    batchNumber: 'बॅच क्र.',
    mfgDate: 'उत्पादन दिनांक',
    expiryDate: 'मुदत दिनांक',
    dosageLabel: 'शिफारस केलेले प्रमाण',
    suitableFor: 'योग्य माती व हंगाम',
    treatsDiseases: 'लक्ष्य रोग / संरक्षण',
    scratchCardTitle: 'स्क्रॅच कोड पडताळणी',
    scratchCardHint: 'पॅकेट उघडल्यावर आतील चंदेरी थर खरवडून १२-अक्षरी कोड पहा.',
    enterScratchCodeLabel: '१२-अक्षरी स्क्रॅच कोड टाका',
    enterScratchCodePlaceholder: '१२-अक्षरी कोड टाका',
    verifyScratchBtn: 'स्क्रॅच कोड तपासा',
    scanAnotherBtn: 'दुसरे पॅकेट तपासा',
    genuineTitle: 'अस्सल उत्पादन (GENUINE)',
    genuineSubtitle: 'प्रमाणित बॅच. हा स्क्रॅच कोड आता तुमच्या पॅकेटसाठी वापरलेला म्हणून नोंदवला आहे.',
    redeemedNowAt: 'पडताळणी वेळ',
    alreadyUsedTitle: 'बनावट / आधीच वापरलेला कोड',
    alreadyUsedSubtitle: 'सावधान! हा स्क्रॅच कोड यापूर्वीच वापरला गेला आहे. पॅकेट पुन्हा भरलेले असू शकते.',
    previouslyRedeemedAt: 'मागील वापर वेळ',
    invalidCodeTitle: 'बनावट / अवैध कोड',
    invalidCodeSubtitle: 'हा १२-अक्षरी कोड या उत्पादनाच्या बॅचमध्ये उपलब्ध नाही.',
    reportFakeBtn: 'या विक्रेत्याची / उत्पादनाची तक्रार करा',
    reportModalTitle: 'बनावट उत्पादनाची तक्रार नोंदवा',
    reportShopName: 'दुकानाचे / विक्रेत्याचे नाव',
    reportState: 'राज्य',
    reportDistrict: 'जिल्हा',
    reportNote: 'अतिरिक्त माहिती (ऐच्छिक)',
    reportPhoto: 'पॅकेट / बिलाचा फोटो (ऐच्छिक)',
    submitReportBtn: 'तक्रार सबमिट करा',
    reportSuccessMsg: 'तुमची तक्रार कृषी नियंत्रण कक्षाकडे नोंदवली गेली आहे.',
    historyTitle: 'तुमचा पडताळणी इतिहास',
    historyEmpty: 'अद्याप कोणतेही पॅकेट तपासले नाही. सुरुवात करण्यासाठी QR स्कॅन करा.',
    clearHistory: 'इतिहास साफ करा',
    adviceTitle: 'स्मार्ट माती व हंगाम सल्ला',
    adviceSubtitle: 'सर्वोत्तम ३ बियाणे आणि खत शिफारशींसाठी तुमची माती आणि हंगाम निवडा.',
    selectSoil: 'मातीचा प्रकार',
    selectSeason: 'पिकाचा हंगाम',
    top3Recommendations: 'सर्वोत्तम ३ शिफारस केलेली बियाणे व खते',
    recommendedSeed: 'शिफारस केलेले बियाणे वाण',
    seedRate: 'बियाणे प्रमाण / एकर',
    matchingFertilizer: 'योग्य खत',
    fertilizerDosage: 'खताचे प्रमाण (प्रति एकर)',
    applicationTime: 'वापरण्याची वेळ',
    expectedYield: 'अपेक्षित उत्पादन',
    diseaseTitle: 'पीक रोग व कीड मार्गदर्शिका',
    diseaseSubtitle: 'शेतातील लक्षणे ओळखा आणि नियंत्रणासाठी अस्सल कृषी उत्पादने पहा.',
    searchDiseasesPlaceholder: 'रोग, पीक किंवा लक्षणे शोधा...',
    cropsAffectedLabel: 'प्रभावित पिके',
    symptomsLabel: 'दिसणारी लक्षणे',
    treatmentLabel: 'प्रतिबंध आणि उपाय',
    recommendedProductsLabel: 'या रोगासाठी प्रमाणित उत्पादने',
    noDiseasesFound: 'तुमच्या शोधाशी जुळणारा रोग सापडला नाही.',
    sellerPortalTitle: 'विक्रेता व उत्पादक कक्ष',
    sellerRegisterTab: 'व्यवसाय नोंदणी',
    sellerProductsTab: 'उत्पादने व ड्युअल-QR पॅकेट्स',
    sellerRegistrationTitle: 'नवीन कृषी विक्रेता नोंदणी',
    businessName: 'व्यवसाय / कंपनीचे नाव',
    ownerName: 'मालक / संचालकाचे नाव',
    gstNumber: 'GSTIN क्रमांक',
    licenseNumber: 'बियाणे / कीटकनाशक परवाना क्र.',
    phone: 'मोबाईल क्रमांक',
    address: 'व्यवसायाचा पत्ता',
    submitRegistration: 'शासकीय मंजुरीसाठी पाठवा',
    registrationPendingMsg: 'नोंदणी प्रलंबित (Pending) स्थितीत जतन केली आहे. कृषी विभागाच्या मंजुरीनंतर तुमचे पोर्टल सुरू होईल.',
    sellerStatusPendingBanner: 'खाते मंजुरीच्या प्रतीक्षेत — उत्पादने जोडण्यासाठी अ‍ॅडमिनची मंजुरी आवश्यक आहे.',
    sellerStatusBlockedBanner: 'खाते ब्लॉक केले आहे — तुम्ही नवीन उत्पादने किंवा पॅकेट तयार करू शकत नाही.',
    sellerStatusApprovedBanner: 'प्रमाणित मंजूर विक्रेता — उत्पादने नोंदवण्यास आणि ड्युअल-QR प्रिंट करण्यास अधिकृत.',
    addProductTitle: 'उत्पादन जोडा व ड्युअल-QR पॅकेट्स तयार करा',
    packetQuantity: 'पॅकेट संख्या',
    generatePacketsBtn: 'पॅकेट्स तयार करा',
    printableSheetTitle: 'प्रिंट करण्यायोग्य ड्युअल-QR आणि स्क्रॅच शीट',
    printDownloadBtn: 'प्रिंट / PDF सेव्ह करा',
    outerQrLabel: 'बाहेरील पॅकेट QR (AES-256)',
    scratchSlipLabel: 'आतील स्क्रॅच स्लिप',
    scratchOverlayText: 'येथे खरवडा',
    statusUnused: 'न वापरलेला',
    statusUsed: 'वापरलेला',
    adminTitle: 'शासकीय कृषी नियंत्रण डॅशबोर्ड',
    adminSubtitle: 'परवानाधारक विक्रेते, ड्युअल-QR बॅचेस आणि बनावट तक्रारींचे थेट निरीक्षण.',
    kpiTotalSellers: 'एकूण विक्रेते',
    kpiSellerBreakdown: 'मंजूर / प्रलंबित / ब्लॉक',
    kpiTotalProducts: 'नोंदणीकृत उत्पादने',
    kpiTotalPackets: 'जारी पॅकेट्स',
    kpiVerifiedGenuine: 'अस्सल पडताळणी',
    kpiFakeDetections: 'बनावट ओळखले',
    kpiFakeReports: 'शेतकरी तक्रारी',
    tabOverview: 'सारांश व हीटमॅप',
    tabPipeline: 'तपासणी पाइपलाइन',
    tabSellers: 'विक्रेते',
    tabProducts: 'उत्पादने',
    tabReports: 'बनावट तक्रारी',
    pipelineTitle: 'क्षेत्रीय तपासणी व अंमलबजावणी पाइपलाइन',
    pipelineSubtitle: 'तक्रार नोंदणीपासून क्षेत्रीय तपासणी, लॅब चाचणी आणि अंतिम कारवाईपर्यंत मागोवा घ्या.',
    stageReported: 'तक्रार नोंदवली',
    stageInspection: 'क्षेत्रीय तपासणी',
    stageLab: 'लॅब विश्लेषण',
    stageResolved: 'निकाली काढले',
    advanceStage: 'पुढे न्या',
    moveBack: 'मागे',
    inspectorNotePlaceholder: 'तपासणी अधिकारी / लॅब नोंद लिहा...',
    saveNoteBtn: 'जतन करा',
    blockMatchedSeller: 'विक्रेता ब्लॉक करा',
    sellerAlreadyBlocked: 'विक्रेता ब्लॉक आहे',
    sampleIdLabel: 'नमुना क्र.',
    approveBtn: 'मंजूर करा',
    blockBtn: 'ब्लॉक करा',
    sellerCol: 'विक्रेता',
    licenseGstCol: 'परवाना व GST',
    locationCol: 'ठिकाण',
    statusCol: 'स्थिती',
    actionsCol: 'कृती',
    filterState: 'राज्य',
    filterDistrict: 'जिल्हा',
    filterProduct: 'उत्पादन',
    filterDate: 'दिनांकापासून',
    allOption: 'सर्व',
    heatmapTitle: 'बनावट तक्रारींचा प्रादेशिक हीटमॅप',
    heatmapSubtitle: 'महाराष्ट्र आणि शेजारील राज्यांतील जिल्हावार तक्रारींची तीव्रता.',
    chartTitle: 'राज्यवार बनावट तक्रारी',
    farmerLoginCard: 'शेतकरी लॉगिन',
    manufacturerLoginCard: 'उत्पादक / विक्रेता लॉगिन',
    governmentLoginCard: 'शासकीय अधिकारी लॉगिन',
    loginLandingSubtitle: 'सुरक्षित साइन इन करण्यासाठी तुमची भूमिका निवडा. प्रत्येक पोर्टल स्वतंत्र आहे.',
    signInBtn: 'लॉगिन करा',
    googleSignInBtn: 'Google सह सुरू ठेवा',
    signUpBtn: 'नवीन नोंदणी',
    createAccountBtn: 'नोंदणी पूर्ण करा',
    backToPortals: 'भूमिका निवडीकडे परत जा',
    logoutBtn: 'लॉगआउट',
    accessDeniedMsg: 'प्रवेश नाकारला: तुम्ही इतर भूमिकेचे पोर्टल उघडू शकत नाही.',
    sessionExpiredMsg: '३० मिनिटे निष्क्रिय राहिल्याने सत्र समाप्त झाले. कृपया पुन्हा लॉगिन करा.',
    tabAnalyticsRecall: 'विश्लेषण व रिकॉल',
    batchRecalledTitle: 'तातडीचा इशारा: ही बॅच परत मागवली आहे (Recalled)',
    batchRecalledMsg: 'गुणवत्ता किंवा सुरक्षिततेच्या कारणास्तव ही बॅच परत मागवण्यात आली आहे. शेतात वापरू नका आणि सीलबंद पॅकेट विक्रेत्याला परत करा.',
    issueRecallBtn: 'रिकॉल जारी करा',
    liftRecallBtn: 'बॅच पूर्ववत करा',
    recalledStatus: 'परत मागवली',
    soils: {
      Black: 'काळी कसदार जमीन (रेगुर)',
      Red: 'तांबडी जमीन',
      Alluvial: 'गाळाची जमीन',
    },
    seasons: {
      Kharif: 'खरीप (पावसाळी)',
      Rabi: 'रबी (हिवाळी)',
    },
    productTypes: {
      seed: 'बियाणे',
      pesticide: 'कीटकनाशक',
      fertilizer: 'खत',
    },
    sellerStatuses: {
      Approved: 'मंजूर',
      Pending: 'प्रलंबित',
      Blocked: 'ब्लॉक',
    },
  },
};

export function pickLocalized(text: LocalizedText, lang: Language): string {
  return text[lang] || text.en;
}

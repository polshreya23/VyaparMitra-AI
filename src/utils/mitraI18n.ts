import type { SupportedLanguage } from '../types';

export interface MitraUiCopy {
  subtitlePrefix: string;
  voiceMode: string;
  textMode: string;
  startSpeaking: string;
  listeningStop: string;
  listeningLangLabel: string;
  micUnavailable: string;
  transcriptLabel: string;
  transcriptPlaceholder: string;
  textPlaceholder: string;
  clear: string;
  confirmSend: string;
  send: string;
  listen: string;
  stop: string;
  youLabel: string;
  youVoiceLabel: string;
  thinking: string;
  whyAsked: string;
  confirmCardTitle: string;
  confirmCardDesc: string;
  confirmSaveBtn: string;
  savingBtn: string;
  dismissBtn: string;
  dismissingBtn: string;
  confirmedSaved: string;
  dismissedNote: string;
  sourcesLabel: string;
  preferredLanguage: string;
  liveProgress: string;
  pendingConfirmNotice: string;
  stillNeeded: string;
  allCollected: string;
  reviewFieldsBtn: string;
  tryExamples: string;
  privacyRule: string;
  genericError: string;
  selectPlaceholder: string;
  notSpecified: string;
  yes: string;
  no: string;
  ttsNoVoiceHint: string;
  micDenied: string;
  micNoSpeech: string;
  micUnsupported: string;
}

export interface LocalizedErrorCatalog {
  nativeVoiceUnavailable: string;
  ttsUnsupported: string;
  ttsPlaybackError: string;
  micStopped: string;
  serverError: string;
  networkError: string;
  requestFailed: string;
  missingGeminiKey: string;
  geminiAuthError: string;
  geminiRateLimit: string;
  emptyAiResponse: string;
  ocrFailed: string;
  ocrEmpty: string;
  ocrInvalidDocument: string;
  ocrSaveWarning: string;
  invalidInvestment: string;
  invalidTurnover: string;
  profileSaveFailed: string;
  profileResetFailed: string;
  invalidThresholds: string;
  invalidProfileUpdate: string;
  fileRequired: string;
  fileTypeUnsupported: string;
  fileTooLarge: string;
  consentRequired: string;
  invalidDocCategory: string;
  uploadFailed: string;
  correctionsSaveFailed: string;
  deleteFailed: string;
  docNotFound: string;
  docSyntheticNoFile: string;
  docFileUnavailable: string;
  messageNotFound: string;
  extractionNotPending: string;
  noValidFields: string;
  ruleNotFound: string;
  explainFailed: string;
  thresholdsUpdateFailed: string;
  applyFiguresFailed: string;
  questionRequired: string;
  knowledgeQueryFailed: string;
  knowledgeAddFailed: string;
  knowledgeDeleteFailed: string;
  knowledgeInvalidPayload: string;
  escalationNotFound: string;
  escalationCreateFailed: string;
  escalationStatusFailed: string;
  invalidStatus: string;
  scenarioLoadFailed: string;
  scenariosLoadFailed: string;
  scenarioNotFound: string;
  pdfFailed: string;
  apiNotFound: string;
  appPreviewFailed: string;
  resetFailed: string;
  invalidDocReference: string;
  workspaceLoadFailed: string;
}

export const MITRA_UI_COPY: Record<SupportedLanguage, MitraUiCopy> = {
  en: {
    subtitlePrefix: 'Udyam Registration',
    voiceMode: 'Voice',
    textMode: 'Text',
    startSpeaking: 'Start Speaking',
    listeningStop: 'Listening… Stop',
    listeningLangLabel: 'Listening language',
    micUnavailable: 'Mic unavailable in this browser — use Text mode.',
    transcriptLabel: 'Transcribed Text (Review & edit before sending to Mitra)',
    transcriptPlaceholder: 'Your spoken words appear here — or type code-mixed text directly...',
    textPlaceholder: 'Type in English, Hindi, Marathi, or code-mixed language...',
    clear: 'Clear',
    confirmSend: 'Confirm & Send',
    send: 'Send',
    listen: 'Listen',
    stop: 'Stop',
    youLabel: 'You',
    youVoiceLabel: 'You (Voice)',
    thinking: 'Mitra is understanding your message and checking official rules...',
    whyAsked: 'Why Mitra asked:',
    confirmCardTitle: 'Confirm Extracted Details Before Saving',
    confirmCardDesc:
      'Mitra has not updated your business profile yet. Review or edit any value below, then confirm to save.',
    confirmSaveBtn: 'Confirm & Save to Profile',
    savingBtn: 'Saving…',
    dismissBtn: 'Dismiss',
    dismissingBtn: 'Dismissing…',
    confirmedSaved: 'Confirmed & saved:',
    dismissedNote: 'Dismissed — business profile unchanged',
    sourcesLabel: 'Sources:',
    preferredLanguage: 'Preferred Language',
    liveProgress: 'Live Profile Progress',
    pendingConfirmNotice: "Pending confirmation: Review Mitra's extracted card(s) to update your profile.",
    stillNeeded: 'Still needed',
    allCollected: 'All core profile fields collected!',
    reviewFieldsBtn: 'Review & Confirm Fields',
    tryExamples: 'Try Example Inputs',
    privacyRule: 'Privacy rule: Never share real Aadhaar, PAN, or OTP numbers with Mitra.',
    genericError: 'Unable to reach Mitra AI. Please try again.',
    selectPlaceholder: 'Select…',
    notSpecified: 'Not specified',
    yes: 'Yes',
    no: 'No',
    ttsNoVoiceHint: 'No matching device voice found — audio uses browser fallback.',
    micDenied: 'Microphone permission was denied. Please allow mic access or use text input.',
    micNoSpeech: 'No speech detected. Try speaking clearly closer to the microphone.',
    micUnsupported: 'Browser speech recognition is not supported here. Please switch to text input.',
  },
  hi: {
    subtitlePrefix: 'उद्यम पंजीकरण',
    voiceMode: 'आवाज़',
    textMode: 'टेक्स्ट',
    startSpeaking: 'बोलना शुरू करें',
    listeningStop: 'सुन रहा हूँ… रोकें',
    listeningLangLabel: 'सुनने की भाषा',
    micUnavailable: 'इस ब्राउज़र में माइक उपलब्ध नहीं है — टेक्स्ट मोड का उपयोग करें।',
    transcriptLabel: 'लिखित पाठ (मित्रा को भेजने से पहले जाँचें और बदलें)',
    transcriptPlaceholder: 'आपके बोले गए शब्द यहाँ दिखेंगे — या सीधे मिश्रित भाषा में लिखें...',
    textPlaceholder: 'हिन्दी, अंग्रेज़ी या मिश्रित भाषा में लिखें...',
    clear: 'साफ़ करें',
    confirmSend: 'पुष्टि करें और भेजें',
    send: 'भेजें',
    listen: 'सुनें',
    stop: 'रोकें',
    youLabel: 'आप',
    youVoiceLabel: 'आप (आवाज़)',
    thinking: 'मित्रा आपका संदेश समझ रहा है और आधिकारिक नियमों की जाँच कर रहा है...',
    whyAsked: 'मित्रा ने यह क्यों पूछा:',
    confirmCardTitle: 'सहेजने से पहले निकाली गई जानकारी की पुष्टि करें',
    confirmCardDesc:
      'मित्रा ने अभी आपकी व्यवसाय प्रोफ़ाइल अपडेट नहीं की है। नीचे दी गई जानकारी जाँचें या बदलें और सहेजने के लिए पुष्टि करें।',
    confirmSaveBtn: 'पुष्टि करें और प्रोफ़ाइल में सहेजें',
    savingBtn: 'सहेजा जा रहा है…',
    dismissBtn: 'रद्द करें',
    dismissingBtn: 'रद्द किया जा रहा है…',
    confirmedSaved: 'पुष्टि की गई और सहेजा गया:',
    dismissedNote: 'रद्द किया गया — व्यवसाय प्रोफ़ाइल में कोई बदलाव नहीं',
    sourcesLabel: 'स्रोत:',
    preferredLanguage: 'पसंदीदा भाषा',
    liveProgress: 'प्रोफ़ाइल प्रगति',
    pendingConfirmNotice: 'पुष्टि लंबित: प्रोफ़ाइल अपडेट करने के लिए मित्रा के कार्ड की समीक्षा करें।',
    stillNeeded: 'अभी आवश्यक',
    allCollected: 'सभी मुख्य प्रोफ़ाइल विवरण एकत्र कर लिए गए हैं!',
    reviewFieldsBtn: 'विवरण देखें और पुष्टि करें',
    tryExamples: 'उदाहरण इनपुट आज़माएँ',
    privacyRule: 'गोपनीयता नियम: मित्रा को असली Aadhaar, PAN या OTP नंबर कभी न दें।',
    genericError: 'मित्रा AI से संपर्क नहीं हो सका। कृपया पुनः प्रयास करें।',
    selectPlaceholder: 'चुनें…',
    notSpecified: 'निर्दिष्ट नहीं',
    yes: 'हाँ',
    no: 'नहीं',
    ttsNoVoiceHint: 'इस डिवाइस पर हिन्दी आवाज़ नहीं मिली — ब्राउज़र फ़ॉलबैक उपयोग होगा।',
    micDenied: 'माइक्रोफ़ोन अनुमति अस्वीकार की गई। कृपया अनुमति दें या टेक्स्ट का उपयोग करें।',
    micNoSpeech: 'कोई आवाज़ नहीं सुनी गई। कृपया माइक के पास साफ़ बोलें।',
    micUnsupported: 'इस ब्राउज़र में वॉइस रिकग्निशन समर्थित नहीं है। कृपया टेक्स्ट मोड चुनें।',
  },
  mr: {
    subtitlePrefix: 'उद्यम नोंदणी',
    voiceMode: 'आवाज',
    textMode: 'मजकूर',
    startSpeaking: 'बोलायला सुरुवात करा',
    listeningStop: 'ऐकत आहे… थांबवा',
    listeningLangLabel: 'ऐकण्याची भाषा',
    micUnavailable: 'या ब्राउझरमध्ये माइक उपलब्ध नाही — मजकूर मोड वापरा.',
    transcriptLabel: 'लिखित मजकूर (मित्राला पाठवण्यापूर्वी तपासा आणि बदला)',
    transcriptPlaceholder: 'तुम्ही बोललेले शब्द येथे दिसतील — किंवा थेट मिश्र भाषेत टाइप करा...',
    textPlaceholder: 'मराठी, इंग्रजी किंवा मिश्र भाषेत टाइप करा...',
    clear: 'साफ करा',
    confirmSend: 'खात्री करा आणि पाठवा',
    send: 'पाठवा',
    listen: 'ऐका',
    stop: 'थांबवा',
    youLabel: 'तुम्ही',
    youVoiceLabel: 'तुम्ही (आवाज)',
    thinking: 'मित्रा तुमचा संदेश समजून घेत आहे आणि अधिकृत नियम तपासत आहे...',
    whyAsked: 'मित्राने हे का विचारले:',
    confirmCardTitle: 'जतन करण्यापूर्वी काढलेल्या माहितीची पुष्टी करा',
    confirmCardDesc:
      'मित्राने अद्याप तुमचे व्यवसाय प्रोफाइल अपडेट केलेले नाही. खालील माहिती तपासा किंवा दुरुस्त करा आणि जतन करण्यासाठी पुष्टी करा.',
    confirmSaveBtn: 'पुष्टी करा आणि प्रोफाइलमध्ये जतन करा',
    savingBtn: 'जतन करत आहे…',
    dismissBtn: 'रद्द करा',
    dismissingBtn: 'रद्द करत आहे…',
    confirmedSaved: 'पुष्टी करून जतन केले:',
    dismissedNote: 'रद्द केले — व्यवसाय प्रोफाइल बदललेले नाही',
    sourcesLabel: 'स्रोत:',
    preferredLanguage: 'आवडती भाषा',
    liveProgress: 'प्रोफाइल प्रगती',
    pendingConfirmNotice: 'पुष्टी प्रलंबित: प्रोफाइल अपडेट करण्यासाठी मित्राचे कार्ड तपासा.',
    stillNeeded: 'अजून आवश्यक',
    allCollected: 'सर्व मुख्य प्रोफाइल माहिती गोळा झाली आहे!',
    reviewFieldsBtn: 'माहिती तपासा आणि पुष्टी करा',
    tryExamples: 'उदाहरण इनपुट वापरून पहा',
    privacyRule: 'गोपनीयता नियम: मित्राला खरे Aadhaar, PAN किंवा OTP क्रमांक कधीही देऊ नका.',
    genericError: 'मित्रा AI शी संपर्क होऊ शकला नाही. कृपया पुन्हा प्रयत्न करा.',
    selectPlaceholder: 'निवडा…',
    notSpecified: 'दिलेले नाही',
    yes: 'होय',
    no: 'नाही',
    ttsNoVoiceHint: 'या डिव्हाइसवर मराठी आवाज उपलब्ध नाही — ब्राउझरचा पर्यायी आवाज वापरला जाईल.',
    micDenied: 'मायक्रोफोनची परवानगी नाकारली गेली. कृपया परवानगी द्या किंवा मजकूर वापरा.',
    micNoSpeech: 'कोणताही आवाज ऐकू आला नाही. कृपया माइकजवळ स्पष्ट बोला.',
    micUnsupported: 'या ब्राउझरमध्ये आवाज ओळख सुविधा उपलब्ध नाही. कृपया मजकूर मोड वापरा.',
  },
  gu: {
    subtitlePrefix: 'ઉદ્યમ નોંધણી',
    voiceMode: 'અવાજ',
    textMode: 'લખાણ',
    startSpeaking: 'બોલવાનું શરૂ કરો',
    listeningStop: 'સાંભળી રહ્યું છે… રોકો',
    listeningLangLabel: 'સાંભળવાની ભાષા',
    micUnavailable: 'આ બ્રાઉઝરમાં માઇક ઉપલબ્ધ નથી — લખાણ મોડ વાપરો.',
    transcriptLabel: 'લખેલું લખાણ (મિત્રાને મોકલતા પહેલાં તપાસો અને સુધારો)',
    transcriptPlaceholder: 'તમે બોલેલા શબ્દો અહીં દેખાશે — અથવા સીધું મિશ્ર ભાષામાં લખો...',
    textPlaceholder: 'ગુજરાતી, અંગ્રેજી અથવા મિશ્ર ભાષામાં લખો...',
    clear: 'સાફ કરો',
    confirmSend: 'ખાતરી કરો અને મોકલો',
    send: 'મોકલો',
    listen: 'સાંભળો',
    stop: 'રોકો',
    youLabel: 'તમે',
    youVoiceLabel: 'તમે (અવાજ)',
    thinking: 'મિત્રા તમારો સંદેશ સમજી રહ્યું છે અને સત્તાવાર નિયમો ચકાસી રહ્યું છે...',
    whyAsked: 'મિત્રાએ આ કેમ પૂછ્યું:',
    confirmCardTitle: 'સાચવતા પહેલાં કાઢેલી માહિતીની પુષ્ટિ કરો',
    confirmCardDesc:
      'મિત્રાએ હજી તમારી વ્યવસાય પ્રોફાઇલ અપડેટ કરી નથી. નીચેની વિગતો ચકાસો અથવા સુધારો અને સાચવવા માટે પુષ્ટિ કરો.',
    confirmSaveBtn: 'પુષ્ટિ કરો અને પ્રોફાઇલમાં સાચવો',
    savingBtn: 'સાચવી રહ્યા છીએ…',
    dismissBtn: 'રદ કરો',
    dismissingBtn: 'રદ કરી રહ્યા છીએ…',
    confirmedSaved: 'પુષ્ટિ કરીને સાચવ્યું:',
    dismissedNote: 'રદ કર્યું — વ્યવસાય પ્રોફાઇલ બદલાઈ નથી',
    sourcesLabel: 'સ્રોત:',
    preferredLanguage: 'પસંદગીની ભાષા',
    liveProgress: 'પ્રોફાઇલ પ્રગતિ',
    pendingConfirmNotice: 'પુષ્ટિ બાકી: પ્રોફાઇલ અપડેટ કરવા મિત્રાનું કાર્ડ ચકાસો.',
    stillNeeded: 'હજી જરૂરી',
    allCollected: 'બધી મુખ્ય પ્રોફાઇલ વિગતો એકત્રિત થઈ ગઈ છે!',
    reviewFieldsBtn: 'વિગતો જુઓ અને પુષ્ટિ કરો',
    tryExamples: 'ઉદાહરણ ઇનપુટ અજમાવો',
    privacyRule: 'ગોપનીયતા નિયમ: મિત્રાને સાચા Aadhaar, PAN અથવા OTP નંબર ક્યારેય ન આપો.',
    genericError: 'મિત્રા AI સાથે સંપર્ક થઈ શક્યો નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    selectPlaceholder: 'પસંદ કરો…',
    notSpecified: 'જણાવેલ નથી',
    yes: 'હા',
    no: 'ના',
    ttsNoVoiceHint: 'આ ઉપકરણ પર ગુજરાતી અવાજ મળ્યો નથી — બ્રાઉઝર ફોલબેક વપરાશે.',
    micDenied: 'માઇક્રોફોન પરવાનગી નકારી દેવાઈ છે. કૃપા કરીને પરવાનગી આપો અથવા લખાણ વાપરો.',
    micNoSpeech: 'કોઈ અવાજ સંભળાયો નથી. કૃપા કરીને માઇકની નજીક સ્પષ્ટ બોલો.',
    micUnsupported: 'આ બ્રાઉઝરમાં અવાજ ઓળખ સમર્થિત નથી. કૃપા કરીને લખાણ મોડ વાપરો.',
  },
  ta: {
    subtitlePrefix: 'உதயம் பதிவு',
    voiceMode: 'குரல்',
    textMode: 'உரை',
    startSpeaking: 'பேசத் தொடங்குங்கள்',
    listeningStop: 'கேட்கிறது… நிறுத்து',
    listeningLangLabel: 'கேட்கும் மொழி',
    micUnavailable: 'இந்த உலாவியில் மைக் கிடைக்கவில்லை — உரை முறையைப் பயன்படுத்தவும்.',
    transcriptLabel: 'எழுத்து வடிவம் (மித்ராவுக்கு அனுப்புவதற்கு முன் சரிபார்க்கவும்)',
    transcriptPlaceholder: 'நீங்கள் பேசியது இங்கே தோன்றும் — அல்லது நேரடியாகத் தட்டச்சு செய்யவும்...',
    textPlaceholder: 'தமிழ், ஆங்கிலம் அல்லது கலந்த மொழியில் தட்டச்சு செய்யவும்...',
    clear: 'அழி',
    confirmSend: 'உறுதிசெய்து அனுப்பு',
    send: 'அனுப்பு',
    listen: 'கேள்',
    stop: 'நிறுத்து',
    youLabel: 'நீங்கள்',
    youVoiceLabel: 'நீங்கள் (குரல்)',
    thinking: 'மித்ரா உங்கள் செய்தியைப் புரிந்துகொண்டு அதிகாரப்பூர்வ விதிகளைச் சரிபார்க்கிறது...',
    whyAsked: 'மித்ரா இதைக் கேட்டதற்கான காரணம்:',
    confirmCardTitle: 'சேமிக்கும் முன் பிரித்தெடுத்த விவரங்களை உறுதிசெய்யவும்',
    confirmCardDesc:
      'மித்ரா இன்னும் உங்கள் வணிக சுயவிவரத்தைப் புதுப்பிக்கவில்லை. கீழே உள்ள மதிப்புகளைச் சரிபார்த்து சேமிக்க உறுதிசெய்யவும்.',
    confirmSaveBtn: 'உறுதிசெய்து சுயவிவரத்தில் சேமி',
    savingBtn: 'சேமிக்கிறது…',
    dismissBtn: 'நிராகரி',
    dismissingBtn: 'நிராகரிக்கிறது…',
    confirmedSaved: 'உறுதிசெய்து சேமிக்கப்பட்டது:',
    dismissedNote: 'நிராகரிக்கப்பட்டது — வணிக சுயவிவரம் மாறவில்லை',
    sourcesLabel: 'ஆதாரங்கள்:',
    preferredLanguage: 'விருப்ப மொழி',
    liveProgress: 'சுயவிவர முன்னேற்றம்',
    pendingConfirmNotice: 'உறுதிப்படுத்தல் நிலுவையில் உள்ளது: மித்ரா அட்டையை மதிப்பாய்வு செய்யவும்.',
    stillNeeded: 'இன்னும் தேவை',
    allCollected: 'அனைத்து முக்கிய சுயவிவர விவரங்களும் சேகரிக்கப்பட்டன!',
    reviewFieldsBtn: 'விவரங்களைப் பார்த்து உறுதிசெய்க',
    tryExamples: 'மாதிரி உள்ளீடுகளை முயற்சிக்கவும்',
    privacyRule: 'தனியுரிமை விதி: உண்மையான Aadhaar, PAN அல்லது OTP எண்களை மித்ராவிடம் பகிர வேண்டாம்.',
    genericError: 'மித்ரா AI-ஐத் தொடர்பு கொள்ள முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    selectPlaceholder: 'தேர்ந்தெடு…',
    notSpecified: 'குறிப்பிடப்படவில்லை',
    yes: 'ஆம்',
    no: 'இல்லை',
    ttsNoVoiceHint: 'இந்தச் சாதனத்தில் தமிழ் குரல் இல்லை — உலாவி மாற்று பயன்படுத்தப்படும்.',
    micDenied: 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. அனுமதி வழங்கவும் அல்லது உரையைப் பயன்படுத்தவும்.',
    micNoSpeech: 'குரல் எதுவும் கேட்கவில்லை. மைக்குக்கு அருகில் தெளிவாகப் பேசவும்.',
    micUnsupported: 'இந்த உலாவியில் குரல் அறிதல் ஆதரிக்கப்படவில்லை. உரை முறைக்கு மாறவும்.',
  },
  te: {
    subtitlePrefix: 'ఉద్యమ్ నమోదు',
    voiceMode: 'వాయిస్',
    textMode: 'టెక్స్ట్',
    startSpeaking: 'మాట్లాడటం ప్రారంభించండి',
    listeningStop: 'వింటోంది… ఆపండి',
    listeningLangLabel: 'వినే భాష',
    micUnavailable: 'ఈ బ్రౌజర్‌లో మైక్ అందుబాటులో లేదు — టెక్స్ట్ మోడ్ ఉపయోగించండి.',
    transcriptLabel: 'ట్రాన్స్‌క్రైబ్ చేసిన పాఠ్యం (పంపే ముందు పరిశీలించి సవరించండి)',
    transcriptPlaceholder: 'మీరు మాట్లాడిన పదాలు ఇక్కడ కనిపిస్తాయి — లేదా నేరుగా టైప్ చేయండి...',
    textPlaceholder: 'తెలుగు, ఇంగ్లీష్ లేదా మిశ్రమ భాషలో టైప్ చేయండి...',
    clear: 'క్లియర్',
    confirmSend: 'నిర్ధారించి పంపండి',
    send: 'పంపండి',
    listen: 'వినండి',
    stop: 'ఆపండి',
    youLabel: 'మీరు',
    youVoiceLabel: 'మీరు (వాయిస్)',
    thinking: 'మిత్రా మీ సందేశాన్ని అర్థం చేసుకుని అధికారిక నియమాలను తనిఖీ చేస్తోంది...',
    whyAsked: 'మిత్రా ఇది ఎందుకు అడిగింది:',
    confirmCardTitle: 'సేవ్ చేసే ముందు సేకరించిన వివరాలను నిర్ధారించండి',
    confirmCardDesc:
      'మిత్రా ఇంకా మీ వ్యాపార ప్రొఫైల్‌ను అప్‌డేట్ చేయలేదు. క్రింది వివరాలను పరిశీలించి సేవ్ చేయడానికి నిర్ధారించండి.',
    confirmSaveBtn: 'నిర్ధారించి ప్రొఫైల్‌లో సేవ్ చేయండి',
    savingBtn: 'సేవ్ చేస్తోంది…',
    dismissBtn: 'తిరస్కరించండి',
    dismissingBtn: 'తిరస్కరిస్తోంది…',
    confirmedSaved: 'నిర్ధారించి సేవ్ చేయబడింది:',
    dismissedNote: 'తిరస్కరించబడింది — వ్యాపార ప్రొఫైల్ మారలేదు',
    sourcesLabel: 'ఆధారాలు:',
    preferredLanguage: 'ఇష్టమైన భాష',
    liveProgress: 'ప్రొఫైల్ పురోగతి',
    pendingConfirmNotice: 'నిర్ధారణ పెండింగ్‌లో ఉంది: ప్రొఫైల్ అప్‌డేట్ చేయడానికి మిత్రా కార్డ్‌ను సమీక్షించండి.',
    stillNeeded: 'ఇంకా అవసరం',
    allCollected: 'అన్ని ప్రధాన ప్రొఫైల్ వివరాలు సేకరించబడ్డాయి!',
    reviewFieldsBtn: 'వివరాలను సమీక్షించి నిర్ధారించండి',
    tryExamples: 'ఉదాహరణ ఇన్‌పుట్‌లను ప్రయత్నించండి',
    privacyRule: 'గోప్యతా నియమం: నిజమైన Aadhaar, PAN లేదా OTP నంబర్లను మిత్రాతో పంచుకోకండి.',
    genericError: 'మిత్రా AIని సంప్రదించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    selectPlaceholder: 'ఎంచుకోండి…',
    notSpecified: 'పేర్కొనబడలేదు',
    yes: 'అవును',
    no: 'కాదు',
    ttsNoVoiceHint: 'ఈ పరికరంలో తెలుగు వాయిస్ లేదు — బ్రౌజర్ ఫాల్‌బ్యాక్ ఉపయోగించబడుతుంది.',
    micDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి అనుమతించండి లేదా టెక్స్ట్ వాడండి.',
    micNoSpeech: 'ఏ స్వరం వినిపించలేదు. దయచేసి మైక్ దగ్గర స్పష్టంగా మాట్లాడండి.',
    micUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ రికగ్నిషన్ సపోర్ట్ లేదు. టెక్స్ట్ మోడ్‌కు మారండి.',
  },
  bn: {
    subtitlePrefix: 'উদয়ম নিবন্ধন',
    voiceMode: 'ভয়েস',
    textMode: 'টেক্সট',
    startSpeaking: 'কথা বলা শুরু করুন',
    listeningStop: 'শুনছি… থামান',
    listeningLangLabel: 'শোনার ভাষা',
    micUnavailable: 'এই ব্রাউজারে মাইক নেই — টেক্সট মোড ব্যবহার করুন।',
    transcriptLabel: 'লিখিত পাঠ্য (মিত্রাকে পাঠানোর আগে যাচাই ও সম্পাদনা করুন)',
    transcriptPlaceholder: 'আপনার বলা কথা এখানে দেখা যাবে — বা সরাসরি মিশ্র ভাষায় লিখুন...',
    textPlaceholder: 'বাংলা, ইংরেজি বা মিশ্র ভাষায় লিখুন...',
    clear: 'মুছুন',
    confirmSend: 'নিশ্চিত করে পাঠান',
    send: 'পাঠান',
    listen: 'শুনুন',
    stop: 'থামান',
    youLabel: 'আপনি',
    youVoiceLabel: 'আপনি (ভয়েস)',
    thinking: 'মিত্রা আপনার বার্তা বুঝছে এবং সরকারি নিয়ম যাচাই করছে...',
    whyAsked: 'মিত্রা কেন এটি জিজ্ঞাসা করেছে:',
    confirmCardTitle: 'সংরক্ষণ করার আগে সংগৃহীত তথ্য নিশ্চিত করুন',
    confirmCardDesc:
      'মিত্রা এখনো আপনার ব্যবসার প্রোফাইল আপডেট করেনি। নিচের তথ্য যাচাই বা সম্পাদনা করে সংরক্ষণের জন্য নিশ্চিত করুন।',
    confirmSaveBtn: 'নিশ্চিত করে প্রোফাইলে সংরক্ষণ করুন',
    savingBtn: 'সংরক্ষণ হচ্ছে…',
    dismissBtn: 'বাতিল করুন',
    dismissingBtn: 'বাতিল হচ্ছে…',
    confirmedSaved: 'নিশ্চিত ও সংরক্ষিত:',
    dismissedNote: 'বাতিল করা হয়েছে — প্রোফাইল অপরিবর্তিত',
    sourcesLabel: 'উৎস:',
    preferredLanguage: 'পছন্দের ভাষা',
    liveProgress: 'প্রোফাইল অগ্রগতি',
    pendingConfirmNotice: 'নিশ্চিতকরণ বাকি: প্রোফাইল আপডেট করতে মিত্রার কার্ড পর্যালোচনা করুন।',
    stillNeeded: 'এখনো প্রয়োজন',
    allCollected: 'সব মূল প্রোফাইল তথ্য সংগৃহীত হয়েছে!',
    reviewFieldsBtn: 'তথ্য পর্যালোচনা ও নিশ্চিত করুন',
    tryExamples: 'উদাহরণ ইনপুট চেষ্টা করুন',
    privacyRule: 'গোপনীয়তা নিয়ম: মিত্রাকে কখনোই আসল Aadhaar, PAN বা OTP নম্বর দেবেন না।',
    genericError: 'মিত্রা AI-এর সাথে সংযোগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    selectPlaceholder: 'নির্বাচন করুন…',
    notSpecified: 'উল্লেখ নেই',
    yes: 'হ্যাঁ',
    no: 'না',
    ttsNoVoiceHint: 'এই ডিভাইসে বাংলা ভয়েস পাওয়া যায়নি — ব্রাউজার ফলব্যাক ব্যবহৃত হবে।',
    micDenied: 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। অনুমতি দিন অথবা টেক্সট ব্যবহার করুন।',
    micNoSpeech: 'কোনো কথা শোনা যায়নি। মাইকের কাছে স্পষ্টভাবে বলুন।',
    micUnsupported: 'এই ব্রাউজারে ভয়েস রিকগনিশন সমর্থিত নয়। টেক্সট মোডে যান।',
  },
  kn: {
    subtitlePrefix: 'ಉದ್ಯಮ್ ನೋಂದಣಿ',
    voiceMode: 'ಧ್ವನಿ',
    textMode: 'ಪಠ್ಯ',
    startSpeaking: 'ಮಾತನಾಡಲು ಪ್ರಾರಂಭಿಸಿ',
    listeningStop: 'ಕೇಳುತ್ತಿದೆ… ನಿಲ್ಲಿಸಿ',
    listeningLangLabel: 'ಕೇಳುವ ಭಾಷೆ',
    micUnavailable: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಮೈಕ್ ಲಭ್ಯವಿಲ್ಲ — ಪಠ್ಯ ಮೋಡ್ ಬಳಸಿ.',
    transcriptLabel: 'ಲಿಖಿತ ಪಠ್ಯ (ಮಿತ್ರಾಗೆ ಕಳುಹಿಸುವ ಮೊದಲು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ತಿದ್ದುಪಡಿ ಮಾಡಿ)',
    transcriptPlaceholder: 'ನೀವು ಮಾತನಾಡಿದ ಪದಗಳು ಇಲ್ಲಿ ಕಾಣಿಸುತ್ತವೆ — ಅಥವಾ ನೇರವಾಗಿ ಟೈಪ್ ಮಾಡಿ...',
    textPlaceholder: 'ಕನ್ನಡ, ಇಂಗ್ಲಿಷ್ ಅಥವಾ ಮಿಶ್ರ ಭಾಷೆಯಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...',
    clear: 'ತೆರವುಗೊಳಿಸಿ',
    confirmSend: 'ದೃಢೀಕರಿಸಿ ಕಳುಹಿಸಿ',
    send: 'ಕಳುಹಿಸಿ',
    listen: 'ಕೇಳಿ',
    stop: 'ನಿಲ್ಲಿಸಿ',
    youLabel: 'ನೀವು',
    youVoiceLabel: 'ನೀವು (ಧ್ವನಿ)',
    thinking: 'ಮಿತ್ರಾ ನಿಮ್ಮ ಸಂದೇಶವನ್ನು ಅರ್ಥಮಾಡಿಕೊಂಡು ಅಧಿಕೃತ ನಿಯಮಗಳನ್ನು ಪರಿಶೀಲಿಸುತ್ತಿದೆ...',
    whyAsked: 'ಮಿತ್ರಾ ಇದನ್ನು ಏಕೆ ಕೇಳಿದೆ:',
    confirmCardTitle: 'ಉಳಿಸುವ ಮೊದಲು ಹೊರತೆಗೆದ ವಿವರಗಳನ್ನು ದೃಢೀಕರಿಸಿ',
    confirmCardDesc:
      'ಮಿತ್ರಾ ಇನ್ನೂ ನಿಮ್ಮ ವ್ಯಾಪಾರ ಪ್ರೊಫೈಲ್ ಅನ್ನು ನವೀಕರಿಸಿಲ್ಲ. ಕೆಳಗಿನ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಉಳಿಸಲು ದೃಢೀಕರಿಸಿ.',
    confirmSaveBtn: 'ದೃಢೀಕರಿಸಿ ಪ್ರೊಫೈಲ್‌ನಲ್ಲಿ ಉಳಿಸಿ',
    savingBtn: 'ಉಳಿಸಲಾಗುತ್ತಿದೆ…',
    dismissBtn: 'ತಿರಸ್ಕರಿಸಿ',
    dismissingBtn: 'ತಿರಸ್ಕರಿಸಲಾಗುತ್ತಿದೆ…',
    confirmedSaved: 'ದೃಢೀಕರಿಸಿ ಉಳಿಸಲಾಗಿದೆ:',
    dismissedNote: 'ತಿರಸ್ಕರಿಸಲಾಗಿದೆ — ವ್ಯಾಪಾರ ಪ್ರೊಫೈಲ್ ಬದಲಾಗಿಲ್ಲ',
    sourcesLabel: 'ಮೂಲಗಳು:',
    preferredLanguage: 'ಆದ್ಯತೆಯ ಭಾಷೆ',
    liveProgress: 'ಪ್ರೊಫೈಲ್ ಪ್ರಗತಿ',
    pendingConfirmNotice: 'ದೃಢೀಕರಣ ಬಾಕಿಯಿದೆ: ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲು ಮಿತ್ರಾ ಕಾರ್ಡ್ ಪರಿಶೀಲಿಸಿ.',
    stillNeeded: 'ಇನ್ನೂ ಅಗತ್ಯವಿದೆ',
    allCollected: 'ಎಲ್ಲಾ ಪ್ರಮುಖ ಪ್ರೊಫೈಲ್ ವಿವರಗಳನ್ನು ಸಂಗ್ರಹಿಸಲಾಗಿದೆ!',
    reviewFieldsBtn: 'ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತು ದೃಢೀಕರಿಸಿ',
    tryExamples: 'ಉದಾಹರಣೆ ಇನ್‌ಪುಟ್ ಪ್ರಯತ್ನಿಸಿ',
    privacyRule: 'ಗೌಪ್ಯತೆ ನಿಯಮ: ನಿಜವಾದ Aadhaar, PAN ಅಥವಾ OTP ಸಂಖ್ಯೆಗಳನ್ನು ಮಿತ್ರಾಗೆ ನೀಡಬೇಡಿ.',
    genericError: 'ಮಿತ್ರಾ AI ಅನ್ನು ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    selectPlaceholder: 'ಆಯ್ಕೆಮಾಡಿ…',
    notSpecified: 'ಸೂಚಿಸಲಾಗಿಲ್ಲ',
    yes: 'ಹೌದು',
    no: 'ಇಲ್ಲ',
    ttsNoVoiceHint: 'ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ — ಬ್ರೌಸರ್ ಫಾಲ್‌ಬ್ಯಾಕ್ ಬಳಸಲಾಗುತ್ತದೆ.',
    micDenied: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ಅನುಮತಿ ನೀಡಿ ಅಥವಾ ಪಠ್ಯ ಬಳಸಿ.',
    micNoSpeech: 'ಯಾವುದೇ ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ ಹತ್ತಿರ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.',
    micUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ. ಪಠ್ಯ ಮೋಡ್ ಬಳಸಿ.',
  },
};

export function getMitraCopy(lang: SupportedLanguage): MitraUiCopy {
  return MITRA_UI_COPY[lang] || MITRA_UI_COPY.en;
}

const LANGUAGE_LABELS: Record<SupportedLanguage, string> = {
  en: 'English',
  hi: 'हिन्दी (Hindi)',
  mr: 'मराठी (mr-IN)',
  gu: 'ગુજરાતી (Gujarati)',
  ta: 'தமிழ் (Tamil)',
  te: 'తెలుగు (Telugu)',
  bn: 'বাংলা (Bengali)',
  kn: 'ಕನ್ನಡ (Kannada)',
};

export const MITRA_ERROR_COPY: Record<SupportedLanguage, LocalizedErrorCatalog> = {
  en: {
    nativeVoiceUnavailable:
      'No genuine {lang} speech voice is installed on this browser/device. English speech is not substituted to avoid mispronunciation — you can still read the reply normally.',
    ttsUnsupported: 'Speech playback is not supported in this browser.',
    ttsPlaybackError: 'Unable to play speech in this browser. Please try again.',
    micStopped: 'Voice recognition stopped ({code}).',
    serverError: 'An unexpected server error occurred. Please try again.',
    networkError: 'Unable to connect to the server. Please check your connection and try again.',
    requestFailed: 'Request failed. Please try again.',
    missingGeminiKey:
      'AI assistant is not configured on the server yet. Add GEMINI_API_KEY in Settings > Secrets to enable live replies and OCR.',
    geminiAuthError:
      'AI authentication failed on the server. Please verify GEMINI_API_KEY permissions in Settings > Secrets.',
    geminiRateLimit: 'AI service rate limit or quota reached. Please wait briefly and try again.',
    emptyAiResponse: 'The AI service returned an empty response. Please try again.',
    ocrFailed: 'Document OCR extraction failed. Please try again or review the file manually.',
    ocrEmpty: 'OCR could not extract readable text from this file. Please upload a clearer PDF, JPG, or PNG.',
    ocrInvalidDocument: 'The uploaded document appears empty, corrupted, or unreadable. Please upload a valid PDF, JPG, or PNG.',
    ocrSaveWarning: 'File saved securely, but AI extraction could not run right now. You can retry OCR or enter details manually.',
    invalidInvestment: 'Investment must be a valid non-negative number in Crores.',
    invalidTurnover: 'Annual turnover must be a valid non-negative number in Crores.',
    profileSaveFailed: 'Failed to save business profile. Please check your entries and try again.',
    profileResetFailed: 'Failed to reset the business profile. Please try again.',
    invalidThresholds: 'Invalid threshold values. Please verify Micro, Small, and Medium limits are valid non-negative numbers.',
    invalidProfileUpdate: 'Some profile fields are invalid. Please review your entries and try again.',
    fileRequired: 'Please select a PDF, JPG, or PNG file to upload.',
    fileTypeUnsupported: 'Only PDF, JPG, and PNG files are supported.',
    fileTooLarge: 'Maximum file size is 5 MB.',
    consentRequired: 'Please confirm explicit consent before uploading and processing documents.',
    invalidDocCategory: 'Please select a valid document category.',
    uploadFailed: 'File upload failed. Please try again.',
    correctionsSaveFailed: 'Could not save document corrections. Please try again.',
    deleteFailed: 'Could not delete the document. Please try again.',
    docNotFound: 'Document not found.',
    docSyntheticNoFile: 'This is a synthetic demo document record with no binary attachment.',
    docFileUnavailable: 'This file is no longer available on disk.',
    messageNotFound: 'Assistant message not found.',
    extractionNotPending: 'This extracted detail card is no longer pending confirmation.',
    noValidFields: 'No valid fields to save. Edit a value or dismiss the card.',
    ruleNotFound: 'Regulatory rule not found.',
    explainFailed: 'Could not generate a plain-language explanation. Please try again.',
    thresholdsUpdateFailed: 'Unable to update rule thresholds. Please try again.',
    applyFiguresFailed: 'Unable to apply updated business figures. Please try again.',
    questionRequired: 'Please enter a question.',
    knowledgeQueryFailed: 'Unable to query official sources right now. Please try again.',
    knowledgeAddFailed: 'Could not add the official source. Please check the URL and fields.',
    knowledgeDeleteFailed: 'Could not remove the official source.',
    knowledgeInvalidPayload: 'Invalid source details. Please verify title, valid URL, and excerpt.',
    escalationNotFound: 'Escalation case not found.',
    escalationCreateFailed: 'Could not create the escalation note. Please try again.',
    escalationStatusFailed: 'Could not update the escalation status.',
    invalidStatus: 'Invalid escalation status.',
    scenarioLoadFailed: 'Failed to load demo scenario. Please try again.',
    scenariosLoadFailed: 'Could not load demo scenarios.',
    scenarioNotFound: 'Demo scenario not found.',
    pdfFailed: 'PDF report generation failed. Please try again.',
    apiNotFound: 'Requested endpoint was not found.',
    appPreviewFailed: 'Unable to load the mock application preview.',
    resetFailed: 'Demo reset failed. Please try again.',
    invalidDocReference: 'Invalid document reference.',
    workspaceLoadFailed: 'Unable to connect to the VyaparMitra AI workspace.',
  },
  hi: {
    nativeVoiceUnavailable:
      'इस डिवाइस या ब्राउज़र में {lang} आवाज़ उपलब्ध नहीं है। गलत उच्चारण से बचने के लिए अंग्रेज़ी आवाज़ का उपयोग नहीं किया जाता — आप उत्तर सामान्य रूप से पढ़ सकते हैं।',
    ttsUnsupported: 'इस ब्राउज़र में आवाज़ वाचन समर्थित नहीं है।',
    ttsPlaybackError: 'इस ब्राउज़र में आवाज़ नहीं चल सकी। कृपया पुनः प्रयास करें।',
    micStopped: 'आवाज़ पहचान रुक गई ({code})।',
    serverError: 'सर्वर में अनपेक्षित त्रुटि हुई। कृपया पुनः प्रयास करें।',
    networkError: 'सर्वर से संपर्क नहीं हो सका। कृपया अपना कनेक्शन जाँचें और पुनः प्रयास करें।',
    requestFailed: 'अनुरोध विफल रहा। कृपया पुनः प्रयास करें।',
    missingGeminiKey:
      'सर्वर पर AI सेवा अभी कॉन्फ़िगर नहीं है। लाइव उत्तर और OCR के लिए Settings > Secrets में GEMINI_API_KEY जोड़ें।',
    geminiAuthError:
      'सर्वर पर AI प्रमाणीकरण विफल रहा। कृपया Settings > Secrets में GEMINI_API_KEY की अनुमतियाँ जाँचें।',
    geminiRateLimit: 'AI सेवा की सीमा पूरी हो गई है। कृपया थोड़ी देर बाद पुनः प्रयास करें।',
    emptyAiResponse: 'AI सेवा से खाली उत्तर मिला। कृपया पुनः प्रयास करें।',
    ocrFailed: 'दस्तावेज़ OCR विश्लेषण विफल रहा। कृपया पुनः प्रयास करें या फ़ाइल स्वयं जाँचें।',
    ocrEmpty: 'इस फ़ाइल से पठनीय पाठ नहीं निकाला जा सका। कृपया साफ़ PDF, JPG या PNG अपलोड करें।',
    ocrInvalidDocument: 'अपलोड किया गया दस्तावेज़ खाली, क्षतिग्रस्त या अपठनीय है। कृपया मान्य PDF, JPG या PNG अपलोड करें।',
    ocrSaveWarning: 'फ़ाइल सुरक्षित रूप से सहेजी गई है, लेकिन अभी AI विश्लेषण नहीं हो सका। आप OCR पुनः चला सकते हैं या विवरण स्वयं भर सकते हैं।',
    invalidInvestment: 'निवेश करोड़ में एक मान्य गैर-ऋणात्मक संख्या होनी चाहिए।',
    invalidTurnover: 'वार्षिक टर्नओवर करोड़ में एक मान्य गैर-ऋणात्मक संख्या होनी चाहिए।',
    profileSaveFailed: 'व्यवसाय प्रोफ़ाइल सहेजी नहीं जा सकी। कृपया विवरण जाँचकर पुनः प्रयास करें।',
    profileResetFailed: 'व्यवसाय प्रोफ़ाइल रीसेट नहीं हो सकी। कृपया पुनः प्रयास करें।',
    invalidThresholds: 'अमान्य सीमा मान। कृपया जाँचें कि Micro, Small और Medium सीमाएँ मान्य गैर-ऋणात्मक संख्याएँ हैं।',
    invalidProfileUpdate: 'कुछ प्रोफ़ाइल फ़ील्ड अमान्य हैं। कृपया विवरण जाँचकर पुनः प्रयास करें।',
    fileRequired: 'कृपया अपलोड करने के लिए PDF, JPG या PNG फ़ाइल चुनें।',
    fileTypeUnsupported: 'केवल PDF, JPG और PNG फ़ाइलें समर्थित हैं।',
    fileTooLarge: 'अधिकतम फ़ाइल आकार 5 MB है।',
    consentRequired: 'दस्तावेज़ अपलोड और प्रोसेस करने से पहले कृपया स्पष्ट सहमति की पुष्टि करें।',
    invalidDocCategory: 'कृपया एक मान्य दस्तावेज़ श्रेणी चुनें।',
    uploadFailed: 'फ़ाइल अपलोड विफल रहा। कृपया पुनः प्रयास करें।',
    correctionsSaveFailed: 'दस्तावेज़ सुधार सहेजे नहीं जा सके। कृपया पुनः प्रयास करें।',
    deleteFailed: 'दस्तावेज़ हटाया नहीं जा सका। कृपया पुनः प्रयास करें।',
    docNotFound: 'दस्तावेज़ नहीं मिला।',
    docSyntheticNoFile: 'यह एक सिंथेटिक डेमो रिकॉर्ड है; इसमें वास्तविक फ़ाइल संलग्न नहीं है।',
    docFileUnavailable: 'यह फ़ाइल अब डिस्क पर उपलब्ध नहीं है।',
    messageNotFound: 'सहायक संदेश नहीं मिला।',
    extractionNotPending: 'यह निकाला गया विवरण कार्ड अब पुष्टि के लिए लंबित नहीं है।',
    noValidFields: 'सहेजने के लिए कोई मान्य फ़ील्ड नहीं है। कोई मान बदलें या कार्ड रद्द करें।',
    ruleNotFound: 'नियामक नियम नहीं मिला।',
    explainFailed: 'सरल भाषा में व्याख्या तैयार नहीं हो सकी। कृपया पुनः प्रयास करें।',
    thresholdsUpdateFailed: 'नियम सीमाएँ अपडेट नहीं हो सकीं। कृपया पुनः प्रयास करें।',
    applyFiguresFailed: 'अपडेट किए गए व्यवसाय आँकड़े लागू नहीं हो सके। कृपया पुनः प्रयास करें।',
    questionRequired: 'कृपया एक प्रश्न लिखें।',
    knowledgeQueryFailed: 'अभी आधिकारिक स्रोतों से उत्तर प्राप्त नहीं हो सका। कृपया पुनः प्रयास करें।',
    knowledgeAddFailed: 'आधिकारिक स्रोत जोड़ा नहीं जा सका। कृपया URL और विवरण जाँचें।',
    knowledgeDeleteFailed: 'आधिकारिक स्रोत हटाया नहीं जा सका।',
    knowledgeInvalidPayload: 'अमान्य स्रोत विवरण। कृपया शीर्षक, मान्य URL और अंश जाँचें।',
    escalationNotFound: 'एस्केलेशन केस नहीं मिला।',
    escalationCreateFailed: 'एस्केलेशन नोट बनाया नहीं जा सका। कृपया पुनः प्रयास करें।',
    escalationStatusFailed: 'एस्केलेशन स्थिति अपडेट नहीं हो सकी।',
    invalidStatus: 'अमान्य एस्केलेशन स्थिति।',
    scenarioLoadFailed: 'डेमो परिदृश्य लोड नहीं हो सका। कृपया पुनः प्रयास करें।',
    scenariosLoadFailed: 'डेमो परिदृश्य सूची लोड नहीं हो सकी।',
    scenarioNotFound: 'डेमो परिदृश्य नहीं मिला।',
    pdfFailed: 'PDF रिपोर्ट तैयार नहीं हो सकी। कृपया पुनः प्रयास करें।',
    apiNotFound: 'अनुरोधित सेवा उपलब्ध नहीं है।',
    appPreviewFailed: 'मॉक आवेदन पूर्वावलोकन लोड नहीं हो सका।',
    resetFailed: 'डेमो रीसेट विफल रहा। कृपया पुनः प्रयास करें।',
    invalidDocReference: 'अमान्य दस्तावेज़ संदर्भ।',
    workspaceLoadFailed: 'VyaparMitra AI कार्यक्षेत्र से संपर्क नहीं हो सका।',
  },
  mr: {
    nativeVoiceUnavailable:
      'या डिव्हाइसवर किंवा ब्राउझरमध्ये मराठी आवाज (mr-IN) उपलब्ध नाही. इंग्रजी आवाज चुकीचे उच्चार टाळण्यासाठी वापरला जात नाही — तुम्ही मित्राचे मराठी उत्तर नेहमीप्रमाणे वाचू शकता.',
    ttsUnsupported: 'या ब्राउझरमध्ये आवाज वाचन समर्थित नाही. तुम्ही उत्तर नेहमीप्रमाणे वाचू शकता.',
    ttsPlaybackError: 'मराठी आवाज प्ले करताना त्रुटी आली. कृपया पुन्हा प्रयत्न करा.',
    micStopped: 'आवाज ओळख थांबली ({code}).',
    serverError: 'सर्व्हरमध्ये अनपेक्षित त्रुटी आली. कृपया पुन्हा प्रयत्न करा.',
    networkError: 'सर्व्हरशी संपर्क होऊ शकला नाही. कृपया तुमचे कनेक्शन तपासा आणि पुन्हा प्रयत्न करा.',
    requestFailed: 'विनंती अयशस्वी झाली. कृपया पुन्हा प्रयत्न करा.',
    missingGeminiKey:
      'सर्व्हरवर AI सेवा अद्याप कॉन्फिगर केलेली नाही. थेट उत्तरे आणि OCR साठी Settings > Secrets मध्ये GEMINI_API_KEY जोडा.',
    geminiAuthError:
      'सर्व्हरवर AI प्रमाणीकरण अयशस्वी झाले. कृपया Settings > Secrets मध्ये GEMINI_API_KEY च्या परवानग्या तपासा.',
    geminiRateLimit: 'AI सेवेची मर्यादा गाठली गेली आहे. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
    emptyAiResponse: 'AI सेवेकडून रिकामे उत्तर आले. कृपया पुन्हा प्रयत्न करा.',
    ocrFailed: 'कागदपत्र OCR प्रक्रिया अयशस्वी झाली. कृपया पुन्हा प्रयत्न करा किंवा फाइल स्वतः तपासा.',
    ocrEmpty: 'या फाइलमधून वाचता येण्याजोगा मजकूर मिळाला नाही. कृपया स्पष्ट PDF, JPG किंवा PNG अपलोड करा.',
    ocrInvalidDocument: 'अपलोड केलेले कागदपत्र रिकामे, खराब किंवा वाचता न येण्याजोगे आहे. कृपया वैध PDF, JPG किंवा PNG अपलोड करा.',
    ocrSaveWarning: 'फाइल सुरक्षितपणे जतन झाली आहे, परंतु सध्या AI विश्लेषण होऊ शकले नाही. तुम्ही OCR पुन्हा चालवू शकता किंवा तपशील स्वतः भरू शकता.',
    invalidInvestment: 'गुंतवणूक कोटींमध्ये वैध ऋण नसलेली संख्या असावी.',
    invalidTurnover: 'वार्षिक उलाढाल कोटींमध्ये वैध ऋण नसलेली संख्या असावी.',
    profileSaveFailed: 'व्यवसाय प्रोफाइल जतन करता आले नाही. कृपया तपशील तपासून पुन्हा प्रयत्न करा.',
    profileResetFailed: 'व्यवसाय प्रोफाइल रीसेट करता आले नाही. कृपया पुन्हा प्रयत्न करा.',
    invalidThresholds: 'अवैध मर्यादा मूल्ये. कृपया Micro, Small आणि Medium मर्यादा वैध ऋण नसलेल्या संख्या असल्याचे तपासा.',
    invalidProfileUpdate: 'काही प्रोफाइल माहिती अवैध आहे. कृपया तपशील तपासून पुन्हा प्रयत्न करा.',
    fileRequired: 'कृपया अपलोड करण्यासाठी PDF, JPG किंवा PNG फाइल निवडा.',
    fileTypeUnsupported: 'फक्त PDF, JPG आणि PNG फाइल्स समर्थित आहेत.',
    fileTooLarge: 'कमाल फाइल आकार 5 MB आहे.',
    consentRequired: 'कागदपत्रे अपलोड आणि प्रक्रिया करण्यापूर्वी कृपया स्पष्ट संमती द्या.',
    invalidDocCategory: 'कृपया वैध कागदपत्र श्रेणी निवडा.',
    uploadFailed: 'फाइल अपलोड अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.',
    correctionsSaveFailed: 'कागदपत्रातील दुरुस्त्या जतन करता आल्या नाहीत. कृपया पुन्हा प्रयत्न करा.',
    deleteFailed: 'कागदपत्र हटवता आले नाही. कृपया पुन्हा प्रयत्न करा.',
    docNotFound: 'कागदपत्र सापडले नाही.',
    docSyntheticNoFile: 'ही सिंथेटिक डेमो नोंद आहे; यामध्ये खरी फाइल जोडलेली नाही.',
    docFileUnavailable: 'ही फाइल आता डिस्कवर उपलब्ध नाही.',
    messageNotFound: 'सहाय्यक संदेश सापडला नाही.',
    extractionNotPending: 'हे काढलेले तपशील कार्ड आता पुष्टीसाठी प्रलंबित नाही.',
    noValidFields: 'जतन करण्यासाठी वैध फील्ड नाहीत. एखादे मूल्य बदला किंवा कार्ड रद्द करा.',
    ruleNotFound: 'नियामक नियम सापडला नाही.',
    explainFailed: 'सोप्या भाषेत स्पष्टीकरण तयार करता आले नाही. कृपया पुन्हा प्रयत्न करा.',
    thresholdsUpdateFailed: 'नियमांच्या मर्यादा अपडेट करता आल्या नाहीत. कृपया पुन्हा प्रयत्न करा.',
    applyFiguresFailed: 'अपडेट केलेली व्यवसाय आकडेवारी लागू करता आली नाही. कृपया पुन्हा प्रयत्न करा.',
    questionRequired: 'कृपया प्रश्न लिहा.',
    knowledgeQueryFailed: 'सध्या अधिकृत स्रोतांमधून माहिती मिळवता आली नाही. कृपया पुन्हा प्रयत्न करा.',
    knowledgeAddFailed: 'अधिकृत स्रोत जोडता आला नाही. कृपया URL आणि तपशील तपासा.',
    knowledgeDeleteFailed: 'अधिकृत स्रोत काढता आला नाही.',
    knowledgeInvalidPayload: 'अवैध स्रोत तपशील. कृपया शीर्षक, वैध URL आणि उतारा तपासा.',
    escalationNotFound: 'एस्केलेशन प्रकरण सापडले नाही.',
    escalationCreateFailed: 'एस्केलेशन नोंद तयार करता आली नाही. कृपया पुन्हा प्रयत्न करा.',
    escalationStatusFailed: 'एस्केलेशन स्थिती अपडेट करता आली नाही.',
    invalidStatus: 'अवैध एस्केलेशन स्थिती.',
    scenarioLoadFailed: 'डेमो परिस्थिती लोड करता आली नाही. कृपया पुन्हा प्रयत्न करा.',
    scenariosLoadFailed: 'डेमो परिस्थिती यादी लोड करता आली नाही.',
    scenarioNotFound: 'डेमो परिस्थिती सापडली नाही.',
    pdfFailed: 'PDF अहवाल तयार करता आला नाही. कृपया पुन्हा प्रयत्न करा.',
    apiNotFound: 'मागितलेली सेवा सापडली नाही.',
    appPreviewFailed: 'मॉक अर्जाचे पूर्वावलोकन लोड करता आले नाही.',
    resetFailed: 'डेमो रीसेट अयशस्वी झाले. कृपया पुन्हा प्रयत्न करा.',
    invalidDocReference: 'अवैध कागदपत्र संदर्भ.',
    workspaceLoadFailed: 'VyaparMitra AI कार्यक्षेत्राशी संपर्क होऊ शकला नाही.',
  },
  gu: {
    nativeVoiceUnavailable:
      'આ ઉપકરણ અથવા બ્રાઉઝરમાં {lang} અવાજ ઉપલબ્ધ નથી. ખોટા ઉચ્ચાર ટાળવા માટે અંગ્રેજી અવાજ વપરાતો નથી — તમે જવાબ સામાન્ય રીતે વાંચી શકો છો.',
    ttsUnsupported: 'આ બ્રાઉઝરમાં અવાજ વાંચન સમર્થિત નથી.',
    ttsPlaybackError: 'આ બ્રાઉઝરમાં અવાજ ચલાવી શકાયો નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    micStopped: 'અવાજ ઓળખ અટકી ગઈ ({code}).',
    serverError: 'સર્વરમાં અનપેક્ષિત ભૂલ આવી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    networkError: 'સર્વર સાથે સંપર્ક થઈ શક્યો નથી. કૃપા કરીને કનેક્શન તપાસો અને ફરી પ્રયાસ કરો.',
    requestFailed: 'વિનંતી નિષ્ફળ ગઈ. કૃપા કરીને ફરી પ્રયાસ કરો.',
    missingGeminiKey:
      'સર્વર પર AI સેવા હજી ગોઠવેલી નથી. લાઇવ જવાબો અને OCR માટે Settings > Secrets માં GEMINI_API_KEY ઉમેરો.',
    geminiAuthError:
      'સર્વર પર AI પ્રમાણીકરણ નિષ્ફળ ગયું. કૃપા કરીને Settings > Secrets માં GEMINI_API_KEY પરવાનગીઓ ચકાસો.',
    geminiRateLimit: 'AI સેવાની મર્યાદા પૂર્ણ થઈ ગઈ છે. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.',
    emptyAiResponse: 'AI સેવા તરફથી ખાલી જવાબ મળ્યો. કૃપા કરીને ફરી પ્રયાસ કરો.',
    ocrFailed: 'દસ્તાવેજ OCR પ્રક્રિયા નિષ્ફળ ગઈ. કૃપા કરીને ફરી પ્રયાસ કરો અથવા ફાઇલ જાતે તપાસો.',
    ocrEmpty: 'આ ફાઇલમાંથી વાંચી શકાય તેવું લખાણ મળી શક્યું નથી. કૃપા કરીને સ્પષ્ટ PDF, JPG અથવા PNG અપલોડ કરો.',
    ocrInvalidDocument: 'અપલોડ કરેલો દસ્તાવેજ ખાલી, ક્ષતિગ્રસ્ત અથવા વાંચી ન શકાય તેવો છે. કૃપા કરીને માન્ય PDF, JPG અથવા PNG અપલોડ કરો.',
    ocrSaveWarning: 'ફાઇલ સુરક્ષિત રીતે સાચવવામાં આવી છે, પરંતુ અત્યારે AI વિશ્લેષણ ચાલી શક્યું નથી. તમે OCR ફરી ચલાવી શકો છો અથવા વિગતો જાતે ભરી શકો છો.',
    invalidInvestment: 'રોકાણ કરોડમાં માન્ય બિન-ઋણ સંખ્યા હોવી જોઈએ.',
    invalidTurnover: 'વાર્ષિક ટર્નઓવર કરોડમાં માન્ય બિન-ઋણ સંખ્યા હોવી જોઈએ.',
    profileSaveFailed: 'વ્યવસાય પ્રોફાઇલ સાચવી શકાઈ નથી. કૃપા કરીને વિગતો તપાસીને ફરી પ્રયાસ કરો.',
    profileResetFailed: 'વ્યવસાય પ્રોફાઇલ રીસેટ થઈ શકી નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    invalidThresholds: 'અમાન્ય મર્યાદા મૂલ્યો. કૃપા કરીને Micro, Small અને Medium મર્યાદાઓ માન્ય બિન-ઋણ સંખ્યાઓ છે તેની ખાતરી કરો.',
    invalidProfileUpdate: 'કેટલીક પ્રોફાઇલ વિગતો અમાન્ય છે. કૃપા કરીને વિગતો તપાસીને ફરી પ્રયાસ કરો.',
    fileRequired: 'કૃપા કરીને અપલોડ કરવા માટે PDF, JPG અથવા PNG ફાઇલ પસંદ કરો.',
    fileTypeUnsupported: 'ફક્ત PDF, JPG અને PNG ફાઇલો સમર્થિત છે.',
    fileTooLarge: 'મહત્તમ ફાઇલ કદ 5 MB છે.',
    consentRequired: 'દસ્તાવેજો અપલોડ અને પ્રોસેસ કરતા પહેલાં કૃપા કરીને સ્પષ્ટ સંમતિ આપો.',
    invalidDocCategory: 'કૃપા કરીને માન્ય દસ્તાવેજ શ્રેણી પસંદ કરો.',
    uploadFailed: 'ફાઇલ અપલોડ નિષ્ફળ ગયું. કૃપા કરીને ફરી પ્રયાસ કરો.',
    correctionsSaveFailed: 'દસ્તાવેજ સુધારા સાચવી શકાયા નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    deleteFailed: 'દસ્તાવેજ કાઢી શકાયો નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    docNotFound: 'દસ્તાવેજ મળ્યો નથી.',
    docSyntheticNoFile: 'આ સિન્થેટિક ડેમો નોંધ છે; તેમાં કોઈ વાસ્તવિક ફાઇલ જોડેલી નથી.',
    docFileUnavailable: 'આ ફાઇલ હવે ડિસ્ક પર ઉપલબ્ધ નથી.',
    messageNotFound: 'સહાયક સંદેશ મળ્યો નથી.',
    extractionNotPending: 'આ કાઢેલું વિગત કાર્ડ હવે પુષ્ટિ માટે બાકી નથી.',
    noValidFields: 'સાચવવા માટે કોઈ માન્ય વિગતો નથી. મૂલ્ય બદલો અથવા કાર્ડ રદ કરો.',
    ruleNotFound: 'નિયામક નિયમ મળ્યો નથી.',
    explainFailed: 'સરળ ભાષામાં સમજૂતી તૈયાર થઈ શકી નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    thresholdsUpdateFailed: 'નિયમ મર્યાદાઓ અપડેટ થઈ શકી નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    applyFiguresFailed: 'અપડેટ કરેલા વ્યવસાય આંકડા લાગુ થઈ શક્યા નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    questionRequired: 'કૃપા કરીને પ્રશ્ન લખો.',
    knowledgeQueryFailed: 'અત્યારે સત્તાવાર સ્રોતોમાંથી માહિતી મળી શકી નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    knowledgeAddFailed: 'સત્તાવાર સ્રોત ઉમેરી શકાયો નથી. કૃપા કરીને URL અને વિગતો તપાસો.',
    knowledgeDeleteFailed: 'સત્તાવાર સ્રોત દૂર કરી શકાયો નથી.',
    knowledgeInvalidPayload: 'અમાન્ય સ્રોત વિગતો. કૃપા કરીને શીર્ષક, માન્ય URL અને ઉતારો તપાસો.',
    escalationNotFound: 'એસ્કેલેશન કેસ મળ્યો નથી.',
    escalationCreateFailed: 'એસ્કેલેશન નોંધ બનાવી શકાઈ નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    escalationStatusFailed: 'એસ્કેલેશન સ્થિતિ અપડેટ થઈ શકી નથી.',
    invalidStatus: 'અમાન્ય એસ્કેલેશન સ્થિતિ.',
    scenarioLoadFailed: 'ડેમો પરિદૃશ્ય લોડ થઈ શક્યું નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    scenariosLoadFailed: 'ડેમો પરિદૃશ્યોની યાદી લોડ થઈ શકી નથી.',
    scenarioNotFound: 'ડેમો પરિદૃશ્ય મળ્યું નથી.',
    pdfFailed: 'PDF અહેવાલ તૈયાર થઈ શક્યો નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
    apiNotFound: 'માંગેલી સેવા મળી નથી.',
    appPreviewFailed: 'મોક અરજી પૂર્વાવલોકન લોડ થઈ શક્યું નથી.',
    resetFailed: 'ડેમો રીસેટ નિષ્ફળ ગયું. કૃપા કરીને ફરી પ્રયાસ કરો.',
    invalidDocReference: 'અમાન્ય દસ્તાવેજ સંદર્ભ.',
    workspaceLoadFailed: 'VyaparMitra AI કાર્યક્ષેત્ર સાથે સંપર્ક થઈ શક્યો નથી.',
  },
  ta: {
    nativeVoiceUnavailable:
      'இந்தச் சாதனம் அல்லது உலாவியில் {lang} குரல் இல்லை. தவறான உச்சரிப்பைத் தவிர்க்க ஆங்கிலக் குரல் பயன்படுத்தப்படவில்லை — பதிலை வழக்கம்போல் படிக்கலாம்.',
    ttsUnsupported: 'இந்த உலாவியில் குரல் வாசிப்பு ஆதரிக்கப்படவில்லை.',
    ttsPlaybackError: 'இந்த உலாவியில் குரலை இயக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    micStopped: 'குரல் அறிதல் நிறுத்தப்பட்டது ({code}).',
    serverError: 'சேவையகத்தில் எதிர்பாராத பிழை ஏற்பட்டது. மீண்டும் முயற்சிக்கவும்.',
    networkError: 'சேவையகத்தைத் தொடர்பு கொள்ள முடியவில்லை. இணைப்பைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    requestFailed: 'கோரிக்கை தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.',
    missingGeminiKey:
      'சேவையகத்தில் AI சேவை இன்னும் அமைக்கப்படவில்லை. நேரடிப் பதில்களுக்கும் OCR-க்கும் Settings > Secrets இல் GEMINI_API_KEY சேர்க்கவும்.',
    geminiAuthError:
      'சேவையகத்தில் AI அங்கீகாரம் தோல்வியடைந்தது. Settings > Secrets இல் GEMINI_API_KEY அனுமதிகளைச் சரிபார்க்கவும்.',
    geminiRateLimit: 'AI சேவை வரம்பு எட்டப்பட்டது. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
    emptyAiResponse: 'AI சேவையிலிருந்து காலியான பதில் கிடைத்தது. மீண்டும் முயற்சிக்கவும்.',
    ocrFailed: 'ஆவண OCR செயலாக்கம் தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும் அல்லது கோப்பைத் தனிப்பட்ட முறையில் சரிபார்க்கவும்.',
    ocrEmpty: 'இந்தக் கோப்பிலிருந்து படிக்கக்கூடிய உரையைப் பெற முடியவில்லை. தெளிவான PDF, JPG அல்லது PNG பதிவேற்றவும்.',
    ocrInvalidDocument: 'பதிவேற்றிய ஆவணம் காலியாகவோ சேதமடைந்ததாகவோ படிக்க முடியாததாகவோ உள்ளது. செல்லுபடியாகும் PDF, JPG அல்லது PNG பதிவேற்றவும்.',
    ocrSaveWarning: 'கோப்பு பாதுகாப்பாகச் சேமிக்கப்பட்டது, ஆனால் இப்போது AI பகுப்பாய்வு இயங்கவில்லை. OCR-ஐ மீண்டும் முயற்சிக்கலாம் அல்லது விவரங்களை நீங்களே உள்ளிடலாம்.',
    invalidInvestment: 'முதலீடு கோடியில் செல்லுபடியாகும் எதிர்மறையற்ற எண்ணாக இருக்க வேண்டும்.',
    invalidTurnover: 'ஆண்டு விற்றுமுதல் கோடியில் செல்லுபடியாகும் எதிர்மறையற்ற எண்ணாக இருக்க வேண்டும்.',
    profileSaveFailed: 'வணிக சுயவிவரத்தைச் சேமிக்க முடியவில்லை. விவரங்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    profileResetFailed: 'வணிக சுயவிவரத்தை மீட்டமைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    invalidThresholds: 'தவறான வரம்பு மதிப்புகள். Micro, Small, Medium வரம்புகள் செல்லுபடியாகும் எதிர்மறையற்ற எண்களாக உள்ளதா எனச் சரிபார்க்கவும்.',
    invalidProfileUpdate: 'சில சுயவிவர விவரங்கள் தவறாக உள்ளன. சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    fileRequired: 'பதிவேற்ற PDF, JPG அல்லது PNG கோப்பைத் தேர்ந்தெடுக்கவும்.',
    fileTypeUnsupported: 'PDF, JPG மற்றும் PNG கோப்புகள் மட்டுமே ஆதரிக்கப்படுகின்றன.',
    fileTooLarge: 'அதிகபட்ச கோப்பு அளவு 5 MB.',
    consentRequired: 'ஆவணங்களைப் பதிவேற்றிச் செயலாக்குவதற்கு முன் தெளிவான ஒப்புதலை உறுதிசெய்யவும்.',
    invalidDocCategory: 'செல்லுபடியாகும் ஆவண வகையைத் தேர்ந்தெடுக்கவும்.',
    uploadFailed: 'கோப்பு பதிவேற்றம் தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.',
    correctionsSaveFailed: 'ஆவணத் திருத்தங்களைச் சேமிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    deleteFailed: 'ஆவணத்தை நீக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    docNotFound: 'ஆவணம் கிடைக்கவில்லை.',
    docSyntheticNoFile: 'இது மாதிரி டெமோ பதிவு; இதில் உண்மையான கோப்பு இணைக்கப்படவில்லை.',
    docFileUnavailable: 'இந்தக் கோப்பு இனி வட்டில் இல்லை.',
    messageNotFound: 'உதவியாளர் செய்தி கிடைக்கவில்லை.',
    extractionNotPending: 'இந்தப் பிரித்தெடுத்த விவர அட்டை இனி உறுதிப்படுத்தலுக்கு நிலுவையில் இல்லை.',
    noValidFields: 'சேமிக்க செல்லுபடியாகும் புலங்கள் இல்லை. மதிப்பைத் திருத்தவும் அல்லது அட்டையை நிராகரிக்கவும்.',
    ruleNotFound: 'ஒழுங்குமுறை விதி கிடைக்கவில்லை.',
    explainFailed: 'எளிய மொழி விளக்கத்தை உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    thresholdsUpdateFailed: 'விதி வரம்புகளைப் புதுப்பிக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    applyFiguresFailed: 'புதுப்பிக்கப்பட்ட வணிக எண்களைப் பயன்படுத்த முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    questionRequired: 'தயவுசெய்து ஒரு கேள்வியை உள்ளிடவும்.',
    knowledgeQueryFailed: 'அதிகாரப்பூர்வ ஆதாரங்களில் இருந்து இப்போது பதில் பெற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    knowledgeAddFailed: 'அதிகாரப்பூர்வ ஆதாரத்தைச் சேர்க்க முடியவில்லை. URL மற்றும் விவரங்களைச் சரிபார்க்கவும்.',
    knowledgeDeleteFailed: 'அதிகாரப்பூர்வ ஆதாரத்தை நீக்க முடியவில்லை.',
    knowledgeInvalidPayload: 'தவறான ஆதார விவரங்கள். தலைப்பு, சரியான URL மற்றும் குறிப்பைச் சரிபார்க்கவும்.',
    escalationNotFound: 'மேல்முறையீட்டு வழக்கு கிடைக்கவில்லை.',
    escalationCreateFailed: 'மேல்முறையீட்டுக் குறிப்பை உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    escalationStatusFailed: 'மேல்முறையீட்டு நிலையைப் புதுப்பிக்க முடியவில்லை.',
    invalidStatus: 'தவறான மேல்முறையீட்டு நிலை.',
    scenarioLoadFailed: 'டெமோ சூழலை ஏற்ற முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    scenariosLoadFailed: 'டெமோ சூழல் பட்டியலை ஏற்ற முடியவில்லை.',
    scenarioNotFound: 'டெமோ சூழல் கிடைக்கவில்லை.',
    pdfFailed: 'PDF அறிக்கையை உருவாக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.',
    apiNotFound: 'கோரப்பட்ட சேவை கிடைக்கவில்லை.',
    appPreviewFailed: 'மாதிரி விண்ணப்ப முன்னோட்டத்தை ஏற்ற முடியவில்லை.',
    resetFailed: 'டெமோ மீட்டமைப்பு தோல்வியடைந்தது. மீண்டும் முயற்சிக்கவும்.',
    invalidDocReference: 'தவறான ஆவணக் குறிப்பு.',
    workspaceLoadFailed: 'VyaparMitra AI பணியிடத்துடன் இணைக்க முடியவில்லை.',
  },
  te: {
    nativeVoiceUnavailable:
      'ఈ పరికరం లేదా బ్రౌజర్‌లో {lang} వాయిస్ అందుబాటులో లేదు. తప్పు ఉచ్చారణను నివారించడానికి ఇంగ్లీష్ వాయిస్ ఉపయోగించబడదు — మీరు సమాధానాన్ని సాధారణంగా చదవవచ్చు.',
    ttsUnsupported: 'ఈ బ్రౌజర్‌లో వాయిస్ రీడింగ్ సపోర్ట్ లేదు.',
    ttsPlaybackError: 'ఈ బ్రౌజర్‌లో వాయిస్ ప్లే చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    micStopped: 'వాయిస్ రికగ్నిషన్ ఆగిపోయింది ({code}).',
    serverError: 'సర్వర్‌లో ఊహించని లోపం జరిగింది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    networkError: 'సర్వర్‌ను సంప్రదించలేకపోయాము. మీ కనెక్షన్ తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    requestFailed: 'అభ్యర్థన విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    missingGeminiKey:
      'సర్వర్‌లో AI సేవ ఇంకా కాన్ఫిగర్ చేయబడలేదు. లైవ్ సమాధానాలు మరియు OCR కోసం Settings > Secrets లో GEMINI_API_KEY జోడించండి.',
    geminiAuthError:
      'సర్వర్‌లో AI ప్రామాణీకరణ విఫలమైంది. Settings > Secrets లో GEMINI_API_KEY అనుమతులను తనిఖీ చేయండి.',
    geminiRateLimit: 'AI సేవ పరిమితి పూర్తయింది. దయచేసి కొద్దిసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.',
    emptyAiResponse: 'AI సేవ నుండి ఖాళీ సమాధానం వచ్చింది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    ocrFailed: 'పత్రం OCR ప్రక్రియ విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి లేదా ఫైల్‌ను స్వయంగా పరిశీలించండి.',
    ocrEmpty: 'ఈ ఫైల్ నుండి చదవదగిన పాఠ్యం పొందలేకపోయాము. స్పష్టమైన PDF, JPG లేదా PNG అప్‌లోడ్ చేయండి.',
    ocrInvalidDocument: 'అప్‌లోడ్ చేసిన పత్రం ఖాళీగా, దెబ్బతిని లేదా చదవలేని విధంగా ఉంది. చెల్లుబాటు అయ్యే PDF, JPG లేదా PNG అప్‌లోడ్ చేయండి.',
    ocrSaveWarning: 'ఫైల్ సురక్షితంగా సేవ్ చేయబడింది, కానీ ప్రస్తుతం AI విశ్లేషణ రన్ కాలేదు. మీరు OCR మళ్లీ ప్రయత్నించవచ్చు లేదా వివరాలను స్వయంగా నమోదు చేయవచ్చు.',
    invalidInvestment: 'పెట్టుబడి కోట్లలో చెల్లుబాటు అయ్యే రుణేతర సంఖ్యగా ఉండాలి.',
    invalidTurnover: 'వార్షిక టర్నోవర్ కోట్లలో చెల్లుబాటు అయ్యే రుణేతర సంఖ్యగా ఉండాలి.',
    profileSaveFailed: 'వ్యాపార ప్రొఫైల్ సేవ్ చేయలేకపోయాము. వివరాలను తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    profileResetFailed: 'వ్యాపార ప్రొఫైల్ రీసెట్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    invalidThresholds: 'చెల్లని పరిమితి విలువలు. Micro, Small, Medium పరిమితులు చెల్లుబాటు అయ్యే రుణేతర సంఖ్యలుగా ఉన్నాయో లేదో తనిఖీ చేయండి.',
    invalidProfileUpdate: 'కొన్ని ప్రొఫైల్ వివరాలు చెల్లవు. దయచేసి తనిఖీ చేసి మళ్లీ ప్రయత్నించండి.',
    fileRequired: 'అప్‌లోడ్ చేయడానికి దయచేసి PDF, JPG లేదా PNG ఫైల్ ఎంచుకోండి.',
    fileTypeUnsupported: 'PDF, JPG మరియు PNG ఫైల్‌లకు మాత్రమే మద్దతు ఉంది.',
    fileTooLarge: 'గరిష్ట ఫైల్ పరిమాణం 5 MB.',
    consentRequired: 'పత్రాలను అప్‌లోడ్ చేసి ప్రాసెస్ చేసే ముందు దయచేసి స్పష్టమైన సమ్మతి ఇవ్వండి.',
    invalidDocCategory: 'దయచేసి చెల్లుబాటు అయ్యే పత్ర వర్గాన్ని ఎంచుకోండి.',
    uploadFailed: 'ఫైల్ అప్‌లోడ్ విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    correctionsSaveFailed: 'పత్రం సవరణలను సేవ్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    deleteFailed: 'పత్రాన్ని తొలగించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    docNotFound: 'పత్రం కనుగొనబడలేదు.',
    docSyntheticNoFile: 'ఇది నమూనా డెమో రికార్డ్; దీనికి అసలు ఫైల్ జతచేయబడలేదు.',
    docFileUnavailable: 'ఈ ఫైల్ ఇకపై డిస్క్‌లో అందుబాటులో లేదు.',
    messageNotFound: 'సహాయక సందేశం కనుగొనబడలేదు.',
    extractionNotPending: 'ఈ సేకరించిన వివరాల కార్డ్ ఇకపై నిర్ధారణకు పెండింగ్‌లో లేదు.',
    noValidFields: 'సేవ్ చేయడానికి చెల్లుబాటు అయ్యే ఫీల్డ్‌లు లేవు. విలువను మార్చండి లేదా కార్డ్‌ను తిరస్కరించండి.',
    ruleNotFound: 'నియంత్రణ నియమం కనుగొనబడలేదు.',
    explainFailed: 'సాధారణ భాషలో వివరణను రూపొందించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    thresholdsUpdateFailed: 'నియమ పరిమితులను అప్‌డేట్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    applyFiguresFailed: 'అప్‌డేట్ చేసిన వ్యాపార గణాంకాలను వర్తింపజేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    questionRequired: 'దయచేసి ఒక ప్రశ్నను నమోదు చేయండి.',
    knowledgeQueryFailed: 'ప్రస్తుతం అధికారిక ఆధారాల నుండి సమాధానం పొందలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    knowledgeAddFailed: 'అధికారిక ఆధారాన్ని జోడించలేకపోయాము. URL మరియు వివరాలను తనిఖీ చేయండి.',
    knowledgeDeleteFailed: 'అధికారిక ఆధారాన్ని తొలగించలేకపోయాము.',
    knowledgeInvalidPayload: 'చెల్లని ఆధార వివరాలు. శీర్షిక, చెల్లుబాటు అయ్యే URL మరియు సారాంశాన్ని తనిఖీ చేయండి.',
    escalationNotFound: 'ఎస్కలేషన్ కేసు కనుగొనబడలేదు.',
    escalationCreateFailed: 'ఎస్కలేషన్ నోట్ సృష్టించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    escalationStatusFailed: 'ఎస్కలేషన్ స్థితిని అప్‌డేట్ చేయలేకపోయాము.',
    invalidStatus: 'చెల్లని ఎస్కలేషన్ స్థితి.',
    scenarioLoadFailed: 'డెమో దృశ్యాన్ని లోడ్ చేయలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    scenariosLoadFailed: 'డెమో దృశ్యాల జాబితాను లోడ్ చేయలేకపోయాము.',
    scenarioNotFound: 'డెమో దృశ్యం కనుగొనబడలేదు.',
    pdfFailed: 'PDF నివేదికను రూపొందించలేకపోయాము. దయచేసి మళ్లీ ప్రయత్నించండి.',
    apiNotFound: 'అభ్యర్థించిన సేవ కనుగొనబడలేదు.',
    appPreviewFailed: 'మాక్ దరఖాస్తు ప్రివ్యూను లోడ్ చేయలేకపోయాము.',
    resetFailed: 'డెమో రీసెట్ విఫలమైంది. దయచేసి మళ్లీ ప్రయత్నించండి.',
    invalidDocReference: 'చెల్లని పత్ర సూచన.',
    workspaceLoadFailed: 'VyaparMitra AI వర్క్‌స్పేస్‌తో కనెక్ట్ కాలేకపోయాము.',
  },
  bn: {
    nativeVoiceUnavailable:
      'এই ডিভাইস বা ব্রাউজারে {lang} ভয়েস উপলব্ধ নেই। ভুল উচ্চারণ এড়াতে ইংরেজি ভয়েস ব্যবহার করা হয় না — আপনি উত্তরটি স্বাভাবিকভাবে পড়তে পারবেন।',
    ttsUnsupported: 'এই ব্রাউজারে ভয়েস প্লেব্যাক সমর্থিত নয়।',
    ttsPlaybackError: 'এই ব্রাউজারে ভয়েস চালানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    micStopped: 'ভয়েস শনাক্তকরণ বন্ধ হয়েছে ({code})।',
    serverError: 'সার্ভারে অপ্রত্যাশিত ত্রুটি হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    networkError: 'সার্ভারের সাথে সংযোগ করা যায়নি। আপনার সংযোগ যাচাই করে আবার চেষ্টা করুন।',
    requestFailed: 'অনুরোধ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    missingGeminiKey:
      'সার্ভারে AI সেবা এখনো কনফিগার করা হয়নি। লাইভ উত্তর ও OCR-এর জন্য Settings > Secrets-এ GEMINI_API_KEY যোগ করুন।',
    geminiAuthError:
      'সার্ভারে AI প্রমাণীকরণ ব্যর্থ হয়েছে। Settings > Secrets-এ GEMINI_API_KEY অনুমতি যাচাই করুন।',
    geminiRateLimit: 'AI সেবার সীমা পূর্ণ হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।',
    emptyAiResponse: 'AI সেবা থেকে খালি উত্তর পাওয়া গেছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    ocrFailed: 'নথি OCR বিশ্লেষণ ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন বা ফাইলটি নিজে যাচাই করুন।',
    ocrEmpty: 'এই ফাইল থেকে পাঠযোগ্য লেখা সংগ্রহ করা যায়নি। অনুগ্রহ করে স্পষ্ট PDF, JPG বা PNG আপলোড করুন।',
    ocrInvalidDocument: 'আপলোড করা নথিটি খালি, ক্ষতিগ্রস্ত বা অপাঠ্য। অনুগ্রহ করে বৈধ PDF, JPG বা PNG আপলোড করুন।',
    ocrSaveWarning: 'ফাইলটি নিরাপদে সংরক্ষিত হয়েছে, কিন্তু এই মুহূর্তে AI বিশ্লেষণ চালানো যায়নি। আপনি OCR আবার চেষ্টা করতে পারেন বা তথ্য নিজে লিখতে পারেন।',
    invalidInvestment: 'বিনিয়োগ কোটিতে একটি বৈধ অ-ঋণাত্মক সংখ্যা হতে হবে।',
    invalidTurnover: 'বার্ষিক টার্নওভার কোটিতে একটি বৈধ অ-ঋণাত্মক সংখ্যা হতে হবে।',
    profileSaveFailed: 'ব্যবসার প্রোফাইল সংরক্ষণ করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।',
    profileResetFailed: 'ব্যবসার প্রোফাইল রিসেট করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    invalidThresholds: 'অবৈধ সীমা মান। Micro, Small ও Medium সীমাগুলি বৈধ অ-ঋণাত্মক সংখ্যা কি না যাচাই করুন।',
    invalidProfileUpdate: 'কিছু প্রোফাইল তথ্য অবৈধ। অনুগ্রহ করে যাচাই করে আবার চেষ্টা করুন।',
    fileRequired: 'আপলোডের জন্য অনুগ্রহ করে একটি PDF, JPG বা PNG ফাইল নির্বাচন করুন।',
    fileTypeUnsupported: 'শুধুমাত্র PDF, JPG এবং PNG ফাইল সমর্থিত।',
    fileTooLarge: 'সর্বোচ্চ ফাইল আকার 5 MB।',
    consentRequired: 'নথি আপলোড ও প্রক্রিয়াকরণের আগে অনুগ্রহ করে স্পষ্ট সম্মতি নিশ্চিত করুন।',
    invalidDocCategory: 'অনুগ্রহ করে একটি বৈধ নথি বিভাগ নির্বাচন করুন।',
    uploadFailed: 'ফাইল আপলোড ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    correctionsSaveFailed: 'নথির সংশোধন সংরক্ষণ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    deleteFailed: 'নথিটি মুছে ফেলা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    docNotFound: 'নথিটি পাওয়া যায়নি।',
    docSyntheticNoFile: 'এটি একটি কৃত্রিম ডেমো রেকর্ড; এতে কোনো আসল ফাইল সংযুক্ত নেই।',
    docFileUnavailable: 'এই ফাইলটি আর ডিস্কে উপলব্ধ নেই।',
    messageNotFound: 'সহায়ক বার্তা পাওয়া যায়নি।',
    extractionNotPending: 'এই সংগৃহীত তথ্য কার্ডটি আর নিশ্চিতকরণের অপেক্ষায় নেই।',
    noValidFields: 'সংরক্ষণের জন্য কোনো বৈধ ক্ষেত্র নেই। মান পরিবর্তন করুন বা কার্ড বাতিল করুন।',
    ruleNotFound: 'নিয়ন্ত্রক নিয়ম পাওয়া যায়নি।',
    explainFailed: 'সহজ ভাষায় ব্যাখ্যা তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    thresholdsUpdateFailed: 'নিয়মের সীমা আপডেট করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    applyFiguresFailed: 'আপডেট করা ব্যবসার হিসাব প্রয়োগ করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    questionRequired: 'অনুগ্রহ করে একটি প্রশ্ন লিখুন।',
    knowledgeQueryFailed: 'এই মুহূর্তে সরকারি উৎস থেকে উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    knowledgeAddFailed: 'সরকারি উৎস যোগ করা যায়নি। URL ও বিবরণ যাচাই করুন।',
    knowledgeDeleteFailed: 'সরকারি উৎস সরানো যায়নি।',
    knowledgeInvalidPayload: 'অবৈধ উৎসের বিবরণ। শিরোনাম, বৈধ URL ও অংশ যাচাই করুন।',
    escalationNotFound: 'এস্কেলেশন কেস পাওয়া যায়নি।',
    escalationCreateFailed: 'এস্কেলেশন নোট তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    escalationStatusFailed: 'এস্কেলেশন স্থিতি আপডেট করা যায়নি।',
    invalidStatus: 'অবৈধ এস্কেলেশন স্থিতি।',
    scenarioLoadFailed: 'ডেমো দৃশ্যপট লোড করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    scenariosLoadFailed: 'ডেমো দৃশ্যপটের তালিকা লোড করা যায়নি।',
    scenarioNotFound: 'ডেমো দৃশ্যপট পাওয়া যায়নি।',
    pdfFailed: 'PDF প্রতিবেদন তৈরি করা যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
    apiNotFound: 'অনুরোধকৃত সেবা পাওয়া যায়নি।',
    appPreviewFailed: 'মক আবেদনের প্রিভিউ লোড করা যায়নি।',
    resetFailed: 'ডেমো রিসেট ব্যর্থ হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
    invalidDocReference: 'অবৈধ নথি সূত্র।',
    workspaceLoadFailed: 'VyaparMitra AI কর্মক্ষেত্রে সংযোগ করা যায়নি।',
  },
  kn: {
    nativeVoiceUnavailable:
      'ಈ ಸಾಧನ ಅಥವಾ ಬ್ರೌಸರ್‌ನಲ್ಲಿ {lang} ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ. ತಪ್ಪು ಉಚ್ಚಾರಣೆಯನ್ನು ತಪ್ಪಿಸಲು ಇಂಗ್ಲಿಷ್ ಧ್ವನಿಯನ್ನು ಬಳಸಲಾಗುವುದಿಲ್ಲ — ನೀವು ಉತ್ತರವನ್ನು ಸಾಮಾನ್ಯವಾಗಿ ಓದಬಹುದು.',
    ttsUnsupported: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಪ್ಲೇಬ್ಯಾಕ್ ಬೆಂಬಲಿತವಾಗಿಲ್ಲ.',
    ttsPlaybackError: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿಯನ್ನು ಪ್ಲೇ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    micStopped: 'ಧ್ವನಿ ಗುರುತಿಸುವಿಕೆ ನಿಂತಿದೆ ({code}).',
    serverError: 'ಸರ್ವರ್‌ನಲ್ಲಿ ಅನಿರೀಕ್ಷಿತ ದೋಷ ಸಂಭವಿಸಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    networkError: 'ಸರ್ವರ್ ಅನ್ನು ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸಂಪರ್ಕ ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    requestFailed: 'ವಿನಂತಿ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    missingGeminiKey:
      'ಸರ್ವರ್‌ನಲ್ಲಿ AI ಸೇವೆಯನ್ನು ಇನ್ನೂ ಕಾನ್ಫಿಗರ್ ಮಾಡಲಾಗಿಲ್ಲ. ಲೈವ್ ಉತ್ತರಗಳು ಮತ್ತು OCR ಗಾಗಿ Settings > Secrets ನಲ್ಲಿ GEMINI_API_KEY ಸೇರಿಸಿ.',
    geminiAuthError:
      'ಸರ್ವರ್‌ನಲ್ಲಿ AI ದೃಢೀಕರಣ ವಿಫಲವಾಗಿದೆ. Settings > Secrets ನಲ್ಲಿ GEMINI_API_KEY ಅನುಮತಿಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    geminiRateLimit: 'AI ಸೇವೆಯ ಮಿತಿ ತಲುಪಿದೆ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    emptyAiResponse: 'AI ಸೇವೆಯಿಂದ ಖಾಲಿ ಉತ್ತರ ಬಂದಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    ocrFailed: 'ದಾಖಲೆ OCR ಪ್ರಕ್ರಿಯೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಫೈಲ್ ಅನ್ನು ಸ್ವತಃ ಪರಿಶೀಲಿಸಿ.',
    ocrEmpty: 'ಈ ಫೈಲ್‌ನಿಂದ ಓದಬಹುದಾದ ಪಠ್ಯವನ್ನು ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟವಾದ PDF, JPG ಅಥವಾ PNG ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    ocrInvalidDocument: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಿದ ದಾಖಲೆ ಖಾಲಿಯಾಗಿದೆ, ಹಾನಿಗೊಳಗಾಗಿದೆ ಅಥವಾ ಓದಲು ಸಾಧ್ಯವಾಗದಂತಿದೆ. ಮಾನ್ಯವಾದ PDF, JPG ಅಥವಾ PNG ಅಪ್‌ಲೋಡ್ ಮಾಡಿ.',
    ocrSaveWarning: 'ಫೈಲ್ ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ, ಆದರೆ ಈಗ AI ವಿಶ್ಲೇಷಣೆ ನಡೆಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ನೀವು OCR ಅನ್ನು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಬಹುದು ಅಥವಾ ವಿವರಗಳನ್ನು ಸ್ವತಃ ನಮೂದಿಸಬಹುದು.',
    invalidInvestment: 'ಹೂಡಿಕೆ ಕೋಟಿಗಳಲ್ಲಿ ಮಾನ್ಯವಾದ ಋಣಾತ್ಮಕವಲ್ಲದ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.',
    invalidTurnover: 'ವಾರ್ಷಿಕ ವಹಿವಾಟು ಕೋಟಿಗಳಲ್ಲಿ ಮಾನ್ಯವಾದ ಋಣಾತ್ಮಕವಲ್ಲದ ಸಂಖ್ಯೆಯಾಗಿರಬೇಕು.',
    profileSaveFailed: 'ವ್ಯಾಪಾರ ಪ್ರೊಫೈಲ್ ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    profileResetFailed: 'ವ್ಯಾಪಾರ ಪ್ರೊಫೈಲ್ ಮರುಹೊಂದಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    invalidThresholds: 'ಅಮಾನ್ಯ ಮಿತಿ ಮೌಲ್ಯಗಳು. Micro, Small ಮತ್ತು Medium ಮಿತಿಗಳು ಮಾನ್ಯವಾದ ಋಣಾತ್ಮಕವಲ್ಲದ ಸಂಖ್ಯೆಗಳೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.',
    invalidProfileUpdate: 'ಕೆಲವು ಪ್ರೊಫೈಲ್ ವಿವರಗಳು ಅಮಾನ್ಯವಾಗಿವೆ. ದಯವಿಟ್ಟು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    fileRequired: 'ಅಪ್‌ಲೋಡ್ ಮಾಡಲು ದಯವಿಟ್ಟು PDF, JPG ಅಥವಾ PNG ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ.',
    fileTypeUnsupported: 'PDF, JPG ಮತ್ತು PNG ಫೈಲ್‌ಗಳನ್ನು ಮಾತ್ರ ಬೆಂಬಲಿಸಲಾಗುತ್ತದೆ.',
    fileTooLarge: 'ಗರಿಷ್ಠ ಫೈಲ್ ಗಾತ್ರ 5 MB.',
    consentRequired: 'ದಾಖಲೆಗಳನ್ನು ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಪ್ರಕ್ರಿಯೆಗೊಳಿಸುವ ಮೊದಲು ದಯವಿಟ್ಟು ಸ್ಪಷ್ಟ ಸಮ್ಮತಿ ನೀಡಿ.',
    invalidDocCategory: 'ದಯವಿಟ್ಟು ಮಾನ್ಯವಾದ ದಾಖಲೆ ವರ್ಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.',
    uploadFailed: 'ಫೈಲ್ ಅಪ್‌ಲೋಡ್ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    correctionsSaveFailed: 'ದಾಖಲೆ ತಿದ್ದುಪಡಿಗಳನ್ನು ಉಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    deleteFailed: 'ದಾಖಲೆಯನ್ನು ಅಳಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    docNotFound: 'ದಾಖಲೆ ಕಂಡುಬಂದಿಲ್ಲ.',
    docSyntheticNoFile: 'ಇದು ಮಾದರಿ ಡೆಮೊ ದಾಖಲೆ; ಇದರಲ್ಲಿ ಯಾವುದೇ ನೈಜ ಫೈಲ್ ಲಗತ್ತಿಸಿಲ್ಲ.',
    docFileUnavailable: 'ಈ ಫೈಲ್ ಇನ್ನು ಡಿಸ್ಕ್‌ನಲ್ಲಿ ಲಭ್ಯವಿಲ್ಲ.',
    messageNotFound: 'ಸಹಾಯಕ ಸಂದೇಶ ಕಂಡುಬಂದಿಲ್ಲ.',
    extractionNotPending: 'ಈ ಹೊರತೆಗೆದ ವಿವರ ಕಾರ್ಡ್ ಇನ್ನು ದೃಢೀಕರಣಕ್ಕೆ ಬಾಕಿ ಇಲ್ಲ.',
    noValidFields: 'ಉಳಿಸಲು ಮಾನ್ಯವಾದ ಕ್ಷೇತ್ರಗಳಿಲ್ಲ. ಮೌಲ್ಯವನ್ನು ಬದಲಾಯಿಸಿ ಅಥವಾ ಕಾರ್ಡ್ ತಿರಸ್ಕರಿಸಿ.',
    ruleNotFound: 'ನಿಯಂತ್ರಣ ನಿಯಮ ಕಂಡುಬಂದಿಲ್ಲ.',
    explainFailed: 'ಸರಳ ಭಾಷೆಯ ವಿವರಣೆ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    thresholdsUpdateFailed: 'ನಿಯಮ ಮಿತಿಗಳನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    applyFiguresFailed: 'ನವೀಕರಿಸಿದ ವ್ಯಾಪಾರ ಅಂಕಿಅಂಶಗಳನ್ನು ಅನ್ವಯಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    questionRequired: 'ದಯವಿಟ್ಟು ಪ್ರಶ್ನೆಯನ್ನು ನಮೂದಿಸಿ.',
    knowledgeQueryFailed: 'ಪ್ರಸ್ತುತ ಅಧಿಕೃತ ಮೂಲಗಳಿಂದ ಉತ್ತರ ಪಡೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    knowledgeAddFailed: 'ಅಧಿಕೃತ ಮೂಲವನ್ನು ಸೇರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. URL ಮತ್ತು ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    knowledgeDeleteFailed: 'ಅಧಿಕೃತ ಮೂಲವನ್ನು ತೆಗೆದುಹಾಕಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    knowledgeInvalidPayload: 'ಅಮಾನ್ಯ ಮೂಲ ವಿವರಗಳು. ಶೀರ್ಷಿಕೆ, ಮಾನ್ಯ URL ಮತ್ತು ಆಯ್ದ ಭಾಗವನ್ನು ಪರಿಶೀಲಿಸಿ.',
    escalationNotFound: 'ಎಸ್ಕಲೇಶನ್ ಪ್ರಕರಣ ಕಂಡುಬಂದಿಲ್ಲ.',
    escalationCreateFailed: 'ಎಸ್ಕಲೇಶನ್ ಟಿಪ್ಪಣಿಯನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    escalationStatusFailed: 'ಎಸ್ಕಲೇಶನ್ ಸ್ಥಿತಿಯನ್ನು ನವೀಕರಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    invalidStatus: 'ಅಮಾನ್ಯ ಎಸ್ಕಲೇಶನ್ ಸ್ಥಿತಿ.',
    scenarioLoadFailed: 'ಡೆಮೊ ಸನ್ನಿವೇಶವನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    scenariosLoadFailed: 'ಡೆಮೊ ಸನ್ನಿವೇಶಗಳ ಪಟ್ಟಿಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    scenarioNotFound: 'ಡೆಮೊ ಸನ್ನಿವೇಶ ಕಂಡುಬಂದಿಲ್ಲ.',
    pdfFailed: 'PDF ವರದಿ ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    apiNotFound: 'ವಿನಂತಿಸಿದ ಸೇವೆ ಕಂಡುಬಂದಿಲ್ಲ.',
    appPreviewFailed: 'ಮಾಕ್ ಅರ್ಜಿಯ ಪೂರ್ವವೀಕ್ಷಣೆಯನ್ನು ಲೋಡ್ ಮಾಡಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
    resetFailed: 'ಡೆಮೊ ಮರುಹೊಂದಿಸುವಿಕೆ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    invalidDocReference: 'ಅಮಾನ್ಯ ದಾಖಲೆ ಉಲ್ಲೇಖ.',
    workspaceLoadFailed: 'VyaparMitra AI ಕಾರ್ಯಸ್ಥಳಕ್ಕೆ ಸಂಪರ್ಕಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.',
  },
};

export function getMitraErrors(lang: SupportedLanguage): LocalizedErrorCatalog {
  return MITRA_ERROR_COPY[lang] || MITRA_ERROR_COPY.en;
}

export function formatNativeVoiceUnavailable(lang: SupportedLanguage): string {
  const err = getMitraErrors(lang);
  return err.nativeVoiceUnavailable.replace('{lang}', LANGUAGE_LABELS[lang] || lang);
}

const ERROR_CODE_TO_KEY: Record<string, keyof LocalizedErrorCatalog> = {
  MR_VOICE_NOT_AVAILABLE: 'nativeVoiceUnavailable',
  NATIVE_VOICE_NOT_AVAILABLE: 'nativeVoiceUnavailable',
  TTS_UNSUPPORTED: 'ttsUnsupported',
  TTS_PLAYBACK_ERROR: 'ttsPlaybackError',
  MISSING_GEMINI_KEY: 'missingGeminiKey',
  GEMINI_AUTH_ERROR: 'geminiAuthError',
  GEMINI_RATE_LIMIT: 'geminiRateLimit',
  EMPTY_AI_RESPONSE: 'emptyAiResponse',
  OCR_FAILED: 'ocrFailed',
  OCR_EMPTY: 'ocrEmpty',
  OCR_INVALID_DOCUMENT: 'ocrInvalidDocument',
  FILE_REQUIRED: 'fileRequired',
  INVALID_FILE_TYPE: 'fileTypeUnsupported',
  FILE_TOO_LARGE: 'fileTooLarge',
  CONSENT_REQUIRED: 'consentRequired',
  INVALID_DOC_CATEGORY: 'invalidDocCategory',
  UPLOAD_FAILED: 'uploadFailed',
  DOC_NOT_FOUND: 'docNotFound',
  DOC_SYNTHETIC_NO_FILE: 'docSyntheticNoFile',
  DOC_FILE_UNAVAILABLE: 'docFileUnavailable',
  INVALID_DOC_REFERENCE: 'invalidDocReference',
  INVALID_PROFILE_UPDATE: 'invalidProfileUpdate',
  INVALID_THRESHOLDS: 'invalidThresholds',
  RULE_NOT_FOUND: 'ruleNotFound',
  KNOWLEDGE_INVALID_PAYLOAD: 'knowledgeInvalidPayload',
  QUESTION_REQUIRED: 'questionRequired',
  MESSAGE_NOT_FOUND: 'messageNotFound',
  EXTRACTION_NOT_PENDING: 'extractionNotPending',
  NO_VALID_FIELDS: 'noValidFields',
  ESCALATION_NOT_FOUND: 'escalationNotFound',
  INVALID_STATUS: 'invalidStatus',
  SCENARIO_NOT_FOUND: 'scenarioNotFound',
  PDF_FAILED: 'pdfFailed',
  API_NOT_FOUND: 'apiNotFound',
  INTERNAL_SERVER_ERROR: 'serverError',
};

export function getLocalizedErrorByCode(
  code: string | undefined,
  lang: SupportedLanguage,
  fallbackKey: keyof LocalizedErrorCatalog = 'serverError'
): string {
  const catalog = getMitraErrors(lang);
  if (code === 'MR_VOICE_NOT_AVAILABLE' || code === 'NATIVE_VOICE_NOT_AVAILABLE') {
    return formatNativeVoiceUnavailable(lang);
  }
  const key = (code && ERROR_CODE_TO_KEY[code]) || fallbackKey;
  return catalog[key];
}

function inferCodeFromMessage(rawMessage: string): string | undefined {
  const m = rawMessage.toLowerCase();
  if (m.includes('gemini_api_key') && m.includes('not configured')) return 'MISSING_GEMINI_KEY';
  if (m.includes('api_key_invalid') || m.includes('permission_denied') || m.includes('invalid or lacks permission')) {
    return 'GEMINI_AUTH_ERROR';
  }
  if (m.includes('resource_exhausted') || m.includes('rate limit') || m.includes('quota')) {
    return 'GEMINI_RATE_LIMIT';
  }
  if (m.includes('empty ocr')) return 'OCR_EMPTY';
  if (m.includes('no pages') || m.includes('invalid_argument') || m.includes('unable to process input')) {
    return 'OCR_INVALID_DOCUMENT';
  }
  if (m.includes('file too large') || m.includes('5 mb')) return 'FILE_TOO_LARGE';
  if (m.includes('only pdf, jpg, and png') || m.includes('only pdf')) return 'INVALID_FILE_TYPE';
  if (m.includes('consent')) return 'CONSENT_REQUIRED';
  if (m.includes('failed to fetch') || m.includes('networkerror') || m.includes('load failed')) {
    return 'NETWORK_ERROR';
  }
  return undefined;
}

/**
 * Resolves any thrown Error or ApiError into a safe, localized user message in the active language.
 * Preserves technical error codes internally for debugging and never exposes raw backend stack traces.
 */
export function resolveLocalizedError(
  err: unknown,
  lang: SupportedLanguage,
  fallbackKey: keyof LocalizedErrorCatalog = 'serverError'
): string {
  const catalog = getMitraErrors(lang);
  const maybeErr = err as { code?: string; message?: string; status?: number } | null | undefined;
  const code = typeof maybeErr?.code === 'string' ? maybeErr.code : undefined;

  if (code) {
    if (code === 'MR_VOICE_NOT_AVAILABLE' || code === 'NATIVE_VOICE_NOT_AVAILABLE') {
      return formatNativeVoiceUnavailable(lang);
    }
    const mapped = ERROR_CODE_TO_KEY[code];
    if (mapped) return catalog[mapped];
  }

  const rawMsg = typeof maybeErr?.message === 'string' ? maybeErr.message : '';
  const inferred = rawMsg ? inferCodeFromMessage(rawMsg) : undefined;
  if (inferred === 'NETWORK_ERROR') return catalog.networkError;
  if (inferred && ERROR_CODE_TO_KEY[inferred]) return catalog[ERROR_CODE_TO_KEY[inferred]];

  // Never leak raw stack traces, SQL internals, or multi-line server dumps
  return catalog[fallbackKey];
}

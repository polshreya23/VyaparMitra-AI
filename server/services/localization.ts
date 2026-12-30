import type { SupportedLanguage } from '../types.ts';

export interface LanguageScriptMeta {
  code: SupportedLanguage;
  name: string;
  native: string;
  bcp47: string;
  scriptName: string;
  scriptRegex: RegExp | null;
  exampleUser: string;
  exampleReply: string;
  antiBleedNote: string;
}

export const LANGUAGE_SCRIPT_META: Record<SupportedLanguage, LanguageScriptMeta> = {
  en: {
    code: 'en',
    name: 'English',
    native: 'English',
    bcp47: 'en-IN',
    scriptName: 'Latin (English)',
    scriptRegex: null,
    exampleUser: 'My business name is Sahyadri Spices and I manufacture spices in Nashik.',
    exampleReply:
      'Great! Your business name is Sahyadri Spices in the Manufacturing sector. Please confirm the extracted details below so I can update your profile. What is your organization type (for example, Proprietorship or Partnership)?',
    antiBleedNote: 'Reply strictly in clear, simple English.',
  },
  hi: {
    code: 'hi',
    name: 'Hindi',
    native: 'हिन्दी',
    bcp47: 'hi-IN',
    scriptName: 'Devanagari (हिन्दी)',
    scriptRegex: /[\u0900-\u097F]/g,
    exampleUser: 'My business name is Sahyadri Spices and I want Udyam registration.',
    exampleReply:
      'बढ़िया! आपके व्यवसाय का नाम सह्याद्री स्पाइसेस है। कृपया नीचे दिए गए कार्ड में निकाली गई जानकारी की पुष्टि करें। क्या आपका व्यवसाय उत्पादन (Manufacturing) क्षेत्र में है या सेवा (Services) क्षेत्र में?',
    antiBleedNote:
      'Use ONLY natural everyday Hindi in Devanagari script. Do NOT use English conversational sentences, do NOT write Hindi in Roman script, and do NOT slip Marathi words like आहे, नाही, तुमच्या, तुम्हाला, नोंदणी, तपासून, किंवा, किंवा सांगाल.',
  },
  mr: {
    code: 'mr',
    name: 'Marathi',
    native: 'मराठी',
    bcp47: 'mr-IN',
    scriptName: 'Devanagari (मराठी)',
    scriptRegex: /[\u0900-\u097F]/g,
    exampleUser: 'My business name is Sahyadri Spices and I want Udyam registration.',
    exampleReply:
      'छान! तुमच्या व्यवसायाचे नाव सह्याद्री स्पाइसेस आहे. कृपया खालील कार्डमधून ही माहिती तपासून पुष्टी करा. तुमचा व्यवसाय उत्पादन क्षेत्रात आहे की सेवा क्षेत्रात?',
    antiBleedNote:
      'Use ONLY natural everyday Marathi in Devanagari script. Do NOT use English conversational sentences, do NOT write Marathi in Roman script, and do NOT slip Hindi words like हूँ, है, हैं, नहीं, आपके, आपको, पंजीकरण, जाँच, बताएं, or और.',
  },
  gu: {
    code: 'gu',
    name: 'Gujarati',
    native: 'ગુજરાતી',
    bcp47: 'gu-IN',
    scriptName: 'Gujarati (ગુજરાતી)',
    scriptRegex: /[\u0A80-\u0AFF]/g,
    exampleUser: 'My business name is Sahyadri Spices and I want Udyam registration.',
    exampleReply:
      'સરસ! તમારા વ્યવસાયનું નામ સહ્યાદ્રી સ્પાઈસીસ છે. કૃપા કરીને નીચેના કાર્ડમાં માહિતી ચકાસીને પુષ્ટિ કરો. તમારો વ્યવસાય ઉત્પાદન ક્ષેત્રમાં છે કે સેવા ક્ષેત્રમાં?',
    antiBleedNote:
      'Use ONLY natural everyday Gujarati in Gujarati script. Do NOT use English conversational sentences or Roman script.',
  },
  ta: {
    code: 'ta',
    name: 'Tamil',
    native: 'தமிழ்',
    bcp47: 'ta-IN',
    scriptName: 'Tamil (தமிழ்)',
    scriptRegex: /[\u0B80-\u0BFF]/g,
    exampleUser: 'My business name is Sahyadri Spices and I want Udyam registration.',
    exampleReply:
      'நன்று! உங்கள் வணிகத்தின் பெயர் சஹ்யாத்ரி ஸ்பைசஸ். கீழே உள்ள அட்டையில் தகவலைச் சரிபார்த்து உறுதிசெய்யவும். உங்கள் வணிகம் உற்பத்தித் துறையா அல்லது சேவைத் துறையா?',
    antiBleedNote:
      'Use ONLY natural everyday Tamil in Tamil script. Do NOT use English conversational sentences or Roman script.',
  },
  te: {
    code: 'te',
    name: 'Telugu',
    native: 'తెలుగు',
    bcp47: 'te-IN',
    scriptName: 'Telugu (తెలుగు)',
    scriptRegex: /[\u0C00-\u0C7F]/g,
    exampleUser: 'My business name is Sahyadri Spices and I want Udyam registration.',
    exampleReply:
      'బాగుంది! మీ వ్యాపారం పేరు సహ్యాద్రి స్పైసెస్. దయచేసి క్రింది కార్డ్‌లో వివరాలను పరిశీలించి నిర్ధారించండి. మీ వ్యాపారం తయారీ రంగంలో ఉందా లేదా సేవా రంగంలో ఉందా?',
    antiBleedNote:
      'Use ONLY natural everyday Telugu in Telugu script. Do NOT use English conversational sentences or Roman script.',
  },
  bn: {
    code: 'bn',
    name: 'Bengali',
    native: 'বাংলা',
    bcp47: 'bn-IN',
    scriptName: 'Bengali (বাংলা)',
    scriptRegex: /[\u0980-\u09FF]/g,
    exampleUser: 'My business name is Sahyadri Spices and I want Udyam registration.',
    exampleReply:
      'দারুণ! আপনার ব্যবসার নাম সহ্যাদ্রি স্পাইসেস। অনুগ্রহ করে নিচের কার্ডে তথ্যটি যাচাই করে নিশ্চিত করুন। আপনার ব্যবসা কি উৎপাদন খাতে নাকি সেবা খাতে?',
    antiBleedNote:
      'Use ONLY natural everyday Bengali in Bengali script. Do NOT use English conversational sentences or Roman script.',
  },
  kn: {
    code: 'kn',
    name: 'Kannada',
    native: 'ಕನ್ನಡ',
    bcp47: 'kn-IN',
    scriptName: 'Kannada (ಕನ್ನಡ)',
    scriptRegex: /[\u0C80-\u0CFF]/g,
    exampleUser: 'My business name is Sahyadri Spices and I want Udyam registration.',
    exampleReply:
      'ಉತ್ತಮ! ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಹೆಸರು ಸಹ್ಯಾದ್ರಿ ಸ್ಪೈಸಸ್. ದಯವಿಟ್ಟು ಕೆಳಗಿನ ಕಾರ್ಡ್‌ನಲ್ಲಿ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ ದೃಢೀಕರಿಸಿ. ನಿಮ್ಮ ವ್ಯಾಪಾರವು ಉತ್ಪಾದನಾ ಕ್ಷೇತ್ರದಲ್ಲಿದೆಯೇ ಅಥವಾ ಸೇವಾ ಕ್ಷೇತ್ರದಲ್ಲಿದೆಯೇ?',
    antiBleedNote:
      'Use ONLY natural everyday Kannada in Kannada script. Do NOT use English conversational sentences or Roman script.',
  },
};

export const INITIAL_GREETINGS: Record<SupportedLanguage, string> = {
  en: 'Namaste! I am Mitra. I will help you with the Udyam Registration process. First, could you please tell me the name of your business?',
  hi: 'नमस्ते! मैं मित्रा हूँ। मैं उद्यम पंजीकरण की प्रक्रिया में आपकी मदद करूँगा। सबसे पहले, क्या आप अपने व्यवसाय का नाम बता सकते हैं?',
  mr: 'नमस्कार! मी मित्रा आहे. मी तुम्हाला उद्यम नोंदणी प्रक्रियेत मदत करेन. सर्वप्रथम, मला तुमच्या व्यवसायाचे नाव सांगाल का?',
  gu: 'નમસ્તે! હું મિત્રા છું. હું તમને ઉદ્યમ નોંધણી પ્રક્રિયામાં મદદ કરીશ. સૌપ્રથમ, શું તમે મને તમારા વ્યવસાયનું નામ જણાવી શકો છો?',
  ta: 'வணக்கம்! நான் மித்ரா. உதயம் பதிவு செயல்முறையில் உங்களுக்கு உதவுவேன். முதலில், உங்கள் வணிகத்தின் பெயரைச் சொல்ல முடியுமா?',
  te: 'నమస్కారం! నేను మిత్రా. ఉద్యమ్ నమోదు ప్రక్రియలో మీకు సహాయం చేస్తాను. ముందుగా, మీ వ్యాపారం పేరు చెప్పగలరా?',
  bn: 'নমস্কার! আমি মিত্রা। উদয়ম নিবন্ধন প্রক্রিয়ায় আমি আপনাকে সাহায্য করব। প্রথমে, আপনি কি আপনার ব্যবসার নাম বলতে পারবেন?',
  kn: 'ನಮಸ್ಕಾರ! ನಾನು ಮಿತ್ರಾ. ಉದ್ಯಮ್ ನೋಂದಣಿ ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿ ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಮೊದಲು, ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಹೆಸರನ್ನು ಹೇಳಬಹುದೇ?',
};

export const CLEARED_GREETINGS: Record<SupportedLanguage, string> = {
  en: 'Conversation cleared. I am Mitra. How can I help with your Udyam Registration readiness today?',
  hi: 'बातचीत साफ़ कर दी गई है। मैं मित्रा हूँ। आज मैं आपकी उद्यम पंजीकरण तैयारी में कैसे मदद कर सकता हूँ?',
  mr: 'संभाषण साफ केले आहे. मी मित्रा आहे. आज मी तुम्हाला उद्यम नोंदणीच्या तयारीत कशी मदत करू शकतो?',
  gu: 'વાતચીત સાફ કરવામાં આવી છે. હું મિત્રા છું. આજે હું તમને ઉદ્યમ નોંધણીની તૈયારીમાં કેવી રીતે મદદ કરી શકું?',
  ta: 'உரையாடல் அழிக்கப்பட்டது. நான் மித்ரா. இன்று உங்கள் உதயம் பதிவுத் தயாரிப்பில் நான் எவ்வாறு உதவ முடியும்?',
  te: 'సంభాషణ క్లియర్ చేయబడింది. నేను మిత్రా. ఈరోజు మీ ఉద్యమ్ నమోదు సిద్ధతలో నేను ఎలా సహాయం చేయగలను?',
  bn: 'কথোপকথন মুছে ফেলা হয়েছে। আমি মিত্রা। আজ আপনার উদয়ম নিবন্ধন প্রস্তুতিতে আমি কীভাবে সাহায্য করতে পারি?',
  kn: 'ಸಂಭಾಷಣೆಯನ್ನು ತೆರವುಗೊಳಿಸಲಾಗಿದೆ. ನಾನು ಮಿತ್ರಾ. ಇಂದು ನಿಮ್ಮ ಉದ್ಯಮ್ ನೋಂದಣಿ ಸಿದ್ಧತೆಯಲ್ಲಿ ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಬಹುದು?',
};

export const RESET_GREETINGS: Record<SupportedLanguage, string> = {
  en: 'Workspace reset. Let us start fresh! First, what is the name of your business?',
  hi: 'कार्यक्षेत्र रीसेट हो गया है। चलिए नए सिरे से शुरू करते हैं! सबसे पहले, आपके व्यवसाय का नाम क्या है?',
  mr: 'कार्यक्षेत्र रीसेट केले आहे. चला नव्याने सुरुवात करूया! सर्वप्रथम, तुमच्या व्यवसायाचे नाव काय आहे?',
  gu: 'વર્કસ્પેસ રીસેટ થઈ ગયું છે. ચાલો નવેસરથી શરૂ કરીએ! સૌપ્રથમ, તમારા વ્યવસાયનું નામ શું છે?',
  ta: 'பணியிடம் மீட்டமைக்கப்பட்டது. புதிதாகத் தொடங்குவோம்! முதலில், உங்கள் வணிகத்தின் பெயர் என்ன?',
  te: 'వర్క్‌స్పేస్ రీసెట్ చేయబడింది. కొత్తగా ప్రారంభిద్దాం! ముందుగా, మీ వ్యాపారం పేరు ఏమిటి?',
  bn: 'ওয়ার্কস্পেস রিসেট হয়েছে। চলুন নতুন করে শুরু করি! প্রথমে, আপনার ব্যবসার নাম কী?',
  kn: 'ವರ್ಕ್‌ಸ್ಪೇಸ್ ಮರುಹೊಂದಿಸಲಾಗಿದೆ. ಹೊಸದಾಗಿ ಪ್ರಾರಂಭಿಸೋಣ! ಮೊದಲು, ನಿಮ್ಮ ವ್ಯಾಪಾರದ ಹೆಸರು ಏನು?',
};

export const PRIVACY_MASK_NOTICES: Record<SupportedLanguage, string> = {
  en: '(Note: For your privacy, I automatically masked a sensitive number from your message.)',
  hi: '(नोट: आपकी गोपनीयता के लिए, मैंने आपके संदेश में एक संवेदनशील संख्या को स्वतः छिपा दिया है।)',
  mr: '(टीप: तुमच्या गोपनीयतेसाठी, मी तुमच्या संदेशातील संवेदनशील क्रमांक आपोआप लपवला आहे.)',
  gu: '(નોંધ: તમારી ગોપનીયતા માટે, મેં તમારા સંદેશમાંથી સંવેદનશીલ નંબર આપમેળે છુપાવી દીધો છે.)',
  ta: '(குறிப்பு: உங்கள் தனியுரிமைக்காக, உங்கள் செய்தியிலிருந்த முக்கியமான எண்ணை தானாக மறைத்துவிட்டேன்.)',
  te: '(గమనిక: మీ గోప్యత కోసం, మీ సందేశంలోని సున్నితమైన సంఖ్యను నేను స్వయంచాలకంగా దాచాను.)',
  bn: '(দ্রষ্টব্য: আপনার গোপনীয়তার জন্য, আমি আপনার বার্তা থেকে একটি সংবেদনশীল নম্বর স্বয়ংক্রিয়ভাবে গোপন করেছি।)',
  kn: '(ಸೂಚನೆ: ನಿಮ್ಮ ಗೌಪ್ಯತೆಗಾಗಿ, ನಿಮ್ಮ ಸಂದೇಶದಲ್ಲಿದ್ದ ಸೂಕ್ಷ್ಮ ಸಂಖ್ಯೆಯನ್ನು ನಾನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಮರೆಮಾಡಿದ್ದೇನೆ.)',
};

export const KNOWLEDGE_ABSTENTION_MESSAGES: Record<SupportedLanguage, string> = {
  en: 'I could not find a verified official government source in the VyaparMitra registry that directly answers this question. To avoid inaccurate guidance, please consult udyamregistration.gov.in, msme.gov.in, or a qualified advisor.',
  hi: 'मुझे VyaparMitra रजिस्ट्री में ऐसा कोई सत्यापित आधिकारिक सरकारी स्रोत नहीं मिला जो इस प्रश्न का सीधा उत्तर दे सके। गलत जानकारी से बचने के लिए कृपया udyamregistration.gov.in, msme.gov.in या किसी योग्य सलाहकार से परामर्श करें।',
  mr: 'VyaparMitra रजिस्ट्रीमध्ये या प्रश्नाचे थेट उत्तर देणारा कोणताही पडताळलेला अधिकृत सरकारी स्रोत मला आढळला नाही. चुकीचे मार्गदर्शन टाळण्यासाठी कृपया udyamregistration.gov.in, msme.gov.in किंवा पात्र सल्लागाराशी संपर्क साधा.',
  gu: 'VyaparMitra રજિસ્ટ્રીમાં આ પ્રશ્નનો સીધો જવાબ આપતો કોઈ ચકાસાયેલ સત્તાવાર સરકારી સ્રોત મને મળ્યો નથી. ખોટા માર્ગદર્શનથી બચવા માટે કૃપા કરીને udyamregistration.gov.in, msme.gov.in અથવા યોગ્ય સલાહકારની સલાહ લો.',
  ta: 'இந்தக் கேள்விக்கு நேரடியாகப் பதிலளிக்கும் சரிபார்க்கப்பட்ட அதிகாரப்பூர்வ அரசு ஆதாரம் எதுவும் VyaparMitra பதிவேட்டில் கிடைக்கவில்லை. தவறான வழிகாட்டுதலைத் தவிர்க்க udyamregistration.gov.in, msme.gov.in அல்லது தகுதியான ஆலோசகரை அணுகவும்.',
  te: 'ఈ ప్రశ్నకు నేరుగా సమాధానం ఇచ్చే ధృవీకరించబడిన అధికారిక ప్రభుత్వ మూలం VyaparMitra రిజిస్ట్రీలో నాకు లభించలేదు. తప్పుడు మార్గదర్శకత్వాన్ని నివారించడానికి దయచేసి udyamregistration.gov.in, msme.gov.in లేదా అర్హత గల సలహాదారుని సంప్రదించండి.',
  bn: 'এই প্রশ্নের সরাসরি উত্তর দেয় এমন কোনো যাচাইকৃত সরকারি উৎস VyaparMitra রেজিস্ট্রিতে পাওয়া যায়নি। ভুল নির্দেশনা এড়াতে অনুগ্রহ করে udyamregistration.gov.in, msme.gov.in অথবা কোনো যোগ্য পরামর্শদাতার সাথে যোগাযোগ করুন।',
  kn: 'ಈ ಪ್ರಶ್ನೆಗೆ ನೇರವಾಗಿ ಉತ್ತರಿಸುವ ಯಾವುದೇ ಪರಿಶೀಲಿಸಿದ ಅಧಿಕೃತ ಸರ್ಕಾರಿ ಮೂಲ VyaparMitra ರಿಜಿಸ್ಟ್ರಿಯಲ್ಲಿ ಸಿಗಲಿಲ್ಲ. ತಪ್ಪಾದ ಮಾರ್ಗದರ್ಶನವನ್ನು ತಪ್ಪಿಸಲು ದಯವಿಟ್ಟು udyamregistration.gov.in, msme.gov.in ಅಥವಾ ಅರ್ಹ ಸಲಹೆಗಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ.',
};

export const EXPLANATION_FALLBACK_MESSAGES: Record<SupportedLanguage, string> = {
  en: 'Unable to generate explanation at this time. Please try again shortly.',
  hi: 'इस समय स्पष्टीकरण तैयार नहीं किया जा सका। कृपया थोड़ी देर बाद फिर प्रयास करें।',
  mr: 'सध्या स्पष्टीकरण तयार करता आले नाही. कृपया थोड्या वेळाने पुन्हा प्रयत्न करा.',
  gu: 'હાલમાં સમજૂતી તૈયાર કરી શકાઈ નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો.',
  ta: 'தற்போது விளக்கத்தை உருவாக்க முடியவில்லை. சிறிது நேரம் கழித்து மீண்டும் முயற்சிக்கவும்.',
  te: 'ప్రస్తుతం వివరణను రూపొందించలేకపోయాము. దయచేసి కాసేపటి తర్వాత మళ్లీ ప్రయత్నించండి.',
  bn: 'এই মুহূর্তে ব্যাখ্যা তৈরি করা সম্ভব হয়নি। অনুগ্রহ করে কিছুক্ষণ পরে আবার চেষ্টা করুন।',
  kn: 'ಈ ಸಮಯದಲ್ಲಿ ವಿವರಣೆಯನ್ನು ರಚಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಸ್ವಲ್ಪ ಸಮಯದ ನಂತರ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
};

export const EMPTY_AI_RESPONSE_ERRORS: Record<SupportedLanguage, string> = {
  en: 'Mitra returned an empty response. Please try again.',
  hi: 'मित्रा से कोई उत्तर प्राप्त नहीं हुआ। कृपया पुनः प्रयास करें।',
  mr: 'मित्राकडून कोणतेही उत्तर मिळाले नाही. कृपया पुन्हा प्रयत्न करा.',
  gu: 'મિત્રા તરફથી કોઈ જવાબ મળ્યો નથી. કૃપા કરીને ફરી પ્રયાસ કરો.',
  ta: 'மித்ராவிடமிருந்து பதில் கிடைக்கவில்லை. மீண்டும் முயற்சிக்கவும்.',
  te: 'మిత్రా నుండి సమాధానం రాలేదు. దయచేసి మళ్లీ ప్రయత్నించండి.',
  bn: 'মিত্রা থেকে কোনো উত্তর পাওয়া যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।',
  kn: 'ಮಿತ್ರಾದಿಂದ ಯಾವುದೇ ಉತ್ತರ ಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
};

const SCENARIO_TEMPLATES: Record<SupportedLanguage, (num: number, businessName: string) => string> = {
  en: (num, name) =>
    `Namaste! I am Mitra. Scenario ${num} (${name}) is loaded. I will guide you through Udyam Registration readiness using this profile. What would you like to review or update first?`,
  hi: (num, name) =>
    `नमस्ते! मैं मित्रा हूँ। परिदृश्य ${num} (${name}) लोड हो गया है। मैं इस प्रोफ़ाइल के साथ उद्यम पंजीकरण की तैयारी में आपकी मदद करूँगा। सबसे पहले आप क्या जांचना या अपडेट करना चाहते हैं?`,
  mr: (num, name) =>
    `नमस्कार! मी मित्रा आहे. प्रसंग ${num} (${name}) लोड झाला आहे. मी या प्रोफाइलसह उद्यम नोंदणीच्या तयारीत तुम्हाला मदत करेन. सर्वप्रथम तुम्हाला काय तपासायचे किंवा बदलायचे आहे?`,
  gu: (num, name) =>
    `નમસ્તે! હું મિત્રા છું. દૃશ્ય ${num} (${name}) લોડ થયું છે. હું આ પ્રોફાઇલ સાથે ઉદ્યમ નોંધણીની તૈયારીમાં તમને મદદ કરીશ. સૌપ્રથમ તમે શું ચકાસવા અથવા અપડેટ કરવા માંગો છો?`,
  ta: (num, name) =>
    `வணக்கம்! நான் மித்ரா. சூழல் ${num} (${name}) ஏற்றப்பட்டது. இந்த சுயவிவரத்துடன் உதயம் பதிவுத் தயாரிப்பில் நான் உங்களுக்கு உதவுவேன். முதலில் எதைப் பார்க்க அல்லது புதுப்பிக்க விரும்புகிறீர்கள்?`,
  te: (num, name) =>
    `నమస్కారం! నేను మిత్రా. దృశ్యం ${num} (${name}) లోడ్ చేయబడింది. ఈ ప్రొఫైల్‌తో ఉద్యమ్ నమోదు సిద్ధతలో నేను మీకు సహాయం చేస్తాను. ముందుగా మీరు దేనిని పరిశీలించాలనుకుంటున్నారు లేదా అప్‌డేట్ చేయాలనుకుంటున్నారు?`,
  bn: (num, name) =>
    `নমস্কার! আমি মিত্রা। দৃশ্যপট ${num} (${name}) লোড হয়েছে। এই প্রোফাইলের সাথে উদয়ম নিবন্ধন প্রস্তুতিতে আমি আপনাকে সাহায্য করব। প্রথমে আপনি কী যাচাই বা আপডেট করতে চান?`,
  kn: (num, name) =>
    `ನಮಸ್ಕಾರ! ನಾನು ಮಿತ್ರಾ. ಸನ್ನಿವೇಶ ${num} (${name}) ಲೋಡ್ ಆಗಿದೆ. ಈ ಪ್ರೊಫೈಲ್‌ನೊಂದಿಗೆ ಉದ್ಯಮ್ ನೋಂದಣಿ ಸಿದ್ಧತೆಯಲ್ಲಿ ನಾನು ನಿಮಗೆ ಸಹಾಯ ಮಾಡುತ್ತೇನೆ. ಮೊದಲು ನೀವು ಏನನ್ನು ಪರಿಶೀಲಿಸಲು ಅಥವಾ ನವೀಕರಿಸಲು ಬಯಸುತ್ತೀರಿ?`,
};

export function getInitialGreeting(lang: SupportedLanguage): string {
  return INITIAL_GREETINGS[lang] || INITIAL_GREETINGS.en;
}

export function getClearedGreeting(lang: SupportedLanguage): string {
  return CLEARED_GREETINGS[lang] || CLEARED_GREETINGS.en;
}

export function getWorkspaceResetGreeting(lang: SupportedLanguage): string {
  return RESET_GREETINGS[lang] || RESET_GREETINGS.en;
}

export function getPrivacyMaskNotice(lang: SupportedLanguage): string {
  return PRIVACY_MASK_NOTICES[lang] || PRIVACY_MASK_NOTICES.en;
}

export function getKnowledgeAbstentionMessage(lang: SupportedLanguage): string {
  return KNOWLEDGE_ABSTENTION_MESSAGES[lang] || KNOWLEDGE_ABSTENTION_MESSAGES.en;
}

export function getExplanationFallbackMessage(lang: SupportedLanguage): string {
  return EXPLANATION_FALLBACK_MESSAGES[lang] || EXPLANATION_FALLBACK_MESSAGES.en;
}

export function getEmptyAiResponseError(lang: SupportedLanguage): string {
  return EMPTY_AI_RESPONSE_ERRORS[lang] || EMPTY_AI_RESPONSE_ERRORS.en;
}

export function getScenarioGreeting(lang: SupportedLanguage, scenarioNumber: number, businessName: string): string {
  const fn = SCENARIO_TEMPLATES[lang] || SCENARIO_TEMPLATES.en;
  return fn(scenarioNumber, businessName);
}

/**
 * Returns true if a message is one of the system-generated initial/reset/cleared/scenario greetings
 * so changing the preferred language before starting a conversation safely re-localizes it in place.
 */
export function isAutoGreetingMessage(content: string): boolean {
  const trimmed = content.trim();
  const knownSets = [
    ...Object.values(INITIAL_GREETINGS),
    ...Object.values(CLEARED_GREETINGS),
    ...Object.values(RESET_GREETINGS),
  ];
  if (knownSets.includes(trimmed)) return true;
  if (trimmed.startsWith('Namaste! I am Mitra, your voice-first guide for Udyam Registration.')) return true;
  if (trimmed.startsWith('Conversation cleared.')) return true;
  if (trimmed.startsWith('Workspace reset.')) return true;
  if (/^Scenario \d+ loaded:/.test(trimmed)) return true;
  // Matches localized scenario greetings produced by SCENARIO_TEMPLATES
  const scenarioMarkers = [
    'is loaded. I will guide you through Udyam Registration',
    'परिदृश्य ',
    'प्रसंग ',
    'દૃશ્ય ',
    'சூழல் ',
    'దృశ్యం ',
    'দৃশ্যপট ',
    'ಸನ್ನಿವೇಶ ',
  ];
  return scenarioMarkers.some((m) => trimmed.includes(m));
}

// High-confidence Hindi vs Marathi lexical markers to prevent Devanagari cross-bleed
const MARATHI_ONLY_WORDS = [
  'आहे',
  'आहेत',
  'नाही',
  'नाहीत',
  'तुमच्या',
  'तुम्हाला',
  'तुमचा',
  'तुमची',
  'माझ्या',
  'माझा',
  'माझी',
  'नोंदणी',
  'तपासून',
  'करेन',
  'सांगाल',
  'आणि',
  'किंवा',
  'कृपया खालील',
  'व्यवसायाचे',
  'माहितीची',
  'पुष्टी',
  'छान',
];

const HINDI_ONLY_WORDS = [
  'हूँ',
  'हैं',
  'है',
  'नहीं',
  'आपके',
  'आपको',
  'आपका',
  'आपकी',
  'मेरा',
  'मेरी',
  'मेरे',
  'पंजीकरण',
  'जाँच',
  'जांच',
  'करूँगा',
  'बताएं',
  'बताइए',
  'बता सकते',
  'कृपया नीचे',
  'व्यवसाय का',
  'और',
  'या',
  'बढ़िया',
];

// Technical acronyms & identifiers intentionally preserved in Latin script
const ALLOWED_LATIN_TOKENS =
  /\b(Udyam|Registration|MSME|PAN|GSTIN|GST|Aadhaar|OTP|INR|PDF|URL|API|KYC|e-KYC|CA|DIC|CGST|ITR|PSL|UAM|EM-II|LLP|HUF|NIC|SaaS|IT|CNC|MIDC|GIDC|REG-06|UDYAM-[A-Z]+-\d+|Micro|Small|Medium|Manufacturing|Services|Trading|Proprietorship|Partnership|Private|Public|Limited|Company|Yes|No|VyaparMitra|AI|Mitra|OK)\b/gi;

function stripAllowedNonNativeTokens(text: string, allowWords: string[] = []): string {
  let cleaned = text
    // Strip URLs
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\b[a-z0-9.-]+\.gov\.in\S*/gi, ' ')
    // Strip rule/doc identifiers
    .replace(/\b[A-Z]{2,}-[A-Z0-9-]+\b/g, ' ')
    // Strip masked placeholders like ABCPK****M or 27ABCPK****M1Z5
    .replace(/[A-Z0-9]*\*{2,}[A-Z0-9]*/gi, ' ')
    // Strip allowed acronyms / technical words
    .replace(ALLOWED_LATIN_TOKENS, ' ');

  for (const w of allowWords) {
    const trimmed = w.trim();
    if (trimmed.length >= 2) {
      const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      cleaned = cleaned.replace(new RegExp(escaped, 'gi'), ' ');
    }
  }
  return cleaned;
}

/**
 * Checks whether AI output truly obeys the user's selected native language & script.
 * Returns { ok: boolean; reason?: string }.
 */
export function checkTargetLanguageCompliance(
  text: string,
  language: SupportedLanguage,
  allowedProperNouns: string[] = []
): { ok: boolean; reason?: string } {
  const trimmed = (text || '').trim();
  if (!trimmed) return { ok: true };

  if (language === 'en') {
    // Reject unexpected Indic script in English mode unless quoting nothing
    const indicChars = (trimmed.match(/[\u0900-\u0DFF]/g) || []).length;
    if (indicChars > 8) {
      return { ok: false, reason: 'Contains non-English Indic script when English was selected.' };
    }
    return { ok: true };
  }

  const meta = LANGUAGE_SCRIPT_META[language];
  const stripped = stripAllowedNonNativeTokens(trimmed, allowedProperNouns);
  const nativeMatches = meta.scriptRegex ? (stripped.match(meta.scriptRegex) || []).length : 0;
  const latinMatches = (stripped.match(/[A-Za-z]/g) || []).length;

  // Must contain meaningful target-script letters if there is real prose
  if (nativeMatches < 4 && latinMatches >= 6) {
    return {
      ok: false,
      reason: `Expected ${meta.name} (${meta.scriptName}) script, but received mostly Latin/English text.`,
    };
  }

  const totalAlpha = nativeMatches + latinMatches;
  if (totalAlpha > 0) {
    const latinRatio = latinMatches / totalAlpha;
    if (latinRatio > 0.35 && latinMatches >= 15) {
      return {
        ok: false,
        reason: `Too much English/Latin prose (${Math.round(latinRatio * 100)}%) for ${meta.name}.`,
      };
    }
  }

  // Prevent Devanagari Hindi <-> Marathi cross-bleed
  if (language === 'hi') {
    const tokens = new Set(trimmed.split(/[\s,।.?!:;"'()]+/));
    const mrHits = MARATHI_ONLY_WORDS.filter((w) => (w.includes(' ') ? trimmed.includes(w) : tokens.has(w)));
    if (mrHits.length >= 2) {
      return { ok: false, reason: `Detected Marathi leakage in Hindi output: ${mrHits.join(', ')}` };
    }
  } else if (language === 'mr') {
    const tokens = new Set(trimmed.split(/[\s,।.?!:;"'()]+/));
    const hiHits = HINDI_ONLY_WORDS.filter((w) => (w.includes(' ') ? trimmed.includes(w) : tokens.has(w)));
    if (hiHits.length >= 2) {
      return { ok: false, reason: `Detected Hindi leakage in Marathi output: ${hiHits.join(', ')}` };
    }
  }

  return { ok: true };
}

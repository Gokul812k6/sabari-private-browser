import type { Language } from '../shared/src/types';
import { english, hasTranslation, translate, type StringKey } from '../shared/src/i18n/strings';

const en = {
  'm.private': 'Private: your details stay on this phone',
  'm.remHelp': 'Set an alarm for ticket release times. This phone will remind you.',
  'm.notifyOff': 'Reminders are saved, but alerts are turned off. Allow notifications for this app in phone settings.',
  'm.downloads': 'Tickets you download are saved in the Downloads folder of this phone.',
  'm.payment': 'Payment page',
  'm.signIn': 'Please sign in on the website.',
  'm.busy': 'The website is very busy. Please wait a little, then tap Refresh.',
  'm.refused': 'The website did not allow this page. Wait a little, then tap Home page.',
  'm.date': 'Pick date',
  'm.time': 'Pick time',
  'm.remove': 'Remove',
  'm.waitHint': 'Please wait. Do not keep tapping Refresh.',
  'm.noApp': 'Could not open the payment app on this phone.',
};

type PhoneKey = keyof typeof en;
export type TextKey = StringKey | PhoneKey;

const PHONE: Record<Language, Partial<Record<PhoneKey, string>>> = {
  en,
  ml: {
    'm.private': 'സ്വകാര്യം: നിങ്ങളുടെ വിവരങ്ങൾ ഈ ഫോണിൽ മാത്രം',
    'm.remHelp': 'ടിക്കറ്റ് തുറക്കുന്ന സമയത്തിന് അലാറം വയ്ക്കുക. ഈ ഫോൺ നിങ്ങളെ ഓർമ്മിപ്പിക്കും.',
    'm.notifyOff': 'ഓർമ്മപ്പെടുത്തൽ സേവ് ചെയ്തു, പക്ഷേ അറിയിപ്പുകൾ ഓഫാണ്. ഫോൺ സെറ്റിംഗ്സിൽ ഈ ആപ്പിന് അറിയിപ്പുകൾ അനുവദിക്കുക.',
    'm.downloads': 'ഡൗൺലോഡ് ചെയ്യുന്ന ടിക്കറ്റുകൾ ഈ ഫോണിലെ Downloads ഫോൾഡറിൽ സേവ് ആകും.',
    'm.payment': 'പണമടയ്ക്കൽ പേജ്',
    'm.signIn': 'ദയവായി വെബ്സൈറ്റിൽ സൈൻ ഇൻ ചെയ്യുക.',
    'm.busy': 'വെബ്സൈറ്റ് വളരെ തിരക്കിലാണ്. കുറച്ച് കാത്തിരുന്ന ശേഷം പുതുക്കുക അമർത്തുക.',
    'm.refused': 'വെബ്സൈറ്റ് ഈ പേജ് അനുവദിച്ചില്ല. കുറച്ച് കാത്തിരുന്ന ശേഷം ഹോം പേജ് അമർത്തുക.',
    'm.date': 'തീയതി തിരഞ്ഞെടുക്കുക',
    'm.time': 'സമയം തിരഞ്ഞെടുക്കുക',
    'm.remove': 'നീക്കം ചെയ്യുക',
    'm.waitHint': 'ദയവായി കാത്തിരിക്കുക. വീണ്ടും വീണ്ടും പുതുക്കരുത്.',
    'm.noApp': 'ഈ ഫോണിൽ പേയ്മെന്റ് ആപ്പ് തുറക്കാൻ കഴിഞ്ഞില്ല.',
  },
  ta: {
    'm.private': 'தனிப்பட்டது: உங்கள் விவரங்கள் இந்த போனில் மட்டுமே',
    'm.remHelp': 'டிக்கெட் திறக்கும் நேரத்திற்கு அலாரம் வையுங்கள். இந்த போன் உங்களுக்கு நினைவூட்டும்.',
    'm.notifyOff': 'நினைவூட்டல் சேமிக்கப்பட்டது, ஆனால் அறிவிப்புகள் அணைக்கப்பட்டுள்ளன. போன் அமைப்புகளில் இந்த ஆப்பிற்கு அறிவிப்புகளை அனுமதியுங்கள்.',
    'm.downloads': 'பதிவிறக்கும் டிக்கெட்டுகள் இந்த போனின் Downloads கோப்புறையில் சேமிக்கப்படும்.',
    'm.payment': 'பணம் செலுத்தும் பக்கம்',
    'm.signIn': 'தயவுசெய்து இணையதளத்தில் உள்நுழையுங்கள்.',
    'm.busy': 'இணையதளம் மிகவும் பிஸியாக உள்ளது. சிறிது நேரம் காத்திருந்து, பிறகு புதுப்பி அழுத்துங்கள்.',
    'm.refused': 'இணையதளம் இந்த பக்கத்தை அனுமதிக்கவில்லை. சிறிது நேரம் காத்திருந்து, முகப்பு பக்கம் அழுத்துங்கள்.',
    'm.date': 'தேதியைத் தேர்ந்தெடுங்கள்',
    'm.time': 'நேரத்தைத் தேர்ந்தெடுங்கள்',
    'm.remove': 'நீக்கு',
    'm.waitHint': 'தயவுசெய்து காத்திருங்கள். மீண்டும் மீண்டும் புதுப்பிக்க வேண்டாம்.',
    'm.noApp': 'இந்த போனில் பணம் செலுத்தும் ஆப்பைத் திறக்க முடியவில்லை.',
  },
  te: {
    'm.private': 'గోప్యం: మీ వివరాలు ఈ ఫోన్‌లోనే ఉంటాయి',
    'm.remHelp': 'టికెట్లు విడుదలయ్యే సమయానికి అలారం పెట్టండి. ఈ ఫోన్ మీకు గుర్తు చేస్తుంది.',
    'm.notifyOff': 'రిమైండర్ సేవ్ అయింది, కానీ నోటిఫికేషన్లు ఆఫ్‌లో ఉన్నాయి. ఫోన్ సెట్టింగ్స్‌లో ఈ యాప్‌కు నోటిఫికేషన్లు అనుమతించండి.',
    'm.downloads': 'మీరు డౌన్‌లోడ్ చేసే టికెట్లు ఈ ఫోన్‌లోని Downloads ఫోల్డర్‌లో సేవ్ అవుతాయి.',
    'm.payment': 'చెల్లింపు పేజీ',
    'm.signIn': 'దయచేసి వెబ్‌సైట్‌లో సైన్ ఇన్ చేయండి.',
    'm.busy': 'వెబ్‌సైట్ చాలా బిజీగా ఉంది. కొంచెం ఆగి, తర్వాత రిఫ్రెష్ నొక్కండి.',
    'm.refused': 'వెబ్‌సైట్ ఈ పేజీని అనుమతించలేదు. కొంచెం ఆగి, హోమ్ పేజీ నొక్కండి.',
    'm.date': 'తేదీ ఎంచుకోండి',
    'm.time': 'సమయం ఎంచుకోండి',
    'm.remove': 'తీసివేయి',
    'm.waitHint': 'దయచేసి వేచి ఉండండి. మళ్లీ మళ్లీ రిఫ్రెష్ నొక్కవద్దు.',
    'm.noApp': 'ఈ ఫోన్‌లో చెల్లింపు యాప్ తెరవలేకపోయాము.',
  },
  kn: {
    'm.private': 'ಖಾಸಗಿ: ನಿಮ್ಮ ವಿವರಗಳು ಈ ಫೋನ್‌ನಲ್ಲಿ ಮಾತ್ರ',
    'm.remHelp': 'ಟಿಕೆಟ್ ಬಿಡುಗಡೆ ಸಮಯಕ್ಕೆ ಅಲಾರಂ ಇಡಿ. ಈ ಫೋನ್ ನಿಮಗೆ ನೆನಪಿಸುತ್ತದೆ.',
    'm.notifyOff': 'ಜ್ಞಾಪನೆ ಉಳಿಸಲಾಗಿದೆ, ಆದರೆ ಅಧಿಸೂಚನೆಗಳು ಆಫ್ ಆಗಿವೆ. ಫೋನ್ ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಈ ಆ್ಯಪ್‌ಗೆ ಅಧಿಸೂಚನೆಗಳನ್ನು ಅನುಮತಿಸಿ.',
    'm.downloads': 'ನೀವು ಡೌನ್‌ಲೋಡ್ ಮಾಡುವ ಟಿಕೆಟ್‌ಗಳು ಈ ಫೋನ್‌ನ Downloads ಫೋಲ್ಡರ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತವೆ.',
    'm.payment': 'ಪಾವತಿ ಪುಟ',
    'm.signIn': 'ದಯವಿಟ್ಟು ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    'm.busy': 'ವೆಬ್‌ಸೈಟ್ ತುಂಬಾ ಬ್ಯುಸಿಯಾಗಿದೆ. ಸ್ವಲ್ಪ ಕಾಯಿರಿ, ನಂತರ ರಿಫ್ರೆಶ್ ಒತ್ತಿರಿ.',
    'm.refused': 'ವೆಬ್‌ಸೈಟ್ ಈ ಪುಟವನ್ನು ಅನುಮತಿಸಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಕಾಯಿರಿ, ನಂತರ ಮುಖಪುಟ ಒತ್ತಿರಿ.',
    'm.date': 'ದಿನಾಂಕ ಆಯ್ಕೆಮಾಡಿ',
    'm.time': 'ಸಮಯ ಆಯ್ಕೆಮಾಡಿ',
    'm.remove': 'ತೆಗೆದುಹಾಕಿ',
    'm.waitHint': 'ದಯವಿಟ್ಟು ಕಾಯಿರಿ. ಮತ್ತೆ ಮತ್ತೆ ರಿಫ್ರೆಶ್ ಒತ್ತಬೇಡಿ.',
    'm.noApp': 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಪಾವತಿ ಆ್ಯಪ್ ತೆರೆಯಲಾಗಲಿಲ್ಲ.',
  },
  hi: {
    'm.private': 'निजी: आपकी जानकारी केवल इसी फ़ोन में रहती है',
    'm.remHelp': 'टिकट खुलने के समय के लिए अलार्म लगाएँ। यह फ़ोन आपको याद दिलाएगा।',
    'm.notifyOff': 'रिमाइंडर सेव हो गया, लेकिन सूचनाएँ बंद हैं। फ़ोन की सेटिंग में इस ऐप के लिए सूचनाएँ चालू करें।',
    'm.downloads': 'आप जो टिकट डाउनलोड करेंगे वे इस फ़ोन के Downloads फ़ोल्डर में सेव होंगे।',
    'm.payment': 'भुगतान पेज',
    'm.signIn': 'कृपया वेबसाइट पर साइन इन करें।',
    'm.busy': 'वेबसाइट बहुत व्यस्त है। थोड़ा रुकें, फिर रीफ़्रेश दबाएँ।',
    'm.refused': 'वेबसाइट ने यह पेज नहीं खोलने दिया। थोड़ा रुकें, फिर होम पेज दबाएँ।',
    'm.date': 'तारीख चुनें',
    'm.time': 'समय चुनें',
    'm.remove': 'हटाएँ',
    'm.waitHint': 'कृपया प्रतीक्षा करें। बार-बार रीफ़्रेश न दबाएँ।',
    'm.noApp': 'इस फ़ोन पर भुगतान ऐप नहीं खुल सका।',
  },
};

function isPhoneKey(key: TextKey): key is PhoneKey {
  return key in en;
}

export function text(language: Language, key: TextKey): string {
  if (isPhoneKey(key)) return PHONE[language][key] ?? en[key];
  return translate(language, key);
}

export function englishText(key: TextKey): string {
  return isPhoneKey(key) ? en[key] : english(key);
}

export function isTranslated(language: Language, key: TextKey): boolean {
  if (isPhoneKey(key)) return language === 'en' || PHONE[language][key] !== undefined;
  return hasTranslation(language, key);
}

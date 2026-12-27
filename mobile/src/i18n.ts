import type { Language } from '../shared/src/types';
import { translate, type StringKey } from '../shared/src/i18n/strings';

const en = {
  'm.payment': 'Payment page',
  'm.signIn': 'Please sign in on the website.',
  'm.busy': 'The website is very busy. Please wait a little, then tap Refresh.',
  'm.refused': 'The website did not allow this page. Wait a little, then tap Home page.',
  'm.waitHint': 'Please wait. Do not keep tapping Refresh.',
  'm.noApp': 'Could not open the payment app on this phone.',
  'm.cooldown': 'Refresh is resting for a moment. Refreshing again and again can make the website block you.',
  'm.autoRetry': 'Internet problem. The app will try once more by itself in a few seconds.',
  'm.oneSite': 'Only the official Sabarimala website opens in this app.',
};

type PhoneKey = keyof typeof en;
export type TextKey = StringKey | PhoneKey;

const PHONE: Record<Language, Partial<Record<PhoneKey, string>>> = {
  en,
  ml: {
    'm.payment': 'പണമടയ്ക്കൽ പേജ്',
    'm.signIn': 'ദയവായി വെബ്സൈറ്റിൽ സൈൻ ഇൻ ചെയ്യുക.',
    'm.busy': 'വെബ്സൈറ്റ് വളരെ തിരക്കിലാണ്. കുറച്ച് കാത്തിരുന്ന ശേഷം പുതുക്കുക അമർത്തുക.',
    'm.refused': 'വെബ്സൈറ്റ് ഈ പേജ് അനുവദിച്ചില്ല. കുറച്ച് കാത്തിരുന്ന ശേഷം ഹോം പേജ് അമർത്തുക.',
    'm.waitHint': 'ദയവായി കാത്തിരിക്കുക. വീണ്ടും വീണ്ടും പുതുക്കരുത്.',
    'm.noApp': 'ഈ ഫോണിൽ പേയ്മെന്റ് ആപ്പ് തുറക്കാൻ കഴിഞ്ഞില്ല.',
    'm.cooldown': 'പുതുക്കൽ കുറച്ച് നിമിഷം വിശ്രമിക്കുന്നു. വീണ്ടും വീണ്ടും പുതുക്കിയാൽ വെബ്സൈറ്റ് നിങ്ങളെ തടഞ്ഞേക്കാം.',
    'm.autoRetry': 'ഇന്റർനെറ്റ് പ്രശ്നം. കുറച്ച് സെക്കൻഡിനുള്ളിൽ ആപ്പ് സ്വയം ഒരിക്കൽ കൂടി ശ്രമിക്കും.',
    'm.oneSite': 'ഔദ്യോഗിക ശബരിമല വെബ്സൈറ്റ് മാത്രമേ ഈ ആപ്പിൽ തുറക്കൂ.',
  },
  ta: {
    'm.payment': 'பணம் செலுத்தும் பக்கம்',
    'm.signIn': 'தயவுசெய்து இணையதளத்தில் உள்நுழையுங்கள்.',
    'm.busy': 'இணையதளம் மிகவும் பிஸியாக உள்ளது. சிறிது நேரம் காத்திருந்து, பிறகு புதுப்பி அழுத்துங்கள்.',
    'm.refused': 'இணையதளம் இந்த பக்கத்தை அனுமதிக்கவில்லை. சிறிது நேரம் காத்திருந்து, முகப்பு பக்கம் அழுத்துங்கள்.',
    'm.waitHint': 'தயவுசெய்து காத்திருங்கள். மீண்டும் மீண்டும் புதுப்பிக்க வேண்டாம்.',
    'm.noApp': 'இந்த போனில் பணம் செலுத்தும் ஆப்பைத் திறக்க முடியவில்லை.',
    'm.cooldown': 'புதுப்பி சிறிது நேரம் ஓய்வில் உள்ளது. மீண்டும் மீண்டும் புதுப்பித்தால் இணையதளம் உங்களைத் தடுக்கலாம்.',
    'm.autoRetry': 'இணைய பிரச்சனை. சில விநாடிகளில் ஆப் தானாக ஒருமுறை மீண்டும் முயற்சிக்கும்.',
    'm.oneSite': 'அதிகாரப்பூர்வ சபரிமலை இணையதளம் மட்டுமே இந்த ஆப்பில் திறக்கும்.',
  },
  te: {
    'm.payment': 'చెల్లింపు పేజీ',
    'm.signIn': 'దయచేసి వెబ్‌సైట్‌లో సైన్ ఇన్ చేయండి.',
    'm.busy': 'వెబ్‌సైట్ చాలా బిజీగా ఉంది. కొంచెం ఆగి, తర్వాత రిఫ్రెష్ నొక్కండి.',
    'm.refused': 'వెబ్‌సైట్ ఈ పేజీని అనుమతించలేదు. కొంచెం ఆగి, హోమ్ పేజీ నొక్కండి.',
    'm.waitHint': 'దయచేసి వేచి ఉండండి. మళ్లీ మళ్లీ రిఫ్రెష్ నొక్కవద్దు.',
    'm.noApp': 'ఈ ఫోన్‌లో చెల్లింపు యాప్ తెరవలేకపోయాము.',
    'm.cooldown': 'రిఫ్రెష్ కొంచెం సేపు ఆగి ఉంది. మళ్లీ మళ్లీ రిఫ్రెష్ చేస్తే వెబ్‌సైట్ మిమ్మల్ని అడ్డుకోవచ్చు.',
    'm.autoRetry': 'ఇంటర్నెట్ సమస్య. కొన్ని సెకన్లలో యాప్ తనంతట తానే ఇంకోసారి ప్రయత్నిస్తుంది.',
    'm.oneSite': 'అధికారిక శబరిమల వెబ్‌సైట్ మాత్రమే ఈ యాప్‌లో తెరుచుకుంటుంది.',
  },
  kn: {
    'm.payment': 'ಪಾವತಿ ಪುಟ',
    'm.signIn': 'ದಯವಿಟ್ಟು ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಸೈನ್ ಇನ್ ಮಾಡಿ.',
    'm.busy': 'ವೆಬ್‌ಸೈಟ್ ತುಂಬಾ ಬ್ಯುಸಿಯಾಗಿದೆ. ಸ್ವಲ್ಪ ಕಾಯಿರಿ, ನಂತರ ರಿಫ್ರೆಶ್ ಒತ್ತಿರಿ.',
    'm.refused': 'ವೆಬ್‌ಸೈಟ್ ಈ ಪುಟವನ್ನು ಅನುಮತಿಸಲಿಲ್ಲ. ಸ್ವಲ್ಪ ಕಾಯಿರಿ, ನಂತರ ಮುಖಪುಟ ಒತ್ತಿರಿ.',
    'm.waitHint': 'ದಯವಿಟ್ಟು ಕಾಯಿರಿ. ಮತ್ತೆ ಮತ್ತೆ ರಿಫ್ರೆಶ್ ಒತ್ತಬೇಡಿ.',
    'm.noApp': 'ಈ ಫೋನ್‌ನಲ್ಲಿ ಪಾವತಿ ಆ್ಯಪ್ ತೆರೆಯಲಾಗಲಿಲ್ಲ.',
    'm.cooldown': 'ರಿಫ್ರೆಶ್ ಸ್ವಲ್ಪ ಹೊತ್ತು ವಿಶ್ರಾಂತಿಯಲ್ಲಿದೆ. ಮತ್ತೆ ಮತ್ತೆ ರಿಫ್ರೆಶ್ ಮಾಡಿದರೆ ವೆಬ್‌ಸೈಟ್ ನಿಮ್ಮನ್ನು ತಡೆಯಬಹುದು.',
    'm.autoRetry': 'ಇಂಟರ್ನೆಟ್ ಸಮಸ್ಯೆ. ಕೆಲವು ಸೆಕೆಂಡುಗಳಲ್ಲಿ ಆ್ಯಪ್ ತಾನೇ ಇನ್ನೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸುತ್ತದೆ.',
    'm.oneSite': 'ಅಧಿಕೃತ ಶಬರಿಮಲೆ ವೆಬ್‌ಸೈಟ್ ಮಾತ್ರ ಈ ಆ್ಯಪ್‌ನಲ್ಲಿ ತೆರೆಯುತ್ತದೆ.',
  },
  hi: {
    'm.payment': 'भुगतान पेज',
    'm.signIn': 'कृपया वेबसाइट पर साइन इन करें।',
    'm.busy': 'वेबसाइट बहुत व्यस्त है। थोड़ा रुकें, फिर रीफ़्रेश दबाएँ।',
    'm.refused': 'वेबसाइट ने यह पेज नहीं खोलने दिया। थोड़ा रुकें, फिर होम पेज दबाएँ।',
    'm.waitHint': 'कृपया प्रतीक्षा करें। बार-बार रीफ़्रेश न दबाएँ।',
    'm.noApp': 'इस फ़ोन पर भुगतान ऐप नहीं खुल सका।',
    'm.cooldown': 'रीफ़्रेश थोड़ी देर के लिए रुका है। बार-बार रीफ़्रेश करने से वेबसाइट आपको रोक सकती है।',
    'm.autoRetry': 'इंटरनेट की समस्या। ऐप कुछ सेकंड में अपने आप एक बार फिर कोशिश करेगा।',
    'm.oneSite': 'इस ऐप में केवल आधिकारिक सबरीमाला वेबसाइट खुलती है।',
  },
};

function isPhoneKey(key: TextKey): key is PhoneKey {
  return key in en;
}

export function text(language: Language, key: TextKey): string {
  if (isPhoneKey(key)) return PHONE[language][key] ?? en[key];
  return translate(language, key);
}

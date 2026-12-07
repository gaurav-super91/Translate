import { setAudioModeAsync } from "expo-audio";
import * as Speech from "expo-speech";
import { Platform } from "react-native";
import type { Language } from "../data/languages";

export type TranslationResult = {
  translatedText: string;
  romanization?: string;
  isDemoFallback: boolean;
};

export type QuickPhrase = {
  id: string;
  label: string;
  text: string;
};

export const QUICK_PHRASES: QuickPhrase[] = [
  {
    id: "consistency",
    label: "Consistency",
    text: "Consistency is the key to natural fluency.",
  },
  {
    id: "greeting",
    label: "Greeting",
    text: "Hello, how are you doing today?",
  },
  {
    id: "station",
    label: "Directions",
    text: "Excuse me, where is the nearest train station?",
  },
  {
    id: "thanks",
    label: "Gratitude",
    text: "Thank you so much for your help.",
  },
];

const PHRASEBOOK: Record<string, Record<string, { text: string; romanization?: string }>> = {
  "consistency is the key to natural fluency.": {
    hi: {
      text: "निरंतरता स्वाभाविक प्रवाह की कुंजी है।",
      romanization: "Nirantartā svābhāvik pravāh kī kunjī hai.",
    },
    es: {
      text: "La constancia es la clave para una fluidez natural.",
    },
    fr: {
      text: "La régularité est la clé d'une aisance naturelle.",
    },
    de: {
      text: "Beständigkeit ist der Schlüssel zu natürlicher Sprachgewandtheit.",
    },
    ja: {
      text: "継続は自然な流暢さへの鍵です。",
      romanization: "Keizoku wa shizen na ryūchōsa e no kagi desu.",
    },
    zh: {
      text: "坚持是流利表达的关键。",
      romanization: "Jiānchí shì liúlì biǎodá de guānjiàn.",
    },
    ko: {
      text: "꾸준함은 자연스러운 유창함의 열쇠입니다.",
      romanization: "Kkujunhameun jayeonseureoun yuchanghamui yeolsoeimnida.",
    },
    ar: {
      text: "الاستمرارية هي مفتاح الطلاقة الطبيعية.",
    },
  },
  "hello, how are you doing today?": {
    hi: {
      text: "नमस्ते, आज आप कैसे हैं?",
      romanization: "Namaste, āj āp kaise hain?",
    },
    es: {
      text: "¡Hola! ¿Cómo estás hoy?",
    },
    fr: {
      text: "Bonjour, comment allez-vous aujourd'hui ?",
    },
    de: {
      text: "Hallo, wie geht es dir heute?",
    },
    ja: {
      text: "こんにちは、今日の調子はいかがですか？",
      romanization: "Konnichiwa, kyō no chōshi wa ikaga desu ka?",
    },
    zh: {
      text: "你好，你今天过得怎么样？",
      romanization: "Nǐ hǎo, nǐ jīntiān guò de zěnmeyàng?",
    },
    ko: {
      text: "안녕하세요, 오늘 기분이 어떠세요?",
      romanization: "Annyeonghaseyo, oneul gibuni eotteoseyo?",
    },
    ar: {
      text: "مرحباً، كيف حالك اليوم؟",
    },
  },
  "excuse me, where is the nearest train station?": {
    hi: {
      text: "माफ़ कीजिए, सबसे नज़दीकी ट्रेन स्टेशन कहाँ है?",
      romanization: "Māf kījiye, sabse nazdīkī ṭren sṭeśan kahān hai?",
    },
    es: {
      text: "Disculpe, ¿dónde está la estación de tren más cercana?",
    },
    fr: {
      text: "Excusez-moi, où se trouve la gare la plus proche ?",
    },
    de: {
      text: "Entschuldigung, wo ist der nächste Bahnhof?",
    },
    ja: {
      text: "すみません、一番近い駅はどこですか？",
      romanization: "Sumimasen, ichiban chikai eki wa doko desu ka?",
    },
    zh: {
      text: "请问最近的火车站在哪里？",
      romanization: "Qǐngwèn zuìjìn de huǒchēzhàn zài nǎlǐ?",
    },
    ko: {
      text: "실례지만 가장 가까운 기차역이 어디인가요?",
      romanization: "Sillyejiman gajang gakkaun gichayeogi eodiingayo?",
    },
    ar: {
      text: "عفواً، أين أقرب محطة قطار؟",
    },
  },
  "thank you so much for your help.": {
    hi: {
      text: "आपकी मदद के लिए बहुत-बहुत धन्यवाद।",
      romanization: "Āpkī madad ke liye bahut-bahut dhanyavād.",
    },
    es: {
      text: "Muchas gracias por tu ayuda.",
    },
    fr: {
      text: "Merci beaucoup pour votre aide.",
    },
    de: {
      text: "Vielen Dank für deine Hilfe.",
    },
    ja: {
      text: "助けてくれて本当にありがとうございます。",
      romanization: "Tasukete kurete hontō ni arigatō gozaimasu.",
    },
    zh: {
      text: "非常感谢你的帮助。",
      romanization: "Fēicháng gǎnxiè nǐ de bāngzhù.",
    },
    ko: {
      text: "도와주셔서 정말 감사합니다.",
      romanization: "Dowajusyeoseo jeongmal gamsahamnida.",
    },
    ar: {
      text: "شكراً جزيلاً على مساعدتك.",
    },
  },
};

/**
 * Translates text cleanly using the built-in phrasebook for curated phrases
 * and a structured preview response for custom inputs.
 */
export function translateLocal(
  text: string,
  source: Language,
  target: Language
): TranslationResult {
  const cleaned = text.trim();
  if (!cleaned) {
    return { translatedText: "", isDemoFallback: false };
  }

  if (source.code === target.code) {
    return { translatedText: cleaned, isDemoFallback: false };
  }

  const normalized = cleaned.toLowerCase();
  const match = PHRASEBOOK[normalized]?.[target.code];
  if (match) {
    return {
      translatedText: match.text,
      romanization: match.romanization,
      isDemoFallback: false,
    };
  }

  return {
    translatedText: `${cleaned}`,
    romanization: `Preview in ${target.name} (${target.nativeName}) — connect your translation API in src/services/translate.ts`,
    isDemoFallback: true,
  };
}

export async function speakTranslation(
  text: string,
  language: Language,
  callbacks?: {
    onStart?: () => void;
    onDone?: () => void;
    onError?: () => void;
  }
) {
  const trimmed = text.trim();
  if (!trimmed) return;

  try {
    await Speech.stop();

    if (Platform.OS !== "web") {
      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });
    }

    let resolvedLanguage = language.voice;
    try {
      const voices = await Speech.getAvailableVoicesAsync();
      if (voices.length > 0) {
        const exact = voices.find(
          (v) => v.language.toLowerCase() === language.voice.toLowerCase()
        );
        const base = voices.find((v) =>
          v.language.toLowerCase().startsWith(language.code.toLowerCase())
        );
        if (exact) {
          resolvedLanguage = exact.language;
        } else if (base) {
          resolvedLanguage = base.language;
        }
      }
    } catch {
      // Fall back to language.voice if voice enumeration is unsupported
    }

    callbacks?.onStart?.();

    Speech.speak(trimmed, {
      language: resolvedLanguage,
      rate: 0.95,
      pitch: 1.0,
      onDone: callbacks?.onDone,
      onStopped: callbacks?.onDone,
      onError: callbacks?.onError,
    });
  } catch {
    callbacks?.onError?.();
  }
}

export function stopSpeaking() {
  Speech.stop().catch(() => {});
}

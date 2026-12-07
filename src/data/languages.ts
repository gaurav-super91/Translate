export type Language = {
  code: string;
  name: string;
  nativeName: string;
  flag: string;
  voice: string;
};

export const LANGUAGES: Language[] = [
  { code: "en", name: "English", nativeName: "English", flag: "🇬🇧", voice: "en-US" },
  { code: "hi", name: "Hindi", nativeName: "हिन्दी", flag: "🇮🇳", voice: "hi-IN" },
  { code: "es", name: "Spanish", nativeName: "Español", flag: "🇪🇸", voice: "es-ES" },
  { code: "fr", name: "French", nativeName: "Français", flag: "🇫🇷", voice: "fr-FR" },
  { code: "de", name: "German", nativeName: "Deutsch", flag: "🇩🇪", voice: "de-DE" },
  { code: "zh", name: "Chinese", nativeName: "中文", flag: "🇨🇳", voice: "zh-CN" },
  { code: "ja", name: "Japanese", nativeName: "日本語", flag: "🇯🇵", voice: "ja-JP" },
  { code: "ko", name: "Korean", nativeName: "한국어", flag: "🇰🇷", voice: "ko-KR" },
  { code: "ar", name: "Arabic", nativeName: "العربية", flag: "🇸🇦", voice: "ar-SA" },
  { code: "pt", name: "Portuguese", nativeName: "Português", flag: "🇵🇹", voice: "pt-PT" },
  { code: "ru", name: "Russian", nativeName: "Русский", flag: "🇷🇺", voice: "ru-RU" },
  { code: "it", name: "Italian", nativeName: "Italiano", flag: "🇮🇹", voice: "it-IT" },
  { code: "nl", name: "Dutch", nativeName: "Nederlands", flag: "🇳🇱", voice: "nl-NL" },
  { code: "tr", name: "Turkish", nativeName: "Türkçe", flag: "🇹🇷", voice: "tr-TR" },
  { code: "vi", name: "Vietnamese", nativeName: "Tiếng Việt", flag: "🇻🇳", voice: "vi-VN" },
  { code: "th", name: "Thai", nativeName: "ไทย", flag: "🇹🇭", voice: "th-TH" },
];

export function getLanguage(code: string): Language {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

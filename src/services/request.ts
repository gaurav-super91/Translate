import axios from "axios";

export type MyMemoryResponse = {
  responseData?: {
    translatedText?: string;
    match?: number;
  };
  quotaFinished?: boolean;
  responseStatus?: number | string;
  responseDetails?: string;
};

export type TranslationRequestParams = {
  text: string;
  sourceCode: string;
  targetCode: string;
};

export type TranslationResponse = {
  translatedText: string;
  matchScore?: number;
};

const MYMEMORY_ENDPOINT = "https://api.mymemory.translated.net/get";

const MYMEMORY_LANG_MAP: Record<string, string> = {
  zh: "zh-CN",
};

function toMyMemoryCode(code: string): string {
  return MYMEMORY_LANG_MAP[code] ?? code;
}

/**
 * Fetches translation from MyMemory free GET endpoint via axios.
 * Example: GET https://api.mymemory.translated.net/get?q=Hello&langpair=en|hi
 */
export async function fetchTranslation({
  text,
  sourceCode,
  targetCode,
}: TranslationRequestParams): Promise<TranslationResponse> {
  const cleaned = text.trim();
  if (!cleaned) {
    return { translatedText: "" };
  }

  if (sourceCode === targetCode) {
    return { translatedText: cleaned, matchScore: 1 };
  }

  const langpair = `${toMyMemoryCode(sourceCode)}|${toMyMemoryCode(targetCode)}`;

  const { data } = await axios<MyMemoryResponse>({
    method: "GET",
    url: MYMEMORY_ENDPOINT,
    params: {
      q: cleaned,
      langpair,
      onlyprivate: 1,
      mt: 1,
    },
    timeout: 10000,
  });

  const status = Number(data?.responseStatus ?? 200);
  if (status !== 200 || data?.quotaFinished) {
    throw new Error(
      data?.responseDetails ||
        "Translation service limit reached. Try again shortly."
    );
  }

  const translatedText = data?.responseData?.translatedText?.trim();
  if (!translatedText) {
    throw new Error("No translation returned for this phrase.");
  }

  return {
    translatedText,
    matchScore: data?.responseData?.match,
  };
}

import { GoogleGenAI } from "@google/genai";

// Helper to get AI instance with the latest key
const getAI = () => {
  const apiKey = process.env.GEMINI_API_KEY || "";
  return new GoogleGenAI({ apiKey });
};

async function retry<T>(fn: () => Promise<T>, retries = 2, delay = 1000): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, delay));
      return retry(fn, retries - 1, delay * 2);
    }
    throw error;
  }
}

export async function fetchAlAhlyNews() {
  const ai = getAI();
  try {
    const response = await retry(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "أعطني آخر 5 أخبار حصرية وموثوقة عن النادي الأهلي المصري اليوم (تدريبات، إصابات، تصريحات، انتقالات). اجعل الرد بتنسيق JSON يحتوي على مصفوفة من الكائنات، كل كائن يحتوي على: id, title, summary, date, category. استخدم اللغة العربية.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    }));

    const text = response.text;
    if (text) {
      const data = JSON.parse(text);
      return data.news || data;
    }
    return [];
  } catch (error) {
    console.error("Error fetching news from Gemini:", error);
    return null; // Let the UI handle the fallback to static data
  }
}

export async function fetchLiveMatchData() {
  const ai = getAI();
  try {
    const response = await retry(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "أعطني تفاصيل آخر مباراة لعبها النادي الأهلي والمباراة القادمة (الخصم، النتيجة إذا انتهت، الوقت، البطولة، الملعب). اجعل الرد بتنسيق JSON يحتوي على كائنين: lastMatch و nextMatch. استخدم اللغة العربية.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    }));

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    return null;
  } catch (error) {
    console.error("Error fetching live match data:", error);
    return null;
  }
}

export async function fetchStandings() {
  const ai = getAI();
  try {
    const response = await retry(() => ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "أعطني ترتيب النادي الأهلي الحالي في الدوري المصري ودوري أبطال أفريقيا (المركز، عدد المباريات، النقاط). اجعل الرد بتنسيق JSON. استخدم اللغة العربية.",
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
      },
    }));

    const text = response.text;
    if (text) {
      return JSON.parse(text);
    }
    return null;
  } catch (error) {
    console.error("Error fetching standings:", error);
    return null;
  }
}

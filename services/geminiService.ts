
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Question, ZoneType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

/**
 * Local fallback logic for when the API is exhausted (429) or unavailable.
 */
const getLocalHint = (question: Question, zoneType: ZoneType): string => {
  const { a, b } = question;
  switch (zoneType) {
    case ZoneType.ADDITION:
      return `1. בוא נפרק את המספרים.\n2. נחבר קודם את העשרות: ${Math.floor(a/10)*10} ועוד ${Math.floor(b/10)*10}.\n3. עכשיו נוסיף את היחידות: ${a%10} ועוד ${b%10}.\n4. מה התוצאה?`;
    case ZoneType.SUBTRACTION:
      return `1. נתחיל מהמספר ${a}.\n2. נוריד קודם את העשרות של המספר השני.\n3. עכשיו נוריד את מה שנשאר.\n4. כמה קיבלנו?`;
    case ZoneType.MULTIPLICATION:
      return `1. כפל זה חיבור שחוזר על עצמו.\n2. זה כמו לחבר את ${a} בדיוק ${b} פעמים.\n3. נסה לחשב צעד צעד.`;
    case ZoneType.DIVISION:
      return `1. חילוק זה לחלק לקבוצות שוות.\n2. כמה פעמים ${b} נכנס בתוך ${a}?\n3. בוא נבדוק קבוצה קבוצה.`;
    default:
      return "1. בוא נסתכל שוב על המספרים.\n2. נפרק אותם לחלקים קטנים.\n3. אתה יכול לעשות את זה!";
  }
};

/**
 * Streams the hint from Gemini for near-instant feedback.
 */
export const getGeminiHintStream = async (
  question: Question, 
  zoneType: ZoneType,
  onChunk: (text: string) => void
): Promise<void> => {
  try {
    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents: `אתה ניוטון החתול, מורה לחשבון. תן רמז לתרגיל: ${question.text} (סוג: ${zoneType}).
      חוקים:
      1. עברית בלבד.
      2. רשימה ממוספרת קצרה.
      3. אל תגלה את התשובה!
      4. הסבר פירוק עשרות/יחידות.`,
      config: {
        temperature: 0.5,
        thinkingConfig: { thinkingBudget: 0 },
      }
    });

    let fullText = "";
    for await (const chunk of responseStream) {
      const text = chunk.text;
      if (text) {
        fullText += text;
        onChunk(fullText);
      }
    }
  } catch (error) {
    console.warn("Gemini Stream Error, using fallback:", error);
    onChunk(getLocalHint(question, zoneType));
  }
};

export const getGreeting = async (): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `ניוטון החתול: ברכת שלום לבבית קצרה מאוד (עד 3 מילים).`,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
      }
    });
    return response.text?.trim() || "היי! בוא נשחק!";
  } catch {
    return "שלום חבר!";
  }
};

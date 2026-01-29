
import { GoogleGenAI } from "@google/genai";
import { Question, ZoneType } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

/**
 * Local fallback logic for when the API is exhausted (429) or unavailable.
 */
const getLocalHint = (question: Question, zoneType: ZoneType): string => {
  const { a, b, operator } = question;
  
  switch (zoneType) {
    case ZoneType.ADDITION:
      return `1. בוא נפרק את המספרים.\n2. נחבר קודם את העשרות: ${Math.floor(a/10)*10} ועוד ${Math.floor(b/10)*10}.\n3. עכשיו נוסיף את היחידות: ${a%10} ועוד ${b%10}.\n4. מה התוצאה שקיבלנו?`;
    
    case ZoneType.SUBTRACTION:
      return `1. נתחיל מהמספר הגדול ${a}.\n2. נוריד קודם את העשרות של המספר השני.\n3. עכשיו נוריד את מה שנשאר.\n4. כמה קיבלנו בסוף?`;
    
    case ZoneType.MULTIPLICATION:
      return `1. כפל זה בעצם חיבור שחוזר על עצמו!\n2. זה כמו לחבר את המספר ${a} בדיוק ${b} פעמים.\n3. נסה לחשב את זה צעד אחר צעד.`;
    
    case ZoneType.DIVISION:
      return `1. חילוק זה לחלק לקבוצות שוות.\n2. אם יש לנו ${a}, לכמה קבוצות של ${b} אפשר לחלק אותם?\n3. נסה לחשוב כמה פעמים ${b} נכנס בתוך ${a}.`;
    
    default:
      return "1. בוא נסתכל שוב על המספרים.\n2. ננסה לפרק אותם לחלקים קטנים.\n3. אתה יכול לעשות את זה!";
  }
};

export const getGeminiHint = async (question: Question, zoneType: ZoneType): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `אתה ניוטון החתול, מורה חכם וסבלני לחשבון. הילד מנסה לפתור את התרגיל: ${question.text}.
      סוג המשימה: ${zoneType}.
      
      המשימה שלך: לתת הסבר לוגי ומפורט בשיטת הפירוק.
      
      חוקים נוקשים לפורמט התשובה:
      1. כתוב אך ורק בעברית!
      2. חובה להשתמש ברשימה ממוספרת (1., 2., 3. וכו').
      3. כל שלב חייב להיות בשורה נפרדת לגמרי!
      4. אל תגלה את התשובה הסופית.
      5. הסבר את הפירוק (עשרות לחוד, יחידות לחוד).`,
      config: {
        temperature: 0.7,
        thinkingConfig: { thinkingBudget: 0 },
      }
    });

    if (!response.text) throw new Error("Empty response");
    return response.text.trim();
  } catch (error) {
    console.warn("Gemini Hint API error (possibly 429), using local fallback:", error);
    // Return high-quality local fallback instead of error message
    return getLocalHint(question, zoneType);
  }
};

export const getGreeting = async (name: string = "חבר"): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `ניוטון החתול: ברכת שלום לבבית בעברית (עד 4 מילים).`,
      config: {
        thinkingConfig: { thinkingBudget: 0 },
      }
    });
    return response.text?.trim() || "היי! מוכן לחשב?";
  } catch {
    return "שלום חבר! בוא נשחק!";
  }
};

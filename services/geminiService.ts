
import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { UserProfile, MealPlan } from '../types';

const ai = new GoogleGenAI({ apiKey: import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY });

const mealPlanSchema = {
  type: Type.OBJECT,
  properties: {
    dailyTotals: {
      type: Type.OBJECT,
      properties: {
        calories: { type: Type.NUMBER, description: "Total daily calories" },
        protein: { type: Type.NUMBER, description: "Total daily protein in grams" },
        carbs: { type: Type.NUMBER, description: "Total daily carbohydrates in grams" },
        fat: { type: Type.NUMBER, description: "Total daily fat in grams" },
      },
      required: ["calories", "protein", "carbs", "fat"],
    },
    breakfast: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: "A one or two sentence description of the meal." },
        macros: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.NUMBER }, protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER }, fat: { type: Type.NUMBER },
          },
          required: ["calories", "protein", "carbs", "fat"],
        },
      },
      required: ["name", "description", "macros"],
    },
    lunch: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: "A one or two sentence description of the meal." },
        macros: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.NUMBER }, protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER }, fat: { type: Type.NUMBER },
          },
          required: ["calories", "protein", "carbs", "fat"],
        },
      },
      required: ["name", "description", "macros"],
    },
    dinner: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING },
        description: { type: Type.STRING, description: "A one or two sentence description of the meal." },
        macros: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.NUMBER }, protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER }, fat: { type: Type.NUMBER },
          },
          required: ["calories", "protein", "carbs", "fat"],
        },
      },
      required: ["name", "description", "macros"],
    },
    snacks: {
      type: Type.OBJECT,
      properties: {
        name: { type: Type.STRING, description: "Name of the snack(s), e.g., 'Greek Yogurt and Almonds'" },
        description: { type: Type.STRING, description: "A one or two sentence description of the snack(s)." },
        macros: {
          type: Type.OBJECT,
          properties: {
            calories: { type: Type.NUMBER }, protein: { type: Type.NUMBER },
            carbs: { type: Type.NUMBER }, fat: { type: Type.NUMBER },
          },
          required: ["calories", "protein", "carbs", "fat"],
        },
      },
      required: ["name", "description", "macros"],
    },
  },
  required: ["dailyTotals", "breakfast", "lunch", "dinner", "snacks"],
};


const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const generateMealPlan = async (profile: UserProfile): Promise<MealPlan> => {
  const prompt = `
    Create a detailed, single-day meal plan for a user with the following profile:
    - Age: ${profile.age}
    - Sex: ${profile.sex}
    - Weight: ${profile.weight} kg
    - Height: ${profile.height} cm
    - Activity Level: ${profile.activityLevel}
    - Goal: ${profile.goal}
    - Dietary Preferences/Allergies: ${profile.preferences || 'None'}

    The meal plan should be balanced, healthy, and align with their goal.
    Calculate the total daily calories and macronutrients (protein, carbs, fat) needed for this user.
    Then, create a plan with breakfast, lunch, dinner, and one snack.
    For each meal, provide a name, a brief description, and its specific calorie and macronutrient breakdown.
    The sum of the macros for all meals should be very close to the calculated daily totals.
    Ensure the meal names are appealing and the descriptions are clear.
    Provide the output in the specified JSON format.
  `;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: mealPlanSchema,
        },
      });

      const jsonString = response.text.trim();
      const parsedJson = JSON.parse(jsonString);
      return parsedJson as MealPlan;
    } catch (error: any) {
      const errorStr = JSON.stringify(error);
      if (attempt === 3 || (!errorStr.includes('503') && !errorStr.includes('overloaded') && !errorStr.includes('UNAVAILABLE'))) {
        throw error;
      }
      console.log(`Attempt ${attempt} failed, retrying in ${2000 * attempt}ms...`);
      await delay(2000 * attempt);
    }
  }
  throw new Error('Failed after 3 attempts');
};


export const createChatSession = (initialContext: string): Chat => {
  const chat = ai.chats.create({
    model: 'gemini-2.5-pro',
    config: {
      systemInstruction: initialContext,
    },
  });
  return chat;
};
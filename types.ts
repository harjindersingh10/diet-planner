
export interface UserProfile {
  age: number;
  sex: 'male' | 'female';
  weight: number;
  height: number;
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'very_active';
  goal: 'lose' | 'maintain' | 'gain';
  preferences: string;
}

export interface MacroNutrients {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal {
  name: string;
  description: string;
  macros: MacroNutrients;
}

export interface MealPlan {
  dailyTotals: MacroNutrients;
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  snacks: Meal;
}

export interface ChatMessage {
  sender: 'user' | 'bot';
  text: string;
}

export type AppState = 'FORM' | 'LOADING' | 'PLAN' | 'BOT_THINKING';

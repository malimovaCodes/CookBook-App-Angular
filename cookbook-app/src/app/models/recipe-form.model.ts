export interface Ingredient {
  id: string;
  text: string;
}

export interface Step {
  id: string;
  text: string;
}

export const DIFFICULTY = {
  EASY: 'легко' as const,
  MEDIUM: 'средне' as const,
  HARD: 'сложно' as const,
};

export interface RecipeFormData { 
  title: string;
  description?: string;
  prepTime: string; 
  servings: string; 
  category: string;
  difficulty: (typeof DIFFICULTY)['EASY'] | (typeof DIFFICULTY)['MEDIUM'] | (typeof DIFFICULTY)['HARD'];
  ingredients: { text: string }[]; 
  steps: { text: string }[]; 
  imageUrl?: File | null;
}

export interface IngredientForm {  
  text: string;
}

export interface InstructionForm {  
  text: string;
}

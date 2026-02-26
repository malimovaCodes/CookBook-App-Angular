export const DIFFICULTY = {
  EASY: 'легко' as const,
  MEDIUM: 'средне' as const,
  HARD: 'сложно' as const,
};

export interface Ingredient {
  id: string;
  text: string;
}

export interface Step {
  id: string;
  text: string;
}

export interface Recipe {
  id: string;
  userId: string;
  title: string;
  description?: string;
  prepTime: number;
  servings: number;
  category: string;
  difficulty: (typeof DIFFICULTY)['EASY'] | (typeof DIFFICULTY)['MEDIUM'] | (typeof DIFFICULTY)['HARD'];
  ingredients: Ingredient[];
  steps: Step[];
  imageUrl?: string;
  isFavorite: boolean;
  createdAt: string;
}

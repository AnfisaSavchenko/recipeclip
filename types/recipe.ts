/**
 * Recipe type definitions
 */

export interface Recipe {
  title: string;
  ingredients: string[];
  steps: string[];
  time: string;
}

export interface RecipeAnalysisResult {
  recipe: Recipe;
  imageUri: string;
}

export interface RecipeAnalysisError {
  message: string;
  code?: string;
}

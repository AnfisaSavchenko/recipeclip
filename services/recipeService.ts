/**
 * Recipe Service
 * Uses Newell AI Vision to analyze recipe images and extract data
 */

import { analyzeImage } from '@fastshot/ai';
import { Recipe } from '@/types/recipe';

const RECIPE_ANALYSIS_PROMPT = `Analyze this image. If it contains recipe text (like a TikTok screenshot), extract the Title, Ingredients (as a list), Steps (as a list), and Prep Time. If it is only a food photo without text, visually identify the dish and generate a plausible recipe for it. Return the response as a valid JSON object with the following structure: { "title": string, "ingredients": string[], "steps": string[], "time": string }. Do not include markdown formatting or code blocks, just raw JSON.`;

/**
 * Parses the AI response to extract JSON recipe data
 */
function parseRecipeResponse(response: string): Recipe {
  // Try to extract JSON from the response
  let jsonString = response.trim();

  // Remove markdown code blocks if present
  if (jsonString.startsWith('```json')) {
    jsonString = jsonString.slice(7);
  } else if (jsonString.startsWith('```')) {
    jsonString = jsonString.slice(3);
  }
  if (jsonString.endsWith('```')) {
    jsonString = jsonString.slice(0, -3);
  }
  jsonString = jsonString.trim();

  // Try to find JSON object in the response
  const jsonMatch = jsonString.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    jsonString = jsonMatch[0];
  }

  try {
    const parsed = JSON.parse(jsonString);

    // Validate and normalize the response
    return {
      title: parsed.title || 'Untitled Recipe',
      ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
      steps: Array.isArray(parsed.steps) ? parsed.steps : [],
      time: parsed.time || 'Unknown',
    };
  } catch (parseError) {
    console.error('Failed to parse recipe JSON:', parseError);
    throw new Error('Failed to parse recipe data from AI response');
  }
}

/**
 * Analyzes an image and extracts recipe data using Newell AI Vision
 */
export async function analyzeRecipeImage(imageUri: string): Promise<Recipe> {
  try {
    const response = await analyzeImage({
      imageUrl: imageUri,
      prompt: RECIPE_ANALYSIS_PROMPT,
    });

    if (!response) {
      throw new Error('No response received from AI');
    }

    return parseRecipeResponse(response);
  } catch (error) {
    console.error('Recipe analysis error:', error);
    throw error;
  }
}

export default {
  analyzeRecipeImage,
};

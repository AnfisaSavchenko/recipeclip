/**
 * Recipe Service
 * Uses Newell AI Vision to analyze recipe images and extract data
 * Optimized with expert prompt engineering for reliable OCR and recipe extraction
 */

import { analyzeImage } from '@fastshot/ai';
import { Recipe } from '@/types/recipe';

/**
 * Expert OCR and Culinary AI Prompt
 * Designed for maximum accuracy in extracting recipe data from screenshots
 */
const RECIPE_ANALYSIS_PROMPT = `You are an expert OCR (Optical Character Recognition) system and professional culinary AI assistant. Your task is to analyze this image with extreme precision.

INSTRUCTIONS:
1. FIRST, perform careful OCR on any visible text in the image. Read ALL text exactly as it appears - every ingredient, measurement, and instruction.
2. If the image contains recipe text (like a TikTok, Instagram, or social media screenshot):
   - Extract the recipe title EXACTLY as written
   - Extract ALL ingredients with their EXACT measurements (e.g., "2 cups flour", "1/2 tsp salt")
   - Extract ALL cooking steps in order, preserving the original wording
   - Extract any time information (prep time, cook time, total time)
3. If the image shows only food WITHOUT text:
   - Identify the dish visually
   - Generate a realistic, complete recipe for that dish
4. If you cannot identify any recipe or food content, still provide your best attempt.

OUTPUT FORMAT - You MUST respond with ONLY a raw JSON object. No explanations, no markdown, no code blocks. Just the JSON:

{"title":"Recipe Name Here","ingredients":["ingredient 1 with amount","ingredient 2 with amount","ingredient 3 with amount"],"steps":["Step 1 instruction","Step 2 instruction","Step 3 instruction"],"time":"Total time estimate"}

CRITICAL RULES:
- Output ONLY the JSON object, nothing else
- Do NOT wrap in markdown code blocks
- Do NOT add any text before or after the JSON
- Ensure all strings are properly escaped
- ingredients and steps MUST be arrays of strings
- If uncertain about measurements, include what you can read
- Preserve original text exactly when doing OCR`;

/**
 * Aggressively extracts and cleans JSON from AI response
 * Handles various edge cases: markdown blocks, conversational text, malformed responses
 */
function extractJsonFromResponse(response: string): string {
  let cleaned = response.trim();

  // Log raw response for debugging
  console.log('[RecipeService] Raw AI response length:', cleaned.length);
  console.log('[RecipeService] Raw AI response preview:', cleaned.substring(0, 200));

  // Step 1: Remove markdown code blocks (various formats)
  // Handle ```json ... ``` format
  cleaned = cleaned.replace(/^```json\s*/i, '');
  cleaned = cleaned.replace(/^```\s*/i, '');
  cleaned = cleaned.replace(/\s*```$/i, '');

  // Step 2: Remove any leading/trailing whitespace after block removal
  cleaned = cleaned.trim();

  // Step 3: Find the FIRST '{' and LAST '}' to extract the JSON object
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    console.error('[RecipeService] No valid JSON braces found in response');
    console.error('[RecipeService] Full response:', cleaned);
    throw new Error('No valid JSON structure found in AI response');
  }

  // Extract only the content between first { and last }
  const jsonCandidate = cleaned.substring(firstBrace, lastBrace + 1);

  console.log('[RecipeService] Extracted JSON candidate:', jsonCandidate.substring(0, 300));

  return jsonCandidate;
}

/**
 * Validates and normalizes the parsed recipe object
 */
function validateRecipe(parsed: unknown): Recipe {
  // Type guard
  if (typeof parsed !== 'object' || parsed === null) {
    throw new Error('Parsed result is not an object');
  }

  const obj = parsed as Record<string, unknown>;

  // Extract title - handle various cases
  let title = 'Untitled Recipe';
  if (typeof obj.title === 'string' && obj.title.trim()) {
    title = obj.title.trim();
  } else if (typeof obj.name === 'string' && obj.name.trim()) {
    // Some responses use "name" instead of "title"
    title = obj.name.trim();
  }

  // Extract ingredients - ensure it's an array of strings
  let ingredients: string[] = [];
  if (Array.isArray(obj.ingredients)) {
    ingredients = obj.ingredients
      .filter((item): item is string => typeof item === 'string' || typeof item === 'number')
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  }

  // Extract steps - ensure it's an array of strings
  let steps: string[] = [];
  if (Array.isArray(obj.steps)) {
    steps = obj.steps
      .filter((item): item is string => typeof item === 'string' || typeof item === 'number')
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  } else if (Array.isArray(obj.instructions)) {
    // Some responses use "instructions" instead of "steps"
    steps = obj.instructions
      .filter((item): item is string => typeof item === 'string' || typeof item === 'number')
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  } else if (Array.isArray(obj.directions)) {
    // Some responses use "directions"
    steps = obj.directions
      .filter((item): item is string => typeof item === 'string' || typeof item === 'number')
      .map((item) => String(item).trim())
      .filter((item) => item.length > 0);
  }

  // Extract time - handle various formats
  let time = 'Not specified';
  if (typeof obj.time === 'string' && obj.time.trim()) {
    time = obj.time.trim();
  } else if (typeof obj.totalTime === 'string' && obj.totalTime.trim()) {
    time = obj.totalTime.trim();
  } else if (typeof obj.cookTime === 'string' && obj.cookTime.trim()) {
    time = obj.cookTime.trim();
  } else if (typeof obj.prepTime === 'string' && obj.prepTime.trim()) {
    time = `Prep: ${obj.prepTime.trim()}`;
  }

  // Validate we have at least some useful data
  if (ingredients.length === 0 && steps.length === 0) {
    console.warn('[RecipeService] Warning: Recipe has no ingredients or steps');
  }

  return { title, ingredients, steps, time };
}

/**
 * Parses the AI response to extract JSON recipe data
 * With aggressive cleaning and comprehensive error handling
 */
function parseRecipeResponse(response: string): Recipe {
  try {
    // Step 1: Extract JSON from response
    const jsonString = extractJsonFromResponse(response);

    // Step 2: Parse JSON
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonString);
    } catch (jsonError) {
      // Try to fix common JSON issues
      console.warn('[RecipeService] Initial JSON parse failed, attempting fixes...');

      // Try fixing unescaped quotes in strings
      let fixedJson = jsonString
        .replace(/[\u0000-\u001F]+/g, ' ') // Remove control characters
        .replace(/,\s*}/g, '}') // Remove trailing commas
        .replace(/,\s*]/g, ']'); // Remove trailing commas in arrays

      try {
        parsed = JSON.parse(fixedJson);
        console.log('[RecipeService] JSON fixed and parsed successfully');
      } catch {
        console.error('[RecipeService] JSON parsing failed after fixes');
        console.error('[RecipeService] Failed JSON string:', jsonString);
        throw new Error('Unable to parse recipe data - invalid JSON format');
      }
    }

    // Step 3: Validate and normalize
    const recipe = validateRecipe(parsed);

    console.log('[RecipeService] Successfully parsed recipe:', recipe.title);
    console.log('[RecipeService] Ingredients count:', recipe.ingredients.length);
    console.log('[RecipeService] Steps count:', recipe.steps.length);

    return recipe;
  } catch (error) {
    console.error('[RecipeService] parseRecipeResponse error:', error);
    console.error('[RecipeService] Original response:', response);
    throw error;
  }
}

/**
 * Analyzes an image and extracts recipe data using Newell AI Vision
 * With optimized prompting for reliable OCR and recipe extraction
 */
export async function analyzeRecipeImage(imageUri: string): Promise<Recipe> {
  console.log('[RecipeService] Starting analysis for image:', imageUri.substring(0, 50) + '...');

  try {
    const response = await analyzeImage({
      imageUrl: imageUri,
      prompt: RECIPE_ANALYSIS_PROMPT,
    });

    if (!response) {
      console.error('[RecipeService] Empty response from AI');
      throw new Error('No response received from AI service');
    }

    if (typeof response !== 'string') {
      console.error('[RecipeService] Unexpected response type:', typeof response);
      throw new Error('Unexpected response format from AI service');
    }

    return parseRecipeResponse(response);
  } catch (error) {
    // Log detailed error information
    console.error('[RecipeService] analyzeRecipeImage error:', error);

    // Re-throw with user-friendly message
    if (error instanceof Error) {
      throw new Error(error.message || 'Failed to analyze recipe image');
    }
    throw new Error('An unexpected error occurred while analyzing the image');
  }
}

export default {
  analyzeRecipeImage,
};

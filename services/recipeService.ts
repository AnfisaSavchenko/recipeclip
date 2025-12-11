/**
 * Recipe Service
 * Uses Newell AI Vision to analyze recipe images and extract data
 * Features fail-safe parsing with multiple fallback strategies
 */

import { analyzeImage } from '@fastshot/ai';
import { Recipe } from '@/types/recipe';

/**
 * Simplified AI Prompt - less constraining, more natural
 * This allows the model more freedom while still guiding output
 */
const RECIPE_ANALYSIS_PROMPT = `Look at this image and extract the recipe information.

If you see text in the image (like a screenshot from TikTok or social media), read all the text carefully and extract:
- Recipe title/name
- List of ingredients with amounts
- Cooking steps/instructions
- Prep or cook time if shown

If the image only shows food without text, identify the dish and suggest a recipe for it.

Please format your response as JSON like this:
{"title": "Recipe Name", "ingredients": ["item 1", "item 2"], "steps": ["step 1", "step 2"], "time": "30 mins"}

Include all ingredients and steps you can find. Do your best even if some parts are unclear.`;

/**
 * Result type that includes parsing metadata
 */
export interface RecipeResult extends Recipe {
  _parsedVia?: 'json' | 'fallback';
}

// ============================================
// FALLBACK TEXT PARSER
// Extracts recipe data from plain text responses
// ============================================

/**
 * Extracts a title from plain text response
 */
function extractTitleFromText(text: string): string {
  // Try various title patterns
  const patterns = [
    /(?:title|name|recipe)[:\s]*["']?([^"'\n]+)["']?/i,
    /^#\s*(.+)$/m,  // Markdown heading
    /^\*\*(.+)\*\*$/m,  // Bold markdown
    /^(?:recipe for|how to make)\s+(.+)/im,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]?.trim()) {
      return match[1].trim().replace(/[*#"']/g, '');
    }
  }

  // Try to find the first substantial line as title
  const lines = text.split('\n').map(l => l.trim()).filter(l => l.length > 3 && l.length < 100);
  if (lines.length > 0) {
    // Skip lines that look like meta info
    const titleLine = lines.find(l =>
      !l.toLowerCase().startsWith('ingredient') &&
      !l.toLowerCase().startsWith('step') &&
      !l.toLowerCase().startsWith('instruction') &&
      !l.match(/^\d+\./) &&
      !l.match(/^[-•*]/)
    );
    if (titleLine) {
      return titleLine.replace(/[*#"':]/g, '').trim();
    }
  }

  return 'Extracted Recipe';
}

/**
 * Extracts ingredients from plain text response
 */
function extractIngredientsFromText(text: string): string[] {
  const ingredients: string[] = [];

  // Find ingredients section
  const ingredientsSectionMatch = text.match(
    /(?:ingredients?)[:\s]*\n?([\s\S]*?)(?=(?:steps?|instructions?|directions?|method|procedure|\n\n\n|$))/i
  );

  let ingredientsText = ingredientsSectionMatch ? ingredientsSectionMatch[1] : text;

  // Extract bullet points, numbered items, or lines with measurements
  const lines = ingredientsText.split('\n');

  for (const line of lines) {
    let cleaned = line.trim();
    if (!cleaned) continue;

    // Remove bullet points and numbering
    cleaned = cleaned
      .replace(/^[-•*▪◦]\s*/, '')
      .replace(/^\d+[.)]\s*/, '')
      .replace(/^[a-z][.)]\s*/i, '')
      .trim();

    // Skip empty or too short
    if (cleaned.length < 2) continue;

    // Skip if it looks like a step/instruction
    if (cleaned.match(/^(mix|stir|add|cook|bake|heat|pour|combine|whisk|fold|preheat)/i) && cleaned.length > 50) {
      continue;
    }

    // Skip section headers
    if (cleaned.match(/^(ingredients?|steps?|instructions?|directions?|method|notes?)[:\s]*$/i)) {
      continue;
    }

    // Include if it has measurement-like patterns or is short enough to be an ingredient
    const hasMeasurement = cleaned.match(/\d+\s*(cup|tbsp|tsp|oz|lb|g|kg|ml|l|pinch|dash|stick|clove|can|package|bunch)/i);
    const hasQuantity = cleaned.match(/^\d+[\s/]|^½|^¼|^¾|^⅓|^⅔/);
    const isShortEnough = cleaned.length < 80;

    if (hasMeasurement || hasQuantity || (isShortEnough && !cleaned.includes('.'))) {
      ingredients.push(cleaned);
    }
  }

  // If we didn't find ingredients in a section, try extracting from whole text
  if (ingredients.length === 0) {
    const measurementPattern = /(?:^|\n)\s*[-•*]?\s*(\d+[^.\n]*(?:cup|tbsp|tsp|oz|g|ml|pinch|clove)[^.\n]*)/gim;
    let match;
    while ((match = measurementPattern.exec(text)) !== null) {
      if (match[1]?.trim()) {
        ingredients.push(match[1].trim());
      }
    }
  }

  return ingredients.slice(0, 30); // Reasonable limit
}

/**
 * Extracts steps from plain text response
 */
function extractStepsFromText(text: string): string[] {
  const steps: string[] = [];

  // Find steps/instructions section
  const stepsSectionMatch = text.match(
    /(?:steps?|instructions?|directions?|method|procedure)[:\s]*\n?([\s\S]*?)(?=(?:notes?|tips?|serving|\n\n\n|$))/i
  );

  let stepsText = stepsSectionMatch ? stepsSectionMatch[1] : '';

  // If no section found, look for numbered steps anywhere
  if (!stepsText) {
    stepsText = text;
  }

  const lines = stepsText.split('\n');
  let currentStep = '';

  for (const line of lines) {
    let cleaned = line.trim();
    if (!cleaned) {
      if (currentStep) {
        steps.push(currentStep.trim());
        currentStep = '';
      }
      continue;
    }

    // Check if this is a new numbered step
    const numberedMatch = cleaned.match(/^(\d+)[.):\s]+(.+)/);
    if (numberedMatch) {
      if (currentStep) {
        steps.push(currentStep.trim());
      }
      currentStep = numberedMatch[2];
      continue;
    }

    // Check for bullet points that might be steps
    const bulletMatch = cleaned.match(/^[-•*]\s*(.+)/);
    if (bulletMatch && bulletMatch[1].length > 20) {
      if (currentStep) {
        steps.push(currentStep.trim());
      }
      currentStep = bulletMatch[1];
      continue;
    }

    // Skip section headers
    if (cleaned.match(/^(ingredients?|steps?|instructions?|directions?|method|notes?)[:\s]*$/i)) {
      continue;
    }

    // Append to current step if it looks like continuation
    if (currentStep && cleaned.length > 10) {
      currentStep += ' ' + cleaned;
    } else if (!currentStep && cleaned.length > 30) {
      // Might be a step without numbering
      const hasVerb = cleaned.match(/^(mix|stir|add|cook|bake|heat|pour|combine|whisk|fold|preheat|place|remove|let|set|cut|slice|chop)/i);
      if (hasVerb) {
        currentStep = cleaned;
      }
    }
  }

  if (currentStep) {
    steps.push(currentStep.trim());
  }

  // Filter out very short items that are probably not real steps
  return steps
    .filter(s => s.length > 10)
    .slice(0, 20); // Reasonable limit
}

/**
 * Extracts time from plain text response
 */
function extractTimeFromText(text: string): string {
  const patterns = [
    /(?:total\s*)?time[:\s]*(\d+\s*(?:min|minute|hour|hr)s?)/i,
    /(?:prep|cook|bake)\s*(?:time)?[:\s]*(\d+\s*(?:min|minute|hour|hr)s?)/i,
    /(\d+\s*(?:to|-)\s*\d+\s*(?:min|minute|hour|hr)s?)/i,
    /(\d+\s*(?:min|minute)s?(?:\s*[-+]\s*\d+\s*(?:min|minute)s?)?)/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return 'Not specified';
}

/**
 * Fallback parser - extracts recipe from plain text when JSON fails
 */
function parseRecipeFromText(text: string): RecipeResult {
  console.log('[RecipeService] Using fallback text parser');

  const title = extractTitleFromText(text);
  const ingredients = extractIngredientsFromText(text);
  const steps = extractStepsFromText(text);
  const time = extractTimeFromText(text);

  console.log('[RecipeService] Fallback extracted:', {
    title,
    ingredientsCount: ingredients.length,
    stepsCount: steps.length,
    time,
  });

  return {
    title,
    ingredients,
    steps,
    time,
    _parsedVia: 'fallback',
  };
}

// ============================================
// JSON PARSER
// Primary parser for well-formatted responses
// ============================================

/**
 * Attempts to extract and parse JSON from response
 */
function tryParseJson(response: string): RecipeResult | null {
  let cleaned = response.trim();

  // Remove markdown code blocks
  cleaned = cleaned.replace(/```json\s*/gi, '').replace(/```\s*/gi, '');

  // Find JSON object
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    return null;
  }

  let jsonString = cleaned.substring(firstBrace, lastBrace + 1);

  // Try to parse
  try {
    const parsed = JSON.parse(jsonString);
    return normalizeRecipeObject(parsed, 'json');
  } catch {
    // Try fixing common issues
    try {
      jsonString = jsonString
        .replace(/[\u0000-\u001F]+/g, ' ')
        .replace(/,\s*}/g, '}')
        .replace(/,\s*]/g, ']')
        .replace(/'/g, '"')
        .replace(/(\w+):/g, '"$1":'); // Add quotes to unquoted keys

      const parsed = JSON.parse(jsonString);
      return normalizeRecipeObject(parsed, 'json');
    } catch {
      return null;
    }
  }
}

/**
 * Normalizes a parsed object into a Recipe
 */
function normalizeRecipeObject(obj: unknown, via: 'json' | 'fallback'): RecipeResult {
  if (typeof obj !== 'object' || obj === null) {
    throw new Error('Not an object');
  }

  const data = obj as Record<string, unknown>;

  // Extract title
  let title = 'Untitled Recipe';
  const titleField = data.title || data.name || data.recipeName || data.recipe_name;
  if (typeof titleField === 'string' && titleField.trim()) {
    title = titleField.trim();
  }

  // Extract ingredients
  let ingredients: string[] = [];
  const ingredientsField = data.ingredients || data.ingredient_list || data.ingredientList;
  if (Array.isArray(ingredientsField)) {
    ingredients = ingredientsField
      .map(item => String(item).trim())
      .filter(item => item.length > 0);
  }

  // Extract steps
  let steps: string[] = [];
  const stepsField = data.steps || data.instructions || data.directions || data.method || data.procedure;
  if (Array.isArray(stepsField)) {
    steps = stepsField
      .map(item => String(item).trim())
      .filter(item => item.length > 0);
  }

  // Extract time
  let time = 'Not specified';
  const timeField = data.time || data.totalTime || data.total_time || data.cookTime || data.cook_time || data.prepTime || data.prep_time;
  if (typeof timeField === 'string' && timeField.trim()) {
    time = timeField.trim();
  } else if (typeof timeField === 'number') {
    time = `${timeField} minutes`;
  }

  return { title, ingredients, steps, time, _parsedVia: via };
}

// ============================================
// MAIN PARSER
// Tries JSON first, falls back to text extraction
// ============================================

/**
 * Main parsing function with fallback strategy
 */
function parseRecipeResponse(response: string): RecipeResult {
  console.log('[RecipeService] Parsing response, length:', response.length);
  console.log('[RecipeService] Response preview:', response.substring(0, 300));

  // Strategy 1: Try JSON parsing
  const jsonResult = tryParseJson(response);
  if (jsonResult && (jsonResult.ingredients.length > 0 || jsonResult.steps.length > 0)) {
    console.log('[RecipeService] JSON parsing successful');
    return jsonResult;
  }

  // Strategy 2: Fallback to text extraction
  console.log('[RecipeService] JSON parsing failed or incomplete, using fallback');
  const textResult = parseRecipeFromText(response);

  // If fallback also has nothing, try combining approaches
  if (textResult.ingredients.length === 0 && textResult.steps.length === 0) {
    // Last resort: the AI might have just described the dish
    // Create a minimal recipe with what we have
    console.log('[RecipeService] Fallback found minimal data, creating basic recipe');

    // Try to get any meaningful content
    const lines = response.split('\n').filter(l => l.trim().length > 10);
    if (lines.length > 0) {
      textResult.title = textResult.title || lines[0].replace(/[*#"']/g, '').trim().substring(0, 60);
      // Put remaining content as steps if nothing else
      if (textResult.steps.length === 0) {
        textResult.steps = lines.slice(1, 6).map(l => l.trim());
      }
    }
  }

  return textResult;
}

/**
 * Analyzes an image and extracts recipe data using Newell AI Vision
 * Fail-safe implementation that always returns a result
 */
export async function analyzeRecipeImage(imageUri: string): Promise<RecipeResult> {
  console.log('[RecipeService] Starting analysis for image');

  try {
    const response = await analyzeImage({
      imageUrl: imageUri,
      prompt: RECIPE_ANALYSIS_PROMPT,
    });

    if (!response || typeof response !== 'string' || response.trim().length === 0) {
      console.error('[RecipeService] Empty or invalid response from AI');
      throw new Error('No response received from AI service');
    }

    const recipe = parseRecipeResponse(response);

    // Ensure we always return something useful
    if (!recipe.title && recipe.ingredients.length === 0 && recipe.steps.length === 0) {
      throw new Error('Could not extract any recipe information from the image');
    }

    console.log('[RecipeService] Final result:', {
      title: recipe.title,
      ingredients: recipe.ingredients.length,
      steps: recipe.steps.length,
      parsedVia: recipe._parsedVia,
    });

    return recipe;
  } catch (error) {
    console.error('[RecipeService] analyzeRecipeImage error:', error);

    if (error instanceof Error) {
      throw new Error(error.message || 'Failed to analyze recipe image');
    }
    throw new Error('An unexpected error occurred while analyzing the image');
  }
}

export default {
  analyzeRecipeImage,
};

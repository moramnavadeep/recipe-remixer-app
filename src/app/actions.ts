'use server';

import { extractIngredients } from '@/ai/flows/extract-ingredients-from-receipt';
import { suggestRecipes } from '@/ai/flows/suggest-recipes-from-ingredients';
import { generateRecipeImage } from '@/ai/flows/generate-recipe-image';
import { detectSpoiledVegetable } from '@/ai/flows/detect-spoiled-vegetable';
import { prioritizeRecipesByExpiration } from '@/ai/flows/prioritize-recipes-by-expiration';
import { sendExpirationAlerts } from '@/ai/flows/send-expiration-alerts';
import { generateRecipePlan } from '@/ai/flows/generate-recipe-plan';

import type { ExtractIngredientsOutput, Ingredient } from '@/ai/types/extract-ingredients-from-receipt';
import type { SuggestRecipesInput } from '@/ai/types/suggest-recipes-from-ingredients';
import type { GenerateRecipeImageInput } from '@/ai/types/generate-recipe-image';
import type { DetectSpoiledVegetableInput } from '@/ai/types/detect-spoiled-vegetable';
import type { PrioritizeRecipesByExpirationInput } from '@/ai/types/prioritize-recipes-by-expiration';
import type { GenerateRecipePlanInput } from '@/ai/types/generate-recipe-plan';

export async function handleExtractIngredients(receiptDataUri: string) {
  if (!receiptDataUri || !receiptDataUri.startsWith('data:image/')) {
    throw new Error('Invalid receipt image data.');
  }
  const input = { receiptDataUri };
  try {
    const output = await extractIngredients(input);
    return output;
  } catch (error) {
    console.error('Error extracting ingredients:', error);
    throw new Error('Failed to process receipt. The image might be unclear or not a valid receipt. Please try another image.');
  }
}

export async function handleSuggestRecipes(ingredients: ExtractIngredientsOutput['ingredients'], additionalIngredients: string[], cuisine: string, category: string, favoriteRecipes: string[]) {
  if (!ingredients || ingredients.length === 0) {
    throw new Error('No ingredients provided.');
  }
  const ingredientNames = ingredients.map(i => i.name);
  const input: SuggestRecipesInput = { ingredients: ingredientNames, additionalIngredients, cuisine, category, favoriteRecipes };
  try {
    const recipeSuggestions = await suggestRecipes(input);
    
    const prioritizationInput: PrioritizeRecipesByExpirationInput = {
      recipes: recipeSuggestions.recipes,
      ingredients: ingredients,
    };
    
    const prioritizedRecipes = await prioritizeRecipesByExpiration(prioritizationInput);

    return { recipes: prioritizedRecipes };
  } catch (error) {
    console.error('Error suggesting recipes:', error);
    throw new Error('Failed to generate recipe suggestions. The AI may be experiencing high load. Please try again in a moment.');
  }
}

export async function handleGenerateImage(recipeName: string) {
  if (!recipeName) {
    throw new Error('No recipe name provided.');
  }
  const input: GenerateRecipeImageInput = recipeName;
  const output = await generateRecipeImage(input);
  return output;
}

export async function handleDetectSpoilage(vegetableName: string, vegetableImageUri: string) {
  if (!vegetableName || !vegetableImageUri) {
    throw new Error('Vegetable name and image are required.');
  }
  const input: DetectSpoiledVegetableInput = { vegetableName, vegetableImageUri };
  try {
    const output = await detectSpoiledVegetable(input);
    return output;
  } catch (error) {
    console.error('Error detecting spoilage:', error);
    throw new Error('Failed to analyze vegetable. The AI may be experiencing high load. Please try again in a moment.');
  }
}

export async function handleSendExpirationAlerts(ingredients: Ingredient[]) {
  const phoneNumber = process.env.TO_PHONE_NUMBER;
  if (!phoneNumber) {
    throw new Error("Phone number is not configured in environment variables.");
  }
  if (!ingredients || ingredients.length === 0) {
    throw new Error("No ingredients to check.");
  }

  try {
    const result = await sendExpirationAlerts({ ingredients, phoneNumber });
    return result.message;
  } catch (error: any) {
    console.error("Error sending expiration alerts:", error);
    throw new Error(error.message || 'Failed to send expiration alerts.');
  }
}

export async function handleGenerateRecipePlan(recipeName: string) {
    if (!recipeName) {
        throw new Error('Recipe name is required.');
    }
    const input: GenerateRecipePlanInput = { recipeName };
    try {
        const output = await generateRecipePlan(input);
        return output;
    } catch (error) {
        console.error('Error generating recipe plan:', error);
        throw new Error('Failed to generate recipe plan. The AI may be experiencing high load. Please try again.');
    }
}

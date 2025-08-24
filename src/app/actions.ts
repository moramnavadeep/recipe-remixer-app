'use server';

import { extractIngredients } from '@/ai/flows/extract-ingredients-from-receipt';
import { suggestRecipes } from '@/ai/flows/suggest-recipes-from-ingredients';
import { generateRecipeImage } from '@/ai/flows/generate-recipe-image';
import { detectSpoiledVegetable } from '@/ai/flows/detect-spoiled-vegetable';
import { sendExpirationAlerts } from '@/ai/flows/send-expiration-alerts';
import { generateRecipePlan } from '@/ai/flows/generate-recipe-plan';
import { generateRecipeAudio } from '@/ai/flows/generate-recipe-audio';
import { translateRecipe } from '@/ai/flows/translate-recipe';
import { saveActivity } from '@/services/firestore';
import { auth } from '@/lib/firebase';

import type { ExtractIngredientsOutput } from '@/ai/types/extract-ingredients-from-receipt';
import type { SuggestRecipesInput, SuggestRecipesOutput, Recipe } from '@/ai/types/suggest-recipes-from-ingredients';
import type { GenerateRecipeImageInput } from '@/ai/types/generate-recipe-image';
import type { DetectSpoiledVegetableInput } from '@/ai/types/detect-spoiled-vegetable';
import type { GenerateRecipePlanInput } from '@/ai/types/generate-recipe-plan';
import type { GenerateRecipeAudioInput } from '@/ai/types/generate-recipe-audio';
import type { TranslateRecipeInput, TranslateRecipeOutput } from '@/ai/types/translate-recipe';


export async function handleExtractIngredients(receiptDataUri: string) {
  if (!receiptDataUri || !receiptDataUri.startsWith('data:image/')) {
    throw new Error('Invalid receipt image data.');
  }
  const input = { receiptDataUri };
  try {
    const output = await extractIngredients(input);
    // The flow now handles errors by returning an empty list, 
    // so we can check that here and provide a specific UI error.
    if (!output || !output.ingredients || output.ingredients.length === 0) {
        throw new Error('Failed to process receipt. The image might be unclear or not a valid receipt. Please try another image.');
    }
    return output;
  } catch (error) {
    console.error('Error extracting ingredients:', error);
    // Re-throw the specific error from the try block or a generic one
    throw new Error((error as Error).message || 'An unknown error occurred during ingredient extraction.');
  }
}

export async function handleSuggestRecipes(ingredients: ExtractIngredientsOutput['ingredients'], additionalIngredients: string[], cuisine: string, category: string, favoriteRecipes: string[]): Promise<SuggestRecipesOutput> {
  if (!ingredients || ingredients.length === 0) {
    throw new Error('No ingredients provided.');
  }
  const ingredientNames = ingredients.map(i => i.name);
  const input: SuggestRecipesInput = { ingredients: ingredientNames, additionalIngredients, cuisine, category, favoriteRecipes };
  try {
    const recipeSuggestions = await suggestRecipes(input);
    return recipeSuggestions;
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

export async function handleSendExpirationAlerts(ingredients: ExtractIngredientsOutput['ingredients']) {
  const phoneNumber = process.env.TO_PHONE_NUMBER;
  if (!phoneNumber) {
    throw new Error("Phone number is not configured in environment variables.");
  }
  if (!ingredients || ingredients.length === 0) {
    throw new Error("No ingredients to check.");
  }

  try {
    // @ts-ignore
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

export async function handleSaveActivity(userId: string, activity: { type: string, data: any }) {
    if (!userId) {
        throw new Error('User ID is required to save activity.');
    }
    try {
        await saveActivity(userId, activity);
    } catch (error) {
        console.error('Error saving activity:', error);
        // Don't throw error to user, just log it
    }
}

export async function handleGenerateRecipeAudio(text: string, language: string) {
    if (!text || !language) {
        throw new Error('Text and language are required to generate audio.');
    }
    const input: GenerateRecipeAudioInput = { text, language };
    try {
        const output = await generateRecipeAudio(input);
        return output;
    } catch (error) {
        console.error('Error generating recipe audio:', error);
        throw new Error('Failed to generate recipe audio. Please try again.');
    }
}

export async function handleTranslateRecipe(recipe: Omit<Recipe, 'imageUrl'>, targetLanguage: string): Promise<TranslateRecipeOutput> {
    if (!recipe || !targetLanguage) {
        throw new Error('Recipe content and target language are required.');
    }
    const input: TranslateRecipeInput = { recipe, targetLanguage };
    try {
        const output = await translateRecipe(input);
        return output;
    } catch (error) {
        console.error('Error translating recipe:', error);
        throw new Error('Failed to translate recipe. Please try again.');
    }
}

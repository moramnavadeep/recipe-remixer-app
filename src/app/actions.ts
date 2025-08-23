'use server';

import { extractIngredients, type ExtractIngredientsInput } from '@/ai/flows/extract-ingredients-from-receipt';
import { suggestRecipes, type SuggestRecipesInput } from '@/ai/flows/suggest-recipes-from-ingredients';
import { generateRecipeImage, type GenerateRecipeImageInput } from '@/ai/flows/generate-recipe-image';

export async function handleExtractIngredients(receiptDataUri: string) {
  if (!receiptDataUri || !receiptDataUri.startsWith('data:image/')) {
    throw new Error('Invalid receipt image data.');
  }
  const input: ExtractIngredientsInput = { receiptDataUri };
  try {
    const output = await extractIngredients(input);
    return output;
  } catch (error) {
    console.error('Error extracting ingredients:', error);
    throw new Error('Failed to process receipt. The image might be unclear or not a valid receipt. Please try another image.');
  }
}

export async function handleSuggestRecipes(ingredients: string[], additionalIngredients: string[], cuisine: string, category: string) {
  if (!ingredients || ingredients.length === 0) {
    throw new Error('No ingredients provided.');
  }
  const input: SuggestRecipesInput = { ingredients, additionalIngredients, cuisine, category };
  try {
    const output = await suggestRecipes(input);
    return output;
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
  try {
    const output = await generateRecipeImage(input);
    return output;
  } catch (error) {
    console.error('Error generating image:', error);
    // Return null instead of throwing an error to not break the UI for a single image failure.
    return null;
  }
}

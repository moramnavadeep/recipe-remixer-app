'use server';

import { extractIngredients, type ExtractIngredientsInput } from '@/ai/flows/extract-ingredients-from-receipt';
import { suggestRecipes, type SuggestRecipesInput } from '@/ai/flows/suggest-recipes-from-ingredients';
import type { SuggestRecipesOutput } from '@/ai/flows/suggest-recipes-from-ingredients';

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

export async function handleSuggestRecipes(ingredients: SuggestRecipesOutput['recipes'][0]['ingredients'], additionalIngredients: string[]) {
  if (!ingredients || ingredients.length === 0) {
    throw new Error('No ingredients provided.');
  }
  const input: SuggestRecipesInput = { ingredients, additionalIngredients };
  try {
    const output = await suggestRecipes(input);
    const recipesWithImages = output.recipes.map(recipe => ({
        ...recipe,
        imageUrl: recipe.imageUrl || `https://placehold.co/600x400.png`
    }));
    return { ...output, recipes: recipesWithImages };
  } catch (error) {
    console.error('Error suggesting recipes:', error);
    throw new Error('Failed to generate recipe suggestions. The AI may be experiencing high load. Please try again in a moment.');
  }
}

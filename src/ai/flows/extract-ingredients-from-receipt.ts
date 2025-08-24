'use server';
/**
 * @fileOverview This file defines a Genkit flow for extracting ingredients from a grocery receipt image.
 *
 * It takes an image of a receipt as input and returns a list of ingredients.
 * The file exports:
 *   - extractIngredients - The main function to call to extract ingredients from a receipt image.
 */

import {ai} from '@/ai/genkit';
import {
    ExtractIngredientsInput, 
    ExtractIngredientsInputSchema, 
    ExtractIngredientsOutput, 
    ExtractIngredientsOutputSchema
} from '@/ai/types/extract-ingredients-from-receipt';
import { addDays, formatISO } from 'date-fns';


export async function extractIngredients(input: ExtractIngredientsInput): Promise<ExtractIngredientsOutput> {
  const rawOutput = await extractIngredientsFlow(input);
  
  if (!rawOutput || !rawOutput.ingredients) {
    return { ingredients: [] };
  }

  // Calculate expiration dates and add preservation tips
  const ingredientsWithDetails = rawOutput.ingredients.map(ingredient => {
    let expirationDate = '';
    if (ingredient.shelfLife) {
      // Use the higher end of the shelf life for a more generous expiration date.
      const daysMatch = ingredient.shelfLife.match(/\d+/g); // Find all numbers
      if (daysMatch) {
        const days = Math.max(...daysMatch.map(d => parseInt(d, 10))); // Get the largest number
        const exp = addDays(new Date(), days);
        expirationDate = formatISO(exp, { representation: 'date' });
      }
    }
    return { ...ingredient, expirationDate };
  });

  return { ingredients: ingredientsWithDetails };
}

const extractIngredientsPrompt = ai.definePrompt({
  name: 'extractIngredientsPrompt',
  input: {schema: ExtractIngredientsInputSchema},
  output: {schema: ExtractIngredientsOutputSchema},
  prompt: `You are a helpful AI assistant that extracts ingredients from a grocery receipt image.

  Analyze the receipt image and extract all the food items.
  For each ingredient, identify its quantity from the receipt.
  For each ingredient that is a fruit or vegetable, provide its typical shelf life (e.g., "5-7 days").
  For each fresh item (like produce, dairy, or meat), provide a concise, actionable preservation tip (e.g., "Store in a cool, dark place" or "Refrigerate in an airtight container").
  Return a list of the ingredients with their quantities, shelf lives, and preservation tips.

  Receipt Image: {{media url=receiptDataUri}}
  `,
});

const extractIngredientsFlow = ai.defineFlow(
  {
    name: 'extractIngredientsFlow',
    inputSchema: ExtractIngredientsInputSchema,
    outputSchema: ExtractIngredientsOutputSchema,
  },
  async input => {
    const {output} = await extractIngredientsPrompt(input);
    return output!;
  }
);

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

  // Calculate expiration dates
  const ingredientsWithExpiration = rawOutput.ingredients.map(ingredient => {
    let expirationDate = '';
    if (ingredient.shelfLife) {
      const daysMatch = ingredient.shelfLife.match(/\d+/);
      if (daysMatch) {
        const days = parseInt(daysMatch[0], 10);
        const exp = addDays(new Date(), days);
        expirationDate = formatISO(exp, { representation: 'date' });
      }
    }
    return { ...ingredient, expirationDate };
  });

  return { ingredients: ingredientsWithExpiration };
}

const extractIngredientsPrompt = ai.definePrompt({
  name: 'extractIngredientsPrompt',
  input: {schema: ExtractIngredientsInputSchema},
  output: {schema: ExtractIngredientsOutputSchema},
  prompt: `You are a helpful AI assistant that extracts ingredients from a grocery receipt image.

  Analyze the receipt image and extract all the ingredients mentioned.
  For each ingredient, identify its quantity from the receipt.
  For each ingredient that is a fruit or vegetable, provide its typical shelf life (e.g., "5-7 days").
  Return a list of the ingredients with their quantities and shelf lives.

  Receipt Image: {{media url=receiptDataUri}}
  `, /* overall prompt */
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

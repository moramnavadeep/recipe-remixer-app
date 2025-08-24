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


export async function extractIngredients(input: ExtractIngredientsInput): Promise<ExtractIngredientsOutput> {
    const output = await extractIngredientsFlow(input);
    return output || { ingredients: [] };
}

const extractIngredientsPrompt = ai.definePrompt({
  name: 'extractIngredientsPrompt',
  input: {schema: ExtractIngredientsInputSchema},
  output: {schema: ExtractIngredientsOutputSchema},
  prompt: `You are a helpful AI assistant that extracts ingredients from a grocery receipt image.

  Analyze the receipt image and extract all the food items.
  For each ingredient, identify its quantity from the receipt.
  Return a list of the ingredients with their names and quantities.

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

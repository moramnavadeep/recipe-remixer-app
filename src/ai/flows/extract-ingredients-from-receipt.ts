'use server';
/**
 * @fileOverview This file defines a Genkit flow for extracting ingredients from a grocery receipt image.
 *
 * It takes an image of a receipt as input and returns a list of ingredients.
 * The file exports:
 *   - extractIngredients - The main function to call to extract ingredients from a receipt image.
 *   - ExtractIngredientsInput - The input type for the extractIngredients function.
 *   - ExtractIngredientsOutput - The output type for the extractIngredients function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ExtractIngredientsInputSchema = z.object({
  receiptDataUri: z
    .string()
    .describe(
      'A photo of a grocery receipt, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.' /* data uri */
    ),
});
export type ExtractIngredientsInput = z.infer<typeof ExtractIngredientsInputSchema>;

const IngredientSchema = z.object({
  name: z.string().describe('The name of the ingredient.'),
  shelfLife: z.string().optional().describe('The typical shelf life of the ingredient if it is a fruit or vegetable (e.g., "5-7 days").'),
});

const ExtractIngredientsOutputSchema = z.object({
  ingredients: z
    .array(IngredientSchema)
    .describe('A list of ingredients extracted from the receipt.'),
});
export type ExtractIngredientsOutput = z.infer<typeof ExtractIngredientsOutputSchema>;

export async function extractIngredients(input: ExtractIngredientsInput): Promise<ExtractIngredientsOutput> {
  return extractIngredientsFlow(input);
}

const extractIngredientsPrompt = ai.definePrompt({
  name: 'extractIngredientsPrompt',
  input: {schema: ExtractIngredientsInputSchema},
  output: {schema: ExtractIngredientsOutputSchema},
  prompt: `You are a helpful AI assistant that extracts ingredients from a grocery receipt image.

  Analyze the receipt image and extract all the ingredients mentioned.
  For each ingredient that is a fruit or vegetable, provide its typical shelf life.
  Return a list of the ingredients.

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

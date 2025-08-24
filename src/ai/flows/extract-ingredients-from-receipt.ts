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
import { addDays } from 'date-fns';

export async function extractIngredients(input: ExtractIngredientsInput): Promise<ExtractIngredientsOutput> {
    const output = await extractIngredientsFlow(input);
    
    if (!output || !output.ingredients) {
        return { ingredients: [] };
    }

    const processedIngredients = output.ingredients.map(ingredient => {
        let expirationDate: string | undefined = undefined;
        if (ingredient.shelfLife) {
            // Extracts the higher number from a range like "5-7 days"
            const daysMatch = ingredient.shelfLife.match(/(\d+)(?!.*\d)/);
            if (daysMatch) {
                const days = parseInt(daysMatch[0], 10);
                expirationDate = addDays(new Date(), days).toISOString();
            }
        }
        return {
            ...ingredient,
            expirationDate
        };
    });

    return { ingredients: processedIngredients };
}

const extractIngredientsPrompt = ai.definePrompt({
  name: 'extractIngredientsPrompt',
  input: {schema: ExtractIngredientsInputSchema},
  output: {schema: ExtractIngredientsOutputSchema},
  prompt: `You are an expert at extracting information from grocery receipts. Analyze the receipt image and extract all food items.

For each item, you MUST provide the following information in a structured format:
1.  'name': The name of the ingredient.
2.  'quantity': The quantity of the ingredient from the receipt.
3.  'shelfLife': A brief, estimated shelf life (e.g., "5-7 days" or "3 months"). DO NOT add any extra conversational text.
4.  'preservationTip': A very short, actionable tip for making it last longer (e.g., "Refrigerate in a paper bag."). This must be separate from the shelf life. KEEP THIS EXTREMELY CONCISE.

IMPORTANT: Do not write long paragraphs or conversational filler. Only provide the requested data fields.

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

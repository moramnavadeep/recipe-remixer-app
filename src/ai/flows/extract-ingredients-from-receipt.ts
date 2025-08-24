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
  prompt: `You are a helpful AI assistant that extracts ingredients from a grocery receipt image, estimates their shelf life, and provides preservation tips.

  Analyze the receipt image and extract all the food items.
  For each ingredient, identify its quantity from the receipt.
  For each fresh perishable ingredient (like fruits, vegetables, dairy, meat), provide an estimated shelf life in days (e.g., "5-7 days").
  Also provide a brief, actionable preservation tip for each perishable item.
  
  Return a list of ingredients including their name, quantity, shelf life, and preservation tip.
  For non-perishable items (like canned goods, dry pasta), you can omit shelfLife and preservationTip.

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

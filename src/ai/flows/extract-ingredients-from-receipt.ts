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
  prompt: `You are an expert assistant that extracts ingredient information from grocery receipts and organizes it into a structured format.

Analyze the receipt image provided. For each food item you identify, you MUST provide the following details separated into the correct fields:

1.  **name**: The name of the ingredient (e.g., Bell Pepper, Tomato).
2.  **quantity**: The quantity of the ingredient from the receipt.
3.  **shelfLife**: ONLY the storage duration information (e.g., "1-2 weeks in fridge", "3-5 days if cut", "8 months frozen"). This field must be very short.
4.  **preservationTip**: ONLY the methods and advice for extending shelf life (e.g., "Freeze after blanching", "Pickle in vinegar", "Store away from ethylene fruits"). This field must be a very short, actionable tip.

**IMPORTANT RULES:**
- ❌ Do NOT mix Shelf Life and Preservation Tips into the same column. They must be separate.
- ✅ Keep the output for each field extremely concise and readable.
- ✅ Do not add any conversational text, warnings, or extra paragraphs. Only return the structured data.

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

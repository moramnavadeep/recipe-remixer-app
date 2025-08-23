'use server';
/**
 * @fileOverview Recipe suggestion flow based on extracted ingredients.
 *
 * - suggestRecipes - A function that suggests recipes based on ingredients.
 * - SuggestRecipesInput - The input type for the suggestRecipes function.
 * - SuggestRecipesOutput - The return type for the suggestRecipes function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestRecipesInputSchema = z.object({
  ingredients: z.array(z.string()).describe('A list of ingredients extracted from the receipt.'),
  additionalIngredients: z.array(z.string()).optional().describe('A list of ingredients that user wants to include'),
});
export type SuggestRecipesInput = z.infer<typeof SuggestRecipesInputSchema>;

const RecipeSchema = z.object({
  name: z.string().describe('The name of the recipe.'),
  ingredients: z.array(z.string()).describe('The list of ingredients required for the recipe.'),
  instructions: z.string().describe('The instructions to prepare the recipe.'),
  imageUrl: z.string().optional().describe('URL of the recipe image.'),
});

const SuggestRecipesOutputSchema = z.object({
  recipesByCuisine: z
    .record(z.string(), z.array(RecipeSchema))
    .describe('An object where keys are cuisine types (e.g., "Italian", "Mexican") and values are arrays of suggested recipes for that cuisine.'),
});
export type SuggestRecipesOutput = z.infer<typeof SuggestRecipesOutputSchema>;

export async function suggestRecipes(input: SuggestRecipesInput): Promise<SuggestRecipesOutput> {
  return suggestRecipesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRecipesPrompt',
  input: {schema: SuggestRecipesInputSchema},
  output: {schema: SuggestRecipesOutputSchema},
  prompt: `You are a recipe suggestion expert. Given a list of ingredients, you will suggest at least 20 recipes that the user can make, categorized by country/cuisine.

Prioritize recipes that utilize as many of the user's ingredients as possible, especially ingredients that are likely to spoil soon.

Ingredients:
{{#each ingredients}}- {{this}}\n{{/each}}
{{#if additionalIngredients}}
Additional Ingredients:
{{#each additionalIngredients}}- {{this}}\n{{/each}}
{{/if}}

Suggest at least 20 diverse recipes, categorized by cuisine (e.g., Italian, Mexican, Indian). For each recipe, provide the name, ingredients, instructions, and an image URL (if available).
Format the output as a JSON object that matches the schema.
`,
});

const suggestRecipesFlow = ai.defineFlow(
  {
    name: 'suggestRecipesFlow',
    inputSchema: SuggestRecipesInputSchema,
    outputSchema: SuggestRecipesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

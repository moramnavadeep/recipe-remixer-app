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
  cuisine: z.string().optional().describe('The desired cuisine for the recipes (e.g., Italian, Mexican).'),
  category: z.string().optional().describe('The desired meal category (e.g., Breakfast, Lunch, Dinner, Snack).'),
});
export type SuggestRecipesInput = z.infer<typeof SuggestRecipesInputSchema>;

const RecipeSchema = z.object({
  name: z.string().describe('The name of the recipe.'),
  ingredients: z.array(z.string()).describe('The list of ingredients required for the recipe.'),
  instructions: z.string().describe('The instructions to prepare the recipe.'),
  imageUrl: z.string().optional().describe('URL of an image for the recipe.'),
});

const SuggestRecipesOutputSchema = z.object({
  recipes: z
    .array(RecipeSchema)
    .describe('A list of 5 diverse recipes.'),
});
export type SuggestRecipesOutput = z.infer<typeof SuggestRecipesOutputSchema>;

export async function suggestRecipes(input: SuggestRecipesInput): Promise<SuggestRecipesOutput> {
  return suggestRecipesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestRecipesPrompt',
  input: {schema: SuggestRecipesInputSchema},
  output: {schema: SuggestRecipesOutputSchema},
  prompt: `You are a recipe suggestion expert. Given a list of ingredients, suggest 5 diverse recipes.
{{#if cuisine}}
The user has requested recipes from the following cuisine: {{cuisine}}. Please prioritize recipes from this cuisine.
{{/if}}
{{#if category}}
The user has requested recipes for the following meal category: {{category}}. Please prioritize recipes for this meal type.
{{/if}}

Ingredients:
{{#each ingredients}}- {{this}}\n{{/each}}
{{#if additionalIngredients}}
Additional Ingredients:
{{#each additionalIngredients}}- {{this}}\n{{/each}}
{{/if}}

For each recipe, provide the name, ingredients, and instructions.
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

    if (!output) {
        return { recipes: [] };
    }

    // Add placeholder images to recipes that don't have one
    output.recipes = output.recipes.map(recipe => ({
        ...recipe,
        imageUrl: recipe.imageUrl || `https://placehold.co/600x400.png`
    }));

    return output;
  }
);

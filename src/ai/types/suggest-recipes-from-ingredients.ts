/**
 * @fileOverview Types for the suggest recipes from ingredients flow.
 *
 * This file defines the input and output types for the suggestRecipes flow.
 * It exports:
 * - SuggestRecipesInputSchema - The Zod schema for the input.
 * - SuggestRecipesInput - The TypeScript type for the input.
 * - SuggestRecipesOutputSchema - The Zod schema for the output.
 * - SuggestRecipesOutput - The TypeScript type for the output.
 * - RecipeSchema - The Zod schema for a single recipe.
 */
import {z} from 'genkit';

export const SuggestRecipesInputSchema = z.object({
  ingredients: z.array(z.string()).describe('A list of ingredients extracted from the receipt.'),
  additionalIngredients: z.array(z.string()).optional().describe('A list of ingredients that user wants to include'),
  cuisine: z.string().optional().describe('The desired cuisine for the recipes (e.g., Italian, Mexican).'),
  category: z.string().optional().describe('The desired meal category (e.g., Breakfast, Lunch, Dinner, Snack).'),
  favoriteRecipes: z.array(z.string()).optional().describe('A list of the user\'s favorite recipe names to influence suggestions.'),
});
export type SuggestRecipesInput = z.infer<typeof SuggestRecipesInputSchema>;

export const RecipeSchema = z.object({
  name: z.string().describe('The name of the recipe.'),
  ingredients: z.array(z.string()).describe('The list of ingredients required for the recipe.'),
  instructions: z.string().describe('The instructions to prepare the recipe.'),
  imageUrl: z.string().optional().describe('URL of an image for the recipe.'),
  priorityScore: z.number().optional().describe('A score indicating the priority of the recipe based on expiring ingredients.'),
  usesExpiringIngredient: z.boolean().optional().describe('Whether the recipe uses an ingredient that is expiring soon.'),
});

export const SuggestRecipesOutputSchema = z.object({
  recipes: z
    .array(RecipeSchema)
    .describe('A list of 5 diverse recipes.'),
});
export type SuggestRecipesOutput = z.infer<typeof SuggestRecipesOutputSchema>;

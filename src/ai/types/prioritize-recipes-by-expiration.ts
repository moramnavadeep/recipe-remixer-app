/**
 * @fileOverview Types for the prioritize recipes by expiration flow.
 *
 * This file defines the input and output types for the prioritizeRecipesByExpiration flow.
 * It exports:
 * - PrioritizeRecipesByExpirationInputSchema - The Zod schema for the input.
 * - PrioritizeRecipesByExpirationInput - The TypeScript type for the input.
 * - PrioritizeRecipesByExpirationOutputSchema - The Zod schema for the output.
 * - PrioritizeRecipesByExpirationOutput - The TypeScript type for the output.
 */
import {z} from 'genkit';

const IngredientSchema = z.object({
  name: z.string().describe('The name of the ingredient.'),
  expirationDate: z.string().optional().describe('The expiration date of the ingredient in ISO 8601 format (YYYY-MM-DD).'),
  quantity: z.number().describe('The quantity of the ingredient.'),
  shelfLife: z.string().optional().describe('The typical shelf life of the ingredient.')
});

const RecipeSchema = z.object({
  name: z.string().describe('The name of the recipe.'),
  ingredients: z.array(z.string()).describe('A list of ingredient names required for the recipe.'),
  instructions: z.string().describe('Instructions for the recipe.'),
  imageUrl: z.string().optional().describe('URL of the recipe image.'),
});

export const PrioritizeRecipesByExpirationInputSchema = z.object({
  recipes: z.array(RecipeSchema).describe('A list of recipe suggestions.'),
  ingredients: z.array(IngredientSchema).describe('A list of ingredients with their expiration dates.'),
});
export type PrioritizeRecipesByExpirationInput = z.infer<typeof PrioritizeRecipesByExpirationInputSchema>;

const PrioritizedRecipeSchema = RecipeSchema.extend({
  priorityScore: z.number().describe('A score indicating the priority of the recipe based on expiring ingredients.'),
  usesExpiringIngredient: z.boolean().describe('Whether the recipe uses an ingredient that is expiring soon.'),
});

export const PrioritizeRecipesByExpirationOutputSchema = z.array(PrioritizedRecipeSchema).describe('A prioritized list of recipes with priority scores.');
export type PrioritizeRecipesByExpirationOutput = z.infer<typeof PrioritizeRecipesByExpirationOutputSchema>;

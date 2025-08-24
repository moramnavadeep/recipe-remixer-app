'use server';
/**
 * @fileOverview This file contains a Genkit flow that prioritizes recipe suggestions based on ingredients that are likely to expire soon.
 *
 * - prioritizeRecipesByExpiration - A function that takes a list of recipes and ingredients with expiration dates and returns a prioritized list of recipes.
 */

import {ai} from '@/ai/genkit';
import {
    PrioritizeRecipesByExpirationInput,
    PrioritizeRecipesByExpirationInputSchema,
    PrioritizeRecipesByExpirationOutput,
    PrioritizeRecipesByExpirationOutputSchema
} from '@/ai/types/prioritize-recipes-by-expiration';


export async function prioritizeRecipesByExpiration(input: PrioritizeRecipesByExpirationInput): Promise<PrioritizeRecipesByExpirationOutput> {
  return prioritizeRecipesByExpirationFlow(input);
}

const prioritizeRecipesByExpirationFlow = ai.defineFlow(
  {
    name: 'prioritizeRecipesByExpirationFlow',
    inputSchema: PrioritizeRecipesByExpirationInputSchema,
    outputSchema: PrioritizeRecipesByExpirationOutputSchema,
  },
  async (input) => {
    const recipesWithPriority = input.recipes.map(recipe => {
      let priorityScore = 0;
      let usesExpiringIngredient = false;

      recipe.ingredients.forEach(ingredientName => {
        // Find the matching ingredient from the user's list
        const ingredient = input.ingredients.find(i => i.name.toLowerCase() === ingredientName.toLowerCase());
        if (ingredient && ingredient.expirationDate) {
          try {
            const expirationDate = new Date(ingredient.expirationDate);
            const now = new Date();
            const timeDiff = expirationDate.getTime() - now.getTime();
            const daysUntilExpiration = Math.ceil(timeDiff / (1000 * 3600 * 24));

            if (daysUntilExpiration <= 3) {
              priorityScore += 5; // High priority
              usesExpiringIngredient = true;
            } else if (daysUntilExpiration <= 7) {
              priorityScore += 2; // Medium priority
              usesExpiringIngredient = true;
            } else {
              priorityScore += 1; // Low priority
            }
          } catch(e) {
            // Ignore invalid dates
          }
        }
      });

      return {
        ...recipe,
        priorityScore,
        usesExpiringIngredient
      };
    });

    // Sort recipes by priority score (highest first)
    recipesWithPriority.sort((a, b) => b.priorityScore - a.priorityScore);

    return recipesWithPriority;
  }
);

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

const prompt = ai.definePrompt({
  name: 'prioritizeRecipesByExpirationPrompt',
  input: {schema: PrioritizeRecipesByExpirationInputSchema},
  output: {schema: PrioritizeRecipesByExpirationOutputSchema},
  prompt: `You are an expert recipe prioritzation assistant. Given a list of recipes and ingredients with expiration dates, you will return a prioritized list of recipes.

  The priority should be determined by how many ingredients in the recipe are expiring soon. Recipes that use ingredients that are expiring sooner should be prioritized higher.
  Each recipe should be given a priorityScore that represents the priority of the recipe. The higher the score, the higher the priority.

  Recipes:
  {{#each recipes}}
  - Name: {{name}}
    Ingredients: {{ingredients}}
  {{/each}}

  Ingredients with Expiration Dates:
  {{#each ingredients}}
  - Name: {{name}}
    Expiration Date: {{expirationDate}}
  {{/each}}

  Prioritized Recipes (highest priority first):
  {{#each recipes}}
  - Name: {{name}}
    Priority Score: // Calculate the priority score based on expiring ingredients.
  {{/each}}
  Return the recipes with the added 'priorityScore' field.
  {
    "priorityScore": 0
  }
  `,
});

const prioritizeRecipesByExpirationFlow = ai.defineFlow(
  {
    name: 'prioritizeRecipesByExpirationFlow',
    inputSchema: PrioritizeRecipesByExpirationInputSchema,
    outputSchema: PrioritizeRecipesByExpirationOutputSchema,
  },
  async input => {
    // Calculate priority scores based on expiring ingredients
    const recipesWithPriority = input.recipes.map(recipe => {
      let priorityScore = 0;

      recipe.ingredients.forEach(ingredientName => {
        const ingredient = input.ingredients.find(i => i.name === ingredientName);
        if (ingredient) {
          const expirationDate = new Date(ingredient.expirationDate);
          const now = new Date();
          const timeDiff = expirationDate.getTime() - now.getTime();
          const daysUntilExpiration = Math.ceil(timeDiff / (1000 * 3600 * 24));

          // Adjust the score based on how soon the ingredient expires.
          if (daysUntilExpiration <= 7) {  // Expires within a week
            priorityScore += 3;
          } else if (daysUntilExpiration <= 14) { // Expires within two weeks
            priorityScore += 2;
          } else {
            priorityScore += 1;
          }
        }
      });

      return {
        ...recipe,
        priorityScore,
      };
    });

    // Sort recipes by priority score (highest first)
    recipesWithPriority.sort((a, b) => b.priorityScore - a.priorityScore);

    return recipesWithPriority as PrioritizeRecipesByExpirationOutput;
  }
);

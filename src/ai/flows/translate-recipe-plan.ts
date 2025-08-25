
'use server';
/**
 * @fileOverview A flow to translate a full recipe plan into a specified language.
 *
 * - translateRecipePlan - A function that takes a recipe plan object and a target language,
 *   and returns the fully translated recipe plan.
 */

import { ai } from '@/ai/genkit';
import {
  TranslateRecipePlanInputSchema,
  TranslateRecipePlanOutputSchema,
  TranslateRecipePlanInput,
  TranslateRecipePlanOutput,
} from '@/ai/types/translate-recipe-plan';

export async function translateRecipePlan(input: TranslateRecipePlanInput): Promise<TranslateRecipePlanOutput> {
  return translateRecipePlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateRecipePlanPrompt',
  input: { schema: TranslateRecipePlanInputSchema },
  output: { schema: TranslateRecipePlanOutputSchema },
  prompt: `Translate the following entire recipe plan into {{targetLanguage}}.

You MUST translate all fields: recipeName, description, each ingredient in the ingredients array, and both the stepTitle and instructions for each step in the steps array.

Maintain the original JSON structure precisely. The keys (e.g., "recipeName", "stepTitle") must remain in English.

Original Recipe Plan:
Recipe Name: {{recipePlan.recipeName}}
Description: {{recipePlan.description}}

Ingredients:
{{#each recipePlan.ingredients}}
- {{this}}
{{/each}}

Steps:
{{#each recipePlan.steps}}
Step {{add @index 1}}: {{this.stepTitle}}
Instructions: {{this.instructions}}
{{/each}}

Return the translated content in the specified JSON format.
`,
});

const translateRecipePlanFlow = ai.defineFlow(
  {
    name: 'translateRecipePlanFlow',
    inputSchema: TranslateRecipePlanInputSchema,
    outputSchema: TranslateRecipePlanOutputSchema,
  },
  async (input) => {
    if (input.targetLanguage === 'en') {
      return { translatedRecipePlan: input.recipePlan };
    }
    const { output } = await prompt(input);
    return output!;
  }
);

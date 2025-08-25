
/**
 * @fileOverview Types for the translate recipe plan flow.
 * 
 * This file defines the input and output types for the translateRecipePlan flow.
 */
import { z } from 'genkit';
import { GenerateRecipePlanOutputSchema } from './generate-recipe-plan';

export const TranslateRecipePlanInputSchema = z.object({
  recipePlan: GenerateRecipePlanOutputSchema,
  targetLanguage: z.string().describe('The language to translate the recipe plan into (e.g., "es", "fr", "hi").'),
});
export type TranslateRecipePlanInput = z.infer<typeof TranslateRecipePlanInputSchema>;

export const TranslateRecipePlanOutputSchema = z.object({
  translatedRecipePlan: GenerateRecipePlanOutputSchema.describe('The recipe plan translated into the target language.'),
});
export type TranslateRecipePlanOutput = z.infer<typeof TranslateRecipePlanOutputSchema>;

/**
 * @fileOverview Types for the generate recipe video flow.
 *
 * This file defines the input and output types for the generateRecipeVideo flow.
 */
import { z } from 'genkit';

export const GenerateRecipeVideoInputSchema = z.object({
    recipeName: z.string().describe('The name of the recipe to generate a video for.'),
    imageUrl: z.string().describe('URL of an image of the recipe to use as a reference.'),
});
export type GenerateRecipeVideoInput = z.infer<typeof GenerateRecipeVideoInputSchema>;

export const GenerateRecipeVideoOutputSchema = z.object({
    videoUrl: z.string().describe('URL of the generated video as a data URI.'),
});
export type GenerateRecipeVideoOutput = z.infer<typeof GenerateRecipeVideoOutputSchema>;

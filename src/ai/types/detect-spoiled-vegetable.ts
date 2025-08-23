/**
 * @fileOverview Types for the detect spoiled vegetable flow.
 *
 * This file defines the input and output types for the detectSpoiledVegetable flow.
 * It exports:
 *  - DetectSpoiledVegetableInputSchema - The Zod schema for the input.
 *  - DetectSpoiledVegetableInput - The TypeScript type for the input.
 *  - DetectSpoiledVegetableOutputSchema - The Zod schema for the output.
 *  - DetectSpoiledVegetableOutput - The TypeScript type for the output.
 */
import {z} from 'genkit';

export const DetectSpoiledVegetableInputSchema = z.object({
  vegetableName: z.string().describe('The name of the vegetable.'),
  vegetableImageUri: z
    .string()
    .describe(
      "An image of a vegetable, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type DetectSpoiledVegetableInput = z.infer<typeof DetectSpoiledVegetableInputSchema>;

export const DetectSpoiledVegetableOutputSchema = z.object({
  isSpoiled: z.boolean().describe('Whether the vegetable is likely spoiled or not.'),
  reason: z.string().describe('The reasoning behind the determination.'),
  confidence: z.number().min(0).max(1).describe('The confidence score of the prediction, from 0 to 1.'),
});
export type DetectSpoiledVegetableOutput = z.infer<typeof DetectSpoiledVegetableOutputSchema>;

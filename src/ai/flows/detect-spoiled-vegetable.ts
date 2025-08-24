'use server';
/**
 * @fileOverview A flow to detect if a vegetable is spoiled from an image.
 *
 * - detectSpoiledVegetable - A function that analyzes a vegetable's image to check for spoilage.
 */

import {ai} from '@/ai/genkit';
import {
    DetectSpoiledVegetableInput, 
    DetectSpoiledVegetableInputSchema, 
    DetectSpoiledVegetableOutput, 
    DetectSpoiledVegetableOutputSchema
} from '@/ai/types/detect-spoiled-vegetable';


export async function detectSpoiledVegetable(input: DetectSpoiledVegetableInput): Promise<DetectSpoiledVegetableOutput> {
  return detectSpoiledVegetableFlow(input);
}

const prompt = ai.definePrompt({
  name: 'detectSpoiledVegetablePrompt',
  input: {schema: DetectSpoiledVegetableInputSchema},
  output: {schema: DetectSpoiledVegetableOutputSchema},
  prompt: `You are a food safety expert with a specialization in identifying spoiled produce.
  Analyze the image of the vegetable and determine if it is spoiled. Look for clear signs of spoilage like mold, discoloration, mushy texture, or wilting.
  Provide a clear "yes" or "no" determination for whether it's spoiled, a brief reason for your assessment, and a precise, fine-grained confidence score between 0.0 and 1.0 based on the visual evidence. For example, if the evidence is ambiguous, the score should be closer to 0.5. If signs of spoilage are very clear, it should be closer to 1.0.
  
  Vegetable Name: {{{vegetableName}}}
  Image: {{media url=vegetableImageUri}}
  `,
});

const detectSpoiledVegetableFlow = ai.defineFlow(
  {
    name: 'detectSpoiledVegetableFlow',
    inputSchema: DetectSpoiledVegetableInputSchema,
    outputSchema: DetectSpoiledVegetableOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input, { model: 'googleai/gemini-2.0-flash' });
      return output!;
    } catch (err) {
      console.error("Vegetable detection failed:", err, "input:", input);
      return {
        isSpoiled: false,
        reason: "Analysis failed. Please try again with a clearer image.",
        confidence: 0.0,
      };
    }
  }
);

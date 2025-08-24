'use server';
/**
 * @fileOverview A flow to generate a video for a recipe.
 *
 * - generateRecipeVideo - A function that generates a video based on a recipe.
 */
import { ai } from '@/ai/genkit';
import { GenerateRecipeVideoInput, GenerateRecipeVideoInputSchema, GenerateRecipeVideoOutput, GenerateRecipeVideoOutputSchema } from '@/ai/types/generate-recipe-video';

export async function generateRecipeVideo(input: GenerateRecipeVideoInput): Promise<GenerateRecipeVideoOutput> {
    return generateRecipeVideoFlow(input);
}

const generateRecipeVideoFlow = ai.defineFlow(
  {
    name: 'generateRecipeVideoFlow',
    inputSchema: GenerateRecipeVideoInputSchema,
    outputSchema: GenerateRecipeVideoOutputSchema,
  },
  async ({ recipeName, imageUrl }) => {
    let { operation } = await ai.generate({
      model: 'googleai/veo-2.0-generate-001',
      prompt: [
        { text: `A dynamic, appetizing video showing the preparation of "${recipeName}". Start with a beautiful shot of the final dish, then show quick, energetic clips of ingredients being chopped and cooked.`},
        { media: { url: imageUrl }}
      ],
      config: {
        durationSeconds: 5,
        aspectRatio: '16:9',
      },
    });

    if (!operation) {
        throw new Error('Expected the model to return an operation');
    }

    // Wait for the operation to complete
    while (!operation.done) {
        // Wait for 5 seconds before checking again
        await new Promise((resolve) => setTimeout(resolve, 5000));
        operation = await ai.checkOperation(operation);
    }
    
    if (operation.error) {
        throw new Error('Failed to generate video: ' + operation.error.message);
    }

    const video = operation.output?.message?.content.find((p) => !!p.media && p.media.contentType?.startsWith('video/'));
    if (!video || !video.media?.url) {
        throw new Error('Failed to find the generated video in the operation result');
    }

    // The URL from Veo is temporary and needs the API key to be accessed.
    // We'll fetch it server-side and convert to a data URI to send to the client.
    const fetch = (await import('node-fetch')).default;
    const videoDownloadResponse = await fetch(
        `${video.media.url}&key=${process.env.GEMINI_API_KEY}`
    );

    if (!videoDownloadResponse.ok || !videoDownloadResponse.body) {
        throw new Error(`Failed to download video from ${video.media.url}. Status: ${videoDownloadResponse.status}`);
    }

    const videoBuffer = await videoDownloadResponse.arrayBuffer();
    const videoBase64 = Buffer.from(videoBuffer).toString('base64');

    return {
      videoUrl: `data:${video.media.contentType || 'video/mp4'};base64,${videoBase64}`,
    };
  }
);


'use server';

import { extractIngredients } from '@/ai/flows/extract-ingredients-from-receipt';
import { suggestRecipes } from '@/ai/flows/suggest-recipes-from-ingredients';
import { generateRecipeImage } from '@/ai/flows/generate-recipe-image';
import { detectSpoiledVegetable } from '@/ai/flows/detect-spoiled-vegetable';
import { sendExpirationAlerts } from '@/ai/flows/send-expiration-alerts';
import { generateRecipePlan } from '@/ai/flows/generate-recipe-plan';
import { generateRecipeAudio } from '@/ai/flows/generate-recipe-audio';
import { translateRecipe } from '@/ai/flows/translate-recipe';

import type { ExtractIngredientsOutput } from '@/ai/types/extract-ingredients-from-receipt';
import type { SuggestRecipesInput, SuggestRecipesOutput, Recipe } from '@/ai/types/suggest-recipes-from-ingredients';
import type { GenerateRecipeImageInput } from '@/ai/types/generate-recipe-image';
import type { DetectSpoiledVegetableInput } from '@/ai/types/detect-spoiled-vegetable';
import type { GenerateRecipePlanInput } from '@/ai/types/generate-recipe-plan';
import type { GenerateRecipeAudioInput } from '@/ai/types/generate-recipe-audio';
import type { TranslateRecipeInput, TranslateRecipeOutput } from '@/ai/types/translate-recipe';
import type { UserProfile, Location } from '@/types/user';

import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';


export async function handleExtractIngredients(receiptDataUri: string): Promise<ExtractIngredientsOutput> {
  if (!receiptDataUri || !receiptDataUri.startsWith('data:image/')) {
    throw new Error('Invalid receipt image data.');
  }
  const input = { receiptDataUri };
  try {
    const output = await extractIngredients(input);
    // The AI might return an empty list if it can't find ingredients, which is not an error.
    // The UI should handle the case of an empty ingredient list.
    if (!output || !output.ingredients) {
        return { ingredients: [] };
    }
    return output;
  } catch (error) {
    console.error('Error extracting ingredients:', error);
    throw new Error('Failed to process receipt. The AI may be experiencing high load. Please try again.');
  }
}

export async function handleSuggestRecipes(ingredients: ExtractIngredientsOutput['ingredients'], additionalIngredients: string[], cuisine: string, category: string, favoriteRecipes: string[]): Promise<SuggestRecipesOutput> {
  if (!ingredients || ingredients.length === 0) {
    throw new Error('No ingredients provided.');
  }
  const ingredientNames = ingredients.map(i => i.name);
  const input: SuggestRecipesInput = { ingredients: ingredientNames, additionalIngredients, cuisine, category, favoriteRecipes };
  try {
    const recipeSuggestions = await suggestRecipes(input);
    return recipeSuggestions;
  } catch (error) {
    console.error('Error suggesting recipes:', error);
    throw new Error('Failed to generate recipe suggestions. The AI may be experiencing high load. Please try again in a moment.');
  }
}

export async function handleGenerateImage(recipeName: string) {
  if (!recipeName) {
    throw new Error('No recipe name provided.');
  }
  const input: GenerateRecipeImageInput = recipeName;
  const output = await generateRecipeImage(input);
  return output;
}

export async function handleDetectSpoilage(vegetableName: string, vegetableImageUri: string) {
  if (!vegetableName || !vegetableImageUri) {
    throw new Error('Vegetable name and image are required.');
  }
  const input: DetectSpoiledVegetableInput = { vegetableName, vegetableImageUri };
  try {
    const output = await detectSpoiledVegetable(input);
    return output;
  } catch (error) {
    console.error('Error detecting spoilage:', error);
    throw new Error('Failed to analyze vegetable. The AI may be experiencing high load. Please try again in a moment.');
  }
}

export async function handleSendExpirationAlerts(ingredients: ExtractIngredientsOutput['ingredients']) {
  const phoneNumber = process.env.TO_PHONE_NUMBER;
  if (!phoneNumber) {
    throw new Error("Phone number is not configured in environment variables.");
  }
  if (!ingredients || ingredients.length === 0) {
    throw new Error("No ingredients to check.");
  }

  try {
    // @ts-ignore
    const result = await sendExpirationAlerts({ ingredients, phoneNumber });
    return result.message;
  } catch (error: any) {
    console.error("Error sending expiration alerts:", error);
    throw new Error(error.message || 'Failed to send expiration alerts.');
  }
}

export async function handleGenerateRecipePlan(recipeName: string) {
    if (!recipeName) {
        throw new Error('Recipe name is required.');
    }
    const input: GenerateRecipePlanInput = { recipeName };
    try {
        const output = await generateRecipePlan(input);
        return output;
    } catch (error) {
        console.error('Error generating recipe plan:', error);
        throw new Error('Failed to generate recipe plan. The AI may be experiencing high load. Please try again.');
    }
}

export async function handleGenerateRecipeAudio(text: string, language: string) {
    if (!text || !language) {
        throw new Error('Text and language are required to generate audio.');
    }
    const input: GenerateRecipeAudioInput = { text, language };
    try {
        const output = await generateRecipeAudio(input);
        return output;
    } catch (error) {
        console.error('Error generating recipe audio:', error);
        throw new Error('Failed to generate recipe audio. Please try again.');
    }
}

export async function handleTranslateRecipe(recipe: Omit<Recipe, 'imageUrl'>, targetLanguage: string): Promise<TranslateRecipeOutput> {
    if (!recipe || !targetLanguage) {
        throw new Error('Recipe content and target language are required.');
    }
    const input: TranslateRecipeInput = { recipe, targetLanguage };
    try {
        const output = await translateRecipe(input);
        return output;
    } catch (error) {
        console.error('Error translating recipe:', error);
        throw new Error('Failed to translate recipe. Please try again.');
    }
}

export async function handleCreateUser(user: { uid: string; email: string | null; displayName: string | null; photoURL: string | null; }) {
    if (!user || !user.uid) {
        throw new Error("Invalid user data provided.");
    }
    const userRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userRef);

    const userData: Partial<UserProfile> = {
        uid: user.uid,
        email: user.email || '',
        displayName: user.displayName || 'Anonymous User',
        photoURL: user.photoURL || '',
    };
    
    if (!userDoc.exists()) {
        // If the document does not exist, create it with a createdAt timestamp.
        await setDoc(userRef, {
            ...userData,
            location: null,
            createdAt: new Date().toISOString(),
        });
    } else {
        // If the document exists, update it, but don't overwrite createdAt or location.
        await setDoc(userRef, userData, { merge: true });
    }
}

export async function handleGetUserProfile(uid: string): Promise<UserProfile | null> {
    if (!uid) return null;
    try {
        const userRef = doc(db, 'users', uid);
        const userDoc = await getDoc(userRef);
        if (userDoc.exists()) {
            return userDoc.data() as UserProfile;
        }
        return null;
    } catch (error) {
        console.error("Error getting user profile:", error);
        // Don't throw, just return null. The UI can handle a missing profile.
        return null;
    }
}

export async function handleUpdateUserLocation(uid: string, location: Location) {
    if (!uid || !location) {
        throw new Error("User ID and location are required.");
    }
    const userRef = doc(db, 'users', uid);
    try {
        await updateDoc(userRef, { location });
    } catch (error) {
        console.error("Error updating user location:", error);
        throw new Error("Could not update user location in the database.");
    }
}

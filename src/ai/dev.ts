import { config } from 'dotenv';
config();

import '@/ai/flows/extract-ingredients-from-receipt.ts';
import '@/ai/flows/suggest-recipes-from-ingredients.ts';
import '@/ai/flows/prioritize-recipes-by-expiration.ts';
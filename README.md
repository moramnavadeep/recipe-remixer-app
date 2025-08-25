
# Recipe Remixer

Recipe Remixer is a smart kitchen assistant that transforms photos of your pantry items or grocery receipts into delicious, customized meal ideas. It helps you reduce food waste, discover new recipes, and even find local places to donate surplus food.

## How to Use This App

Welcome to Recipe Remixer! Here’s a quick guide to get you started.

### 1. Upload Your Pantry Items
- **Get Started**: On the homepage, click on the **Upload Your Pantry Items** card.
- **Upload an Image**: You can either click the upload area to browse for a photo on your device or simply drag and drop an image file. This can be a picture of your grocery receipt or the items on your counter or in your pantry.
- **Extract Ingredients**: After uploading, click the **"Extract Ingredients"** button. The app's AI will analyze the image and list out all the ingredients it identifies.

### 2. Get Recipe Suggestions
- **Review Your List**: You'll see a list of ingredients the AI found. You can remove any incorrect items by clicking the 'x' on the ingredient badge.
- **Add More Items**: Have other staples on hand like olive oil or spices? Type them into the "Add more items" input field.
- **Customize**: You can optionally specify a cuisine (like "Italian") or a meal category (like "Dinner") to tailor the suggestions.
- **Suggest Recipes**: Click the **"Suggest Recipes"** button. The app will generate a list of recipes you can make with your ingredients, complete with AI-generated images.

### 3. Explore and Save Recipes
- **View Recipes**: Browse the suggested recipe cards. If you see one you like, click **"View Recipe"** to see the full details.
- **Recipe Details**: A dialog will open showing the recipe's ingredients and step-by-step instructions.
- **Favorite Recipes**: Click the **heart icon** on any recipe card to save it to your favorites. You can view all your saved recipes by clicking the "My Favorites" tab.

### 4. Use the Media Hub
- **Translate**: In the recipe details view, you can translate the recipe into several languages using the dropdown menu.
- **Listen to Instructions**: Click the **"Listen"** button to generate an audio version of the recipe instructions in your selected language. An audio player will appear, allowing you to play, pause, and listen along as you cook.

### 5. Check if Your Food is Fresh
- **Freshness Check**: In the ingredients list, each item has a small **microscope icon**. Click it to open the Freshness Checker.
- **Use Your Camera**: Allow the app to access your camera. Point it at the vegetable you want to check.
- **Scan**: Click the **"Scan Vegetable"** button. The AI will analyze the item and tell you if it looks fresh or spoiled, along with a reason.

### 6. Donate Surplus Food
- **Community Hub**: Don't let good food go to waste! From the homepage, click on the **Community Hub** card.
- **Find Donation Centers**: Allow the app to use your location, and it will show you a list of nearby charities, food banks, and other organizations where you can donate surplus food.

### 7. Plan a Specific Meal
- **Planner Mode**: On the ingredients screen, you can toggle from "Suggestions" to **"Planner"** mode.
- **Generate a Plan**: Type the name of any dish you want to cook (e.g., "Lasagna") and click **"Generate Plan"**. The AI will create a detailed description, ingredient list, and step-by-step cooking workflow for that specific meal.

## Technologies Used

This application was built with a modern, AI-first technology stack. Here’s a breakdown of the key components and links to their official sites.

### Core Framework & Frontend
- **[Next.js](https://nextjs.org/)**: The application is built with Next.js, a powerful React framework that enables features like server-side rendering, static site generation, and a seamless developer experience with its App Router.
- **[React](https://react.dev/)**: The user interface is built using React, a JavaScript library for building component-based, interactive UIs.
- **[TypeScript](https://www.typescriptlang.org/)**: The entire codebase is written in TypeScript, which adds static typing to JavaScript to improve code quality and catch errors early.
- **[Tailwind CSS](https://tailwindcss.com/)**: All styling is handled by Tailwind CSS, a utility-first CSS framework that allows for rapid UI development without writing custom CSS.
- **[ShadCN UI](https://ui.shadcn.com/)**: The UI components (like Buttons, Cards, and Dialogs) are from the ShadCN UI library, which provides beautifully designed, accessible components that are easy to customize.

### AI & Backend
- **[Genkit](https://firebase.google.com/docs/genkit)**: All AI functionality is powered by Genkit, an open-source framework from Google that helps developers build, deploy, and monitor production-ready AI applications. Genkit orchestrates all calls to the Gemini models.
- **[Firebase](https://firebase.google.com/)**: Firebase provides the backend services for the application.
  - **[Firebase Authentication](https://firebase.google.com/docs/auth)**: Handles all user sign-up and login functionality securely.
  - **[Firebase Firestore](https://firebase.google.com/docs/firestore)**: A NoSQL database used to store user profile data.

### Google AI Models
The application leverages several powerful models from the Gemini family to deliver its intelligent features.
- **[Gemini 2.0 Flash](https://deepmind.google/technologies/gemini/flash/)**: A fast and versatile multimodal model used for:
  - Extracting ingredients from images (`extract-ingredients-from-receipt`).
  - Suggesting recipes from a list of ingredients (`suggest-recipes-from-ingredients`).
  - Analyzing food images for spoilage (`detect-spoiled-vegetable`).
  - Generating detailed meal plans (`generate-recipe-plan`).
  - Translating recipes (`translate-recipe`).
- **[Gemini 2.0 Flash Image Generation Model](https://cloud.google.com/vertex-ai/docs/generative-ai/image/overview)**: A specialized model used to create unique, high-quality images for each recipe suggestion (`generate-recipe-image`).
- **[Gemini 2.5 Flash TTS Model](https://cloud.google.com/vertex-ai/docs/generative-ai/text-to-speech/overview)**: A Text-to-Speech model that converts recipe instructions into natural-sounding audio (`generate-recipe-audio`).

This combination of technologies allows for a robust, scalable, and feature-rich application that integrates cutting-edge AI seamlessly into the user experience.

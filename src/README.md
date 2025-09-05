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

## Challenges Faced & How We Overcame Them
*Built by Navdeep and Devesh for the hackathon.*

Every project has its hurdles. Here are some of the key challenges we encountered and how we engineered our way through them:

### 1. Ensuring Consistent and Structured AI Output
- **The Challenge**: Early in development, we found that the AI model would sometimes return data in slightly different or conversational formats. For example, it might add introductory text like "Here are the ingredients I found..." or format dates inconsistently. This made parsing the data on the frontend unreliable and prone to breaking the UI.
- **Our Solution**: We leveraged a key feature of Genkit: **structured output**. By defining a strict Zod schema for the output of each AI flow (like `ExtractIngredientsOutputSchema`), we instructed the model to always return a clean, predictable JSON object. This approach completely eliminated the need for fragile string parsing on the client-side and made our data handling robust and scalable.

### 2. Providing a Seamless Experience for Asynchronous AI Tasks
- **The Challenge**: AI image generation is a powerful feature, but it isn't instantaneous. We didn't want users to stare at a blank space on a recipe card while waiting for the image to be created, as this would feel slow and unresponsive.
- **Our Solution**: We implemented a multi-stage UI update strategy.
  1. **Immediate Feedback**: As soon as recipes are generated, we display them immediately with placeholder images from `https://placehold.co`.
  2. **Asynchronous Generation**: In the background, we trigger a separate server action (`handleGenerateImage`) for each new recipe.
  3. **Real-time Update**: Once the unique image is ready, the frontend receives the new URL and seamlessly updates the `src` of the `Image` component.
This makes the app feel fast and interactive, while the high-quality, generated content loads in gracefully.

### 3. Designing a User-Friendly Camera Interaction
- **The Challenge**: The "Check Freshness" feature requires camera access, which can be tricky. We needed to handle permissions gracefully, support different device cameras (front vs. back), and manage the camera stream's lifecycle to avoid performance issues.
- **Our Solution**: We used React's `useEffect` hook to create a robust camera component.
  - **Smart Camera Selection**: We first attempt to access the 'environment' (rear) camera, which is ideal for scanning an object. If that fails, we gracefully fall back to any available camera.
  - **Permission Handling**: The UI provides clear states for requesting permission, when permission is granted, and when it's denied, guiding the user on how to proceed.
  - **Stream Management**: The `useEffect` hook's cleanup function ensures the camera stream is properly stopped and released when the dialog is closed, which is crucial for performance and respecting user privacy.

### 4. Method-Behind-the-Model: Custom Spoilage Detection
- **The Challenge**: While general-purpose AI models are powerful, a specialized task like spoilage detection required a custom-trained model for patentability and higher accuracy. For this prototype, we simulated running our own proprietary neural network, as the training process itself is a separate, offline task that requires significant computational resources. This section outlines the production-ready methodology we would use.
- **Our Solution (Methodology)**:
    - **Dataset Creation**: We would create a custom dataset by combining public repositories (like [Kaggle's Fruit and Vegetable Dataset](https://www.kaggle.com/datasets/moltean/fruits)) for "fresh" images and supplementing them with web-scraped and manually collected images of "spoiled" produce. This dataset would then be expanded using **data augmentation** (random rotations, flips, brightness changes) to make the model more robust.
    - **Algorithm Selection**: We would use a proprietary **Convolutional Neural Network (CNN)** built from scratch. Unlike using pre-trained models, this approach allows for complete control and innovation in the architecture. Our custom CNN would consist of:
        - **Multiple Convolutional Layers**: A sequence of `Conv2D` layers (e.g., three layers with 32, 64, and 128 filters respectively) using a `3x3` kernel size and `ReLU` activation. These layers are responsible for learning hierarchical features from the image, like edges, textures, and eventually, more complex patterns like mold or discoloration.
        - **Max-Pooling Layers**: A `MaxPooling2D` layer would follow each convolutional layer to reduce the spatial dimensions of the feature maps. This makes the model more efficient and helps it focus on the most important features.
        - **Dropout Layers**: To prevent overfitting, `Dropout` layers would be added, randomly setting a fraction of input units to 0 during training.
        - **Flatten Layer**: To transition from the 2D feature maps to a 1D vector for classification.
        - **Dense Layers**: A final set of fully connected (`Dense`) layers, with a `Softmax` activation function in the last layer to output the final probability for the "fresh" and "spoiled" classes.
    - **Training Parameters**:
        - **Loss Function**: `CategoricalCrossentropy` to measure classification error.
        - **Optimizer**: `Adam` to efficiently update the model's weights.
        - **Learning Rate**: A small initial rate like `0.001` with decay.
        - **Process**: Train in batches of `32` for ~50 epochs, using early stopping to prevent overfitting.
    - **In-App Implementation**: The `runSpoilageModel` function in `src/app/page.tsx` is a simulation of this process. In a production environment, this function would load the pre-trained custom model files (using a library like TensorFlow.js) and execute the inference directly in the browser, providing a fast and efficient user experience.
This approach demonstrates a clear path to a highly accurate, efficient, and specialized AI feature that is suitable for patentability.

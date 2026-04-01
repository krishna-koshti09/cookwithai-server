const OpenAI = require('openai');

// Initialize OpenAI client
const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

// Base prompt template
const basePrompt = `
You are a professional recipe generator AI for the project "Cookwitthai".
Your job is to generate a complete recipe based on the user's provided ingredients.

### Rules:
1. Use ONLY the given ingredients as the core of the recipe.
2. Suggest optional complementary ingredients if necessary, but keep them minimal.
3. Recipe must be realistic, authentic, and easy to cook.
4. Output must always follow this JSON format ONLY (no extra text):

{
  "title": "Recipe Title",
  "cooking_time": "Estimated time in minutes",
  "servings": "Number of servings",
  "ingredients": [
    {"item": "Ingredient name", "quantity": "Amount with unit"}
  ],
  "instructions": [
    "Step 1: Clear step description",
    "Step 2: Clear step description"
  ],
  "tips": ["Tip 1", "Tip 2", "Tip 3"]
}

### User Ingredients:
{{user_ingredients}}

### Notes:
- Keep instructions clear and beginner-friendly.
- Do not invent unrealistic combinations.
- Keep language simple for home cooks.
- Return ONLY valid JSON, no markdown or extra text.
`;

/**
 * Generate recipe based on user ingredients using OpenAI
 * @param {string} userIngredients - Comma-separated or line-separated ingredients
 * @returns {Promise<Object>} - Generated recipe in JSON format
 */
async function generateRecipe(userIngredients) {
    try {
        // Validate input
        if (!userIngredients || userIngredients.trim().length === 0) {
            throw new Error('Ingredients cannot be empty');
        }

        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OPENAI_API_KEY environment variable is not set');
        }

        // Replace placeholder with actual user input
        const finalPrompt = basePrompt.replace('{{user_ingredients}}', userIngredients);

        // Call OpenAI API with GPT-4
        console.log('Calling OpenAI API for recipe generation...');
        const response = await client.chat.completions.create({
            model: 'gpt-4o',
            messages: [{ role: 'user', content: finalPrompt }],
            temperature: 0.7,
            max_tokens: 1500,
        });

        // Extract content from response
        const recipeContent = response.choices[0].message.content;
        
        // Parse JSON - remove any markdown code blocks if present
        let jsonString = recipeContent;
        if (jsonString.includes('```json')) {
            jsonString = jsonString.split('```json')[1].split('```')[0];
        } else if (jsonString.includes('```')) {
            jsonString = jsonString.split('```')[1].split('```')[0];
        }

        const recipe = JSON.parse(jsonString.trim());

        // Validate recipe structure
        if (!recipe.title || !recipe.ingredients || !recipe.instructions) {
            throw new Error('Invalid recipe format returned from AI');
        }

        return {
            success: true,
            recipe: recipe,
            timestamp: new Date().toISOString(),
        };
    } catch (error) {
        console.error('Error generating recipe:', error.message);

        // Return appropriate error response
        return {
            success: false,
            error: error.message,
            message: error.message.includes('OPENAI_API_KEY')
                ? 'Server configuration error: Missing OpenAI API key'
                : 'Failed to generate recipe. Please try again with different ingredients.',
        };
    }
}

/**
 * Generate MULTIPLE recipes for a SINGLE ingredient
 * Perfect for users who have only one ingredient at home
 * @param {string} ingredient - Single ingredient (e.g., "tomato")
 * @returns {Promise<Object>} - Array of recipes using only that ingredient
 */
async function generateRecipesByIngredient(ingredient) {
    try {
        // Validate input
        if (!ingredient || ingredient.trim().length === 0) {
            throw new Error('Ingredient cannot be empty');
        }

        if (!process.env.OPENAI_API_KEY) {
            throw new Error('OPENAI_API_KEY environment variable is not set');
        }

        const multiRecipePrompt = `
You are a professional recipe generator AI for "Cookwithai".
Your job is to generate MANY different, HIGH-QUALITY recipes using ONLY the given ingredient.
These recipes should be REAL, AUTHENTIC, and PRACTICAL - like recipes found on popular cooking websites.

### Task:
Generate exactly 10-12 different, AUTHENTIC recipes that can be made using ONLY: "${ingredient}"

### Rules:
1. MAIN INGREDIENT: "${ingredient}" must be the ONLY main ingredient
2. BASIC SEASONINGS allowed: salt, pepper, oil, water, butter, garlic, onion (minimal use)
3. VARIETY: Each recipe MUST be different - different cuisines, cooking methods, and dishes
4. AUTHENTICITY: Recipes must be REAL and AUTHENTIC - from authentic cooking traditions
5. QUALITY: Only include recipes that are PRACTICAL and actually DELICIOUS
6. EXCLUDE: Any recipe that doesn't make sense or wouldn't taste good
7. FORMAT: Output MUST be a valid JSON array - return ONLY the array, nothing else

### Cooking Methods to Vary:
- Curries/Gravies
- Stir-fry/Sauté
- Boiled/Steamed
- Roasted/Baked
- Fried
- Mashed/Pureed
- Grilled
- Raw/Salad

### Cuisines to Include:
- Indian (curry, sabzi, dal)
- Italian (pasta, sauce)
- Asian (stir-fry, soup)
- Mexican (tacos, salsa)
- Continental (sides, dishes)
- Fusion (creative combinations)

### Output Format (IMPORTANT - EXACTLY THIS FORMAT):
[
  {
    "title": "Recipe Name",
    "cuisine": "Cuisine type",
    "cooking_time": "25 minutes",
    "servings": "4",
    "difficulty": "Easy/Medium/Hard",
    "ingredients": [
      {"item": "${ingredient}", "quantity": "amount - be specific"},
      {"item": "Salt", "quantity": "To taste"}
    ],
    "instructions": [
      "Step 1: Clear instruction",
      "Step 2: Clear instruction",
      "Step 3: Clear instruction"
    ],
    "tips": ["Practical tip 1", "Practical tip 2", "Practical tip 3"]
  },
  { ... more recipes ... }
]

### IMPORTANT REQUIREMENTS:
- MUST generate exactly 10-12 recipes
- MUST ensure each recipe is genuinely good and authentic
- MUST use different cooking methods and cuisines
- MUST be practical and achievable by home cooks
- MUST NOT include impossible or bad-tasting combinations
- Return ONLY the JSON array - NO markdown, NO extra text

Generate NOW - return ONLY valid JSON array with 10-12 recipes.
`;

        console.log(`Generating 10-12 recipes for single ingredient: ${ingredient}`);
        const response = await client.chat.completions.create({
            model: 'gpt-4o',
            messages: [{ role: 'user', content: multiRecipePrompt }],
            temperature: 0.75, // Balanced for variety and quality
            max_tokens: 5000, // Much more tokens for 10-12 recipes with detail
        });

        // Extract content from response
        let recipeContent = response.choices[0].message.content;
        
        // Parse JSON - remove any markdown code blocks if present
        let jsonString = recipeContent;
        if (jsonString.includes('```json')) {
            jsonString = jsonString.split('```json')[1].split('```')[0];
        } else if (jsonString.includes('```')) {
            jsonString = jsonString.split('```')[1].split('```')[0];
        }

        const recipes = JSON.parse(jsonString.trim());

        // Validate it's an array
        if (!Array.isArray(recipes)) {
            throw new Error('AI did not return an array of recipes');
        }

        // Validate count
        if (recipes.length < 8) {
            throw new Error(`AI returned only ${recipes.length} recipes, expected 10-12`);
        }

        // Validate each recipe has required fields
        recipes.forEach((recipe, idx) => {
            if (!recipe.title || !recipe.ingredients || !recipe.instructions) {
                throw new Error(`Recipe ${idx + 1} "${recipe.title || 'Unknown'}" is missing required fields`);
            }
            if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
                throw new Error(`Recipe ${idx + 1} has invalid ingredients`);
            }
            if (!Array.isArray(recipe.instructions) || recipe.instructions.length === 0) {
                throw new Error(`Recipe ${idx + 1} has invalid instructions`);
            }
        });

        return {
            success: true,
            ingredient: ingredient,
            count: recipes.length,
            recipes: recipes,
            timestamp: new Date().toISOString(),
        };
    } catch (error) {
        console.error('Error generating recipes by ingredient:', error.message);

        return {
            success: false,
            error: error.message,
            message: error.message.includes('OPENAI_API_KEY')
                ? 'Server configuration error: Missing OpenAI API key'
                : `Failed to generate recipes for "${ingredient}". Please try again.`,
        };
    }
}

module.exports = {
    generateRecipe,
    generateRecipesByIngredient,
};

import { SYSTEM_INSTRUCTION } from '../utils/prompts.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let openaiClient = null;

const getOpenAI = async () => {
  if (!openaiClient) {
    const OpenAI = (await import('openai')).default;
    openaiClient = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });
    console.log('✅ ChatGPT Connected');
  }
  return openaiClient;
};

// Load curated recipes
const loadCuratedRecipes = () => {
  try {
    const curatedPath = path.join(__dirname, '../../data/curated-recipes.json');
    if (fs.existsSync(curatedPath)) {
      const data = fs.readFileSync(curatedPath, 'utf-8');
      return JSON.parse(data);
    }
    return [];
  } catch (error) {
    console.error('Error loading curated recipes:', error.message);
    return [];
  }
};

// Normalize recipe data to consistent format
const normalizeRecipe = (recipe) => {
  return {
    title: recipe.recipe_name || recipe.name || recipe.title || 'Unknown Recipe',
    recipe_name: recipe.recipe_name || recipe.name || recipe.title || 'Unknown Recipe',
    category: recipe.category || 'Main Course',
    cuisine: recipe.cuisine || 'International',
    diet: recipe.diet || 'Vegetarian',
    ingredients: recipe.ingredients || [],
    steps: recipe.steps || recipe.instructions || [],
    prepTime: parseInt(recipe.prep_time) || parseInt(recipe.prepTime) || 15,
    cookTime: parseInt(recipe.cook_time) || parseInt(recipe.cookTime) || 20,
    total_time: recipe.total_time || `${parseInt(recipe.prep_time || 15) + parseInt(recipe.cook_time || 20)} minutes`,
    servings: recipe.servings || '2',
    difficulty: recipe.difficulty || 'Easy',
    calories: recipe.calories || 350,
    macros: recipe.macros || {
      protein: Math.floor(Math.random() * 15 + 20),
      carbs: Math.floor(Math.random() * 20 + 35),
      fat: Math.floor(Math.random() * 10 + 12)
    },
    tags: recipe.tags || [],
    source: recipe.source || 'generated'
  };
};

export const generateRecipe = async (req, res) => {
  try {
    const { ingredients, category = "Main Course", cuisine = "indian", diet = "Vegetarian", difficulty = "Easy" } = req.body;
    
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Ingredients array is required and must not be empty'
      });
    }

    console.log(`\n🍳 CookWithAI Recipe Generation`);
    console.log(`📋 Category: ${category} | Cuisine: ${cuisine} | Diet: ${diet} | Difficulty: ${difficulty}`);
    console.log(`🥘 Ingredients: ${ingredients.join(', ')}\n`);

    // Check if OpenAI API key exists
    if (!process.env.OPENAI_API_KEY) {
      console.warn('⚠️  OpenAI API Key not found. Returning curated recipes instead.');
      const curatedRecipes = loadCuratedRecipes();
      if (curatedRecipes.length > 0) {
        return res.status(200).json({
          success: true,
          data: curatedRecipes[Math.floor(Math.random() * curatedRecipes.length)],
          source: 'curated-fallback',
          timestamp: new Date().toISOString()
        });
      }
    }

    try {
      const openai = await getOpenAI();

      const userPrompt = `
Generate a recipe with these specifications:
- Category: ${category}
- Cuisine: ${cuisine}
- Diet: ${diet}
- Difficulty: ${difficulty}
- Include these ingredients: ${ingredients.join(', ')}

Ensure the recipe is DIVERSE, NON-REPETITIVE, and follows ALL category rules.
Return ONLY valid JSON.
      `.trim();

      const completion = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          { role: "system", content: SYSTEM_INSTRUCTION },
          { role: "user", content: userPrompt }
        ],
        temperature: 0.7,
        max_tokens: 2000,
        response_format: { type: "json_object" }
      });

      const responseText = completion.choices[0].message.content;
      const recipeData = JSON.parse(responseText);
      const normalizedRecipe = normalizeRecipe(recipeData);

      console.log(`✅ Recipe Generated: ${normalizedRecipe.title}`);

      res.status(200).json({
        success: true,
        data: normalizedRecipe,
        source: 'cookwithai-advanced',
        timestamp: new Date().toISOString()
      });
    } catch (openaiError) {
      console.warn('⚠️  OpenAI API Error, falling back to curated recipes:', openaiError.message);
      const curatedRecipes = loadCuratedRecipes();
      if (curatedRecipes.length > 0) {
        const randomRecipe = curatedRecipes[Math.floor(Math.random() * curatedRecipes.length)];
        const normalizedRecipe = normalizeRecipe(randomRecipe);
        return res.status(200).json({
          success: true,
          data: normalizedRecipe,
          source: 'curated-fallback',
          message: 'Generated from curated recipes (API unavailable)',
          timestamp: new Date().toISOString()
        });
      }
      throw openaiError;
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: error.message || 'Recipe Generation Error',
      hint: 'Set OPENAI_API_KEY in .env file or use GET /api/recipes/curated endpoint'
    });
  }
};

// Get curated recipes
export const getCuratedRecipes = async (req, res) => {
  try {
    const recipes = loadCuratedRecipes();
    
    if (recipes.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No curated recipes found'
      });
    }

    const normalizedRecipes = recipes.map(recipe => normalizeRecipe(recipe));

    console.log(`✅ Retrieved ${normalizedRecipes.length} curated recipes`);

    res.status(200).json({
      success: true,
      data: normalizedRecipes,
      source: 'curated',
      total: normalizedRecipes.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Error retrieving curated recipes: ' + error.message
    });
  }
};

// Get single curated recipe by ID
export const getCuratedRecipeById = async (req, res) => {
  try {
    const { id } = req.params;
    const recipes = loadCuratedRecipes();
    const recipe = recipes.find(r => r.id === parseInt(id));

    if (!recipe) {
      return res.status(404).json({
        success: false,
        message: `Curated recipe with ID ${id} not found`
      });
    }

    const normalizedRecipe = normalizeRecipe(recipe);

    console.log(`✅ Retrieved curated recipe: ${normalizedRecipe.title}`);

    res.status(200).json({
      success: true,
      data: normalizedRecipe,
      source: 'curated',
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Error retrieving recipe: ' + error.message
    });
  }
};

// NEW: Generate MULTIPLE recipes for a SINGLE ingredient
// Perfect for users who have only one ingredient at home  
// Example: User has only tomato -> generates 10-12 different tomato recipes
export const searchByIngredient = async (req, res) => {
  try {
    const { ingredient } = req.body;

    // Validate input
    if (!ingredient || typeof ingredient !== 'string' || ingredient.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a single ingredient (string)'
      });
    }

    const trimmedIngredient = ingredient.trim();
    
    console.log(`\n🍅 Searching recipes for single ingredient: "${trimmedIngredient}"`);

    // Check if OpenAI API key exists
    if (!process.env.OPENAI_API_KEY) {
      console.warn('⚠️  OpenAI API Key not found. Returning curated recipes instead.');
      const curatedRecipes = loadCuratedRecipes();
      if (curatedRecipes.length > 0) {
        return res.status(200).json({
          success: true,
          ingredient: trimmedIngredient,
          count: Math.min(curatedRecipes.length, 12),
          recipes: curatedRecipes.slice(0, 12).map(normalizeRecipe),
          source: 'curated-fallback',
          timestamp: new Date().toISOString()
        });
      }
    }

    try {
      const openai = await getOpenAI();

      const multiRecipePrompt = `
You are a professional recipe generator AI for "Cookwithai".
Your job is to generate MANY different, HIGH-QUALITY recipes using ONLY the given ingredient.
These recipes should be REAL, AUTHENTIC, and PRACTICAL - like recipes found on popular cooking websites.

### Task:
Generate exactly 10-12 different, AUTHENTIC recipes that can be made using ONLY: "${trimmedIngredient}"

### Rules:
1. MAIN INGREDIENT: "${trimmedIngredient}" must be the ONLY main ingredient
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
      {"item": "${trimmedIngredient}", "quantity": "amount - be specific"},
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

      const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          { role: "user", content: multiRecipePrompt }
        ],
        temperature: 0.75,
        max_tokens: 5000,
      });

      const responseText = completion.choices[0].message.content;
      
      // Parse JSON - remove any markdown code blocks if present
      let jsonString = responseText;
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

      console.log(`✅ Generated ${recipes.length} recipes for "${trimmedIngredient}"`);

      res.status(200).json({
        success: true,
        ingredient: trimmedIngredient,
        count: recipes.length,
        recipes: recipes,
        source: 'cookwithai-single-ingredient',
        timestamp: new Date().toISOString()
      });

    } catch (openaiError) {
      console.warn('⚠️  OpenAI API Error:', openaiError.message);
      
      // Fallback to curated recipes
      const curatedRecipes = loadCuratedRecipes();
      if (curatedRecipes.length > 0) {
        return res.status(200).json({
          success: true,
          ingredient: trimmedIngredient,
          count: Math.min(curatedRecipes.length, 12),
          recipes: curatedRecipes.slice(0, 12).map(normalizeRecipe),
          source: 'curated-fallback',
          message: 'Generated from curated recipes (OpenAI API unavailable)',
          timestamp: new Date().toISOString()
        });
      }
      throw openaiError;
    }

  } catch (error) {
    console.error('❌ Error in searchByIngredient:', error.message);
    res.status(500).json({
      success: false,
      error: error.message || 'Recipe Generation Error',
      hint: 'Set OPENAI_API_KEY in .env file or use GET /api/recipes/curated endpoint'
    });
  }
};

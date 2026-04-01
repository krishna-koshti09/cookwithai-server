const fs = require('fs');
const path = require('path');

// Load recipes into memory for fast access
const recipesPath = path.join(__dirname, '../data/recipes.json');
let recipes = [];

try {
    const data = fs.readFileSync(recipesPath, 'utf8');
    recipes = JSON.parse(data);
    console.log(`Loaded ${recipes.length} recipes into memory.`);
} catch (err) {
    console.error('Error loading recipes:', err);
}

// Get all recipes
const getAllRecipes = (req, res) => {
    res.json({
        success: true,
        count: recipes.length,
        recipes: recipes
    });
};

// Get single recipe by ID
const getRecipeById = (req, res) => {
    const id = parseInt(req.params.id);
    const recipe = recipes.find(r => r.id === id);

    if (!recipe) {
        return res.status(404).json({
            success: false,
            message: `Recipe with ID ${id} not found`
        });
    }

    res.json({
        success: true,
        count: 1,
        recipes: [recipe]
    });
};

// Search recipes by ingredients
const searchRecipes = (req, res) => {
    const { ingredients } = req.body;

    if (!ingredients || !Array.isArray(ingredients)) {
        return res.status(400).json({
            success: false,
            message: 'Please provide an array of ingredients'
        });
    }

    // Normalize user input
    const normalizedUserInput = ingredients.map(ing => ing.trim().toLowerCase());

    // Matching logic
    const results = recipes.map(recipe => {
        // Intersecting ingredients
        const commonIngredients = recipe.ingredients.filter(ing => 
            normalizedUserInput.includes(ing.toLowerCase())
        );
        
        return {
            ...recipe,
            matchScore: commonIngredients.length
        };
    })
    .filter(recipe => recipe.matchScore >= 2) // Minimum 2 matches
    .sort((a, b) => b.matchScore - a.matchScore) // Sort by highest match score
    .slice(0, 20); // Limit to top 20

    res.json({
        success: true,
        count: results.length,
        recipes: results
    });
};

// Generate recipe using AI based on user ingredients
const generateRecipe = async (req, res) => {
    try {
        const { ingredients } = req.body;

        // Validate input
        if (!ingredients || (typeof ingredients !== 'string' && !Array.isArray(ingredients))) {
            return res.status(400).json({
                success: false,
                message: 'Please provide ingredients as a string or array'
            });
        }

        // Convert array to string if needed
        const ingredientsString = Array.isArray(ingredients) 
            ? ingredients.join(', ') 
            : ingredients;

        // Import and call recipe generation service
        const { generateRecipe: generateRecipeService } = require('../services/recipeGenerationService');
        const result = await generateRecipeService(ingredientsString);

        if (!result.success) {
            return res.status(500).json(result);
        }

        res.json({
            success: true,
            recipe: result.recipe,
            timestamp: result.timestamp
        });
    } catch (error) {
        console.error('Error in generateRecipe controller:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

// NEW: Search and generate MULTIPLE recipes for a SINGLE ingredient
// Perfect for when user has only one ingredient at home
const searchByIngredient = async (req, res) => {
    try {
        const { ingredient } = req.body;

        // Validate input
        if (!ingredient || typeof ingredient !== 'string' || ingredient.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a single ingredient (string)'
            });
        }

        // Import and call recipe generation service
        const { generateRecipesByIngredient } = require('../services/recipeGenerationService');
        const result = await generateRecipesByIngredient(ingredient.trim());

        if (!result.success) {
            return res.status(500).json(result);
        }

        res.json({
            success: true,
            ingredient: result.ingredient,
            count: result.count,
            recipes: result.recipes,
            timestamp: result.timestamp
        });
    } catch (error) {
        console.error('Error in searchByIngredient controller:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

module.exports = {
    getAllRecipes,
    getRecipeById,
    searchRecipes,
    generateRecipe,
    searchByIngredient,
    recipes // Exporting for server if needed, though controller handles routes
};

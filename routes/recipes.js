const express = require('express');
const router = express.Router();
const recipeController = require('../controllers/recipeController');
const apiKeyMiddleware = require('../middleware/apiKey');

router.get('/recipes', recipeController.getAllRecipes);
router.get('/recipes/:id', recipeController.getRecipeById);
router.post('/search', recipeController.searchRecipes);

// AI Recipe Generation Endpoint - REQUIRES API KEY
router.post('/generate', apiKeyMiddleware, recipeController.generateRecipe);

// NEW: Search by single ingredient - Generate multiple recipes
// Route: POST /api/search-ingredient
// Perfect for: "I have only tomato" use case
router.post('/search-ingredient', apiKeyMiddleware, recipeController.searchByIngredient);

module.exports = router;

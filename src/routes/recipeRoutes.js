import express from 'express';
import { generateRecipe, getCuratedRecipes, getCuratedRecipeById, searchByIngredient } from '../controllers/recipeController.js';
import { validateIngredients } from '../middlewares/validateRequest.js';

const router = express.Router();

router.post('/generate', validateIngredients, generateRecipe);
router.get('/curated', getCuratedRecipes);
router.get('/curated/:id', getCuratedRecipeById);
router.post('/search-ingredient', searchByIngredient);

export default router;

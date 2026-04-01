const fs = require('fs');
const path = require('path');

// DIVERSIFIED INGREDIENTS - NO BIAS
const ingredientsByCategory = {
    proteins: {
        veg: ["paneer", "tofu", "lentils", "beans", "chickpeas", "mushroom", "cauliflower"],
        egg: ["egg"],
        nonVeg: ["chicken", "fish", "shrimp", "mutton", "fish"]
    },
    vegetables: ["tomato", "onion", "garlic", "capsicum", "spinach", "broccoli", "carrot", "potato", "peas", "corn", "cabbage", "zucchini"],
    bases: ["rice", "pasta", "noodles", "bread", "flour"],
    dairies: ["milk", "yogurt", "cheese", "butter", "cream"],
    spices: ["salt", "pepper", "turmeric", "cumin", "coriander", "garam masala", "chili", "paprika", "oregano", "basil"]
};

const cuisines = ["indian", "italian", "chinese", "mexican", "fusion"];
const difficulties = ["Easy", "Medium", "Hard"];
const categories = ["Main Course", "Appetizer", "Snack"];
const diets = ["Vegetarian", "Non-Vegetarian", "Vegan"];

const recipeNames = {
    indian: ["Paneer Tikka Masala", "Aloo Gobi", "Chana Masala", "Dal Makhani", "Vegetable Curry"],
    italian: ["Spaghetti Aglio e Olio", "Risotto ai Funghi", "Minestrone", "Caprese Salad", "Penne Primavera"],
    chinese: ["Vegetable Stir-fry", "Fried Rice", "Sweet and Sour Tofu", "Vegetable Noodles", "Mapo Tofu"],
    mexican: ["Black Bean Tacos", "Vegetable Enchiladas", "Corn Salsa", "Quesadilla", "Bean Chili"],
    fusion: ["Tandoori Pasta", "Asian Slaw Tacos", "Thai Green Curry Rice", "Indo-Chinese Noodles", "Pesto Paneer"]
};

const recipeTemplates = [
    "Classic {cuisine} {ingredient}",
    "Quick {cuisine} {ingredient}",
    "Creamy {ingredient} {cuisine}",
    "Spiced {ingredient} Delight",
    "Pan-fried {ingredient} with {vegetable}"
];

const instructionTemplates = [
    "Prep all ingredients and set aside",
    "Heat oil/butter in a pan over medium heat",
    "Add base vegetables and sauté until soft",
    "Stir in protein and cook until done",
    "Add broth and simmer for 10-15 minutes",
    "Season with spices to taste",
    "Garnish and serve hot"
];

function generateRecipes(count) {
    const recipes = [];
    for (let i = 1; i <= count; i++) {
        const cuisine = cuisines[Math.floor(Math.random() * cuisines.length)];
        const difficulty = difficulties[Math.floor(Math.random() * difficulties.length)];
        const category = categories[Math.floor(Math.random() * categories.length)];
        const diet = diets[Math.floor(Math.random() * diets.length)];
        
        // Get diverse proteins based on diet
        let protein;
        if (diet === "Vegetarian") {
            protein = ingredientsByCategory.proteins.veg[Math.floor(Math.random() * ingredientsByCategory.proteins.veg.length)];
        } else if (diet === "Non-Vegetarian") {
            const allProts = [...ingredientsByCategory.proteins.veg, ...ingredientsByCategory.proteins.nonVeg];
            protein = allProts[Math.floor(Math.random() * allProts.length)];
        } else {
            protein = ingredientsByCategory.proteins.veg[Math.floor(Math.random() * ingredientsByCategory.proteins.veg.length)];
        }
        
        // Select diverse ingredients
        const vegetables = ingredientsByCategory.vegetables.sort(() => 0.5 - Math.random()).slice(0, 3);
        const base = ingredientsByCategory.bases[Math.floor(Math.random() * ingredientsByCategory.bases.length)];
        const spices = ingredientsByCategory.spices.sort(() => 0.5 - Math.random()).slice(0, 3);
        
        const ingredients = [protein, ...vegetables, base, ...spices];
        
        // Get recipe name
        const nameTemplate = recipeNames[cuisine][Math.floor(Math.random() * recipeNames[cuisine].length)];
        
        // Generate instructions
        const steps = [...instructionTemplates].map((inst, idx) => inst);
        
        const cookTime = Math.floor(Math.random() * 45) + 15;
        const prepTime = Math.floor(Math.random() * 15) + 5;
        
        recipes.push({
            id: i,
            recipe_name: nameTemplate,
            category: category,
            cuisine: cuisine,
            diet: diet,
            ingredients: ingredients,
            steps: steps,
            prep_time: `${prepTime} min`,
            cook_time: `${cookTime} min`,
            total_time: `${prepTime + cookTime} min`,
            servings: "2",
            difficulty: difficulty,
            tags: [cuisine, difficulty.toLowerCase(), category.toLowerCase()],
            image: "https://source.unsplash.com/400x300/?food"
        });
    }
    return recipes;
}

const recipes = generateRecipes(3000);
const dataDir = path.join(__dirname, '../data');
if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
}

fs.writeFileSync(path.join(dataDir, 'recipes.json'), JSON.stringify(recipes, null, 2));
console.log('Successfully generated 3000 recipes!');

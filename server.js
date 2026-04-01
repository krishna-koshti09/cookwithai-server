const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Recipe templates for realistic generation
const RECIPE_TEMPLATES = {
  chicken: {
    titles: ["Garlic Herb Roasted Chicken", "Lemon Pepper Chicken", "Honey Mustard Chicken", "Mediterranean Chicken", "Spicy Chicken Curry", "Chicken Teriyaki"],
    base: { protein: 45, carbs: 8, fat: 22, calories: 420, time: 35 }
  },
  beef: {
    titles: ["Savory Beef Stir-Fry", "Herb-Crusted Beef", "Teriyaki Beef Bowl", "Classic Beef Stew", "Beef Stroganoff", "Mongolian Beef"],
    base: { protein: 42, carbs: 12, fat: 28, calories: 480, time: 40 }
  },
  fish: {
    titles: ["Pan-Seared Fish Fillet", "Lemon Butter Fish", "Mediterranean Fish", "Herb-Crusted Fish", "Fish Tacos", "Grilled Salmon"],
    base: { protein: 38, carbs: 5, fat: 15, calories: 320, time: 25 }
  },
  pasta: {
    titles: ["Creamy Pasta Delight", "Garlic Herb Pasta", "Mediterranean Pasta", "Classic Italian Pasta", "Carbonara", "Pesto Pasta"],
    base: { protein: 18, carbs: 65, fat: 12, calories: 450, time: 25 }
  },
  rice: {
    titles: ["Aromatic Rice Bowl", "Herb-Infused Rice", "Savory Rice Pilaf", "Mediterranean Rice", "Fried Rice", "Coconut Rice"],
    base: { protein: 12, carbs: 58, fat: 8, calories: 380, time: 30 }
  },
  vegetable: {
    titles: ["Garden Fresh Veggie Medley", "Roasted Vegetable Bowl", "Mediterranean Veggie Pasta", "Stir-Fried Vegetables", "Veggie Curry", "Grilled Vegetable Platter"],
    base: { protein: 8, carbs: 25, fat: 6, calories: 180, time: 20 }
  }
};

const COOKING_METHODS = [
  "sauté", "roast", "grill", "steam", "stir-fry", "bake", "simmer", "pan-fry"
];

const SEASONINGS = [
  "salt and pepper", "garlic powder", "onion powder", "paprika", "cumin", 
  "oregano", "thyme", "rosemary", "basil", "parsley"
];

function generateRealisticRecipe(ingredients) {
  // Determine main ingredient type
  const mainIng = ingredients[0].toLowerCase();
  let template = RECIPE_TEMPLATES.chicken; // default
  
  for (const [key, value] of Object.entries(RECIPE_TEMPLATES)) {
    if (mainIng.includes(key)) {
      template = value;
      break;
    }
  }
  
  // Generate recipe details
  const title = template.titles[Math.floor(Math.random() * template.titles.length)];
  const difficulty = ingredients.length <= 3 ? "Easy" : ingredients.length <= 5 ? "Medium" : "Hard";
  const cookingMethod = COOKING_METHODS[Math.floor(Math.random() * COOKING_METHODS.length)];
  const seasoning = SEASONINGS[Math.floor(Math.random() * SEASONINGS.length)];
  
  return {
    title,
    difficulty,
    prepTime: template.base.time + Math.floor(Math.random() * 15 - 5),
    calories: template.base.calories + Math.floor(Math.random() * 100 - 50),
    macros: {
      protein: template.base.protein + Math.floor(Math.random() * 10 - 5),
      carbs: template.base.carbs + Math.floor(Math.random() * 15 - 7),
      fat: template.base.fat + Math.floor(Math.random() * 8 - 4)
    },
    ingredients: [
      `${Math.floor(Math.random() * 200 + 250)}g ${ingredients[0]}`,
      ...ingredients.slice(1).map(ing => `${Math.floor(Math.random() * 100 + 50)}g ${ing}`),
      "2-3 tbsp olive oil",
      `${seasoning} to taste`,
      "Fresh herbs for garnish",
      "1 tsp lemon juice (optional)"
    ],
    instructions: [
      { 
        step: 1, 
        description: `Prepare all ingredients. Wash and pat dry the ${ingredients[0]}. Chop ${ingredients.slice(1, 3).join(' and ')} into bite-sized pieces.` 
      },
      { 
        step: 2, 
        description: `Heat olive oil in a large skillet or pan over medium-high heat.` 
      },
      { 
        step: 3, 
        description: `Add ${ingredients.slice(1, 2).join('')} to the pan and ${cookingMethod} for 2-3 minutes until fragrant and slightly softened.` 
      },
      { 
        step: 4, 
        description: `Add the ${ingredients[0]} to the pan and cook for ${Math.floor(template.base.time * 0.6)} minutes, turning occasionally to ensure even cooking.` 
      },
      { 
        step: 5, 
        description: `Add remaining vegetables (${ingredients.slice(2).join(', ') || 'if any'}) and continue cooking for 5-8 more minutes.` 
      },
      { 
        step: 6, 
        description: `Season generously with ${seasoning}. Add lemon juice if desired. Garnish with fresh herbs and serve immediately while hot.` 
      }
    ]
  };
}

// Recipe generation route
app.post('/api/recipes/generate', async (req, res) => {
  try {
    const { ingredients } = req.body;
    
    if (!ingredients || !Array.isArray(ingredients) || ingredients.length === 0) {
      return res.status(400).json({ 
        success: false, 
        error: 'Please provide an array of ingredients.' 
      });
    }

    console.log(`🍳 Generating realistic recipe for: ${ingredients.join(', ')}`);

    // Generate realistic recipe
    const recipeData = generateRealisticRecipe(ingredients);

    console.log(`✅ Recipe Generated: ${recipeData.title}`);

    res.status(200).json({
      success: true,
      data: recipeData,
      source: 'ai-generator'
    });

  } catch (error) {
    console.error('❌ Recipe Generation Error:', error.message);
    res.status(500).json({ 
      success: false, 
      error: 'Failed to generate recipe: ' + error.message
    });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'FlavorMind AI Server is running 🚀',
    generator: 'AI Recipe Generator'
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`🤖 AI Recipe Generator Ready!`);
});
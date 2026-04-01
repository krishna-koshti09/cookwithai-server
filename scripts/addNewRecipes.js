const fs = require('fs');
const path = require('path');

// New recipes to add
const newRecipes = [
  {
    "name": "Paneer Tikka Skewers with Mint Chutney",
    "ingredients": [
      "paneer",
      "yogurt",
      "ginger",
      "garlic",
      "green chili",
      "butter",
      "mint"
    ],
    "instructions": [
      "Mix yogurt, ginger-garlic paste, green chili, salt & spices in a bowl",
      "Marinate paneer cubes for 5 minutes",
      "Thread marinated paneer onto skewers",
      "Heat butter in a pan on medium flame",
      "Cook skewers for 3-4 minutes per side until golden",
      "Garnish with fresh mint and serve hot"
    ],
    "cooking_time": 15,
    "difficulty": "easy",
    "cuisine": "indian",
    "diet": "vegetarian",
    "category": "Snack/Appetizer",
    "prep_time": "5 minutes",
    "cook_time": "10 minutes",
    "servings": "2",
    "tags": ["quick", "snack", "indian", "protein-rich", "grilled"],
    "image": "https://source.unsplash.com/400x300/?paneer,tikka"
  },
  {
    "name": "Creamy Tomato Risotto with Corn",
    "ingredients": [
      "rice",
      "tomato",
      "corn",
      "onion",
      "milk",
      "butter",
      "cheese",
      "garlic"
    ],

    "instructions": [
      "Heat butter in a large pan, sauté onion and garlic until soft",
      "Add Arborio rice and toast for 2 minutes, stirring constantly",
      "Pour in tomato puree and cook for 2 minutes",
      "Add warm broth one ladle at a time, stirring frequently",
      "Add corn kernels halfway through cooking",
      "Continue stirring and adding broth until rice is creamy (about 18 minutes)",
      "Stir in milk and cheese, season with salt & pepper",
      "Serve hot with a drizzle of butter"
    ],
    "cooking_time": 30,
    "difficulty": "medium",
    "cuisine": "italian",
    "diet": "vegetarian",
    "category": "Main Course",
    "prep_time": "8 minutes",
    "cook_time": "22 minutes",
    "servings": "2",
    "tags": ["main-course", "italian", "creamy", "comfort-food"],
    "image": "https://source.unsplash.com/400x300/?risotto,tomato"
  },
  {
    "name": "Chinese Stir-Fried Rice with Peas & Capsicum",
    "ingredients": [
      "rice",
      "capsicum",
      "peas",
      "onion",
      "garlic",
      "ginger",
      "green chili",
      "oil"
    ],
    "instructions": [
      "Heat oil in a wok or large pan on high heat",
      "Add onion, garlic, ginger & green chili, stir-fry for 1 minute",
      "Add capsicum and peas, stir-fry for 2 minutes",
      "Add cooled rice, breaking clumps gently with a spatula",
      "Stir-fry for 3-4 minutes until rice is heated through",
      "Add soy sauce if using, mix well",
      "Season with salt and pepper, toss everything together",
      "Serve hot immediately"
    ],
    "cooking_time": 13,
    "difficulty": "easy",
    "cuisine": "chinese",
    "diet": "vegetarian",
    "category": "Quick Recipe",
    "prep_time": "5 minutes",
    "cook_time": "8 minutes",
    "servings": "2",
    "tags": ["quick", "chinese", "stir-fried", "one-pan"],
    "image": "https://source.unsplash.com/400x300/?fried-rice,chinese"
  },
  {
    "name": "Crispy Potato & Cheese Fritters",
    "ingredients": [
      "potato",
      "cheese",
      "flour",
      "onion",
      "butter",
      "green chili",
      "milk"
    ],
    "instructions": [
      "Mix grated potato, cheese, flour, onion, green chili in a bowl",
      "Add milk gradually to form a thick, sticky batter",
      "Season with salt and pepper to taste",
      "Heat butter in a shallow pan on medium-high heat",
      "Shape batter into small patties or balls with wet hands",
      "Flatten slightly and pan-fry for 3-4 minutes per side until golden-brown",
      "Let cool for 1 minute, then serve hot with chutney or sauce"
    ],
    "cooking_time": 18,
    "difficulty": "easy",
    "cuisine": "fusion",
    "diet": "vegetarian",
    "category": "Snack",
    "prep_time": "10 minutes",
    "cook_time": "8 minutes",
    "servings": "2-3",
    "tags": ["fusion", "snack", "fried", "appetizer", "crispy"],
    "image": "https://source.unsplash.com/400x300/?fritters,cheese"
  },
  {
    "name": "Baked Cheesy Vegetable Casserole",
    "ingredients": [
      "capsicum",
      "peas",
      "potato",
      "paneer",
      "cheese",
      "milk",
      "butter",
      "flour",
      "onion",
      "garlic"
    ],
    "instructions": [
      "Preheat oven to 180°C (or use stovetop)",
      "Make a white sauce: melt butter, add flour, cook for 1 minute, gradually add milk, stir until creamy",
      "Season white sauce with salt & pepper",
      "In a baking dish, layer: potato slices, onion, capsicum, peas, paneer cubes",
      "Pour white sauce over vegetables",
      "Sprinkle shredded cheese on top",
      "Bake for 25 minutes until cheese is golden and bubbly",
      "Let rest for 2 minutes before serving"
    ],
    "cooking_time": 35,
    "difficulty": "medium",
    "cuisine": "italian",
    "diet": "vegetarian",
    "category": "Main Course",
    "prep_time": "10 minutes",
    "cook_time": "25 minutes",
    "servings": "2-3",
    "tags": ["main-course", "italian", "healthy", "baked", "comfort-food"],
    "image": "https://source.unsplash.com/400x300/?casserole,vegetables"
  }
];

// Read existing recipes
const dataDir = path.join(__dirname, '../data');
const recipesPath = path.join(dataDir, 'recipes.json');

let allRecipes = [];
if (fs.existsSync(recipesPath)) {
  const fileData = fs.readFileSync(recipesPath, 'utf-8');
  allRecipes = JSON.parse(fileData);
}

// Find the highest ID
let maxId = allRecipes.length > 0 ? Math.max(...allRecipes.map(r => r.id)) : 0;

// Add new recipes with sequential IDs
newRecipes.forEach((recipe, index) => {
  allRecipes.push({
    id: maxId + index + 1,
    ...recipe
  });
});

// Write updated recipes back to file
fs.writeFileSync(recipesPath, JSON.stringify(allRecipes, null, 2));
console.log(`✅ Successfully added 5 new recipes! Total recipes now: ${allRecipes.length}`);

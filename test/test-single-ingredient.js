/**
 * Test Script: Single Ingredient Recipe Search
 * NOW GENERATES 10-12 RECIPES!
 * 
 * Tests the POST /api/search-ingredient endpoint
 * Perfect for testing: "I have only tomato - what can I cook?"
 * 
 * Usage: node test/test-single-ingredient.js
 */

import http from 'http';

const config = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/recipes/search-ingredient',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
    }
};

// Test with different ingredients
const testIngredients = [
    'tomato',
    'potato',
    'paneer',
    'chicken',
    'rice',
];

let currentIngredientIndex = 0;

function testNextIngredient() {
    if (currentIngredientIndex >= testIngredients.length) {
        console.log('\n✅ All tests completed!');
        process.exit(0);
    }

    const ingredient = testIngredients[currentIngredientIndex];
    console.log(`\n${'='.repeat(70)}`);
    console.log(`Testing: "${ingredient.toUpperCase()}"`);
    console.log(`${'='.repeat(70)}`);
    console.log(`Request: POST /api/search-ingredient`);
    console.log(`Ingredient: "${ingredient}"`);
    console.log(`Expecting: 10-12 recipes (at least 8 minimum)`);
    console.log(`Time estimate: 20-35 seconds for OpenAI response...\n`);

    const data = JSON.stringify({ ingredient: ingredient });

    const req = http.request(config, (res) => {
        let responseData = '';

        res.on('data', (chunk) => {
            responseData += chunk;
        });

        res.on('end', () => {
            try {
                const response = JSON.parse(responseData);

                if (response.success) {
                    console.log(`✅ SUCCESS! Got ${response.count} recipes for "${ingredient}"`);
                    console.log(`\nRecipes Generated:`);
                    console.log(`${'─'.repeat(70)}`);

                    response.recipes.forEach((recipe, index) => {
                        console.log(`\n${index + 1}. ${recipe.title}`);
                        console.log(`   Cuisine: ${recipe.cuisine || 'N/A'}`);
                        console.log(`   Time: ${recipe.cooking_time || 'N/A'}`);
                        console.log(`   Servings: ${recipe.servings || 'N/A'}`);
                        console.log(`   Difficulty: ${recipe.difficulty || 'N/A'}`);
                        console.log(`   Ingredients: ${recipe.ingredients.length} items`);
                        console.log(`   Instructions: ${recipe.instructions.length} steps`);
                    });

                    console.log(`\n${'─'.repeat(70)}`);
                    console.log(`Summary:`);
                    console.log(`  ✓ Recipes Generated: ${response.count} (Target: 10-12)`);
                    console.log(`  ✓ Ingredient: "${response.ingredient}"`);
                    console.log(`  ✓ Timestamp: ${response.timestamp}`);

                    // Validate count
                    if (response.count >= 10 && response.count <= 12) {
                        console.log(`  ✅ PERFECT: Exactly 10-12 recipes! (${response.count})`);
                    } else if (response.count >= 8) {
                        console.log(`  ⚠️  Good: ${response.count} recipes (minimum requirement met)`);
                    } else {
                        console.log(`  ❌ ERROR: Only ${response.count} recipes (need at least 8)`);
                    }

                } else {
                    console.log(`❌ FAILED: ${response.message || response.error}`);
                    if (response.error) {
                        console.log(`Error Details: ${response.error}`);
                    }
                }

            } catch (err) {
                console.log(`❌ ERROR parsing response: ${err.message}`);
                console.log(`Response: ${responseData}`);
            }

            currentIngredientIndex++;
            console.log(`\nWaiting 2 seconds before next test...\n`);
            setTimeout(testNextIngredient, 2000);
        });
    });

    req.on('error', (error) => {
        console.log(`❌ ERROR: ${error.message}`);
        if (error.code === 'ECONNREFUSED') {
            console.log(`\n⚠️  Server is not running!`);
            console.log(`Start server with: npm start`);
            process.exit(1);
        }
        currentIngredientIndex++;
        setTimeout(testNextIngredient, 2000);
    });

    req.write(data);
    req.end();
}

console.log(`
╔════════════════════════════════════════════════════════════════════╗
║  TESTING: Single Ingredient Recipe Generation (10-12 Recipes)     ║
║  Endpoint: POST /api/search-ingredient                            ║
║  Authentication: Required (x-api-key header)                      ║
╚════════════════════════════════════════════════════════════════════╝

Testing 5 different ingredients:
  1. tomato
  2. potato
  3. paneer
  4. chicken
  5. rice

Each test will generate 10-12 recipes using AI.
This may take 20-35 seconds per ingredient.

Starting tests...
`);

testNextIngredient();

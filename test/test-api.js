const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
const API_KEY = 'cookwithai123';

async function runTests() {
    console.log('--- Starting API Tests ---');

    // 1. Test Missing API Key
    try {
        console.log('\nTesting Missing API Key...');
        await axios.get(`${API_URL}/recipes`);
    } catch (error) {
        if (error.response && error.response.status === 401) {
            console.log('✅ Correctly returned 401 Unauthorized');
        } else {
            console.log('❌ Failed: Expected 401 but got', error.response ? error.response.status : error.message);
        }
    }

    // 2. Test Get All Recipes
    try {
        console.log('\nTesting GET /api/recipes...');
        const response = await axios.get(`${API_URL}/recipes`, {
            headers: { 'x-api-key': API_KEY }
        });
        console.log(`✅ Success! Received ${response.data.count} recipes.`);
        if (response.data.count >= 3000) {
            console.log('✅ Recipe count is correct (>= 3000)');
        } else {
            console.log('❌ Failed: Expected >= 3000 recipes');
        }
    } catch (error) {
        console.log('❌ Error fetching recipes:', error.message);
    }

    // 3. Test Get Single Recipe
    try {
        console.log('\nTesting GET /api/recipes/10...');
        const response = await axios.get(`${API_URL}/recipes/10`, {
            headers: { 'x-api-key': API_KEY }
        });
        if (response.data.success && response.data.recipes[0].id === 10) {
            console.log('✅ Successfully fetched recipe with ID 10');
            console.log('Recipe Name:', response.data.recipes[0].name);
        } else {
            console.log('❌ Failed to fetch correct recipe');
        }
    } catch (error) {
        console.log('❌ Error fetching single recipe:', error.message);
    }

    // 4. Test Search
    try {
        console.log('\nTesting POST /api/search...');
        const searchIngredients = ['onion', 'garlic', 'potato'];
        const response = await axios.post(`${API_URL}/search`, {
            ingredients: searchIngredients
        }, {
            headers: { 'x-api-key': API_KEY }
        });

        if (response.data.success) {
            console.log(`✅ Search returned ${response.data.count} results.`);
            
            // Check matching logic
            const allMatch = response.data.recipes.every(r => r.matchScore >= 2);
            if (allMatch) {
                console.log('✅ All results have matchScore >= 2');
            } else {
                console.log('❌ Some results have matchScore < 2');
            }

            // Check sorting
            let sorted = true;
            for (let i = 0; i < response.data.recipes.length - 1; i++) {
                if (response.data.recipes[i].matchScore < response.data.recipes[i+1].matchScore) {
                    sorted = false;
                    break;
                }
            }
            if (sorted) {
                console.log('✅ Results are sorted by fetch score descending');
            } else {
                console.log('❌ Results are not sorted correctly');
            }
        } else {
            console.log('❌ Search failed');
        }
    } catch (error) {
        console.log('❌ Error during search:', error.message);
    }

    console.log('\n--- Tests Completed ---');
}

runTests();

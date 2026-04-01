export const validateIngredients = (req, res, next) => {
  const { ingredients } = req.body;

  if (!ingredients) {
    return res.status(400).json({
      success: false,
      error: 'Ingredients are required'
    });
  }

  if (!Array.isArray(ingredients)) {
    return res.status(400).json({
      success: false,
      error: 'Ingredients must be an array'
    });
  }

  if (ingredients.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'At least one ingredient is required'
    });
  }

  if (ingredients.length > 20) {
    return res.status(400).json({
      success: false,
      error: 'Maximum 20 ingredients allowed'
    });
  }

  // Sanitize ingredients
  req.body.ingredients = ingredients
    .map(ing => ing.trim())
    .filter(ing => ing.length > 0);

  if (req.body.ingredients.length === 0) {
    return res.status(400).json({
      success: false,
      error: 'Valid ingredients are required'
    });
  }

  next();
};

import mongoose from 'mongoose';

const recipeSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], required: true },
  prepTime: { type: Number, required: true }, // stored in minutes
  calories: { type: Number, required: true },
  macros: {
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fat: { type: Number, required: true }
  },
  ingredients: [{ type: String, required: true }],
  instructions: [{ 
    step: { type: Number }, 
    description: { type: String } 
  }]
}, { timestamps: true });

export default mongoose.model('Recipe', recipeSchema);

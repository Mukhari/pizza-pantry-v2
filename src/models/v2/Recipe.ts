import mongoose from 'mongoose';

export interface IRecipeIngredient {
  itemId: mongoose.Types.ObjectId;
  itemName: string;
  quantity: number;
  unit: string;
  notes?: string;
}

export interface IRecipeStep {
  stepNumber: number;
  instruction: string;
  duration?: number; // in minutes
  temperature?: string;
  equipment?: string[];
}

export interface IRecipeV2 {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  category: string;
  cuisine?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  prepTime: number; // in minutes
  cookTime: number; // in minutes
  servings: number;
  ingredients: IRecipeIngredient[];
  steps: IRecipeStep[];
  tags: string[];
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    fiber?: number;
    sugar?: number;
    sodium?: number;
    allergens?: string[];
  };
  costPerServing?: number;
  images?: string[];
  video?: string;
  notes?: string;
  rating?: number;
  reviews?: {
    userId: string;
    rating: number;
    comment?: string;
    createdAt: Date;
  }[];
  isPublic: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

const recipeSchemaV2 = new mongoose.Schema<IRecipeV2>({
  name: {
    type: String,
    required: [true, 'Recipe name is required'],
    trim: true,
    maxlength: [100, 'Recipe name must be less than 100 characters'],
    index: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [1000, 'Description must be less than 1000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    index: true
  },
  cuisine: {
    type: String,
    trim: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
    default: 'medium'
  },
  prepTime: {
    type: Number,
    required: [true, 'Prep time is required'],
    min: [0, 'Prep time must be 0 or greater']
  },
  cookTime: {
    type: Number,
    required: [true, 'Cook time is required'],
    min: [0, 'Cook time must be 0 or greater']
  },
  servings: {
    type: Number,
    required: [true, 'Servings is required'],
    min: [1, 'Servings must be 1 or greater']
  },
  ingredients: [{
    itemId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ItemV2',
      required: true
    },
    itemName: {
      type: String,
      required: true,
      trim: true
    },
    quantity: {
      type: Number,
      required: true,
      min: [0, 'Ingredient quantity must be 0 or greater']
    },
    unit: {
      type: String,
      required: true,
      trim: true
    },
    notes: {
      type: String,
      trim: true
    }
  }],
  steps: [{
    stepNumber: {
      type: Number,
      required: true,
      min: 1
    },
    instruction: {
      type: String,
      required: true,
      trim: true
    },
    duration: {
      type: Number,
      min: 0
    },
    temperature: {
      type: String,
      trim: true
    },
    equipment: [String]
  }],
  tags: [{
    type: String,
    trim: true
  }],
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    fiber: Number,
    sugar: Number,
    sodium: Number,
    allergens: [String]
  },
  costPerServing: {
    type: Number,
    min: [0, 'Cost per serving must be 0 or greater']
  },
  images: [String],
  video: String,
  notes: {
    type: String,
    trim: true,
    maxlength: [2000, 'Notes must be less than 2000 characters']
  },
  rating: {
    type: Number,
    min: 0,
    max: 5
  },
  reviews: [{
    userId: {
      type: String,
      required: true
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [1000, 'Review comment must be less than 1000 characters']
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  createdBy: {
    type: String,
    required: true
  },
  lastModifiedBy: {
    type: String,
    required: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Virtual for total time
recipeSchemaV2.virtual('totalTime').get(function(this: IRecipeV2) {
  return this.prepTime + this.cookTime;
});

// Virtual for average rating
recipeSchemaV2.virtual('averageRating').get(function(this: IRecipeV2) {
  if (!this.reviews || this.reviews.length === 0) return 0;
  const sum = this.reviews.reduce((acc, review) => acc + review.rating, 0);
  return (sum / this.reviews.length).toFixed(1);
});

// Virtual for checking if recipe can be made with current inventory
recipeSchemaV2.virtual('canMake').get(function(this: IRecipeV2) {
  // This would need to be populated with actual inventory data
  // Implementation would check if all ingredients are available in sufficient quantities
  return null; // To be implemented in the API logic
});

// Indexes
recipeSchemaV2.index({ name: 1, category: 1 });
recipeSchemaV2.index({ difficulty: 1, totalTime: 1 });
recipeSchemaV2.index({ tags: 1 });
recipeSchemaV2.index({ 'nutritionalInfo.allergens': 1 });
recipeSchemaV2.index({ isPublic: 1, isActive: 1 });
recipeSchemaV2.index({ rating: -1 });

export const RecipeV2 = mongoose.models.RecipeV2 || mongoose.model<IRecipeV2>('RecipeV2', recipeSchemaV2);
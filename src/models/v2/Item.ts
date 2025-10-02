import mongoose from 'mongoose';

export interface IItemV2 {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  category: string;
  subcategory?: string;
  unit: string;
  quantity: number;
  reorderThreshold: number;
  maxStock?: number;
  costPrice: number;
  sellingPrice?: number;
  supplier?: mongoose.Types.ObjectId;
  barcode?: string;
  sku?: string;
  location?: string;
  expiryDate?: Date;
  batchNumber?: string;
  isActive: boolean;
  tags: string[];
  nutritionalInfo?: {
    calories?: number;
    protein?: number;
    carbs?: number;
    fat?: number;
    sodium?: number;
    allergens?: string[];
  };
  storage?: {
    temperature?: string;
    humidity?: string;
    conditions?: string;
  };
  images?: string[];
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

const itemSchemaV2 = new mongoose.Schema<IItemV2>({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [100, 'Name must be less than 100 characters'],
    index: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description must be less than 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    index: true
  },
  subcategory: {
    type: String,
    trim: true
  },
  unit: {
    type: String,
    required: [true, 'Unit is required'],
    trim: true,
    enum: ['kg', 'g', 'l', 'ml', 'pieces', 'boxes', 'cans', 'bottles', 'bags', 'packs']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity must be 0 or greater'],
    default: 0
  },
  reorderThreshold: {
    type: Number,
    required: [true, 'Reorder threshold is required'],
    min: [0, 'Reorder threshold must be 0 or greater'],
    default: 0
  },
  maxStock: {
    type: Number,
    min: [0, 'Max stock must be 0 or greater']
  },
  costPrice: {
    type: Number,
    required: [true, 'Cost price is required'],
    min: [0, 'Cost price must be 0 or greater'],
    default: 0
  },
  sellingPrice: {
    type: Number,
    min: [0, 'Selling price must be 0 or greater']
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SupplierV2'
  },
  barcode: {
    type: String,
    trim: true,
    unique: true,
    sparse: true
  },
  sku: {
    type: String,
    trim: true,
    unique: true,
    sparse: true
  },
  location: {
    type: String,
    trim: true
  },
  expiryDate: {
    type: Date
  },
  batchNumber: {
    type: String,
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true,
    index: true
  },
  tags: [{
    type: String,
    trim: true
  }],
  nutritionalInfo: {
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    sodium: Number,
    allergens: [String]
  },
  storage: {
    temperature: String,
    humidity: String,
    conditions: String
  },
  images: [String],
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

// Virtual for calculating profit margin
itemSchemaV2.virtual('profitMargin').get(function(this: IItemV2) {
  if (this.sellingPrice && this.costPrice) {
    return ((this.sellingPrice - this.costPrice) / this.costPrice * 100).toFixed(2);
  }
  return null;
});

// Virtual for checking if item needs reordering
itemSchemaV2.virtual('needsReorder').get(function(this: IItemV2) {
  return this.quantity <= this.reorderThreshold;
});

// Virtual for checking if item is expired or expiring soon
itemSchemaV2.virtual('expiryStatus').get(function(this: IItemV2) {
  if (!this.expiryDate) return 'no_expiry';
  
  const now = new Date();
  const expiry = new Date(this.expiryDate);
  const daysUntilExpiry = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  
  if (daysUntilExpiry < 0) return 'expired';
  if (daysUntilExpiry <= 7) return 'expiring_soon';
  if (daysUntilExpiry <= 30) return 'expiring_this_month';
  return 'fresh';
});

// Indexes
itemSchemaV2.index({ name: 1, category: 1 });
itemSchemaV2.index({ quantity: 1, reorderThreshold: 1 });
itemSchemaV2.index({ expiryDate: 1 });
itemSchemaV2.index({ tags: 1 });
itemSchemaV2.index({ 'nutritionalInfo.allergens': 1 });

export const ItemV2 = mongoose.models.ItemV2 || mongoose.model<IItemV2>('ItemV2', itemSchemaV2);
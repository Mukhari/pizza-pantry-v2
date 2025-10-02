import mongoose from 'mongoose';

export interface ISupplierContact {
  name: string;
  position?: string;
  email?: string;
  phone?: string;
}

export interface ISupplierAddress {
  street: string;
  city: string;
  state?: string;
  postalCode: string;
  country: string;
}

export interface ISupplierV2 {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  email: string;
  phone?: string;
  website?: string;
  address: ISupplierAddress;
  contacts: ISupplierContact[];
  categories: string[];
  paymentTerms?: string;
  deliveryDays?: string[];
  minimumOrder?: number;
  rating?: number;
  notes?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

const supplierSchemaV2 = new mongoose.Schema<ISupplierV2>({
  name: {
    type: String,
    required: [true, 'Supplier name is required'],
    trim: true,
    maxlength: [100, 'Supplier name must be less than 100 characters'],
    index: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description must be less than 500 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  phone: {
    type: String,
    trim: true
  },
  website: {
    type: String,
    trim: true
  },
  address: {
    street: {
      type: String,
      required: true,
      trim: true
    },
    city: {
      type: String,
      required: true,
      trim: true
    },
    state: {
      type: String,
      trim: true
    },
    postalCode: {
      type: String,
      required: true,
      trim: true
    },
    country: {
      type: String,
      required: true,
      trim: true
    }
  },
  contacts: [{
    name: {
      type: String,
      required: true,
      trim: true
    },
    position: {
      type: String,
      trim: true
    },
    email: {
      type: String,
      trim: true,
      lowercase: true
    },
    phone: {
      type: String,
      trim: true
    }
  }],
  categories: [{
    type: String,
    trim: true
  }],
  paymentTerms: {
    type: String,
    trim: true
  },
  deliveryDays: [{
    type: String,
    enum: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
  }],
  minimumOrder: {
    type: Number,
    min: [0, 'Minimum order must be 0 or greater']
  },
  rating: {
    type: Number,
    min: 1,
    max: 5
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes must be less than 1000 characters']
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

// Indexes
supplierSchemaV2.index({ name: 1 });
supplierSchemaV2.index({ categories: 1 });
supplierSchemaV2.index({ isActive: 1 });
supplierSchemaV2.index({ rating: -1 });

export const SupplierV2 = mongoose.models.SupplierV2 || mongoose.model<ISupplierV2>('SupplierV2', supplierSchemaV2);
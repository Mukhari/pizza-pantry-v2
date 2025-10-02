import mongoose from 'mongoose';

export interface IOrderItem {
  itemId: mongoose.Types.ObjectId;
  itemName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  totalPrice: number;
  received?: number;
  notes?: string;
}

export interface IOrderV2 {
  _id: mongoose.Types.ObjectId;
  orderNumber: string;
  supplierId: mongoose.Types.ObjectId;
  supplierName: string;
  status: 'draft' | 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';
  items: IOrderItem[];
  subtotal: number;
  tax?: number;
  shipping?: number;
  discount?: number;
  total: number;
  currency: string;
  orderDate: Date;
  expectedDeliveryDate?: Date;
  actualDeliveryDate?: Date;
  deliveryAddress?: {
    street: string;
    city: string;
    state?: string;
    postalCode: string;
    country: string;
  };
  notes?: string;
  trackingNumber?: string;
  paymentStatus: 'pending' | 'paid' | 'overdue' | 'cancelled';
  paymentMethod?: string;
  invoiceNumber?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  createdBy: string;
  lastModifiedBy: string;
}

const orderSchemaV2 = new mongoose.Schema<IOrderV2>({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    index: true
  },
  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'SupplierV2',
    required: true,
    index: true
  },
  supplierName: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['draft', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    required: true,
    default: 'draft',
    index: true
  },
  items: [{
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
      min: [0, 'Quantity must be 0 or greater']
    },
    unit: {
      type: String,
      required: true,
      trim: true
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0, 'Unit price must be 0 or greater']
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0, 'Total price must be 0 or greater']
    },
    received: {
      type: Number,
      min: [0, 'Received quantity must be 0 or greater'],
      default: 0
    },
    notes: {
      type: String,
      trim: true
    }
  }],
  subtotal: {
    type: Number,
    required: true,
    min: [0, 'Subtotal must be 0 or greater']
  },
  tax: {
    type: Number,
    min: [0, 'Tax must be 0 or greater'],
    default: 0
  },
  shipping: {
    type: Number,
    min: [0, 'Shipping must be 0 or greater'],
    default: 0
  },
  discount: {
    type: Number,
    min: [0, 'Discount must be 0 or greater'],
    default: 0
  },
  total: {
    type: Number,
    required: true,
    min: [0, 'Total must be 0 or greater']
  },
  currency: {
    type: String,
    required: true,
    default: 'ZAR',
    uppercase: true
  },
  orderDate: {
    type: Date,
    required: true,
    default: Date.now,
    index: true
  },
  expectedDeliveryDate: {
    type: Date,
    index: true
  },
  actualDeliveryDate: {
    type: Date
  },
  deliveryAddress: {
    street: String,
    city: String,
    state: String,
    postalCode: String,
    country: String
  },
  notes: {
    type: String,
    trim: true,
    maxlength: [1000, 'Notes must be less than 1000 characters']
  },
  trackingNumber: {
    type: String,
    trim: true
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'overdue', 'cancelled'],
    required: true,
    default: 'pending',
    index: true
  },
  paymentMethod: {
    type: String,
    trim: true
  },
  invoiceNumber: {
    type: String,
    trim: true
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

// Virtual for delivery status
orderSchemaV2.virtual('deliveryStatus').get(function(this: IOrderV2) {
  if (this.status === 'delivered') return 'delivered';
  if (this.status === 'cancelled') return 'cancelled';
  
  if (this.expectedDeliveryDate) {
    const now = new Date();
    const expected = new Date(this.expectedDeliveryDate);
    
    if (now > expected) return 'overdue';
    
    const daysUntilDelivery = Math.ceil((expected.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysUntilDelivery <= 1) return 'due_today';
    if (daysUntilDelivery <= 3) return 'due_soon';
  }
  
  return 'on_time';
});

// Virtual for completion percentage
orderSchemaV2.virtual('completionPercentage').get(function(this: IOrderV2) {
  if (this.items.length === 0) return 0;
  
  let totalExpected = 0;
  let totalReceived = 0;
  
  this.items.forEach(item => {
    totalExpected += item.quantity;
    totalReceived += item.received || 0;
  });
  
  return totalExpected > 0 ? (totalReceived / totalExpected * 100).toFixed(1) : 0;
});

// Pre-save middleware to generate order number
orderSchemaV2.pre('save', async function(next) {
  if (this.isNew && !this.orderNumber) {
    const count = await mongoose.model('OrderV2').countDocuments();
    this.orderNumber = `PO-${new Date().getFullYear()}-${String(count + 1).padStart(6, '0')}`;
  }
  next();
});

// Indexes
orderSchemaV2.index({ orderNumber: 1 });
orderSchemaV2.index({ supplierId: 1, status: 1 });
orderSchemaV2.index({ orderDate: -1 });
orderSchemaV2.index({ expectedDeliveryDate: 1 });
orderSchemaV2.index({ paymentStatus: 1 });
orderSchemaV2.index({ status: 1, isActive: 1 });

export const OrderV2 = mongoose.models.OrderV2 || mongoose.model<IOrderV2>('OrderV2', orderSchemaV2);
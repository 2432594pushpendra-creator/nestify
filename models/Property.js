import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Property title is required'],
      trim: true,
    },
    slug: {
      type: String,
      unique: true,
      index: true,
    },
    propertyType: {
      type: String,
      required: true,
      enum: ['Apartment', 'Villa', 'Builder Floor', 'Studio', 'Penthouse', 'Independent House'],
      default: 'Apartment',
    },
    bhk: {
      type: Number,
      required: true,
      min: 1,
      max: 10,
    },
    bathrooms: {
      type: Number,
      required: true,
      default: 1,
    },
    areaSqFt: {
      type: Number,
      required: true,
    },
    furnishing: {
      type: String,
      enum: ['Fully Furnished', 'Semi-Furnished', 'Unfurnished'],
      default: 'Semi-Furnished',
    },
    rentMonthly: {
      type: Number,
      required: true,
      index: true,
    },
    securityDeposit: {
      type: Number,
      required: true,
    },
    maintenanceCharges: {
      type: Number,
      default: 0,
    },
    city: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    locality: {
      type: String,
      required: true,
      trim: true,
    },
    fullAddress: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    amenities: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
      index: true,
    },
    availableFrom: {
      type: String,
      default: 'Immediately',
    },
    preferredTenant: {
      type: String,
      default: 'Any',
    },
    images: {
      type: [String],
      default: [],
    },
    owner: {
      name: { type: String, default: 'Nestify Host' },
      type: { type: String, default: 'Verified Owner' },
      phone: { type: String, default: '+91 98765 43210' },
      email: { type: String, default: 'host@nestify.com' },
      rating: { type: Number, default: 4.8 },
    },
  },
  {
    timestamps: true,
  }
);

// Helper method or virtual for formatted currency
propertySchema.virtual('formattedRent').get(function () {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(this.rentMonthly);
});

export const Property = mongoose.models.Property || mongoose.model('Property', propertySchema);

// server/models/Product.js
import mongoose from 'mongoose';
import slugify from 'slugify';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, unique: true },
    description: { type: String },
    richDescription: { type: String },
    extraInfo: { type: String },
    price: { type: Number, required: true },
    wholesalePrice: { type: Number },
    discountPrice: { type: Number },
    category: {
      type: String,
      enum: ['pumps', 'irrigation', 'sprinklers', 'pipes', 'motors', 'accessories'],
    },
    brand: { type: String },
    images: [{ type: String }], // Cloudinary URLs backward compat
    imageUrl: { type: String }, // Primary single image
    stock: { type: Number, default: 0 },
    warranty: { type: String }, // e.g. "2 Years"
    specifications: {
      type: Map,
      of: String,
    },
    isFeatured: { type: Boolean, default: false },
    ratings: { type: Number, default: 0 },
    numReviews: { type: Number, default: 0 },
    tags: [{ type: String }],
  },
  {
    timestamps: true,
  }
);

// Pre-save to auto-generate slug
productSchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
  next();
});

const Product = mongoose.model('Product', productSchema);
export default Product;

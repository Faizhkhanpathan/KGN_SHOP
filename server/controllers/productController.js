// server/controllers/productController.js
import asyncHandler from 'express-async-handler';
import Product from '../models/Product.js';
import Review from '../models/Review.js';

// @desc    Fetch all products (with filtering, sorting, pagination)
// @route   GET /api/products
// @access  Public
const getProducts = asyncHandler(async (req, res) => {
  const pageSize = Number(req.query.limit) || 12;
  const page = Number(req.query.page) || 1;

  const keyword = req.query.search
    ? {
      name: {
        $regex: req.query.search,
        $options: 'i',
      },
    }
    : {};

  const filter = { ...keyword };

  if (req.query.category) {
    filter.category = { $in: req.query.category.split(',') };
  }

  if (req.query.brand) {
    filter.brand = { $in: req.query.brand.split(',') };
  }

  if (req.query.minPrice || req.query.maxPrice) {
    filter.price = {
      $gte: req.query.minPrice ? Number(req.query.minPrice) : 0,
      $lte: req.query.maxPrice ? Number(req.query.maxPrice) : 1000000,
    };
  }

  if (req.query.minRating) {
    filter.ratings = { $gte: Number(req.query.minRating) };
  }

  if (req.query.inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  // Sorting
  let sortObj = { createdAt: -1 };
  if (req.query.sort) {
    if (req.query.sort === 'price-asc') sortObj = { price: 1 };
    else if (req.query.sort === 'price-desc') sortObj = { price: -1 };
    else if (req.query.sort === 'top-rated') sortObj = { ratings: -1 };
  }

  const count = await Product.countDocuments({ ...filter });
  const products = await Product.find({ ...filter })
    .sort(sortObj)
    .limit(pageSize)
    .skip(pageSize * (page - 1));

  res.json({ products, page, pages: Math.ceil(count / pageSize), count });
});

// @desc    Fetch featured products
// @route   GET /api/products/featured
// @access  Public
const getFeaturedProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ isFeatured: true }).limit(8);
  res.json(products);
});

// @desc    Fetch single product by slug
// @route   GET /api/products/:slug
// @access  Public
const getProductBySlug = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ slug: req.params.slug });

  if (product) {
    // Ideally we'd populate reviews here if we stored them within the product,
    // but reviews are a separate collection. We fetch reviews separately or aggregate
    res.json(product);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = asyncHandler(async (req, res) => {
  const product = new Product({
    name: req.body.name || 'Sample name',
    price: req.body.price || 0,
    wholesalePrice: req.body.wholesalePrice || 0,
    description: req.body.description || 'Sample description',
    extraInfo: req.body.extraInfo || '',
    category: req.body.category || 'pumps',
    brand: req.body.brand || 'Sample brand',
    stock: req.body.stock || 0,
    imageUrl: req.body.imageUrl || '',
    images: req.body.images || ['https://via.placeholder.com/600'],
  });

  const createdProduct = await product.save();
  res.status(201).json(createdProduct);
});

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
  const { name, price, wholesalePrice, description, extraInfo, category, brand, stock, images, imageUrl, discountPrice, isFeatured } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    product.name = name || product.name;
    product.price = price || product.price;
    product.wholesalePrice = wholesalePrice !== undefined ? wholesalePrice : product.wholesalePrice;
    product.description = description || product.description;
    product.extraInfo = extraInfo !== undefined ? extraInfo : product.extraInfo;
    product.category = category || product.category;
    product.brand = brand || product.brand;
    product.stock = stock || product.stock;
    product.images = images || product.images;
    product.imageUrl = imageUrl || product.imageUrl;
    product.discountPrice = discountPrice || product.discountPrice;
    product.isFeatured = isFeatured !== undefined ? isFeatured : product.isFeatured;

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);

  if (product) {
    await Product.deleteOne({ _id: product._id });
    res.json({ message: 'Product removed' });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

// @desc    Create new review
// @route   POST /api/products/:id/reviews
// @access  Private
const createProductReview = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;

  const product = await Product.findById(req.params.id);

  if (product) {
    const alreadyReviewed = await Review.findOne({
      user: req.user._id,
      product: product._id,
    });

    if (alreadyReviewed) {
      res.status(400);
      throw new Error('Product already reviewed');
    }

    const review = await Review.create({
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user._id,
      product: product._id,
    });

    // Recalculate rating
    const allReviews = await Review.find({ product: product._id });
    product.numReviews = allReviews.length;
    product.ratings =
      allReviews.reduce((acc, item) => item.rating + acc, 0) / allReviews.length;

    await product.save();

    res.status(201).json({ message: 'Review added' });
  } else {
    res.status(404);
    throw new Error('Product not found');
  }
});

export {
  getProducts,
  getFeaturedProducts,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
};

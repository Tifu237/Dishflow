const express = require('express');
const router = express.Router();
const { databaseRestaurants } = require('../config/db');
const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');

// Temporary in-memory stores for owners and orders
const databaseOwners = []; 
const databaseOrders = [];

// 🚀 NEW: Owner Registration Endpoint
router.post('/register-owner', (req, res) => {
  const { email, password, restaurantName, country, city, location, currency } = req.body;

  if (!email || !password || !restaurantName) {
    return res.status(400).json({ success: false, message: 'Missing registration details.' });
  }

  const existing = databaseOwners.find(o => o.email === email);
  if (existing) return res.json({ success: false, message: 'Email already registered.' });

  // 1. Create Owner Account Node
  const newOwner = { id: `owner-${Date.now()}`, email, password };
  databaseOwners.push(newOwner);

  // 2. Automatically instantiate their Restaurant profile map using your original OOP structure
  const newShop = new Restaurant(
    databaseRestaurants.length + 1,
    restaurantName,
    'Restaurant',
    'Custom Kitchen',
    country || 'Cameroon',
    city || 'Yaounde',
    location || 'Bastos',
    currency || 'CFA'
  );
  
  // Link restaurant ownership identifier
  newShop.ownerId = newOwner.id;
  
  // Seed a default permanent menu item so they aren't blank
  const permanentWelcomeMeal = new FoodItem(`i-perm-${Date.now()}`, 'Signature House Specialty', 2500, 'plate', 'Our chef\'s permanent recipe setup.');
  permanentWelcomeMeal.isPermanent = true; 
  permanentWelcomeMeal.addIngredientRecipe('Salt', 100, 'Sodium level monitoring.');
  permanentWelcomeMeal.addIngredientRecipe('Chili Pepper', 150, 'Gastric monitoring.');
  newShop.addMenuItem(permanentWelcomeMeal);

  databaseRestaurants.push(newShop);
  res.json({ success: true, message: 'Owner and Restaurant profile successfully built!' });
});

// 🚀 NEW: Owner Custom Login Endpoint
router.post('/login-owner', (req, res) => {
  const { email, password } = req.body;
  const owner = databaseOwners.find(o => o.email === email && o.password === password);
  
  if (!owner) return res.status(401).json({ success: false, message: 'Invalid owner credentials.' });
  
  // Find the restaurant owned by this individual
  const shop = databaseRestaurants.find(r => r.ownerId === owner.id);
  res.json({ success: true, ownerId: owner.id, restaurant: shop });
});

// Fetch all restaurants for the unauthenticated open homepage
router.get('/all', (req, res) => {
  res.json(databaseRestaurants);
});

// 🚀 NEW: Manage Daily vs Permanent Menu Changes
router.post('/add-food-flexible', (req, res) => {
  const { vendorId, name, basePrice, description, imageUrl, ingredients, isPermanent } = req.body;
  const restaurant = databaseRestaurants.find(shop => shop.id === parseInt(vendorId));
  
  if (!restaurant) return res.status(404).json({ success: false, message: 'Restaurant profile not found.' });

  const prefix = isPermanent ? 'i-perm' : 'i-daily';
  const newFood = new FoodItem(`${prefix}-${Date.now()}`, name, parseFloat(basePrice), 'plate', description);
  newFood.imageUrl = imageUrl || '';
  newFood.isPermanent = isPermanent; // Track option type cleanly

  if (ingredients && Array.isArray(ingredients)) {
    ingredients.forEach(ing => {
      if (ing.name.trim() !== '') {
        newFood.addIngredientRecipe(ing.name, parseFloat(ing.costValue) || 0, ing.healthWarning || '');
      }
    });
  }

  restaurant.addMenuItem(newFood);
  res.json({ success: true, updatedMenu: restaurant.menu });
});

// 🚀 NEW: Clear Daily Menu items on schedule or demand
router.post('/clear-daily-menu', (req, res) => {
  const { vendorId } = req.body;
  const restaurant = databaseRestaurants.find(shop => shop.id === parseInt(vendorId));
  if (restaurant) {
    // Keep only permanent items
    restaurant.menu = restaurant.menu.filter(item => item.isPermanent === true);
    return res.json({ success: true, updatedMenu: restaurant.menu });
  }
  res.status(404).json({ success: false });
});

// 🚀 NEW: Place Customer Order Pipeline Route
router.post('/place-order', (req, res) => {
  const { vendorId, itemName, finalPrice, modifications, deliveryAddress } = req.body;
  
  const newOrder = {
    orderId: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
    vendorId: parseInt(vendorId),
    itemName,
    finalPrice,
    modifications,
    deliveryAddress: deliveryAddress || 'Customer Typed Location Coordinates',
    status: 'Pending' // Initial state requirement
  };

  databaseOrders.push(newOrder);
  res.json({ success: true, order: newOrder, allOrders: databaseOrders });
});

// 🚀 NEW: Get and Update Order Status Tracking Route
router.get('/orders-stream', (req, res) => {
  res.json(databaseOrders);
});

router.post('/update-order-status', (req, res) => {
  const { orderId, newStatus } = req.body;
  const order = databaseOrders.find(o => o.orderId === orderId);
  if (order) {
    order.status = newStatus;
    return res.json({ success: true, allOrders: databaseOrders });
  }
  res.status(404).json({ success: false });
});

module.exports = router;
const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Kennel = require('../models/Kennel');
const { authMiddleware } = require('../middleware/auth');

// Получить отзывы для питомника
router.get('/kennel/:kennelId', async (req, res) => {
  try {
    const reviews = await Review.find({ kennel: req.params.kennelId })
      .populate('author', 'firstName lastName');
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Создать отзыв
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { kennelId, rating, title, text } = req.body;

    const review = new Review({
      kennel: kennelId,
      author: req.userId,
      rating,
      title,
      text
    });

    await review.save();

    // Обновить рейтинг питомника
    const reviews = await Review.find({ kennel: kennelId });
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    
    await Kennel.findByIdAndUpdate(kennelId, {
      rating: avgRating,
      reviewCount: reviews.length
    });

    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

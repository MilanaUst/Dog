const express = require('express');
const router = express.Router();
const Puppy = require('../models/Puppy');
const Kennel = require('../models/Kennel');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Получить всех щенков
router.get('/', async (req, res) => {
  try {
    const { kennelId, breed, available } = req.query;
    const filter = {};

    if (kennelId) filter.kennel = kennelId;
    if (breed) filter.breed = breed;
    if (available !== undefined) filter.available = available === 'true';

    const puppies = await Puppy.find(filter).populate('kennel', 'name location');
    res.json(puppies);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Получить щенка по ID
router.get('/:id', async (req, res) => {
  try {
    const puppy = await Puppy.findById(req.params.id)
      .populate('kennel');
    
    if (!puppy) {
      return res.status(404).json({ message: 'Щенок не найден' });
    }

    res.json(puppy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Создать щенка (только для владельцев питомников)
router.post('/', authMiddleware, roleMiddleware(['owner', 'admin']), async (req, res) => {
  try {
    const { name, breed, gender, dateOfBirth, kennelId, description, image, price, class: puppyClass } = req.body;

    // Проверка, что питомник принадлежит пользователю
    const kennel = await Kennel.findById(kennelId);
    if (!kennel || (kennel.owner.toString() !== req.userId && req.userRole !== 'admin')) {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    const puppy = new Puppy({
      name,
      breed,
      gender,
      dateOfBirth,
      kennel: kennelId,
      description,
      image,
      price,
      class: puppyClass
    });

    await puppy.save();
    res.status(201).json(puppy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Обновить щенка
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const puppy = await Puppy.findById(req.params.id).populate('kennel');

    if (!puppy) {
      return res.status(404).json({ message: 'Щенок не найден' });
    }

    // Проверка прав
    if (puppy.kennel.owner.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    Object.assign(puppy, req.body);
    await puppy.save();
    res.json(puppy);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Удалить щенка
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const puppy = await Puppy.findById(req.params.id).populate('kennel');

    if (!puppy) {
      return res.status(404).json({ message: 'Щенок не найден' });
    }

    // Проверка прав
    if (puppy.kennel.owner.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    await Puppy.findByIdAndDelete(req.params.id);
    res.json({ message: 'Щенок удалён' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Kennel = require('../models/Kennel');
const { authMiddleware, roleMiddleware } = require('../middleware/auth');

// Получить все питомники
router.get('/', async (req, res) => {
  try {
    const { country, breed, status } = req.query;
    const filter = {};

    if (country) filter['location.country'] = country;
    if (breed) filter.breeds = { $in: [breed] };
    if (status) filter.status = status;
    else filter.status = 'approved'; // По умолчанию показываем одобренные

    const kennels = await Kennel.find(filter).populate('owner', 'firstName lastName email');
    res.json(kennels);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Получить питомник по ID
router.get('/:id', async (req, res) => {
  try {
    const kennel = await Kennel.findById(req.params.id)
      .populate('owner', 'firstName lastName email phone');
    
    if (!kennel) {
      return res.status(404).json({ message: 'Питомник не найден' });
    }

    res.json(kennel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Создать питомник (только для владельцев)
router.post('/', authMiddleware, roleMiddleware(['owner', 'admin']), async (req, res) => {
  try {
    const { name, description, location, contact, breeds } = req.body;

    const kennel = new Kennel({
      name,
      description,
      location,
      contact,
      breeds,
      owner: req.userId
    });

    await kennel.save();
    res.status(201).json(kennel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Обновить питомник
router.put('/:id', authMiddleware, async (req, res) => {
  try {
    const kennel = await Kennel.findById(req.params.id);

    if (!kennel) {
      return res.status(404).json({ message: 'Питомник не найден' });
    }

    // Проверка прав (может обновлять только владелец или администратор)
    if (kennel.owner.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    Object.assign(kennel, req.body);
    await kennel.save();
    res.json(kennel);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Удалить питомник
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const kennel = await Kennel.findById(req.params.id);

    if (!kennel) {
      return res.status(404).json({ message: 'Питомник не найден' });
    }

    // Проверка прав
    if (kennel.owner.toString() !== req.userId && req.userRole !== 'admin') {
      return res.status(403).json({ message: 'Доступ запрещён' });
    }

    await Kennel.findByIdAndDelete(req.params.id);
    res.json({ message: 'Питомник удалён' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

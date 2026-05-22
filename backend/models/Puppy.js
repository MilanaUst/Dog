const mongoose = require('mongoose');

const puppySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  breed: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    enum: ['male', 'female'],
    required: true
  },
  dateOfBirth: {
    type: Date,
    required: true
  },
  kennel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Kennel',
    required: true
  },
  description: String,
  image: String,
  parentage: {
    father: {
      name: String,
      breed: String
    },
    mother: {
      name: String,
      breed: String
    }
  },
  health: {
    vaccinations: [String],
    medicalRecords: [String],
    geneticTest: String
  },
  price: {
    type: Number,
    default: 0
  },
  available: {
    type: Boolean,
    default: true
  },
  class: {
    type: String,
    enum: ['pet', 'show', 'breeding'],
    default: 'pet'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Puppy', puppySchema);

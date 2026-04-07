const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  rollNumber: {
    type: String,
    required: true,
    unique: true
  },
  class: {
    type: String,
    required: true      // e.g. "5A", "8B"
  },
  faceDescriptor: {
    type: [Number],     // face-api.js saves a face as 128 numbers
    default: []
  },
  photo: {
    type: String,       // URL to student photo
    default: ''
  }
}, { timestamps: true });

module.exports = mongoose.model('Student', studentSchema);
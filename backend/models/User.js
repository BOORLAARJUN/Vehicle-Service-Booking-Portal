// models/User.js
const mongoose = require('mongoose');

// Sub-schema for storing vehicle details
const VehicleSchema = new mongoose.Schema({
    type: { type: String, required: true, enum: ['Car', 'Bike', 'Other'] },
    model: { type: String, required: true },
    registrationNumber: { type: String, required: true, unique: true },
    addedOn: { type: Date, default: Date.now },
});

// Main User Schema
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['user', 'service_center', 'admin'], default: 'user' },
    vehicles: [VehicleSchema], // Array of vehicles associated with the user
}, { timestamps: true });



module.exports = mongoose.model('User', UserSchema);
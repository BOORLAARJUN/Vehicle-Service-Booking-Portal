const mongoose = require('mongoose');

const VehicleSchema = new mongoose.Schema({
    type: { type: String, required: true, enum: ['Car', 'Bike', 'Other'] },
    model: { type: String, required: true },
    registrationNumber: { type: String, required: true, unique: true },
    addedOn: { type: Date, default: Date.now },
});
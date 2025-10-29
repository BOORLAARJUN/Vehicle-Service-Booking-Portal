const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
    // Link to the user who created the booking
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    // Reference the specific vehicle being serviced
    registrationNumber: {
        type: String,
        required: true,
        trim: true
    },
    // Mock Service Center Details (In future, this would be ref: 'ServiceCenter')
    serviceCenterId: {
        type: mongoose.Schema.Types.ObjectId,
        required: false, // Optional for now
    },
    serviceCenterName: {
        type: String,
        required: true,
        default: 'Mock Service Hub' // Placeholder name
    },
    
    // Booking Details
    serviceType: {
        type: String,
        required: true,
        enum: ['General Service', 'Oil Change', 'Tire Rotation', 'Brake Repair', 'Accident Repair', 'Other']
    },
    bookingDate: {
        type: Date,
        required: true
    },
    preferredTimeSlot: {
        type: String,
        required: true,
        enum: ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM']
    },
    notes: {
        type: String
    },

    // Status Tracking
    status: {
        type: String,
        enum: ['Pending', 'Accepted', 'In Progress', 'Completed', 'Cancelled'],
        default: 'Pending'
    },
    bookedOn: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Booking', BookingSchema);

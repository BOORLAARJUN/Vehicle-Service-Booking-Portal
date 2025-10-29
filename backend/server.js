const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken'); // Added for JWT functionality
const cors = require('cors'); 
require('dotenv').config(); 
const Booking = require('./models/Booking');

// --- Configuration and Setup ---

// Replace this with a strong, complex secret stored in .env for production
const JWT_SECRET = process.env.JWT_SECRET || 'aVerySecretKey123!@#'; 

// Simplified User Model (replace with your actual path)
// In a real Node project, this would be: const User = require('./models/User');
const UserSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['user', 'service_center', 'admin'], default: 'user' },
    vehicles: [{
        type: { type: String, required: true },
        model: { type: String, required: true },
        registrationNumber: { type: String, required: true, unique: true },
    }],
}, { timestamps: true });
const User = mongoose.model('User', UserSchema); 


const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json()); 

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/vehiclebookingdb')
    .then(() => console.log('MongoDB connected successfully'))
    .catch(err => console.error('MongoDB connection error:', err));


// --- Auth Middleware (for protecting routes) ---
const authMiddleware = (req, res, next) => {
    // Get token from header
    const token = req.header('x-auth-token');

    // Check if not token
    if (!token) {
        return res.status(401).json({ msg: 'No token, authorization denied' });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // Add user payload to request (e.g., req.user = { id: '...' })
        req.userId = decoded.userId; 
        next();
    } catch (err) {
        res.status(401).json({ msg: 'Token is not valid' });
    }
};

// --- API Routes ---

// 1. User Registration (Public Route)
app.post('/api/auth/register', async (req, res) => {
    const { name, email, password, phone } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ msg: 'User already exists' });
        }
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        user = new User({ name, email, password: hashedPassword, phone });
        await user.save();
        res.status(201).json({ msg: 'User registered successfully. Please log in.' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error during registration');
    }
});

app.post('/api/bookings', authMiddleware, async (req, res) => {
    const userId = req.userId; 
    const { registrationNumber, serviceType, bookingDate, preferredTimeSlot, serviceCenterName, notes } = req.body;

    // Basic Validation
    if (!registrationNumber || !serviceType || !bookingDate || !preferredTimeSlot) {
        return res.status(400).json({ msg: 'Missing required booking fields.' });
    }

    try {
        // 1. Ensure the vehicle belongs to the user (security check)
        const user = await User.findById(userId);
        const vehicleExists = user.vehicles.some(v => v.registrationNumber === registrationNumber);

        if (!user || !vehicleExists) {
            return res.status(403).json({ msg: 'Unauthorized or vehicle not found for this user.' });
        }

        // 2. Create the booking document
        const newBooking = new Booking({
            userId,
            registrationNumber,
            serviceType,
            bookingDate,
            preferredTimeSlot,
            serviceCenterName: serviceCenterName || 'Mock Service Hub', // Use provided name or default
            notes
        });

        await newBooking.save();

        res.status(201).json({ 
            msg: 'Service booked successfully!', 
            booking: newBooking 
        });

    } catch (err) {
        console.error("Booking creation error:", err.message);
        res.status(500).send('Server error while creating booking');
    }
});

// 2. User Login (Public Route) - NEW
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    try {
        // 1. Check if user exists
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        // 2. Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ msg: 'Invalid credentials' });
        }

        // 3. Create and sign JWT payload
        const payload = { userId: user._id, role: user.role };

        jwt.sign(
            payload,
            JWT_SECRET,
            { expiresIn: '1h' }, // Token expires in 1 hour
            (err, token) => {
                if (err) throw err;
                res.json({ token, userId: user._id, name: user.name, role: user.role });
            }
        );

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error during login');
    }
});

// 3. Add Vehicle (Protected Route - Requires Token)
// In a real app, we'd fetch the userId from the token, not the body.
app.post('/api/user/vehicle', authMiddleware, async (req, res) => {
    // req.userId is now available from the middleware
    const userId = req.userId; 
    const { type, model, registrationNumber } = req.body; 
    
    try {
        // ... (Vehicle addition logic, same as before but using req.userId)
        const user = await User.findById(userId);
        if (!user) { return res.status(404).json({ msg: 'User not found' }); }
        
        const existingVehicle = await User.findOne({ 'vehicles.registrationNumber': registrationNumber });
        if (existingVehicle) {
            return res.status(400).json({ msg: 'Vehicle with this registration number already registered.' });
        }

        const newVehicle = { type, model, registrationNumber };
        user.vehicles.push(newVehicle);
        await user.save();

        res.json({ msg: 'Vehicle added successfully', vehicles: user.vehicles });

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error while adding vehicle');
    }
});


app.listen(PORT, () => console.log(`Server started on port ${PORT}`));
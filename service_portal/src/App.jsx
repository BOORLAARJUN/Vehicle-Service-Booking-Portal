import React, { useState, useEffect, useCallback } from 'react';
import { LogIn, UserPlus, Car, Home, Calendar, Clock, MapPin } from 'lucide-react';

// --- Configuration ---
// IMPORTANT: Change this base URL to match where your Node.js server is running
const API_BASE_URL = 'http://localhost:5000/api'; 

// --- Authentication Provider (Simplified) ---
const useAuth = () => {
    const [user, setUser] = useState(null); // { token, userId, name, role }
    const [view, setView] = useState('login'); // 'login', 'register', 'dashboard', 'add-vehicle', 'booking'

    const handleLogin = (data) => {
        setUser(data);
        setView('dashboard');
    };

    const handleLogout = () => {
        setUser(null);
        setView('login');
    };

    return { user, view, setView, handleLogin, handleLogout };
};

// --- API Utility (Simple Fetch Wrapper) ---
const apiFetch = async (endpoint, method = 'GET', body = null, token = null) => {
    const headers = { 'Content-Type': 'application/json' };
    if (token) {
        headers['x-auth-token'] = token;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method,
            headers,
            body: body ? JSON.stringify(body) : null,
        });

        const data = await response.json();

        if (!response.ok) {
            // Throw error with server message
            throw new Error(data.msg || 'An unknown API error occurred');
        }
        return data;
    } catch (error) {
        console.error("API Error:", error);
        throw error;
    }
};

// --- 1. Login Component ---
const LoginComponent = ({ handleLogin, setView }) => {
    const [formData, setFormData] = useState({ email: '', password: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const data = await apiFetch('auth/login', 'POST', formData);
            handleLogin(data);
        } catch (err) {
            setMessage(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl shadow-2xl w-full max-w-md">
            <h2 className="text-4xl font-extrabold text-indigo-700 mb-6 flex items-center">
                <LogIn className="w-8 h-8 mr-3" /> Login
            </h2>
            <form onSubmit={onSubmit} className="space-y-6 w-full">
                <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={onChange}
                    placeholder="Email Address"
                    required
                    className="w-full px-5 py-3 border border-gray-300 rounded-lg text-black focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
                <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={onChange}
                    placeholder="Password"
                    required
                    className="w-full px-5 py-3 border border-gray-300 rounded-lg text-black focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 px-4 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition duration-200 shadow-md disabled:bg-indigo-400"
                >
                    {loading ? 'Logging In...' : 'Sign In'}
                </button>
            </form>
            {message && (
                <p className={`mt-4 text-center text-sm font-medium ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                    {message}
                </p>
            )}
            <p className="mt-6 text-sm text-gray-600">
                Don't have an account? 
                <button onClick={() => setView('register')} className="ml-1 text-indigo-600 hover:text-indigo-800 font-semibold transition duration-150">
                    Register here
                </button>
            </p>
        </div>
    );
};

// --- 2. Register Component ---
const RegisterComponent = ({ setView }) => {
    const [formData, setFormData] = useState({ name: '', email: '', password: '', phone: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setMessage('Registering...');
        
        try {
            const data = await apiFetch('auth/register', 'POST', formData);
            setMessage(data.msg + ' Redirecting to login...');
            setTimeout(() => setView('login'), 2000);
        } catch (err) {
            setMessage(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-8 bg-white rounded-xl shadow-2xl w-full max-w-md">
             <h2 className="text-4xl font-extrabold text-indigo-700 mb-6 flex items-center">
                <UserPlus className="w-8 h-8 mr-3" /> Register
            </h2>
            <form onSubmit={onSubmit} className="space-y-6 w-full">
                <input type="text" name="name" value={formData.name} onChange={onChange} placeholder="Full Name" required
                    className="w-full px-5 py-3 border text-black border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
                <input type="email" name="email" value={formData.email} onChange={onChange} placeholder="Email Address" required
                    className="w-full px-5 py-3 border text-black border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
                <input type="password" name="password" value={formData.password} onChange={onChange} placeholder="Password (min 6 chars)" required minLength="6"
                    className="w-full px-5 py-3 border text-black border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
                <input type="text" name="phone" value={formData.phone} onChange={onChange} placeholder="Phone Number (Optional)"
                    className="w-full px-5 py-3 border text-black border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 transition duration-150"
                />
                <button type="submit" disabled={loading}
                    className="w-full py-3 px-4 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition duration-200 shadow-md disabled:bg-indigo-400"
                >
                    {loading ? 'Processing...' : 'Register Account'}
                </button>
            </form>
            {message && (
                <p className={`mt-4 text-center text-sm font-medium ${message.includes('success') || message.includes('Redirecting') ? 'text-green-600' : 'text-red-600'}`}>
                    {message}
                </p>
            )}
            <p className="mt-6 text-sm text-gray-600">
                Already have an account? 
                <button onClick={() => setView('login')} className="ml-1 text-indigo-600 hover:text-indigo-800 font-semibold transition duration-150">
                    Sign In
                </button>
            </p>
        </div>
    );
};

// --- 3. Add Vehicle Component ---
const AddVehicleComponent = ({ user, setView, onVehicleAdded }) => {
    const [formData, setFormData] = useState({ type: 'Car', model: '', registrationNumber: '' });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const vehicleTypes = ['Car', 'Bike', 'Other'];

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setMessage('Adding vehicle...');
        
        try {
            // Note: The backend uses the JWT for userId, but we still pass the data payload
            const data = await apiFetch('user/vehicle', 'POST', formData, user.token);
            setMessage(data.msg);
            setFormData({ type: 'Car', model: '', registrationNumber: '' });
            onVehicleAdded(data.vehicles); // Pass the updated list back to App component
        } catch (err) {
            setMessage(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 bg-white rounded-xl shadow-lg w-full max-w-xl">
            <h3 className="text-2xl font-semibold text-gray-800 mb-4 flex items-center">
                <Car className="w-6 h-6 mr-2 text-indigo-500" /> Register a New Vehicle
            </h3>
            <form onSubmit={onSubmit} className="space-y-4">
                {/* Vehicle Type */}
                <label className="block text-sm font-medium text-gray-700">Vehicle Type</label>
                <select name="type" value={formData.type} onChange={onChange} required
                    className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                >
                    {vehicleTypes.map(type => (
                        <option key={type} value={type}>{type}</option>
                    ))}
                </select>
                {/* Model */}
                <label className="block text-sm font-medium text-gray-700">Model</label>
                <input type="text" name="model" value={formData.model} onChange={onChange} placeholder="Vehicle Model (e.g., Tesla Model 3)" required
                    className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
                {/* Registration Number */}
                <label className="block text-sm font-medium text-gray-700">Registration Number</label>
                <input type="text" name="registrationNumber" value={formData.registrationNumber} onChange={onChange} placeholder="Registration Number (e.g., MH12AB1234)" required
                    className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                />
                <button type="submit" disabled={loading}
                    className="w-full py-2 px-4 bg-green-600 text-white font-bold rounded-md hover:bg-green-700 transition duration-200 disabled:bg-green-400"
                >
                    {loading ? 'Saving...' : 'Save Vehicle'}
                </button>
            </form>
            {message && (
                <p className={`mt-3 text-center text-sm font-medium ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                    {message}
                </p>
            )}
            <button onClick={() => setView('dashboard')} className="mt-4 text-sm text-indigo-600 hover:text-indigo-800 transition duration-150">
                ← Back to Dashboard
            </button>
        </div>
    );
};

// --- 4. Booking Component (NEW) ---
const BookingComponent = ({ user, setView, vehicles }) => {
    const defaultDate = new Date().toISOString().split('T')[0];
    
    // Set initial registration number to the first vehicle if available
    const initialRegNo = vehicles.length > 0 ? vehicles[0].registrationNumber : '';

    const [formData, setFormData] = useState({
        registrationNumber: initialRegNo,
        serviceType: 'General Service',
        bookingDate: defaultDate,
        preferredTimeSlot: '9:00 AM',
        notes: '',
        serviceCenterName: 'Mock Service Hub' // Placeholder for now
    });
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    const serviceTypes = ['General Service', 'Oil Change', 'Tire Rotation', 'Brake Repair', 'Accident Repair', 'Other'];
    const timeSlots = ['9:00 AM', '11:00 AM', '1:00 PM', '3:00 PM', '5:00 PM'];

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setLoading(true);
        setMessage('Processing booking...');
        
        try {
            // Ensure a vehicle is selected
            if (!formData.registrationNumber) {
                 throw new Error('Please select a vehicle to book a service.');
            }
            // Backend endpoint: /api/bookings (protected by JWT)
            const data = await apiFetch('bookings', 'POST', formData, user.token);
            setMessage(data.msg);
            // Optionally redirect to a dashboard or booking history view
            setTimeout(() => setView('dashboard'), 3000); 
        } catch (err) {
            setMessage(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (vehicles.length === 0) {
        return (
            <div className="p-8 bg-white rounded-xl shadow-lg w-full max-w-xl text-center">
                <p className="text-lg text-red-500 font-semibold">
                    You must register a vehicle before booking a service.
                </p>
                <button onClick={() => setView('add-vehicle')} className="mt-4 py-2 px-4 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition">
                    Register Vehicle Now
                </button>
                <button onClick={() => setView('dashboard')} className="mt-4 ml-4 text-sm text-gray-600 hover:text-gray-800">
                    ← Back to Dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="p-8 bg-white rounded-xl shadow-2xl w-full max-w-2xl">
            <h3 className="text-3xl font-bold text-indigo-700 mb-6 flex items-center border-b pb-3">
                <Calendar className="w-7 h-7 mr-3" /> Book a Service Appointment
            </h3>
            <form onSubmit={onSubmit} className="space-y-5">
                {/* Vehicle Selection */}
                <div className="space-y-1">
                    <label htmlFor="registrationNumber" className="block text-sm font-medium text-gray-700 flex items-center">
                       <Car className="w-4 h-4 mr-1 text-gray-500"/> Select Vehicle
                    </label>
                    <select name="registrationNumber" value={formData.registrationNumber} onChange={onChange} required
                        className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        {vehicles.map(v => (
                            <option key={v.registrationNumber} value={v.registrationNumber}>
                                {v.model} ({v.registrationNumber})
                            </option>
                        ))}
                    </select>
                </div>

                {/* Service Type */}
                <div className="space-y-1">
                    <label htmlFor="serviceType" className="block text-sm font-medium text-gray-700">Service Type</label>
                    <select name="serviceType" value={formData.serviceType} onChange={onChange} required
                        className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    >
                        {serviceTypes.map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    {/* Booking Date */}
                    <div className="space-y-1">
                        <label htmlFor="bookingDate" className="block text-sm font-medium text-gray-700">Date</label>
                        <input type="date" name="bookingDate" value={formData.bookingDate} onChange={onChange} required min={defaultDate}
                            className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    {/* Time Slot */}
                    <div className="space-y-1">
                        <label htmlFor="preferredTimeSlot" className="block text-sm font-medium text-gray-700 flex items-center">
                            <Clock className="w-4 h-4 mr-1 text-gray-500"/> Time Slot
                        </label>
                        <select name="preferredTimeSlot" value={formData.preferredTimeSlot} onChange={onChange} required
                            className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            {timeSlots.map(slot => (
                                <option key={slot} value={slot}>{slot}</option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Service Center (Mock) */}
                <div className="space-y-1">
                    <label htmlFor="serviceCenterName" className="block text-sm font-medium text-gray-700 flex items-center">
                        <MapPin className="w-4 h-4 mr-1 text-gray-500"/> Service Center (Mock)
                    </label>
                    <input type="text" name="serviceCenterName" value={formData.serviceCenterName} onChange={onChange}
                        className="w-full px-4 py-2 border text-black border-gray-300 bg-gray-50 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        placeholder="e.g., Mock Service Hub"
                    />
                    <p className="text-xs text-gray-500">In a real app, this would be selected via a location search.</p>
                </div>

                {/* Notes */}
                <div className="space-y-1">
                    <label htmlFor="notes" className="block text-sm font-medium text-gray-700">Additional Notes</label>
                    <textarea name="notes" value={formData.notes} onChange={onChange} placeholder="Describe any specific issues..." rows="3"
                        className="w-full px-4 py-2 border text-black border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                    ></textarea>
                </div>

                {/* Submit Button */}
                <button type="submit" disabled={loading}
                    className="w-full py-3 px-4 bg-indigo-600 text-white font-bold rounded-lg hover:bg-indigo-700 transition duration-200 shadow-md disabled:bg-indigo-400"
                >
                    {loading ? 'Confirming...' : 'Book Appointment'}
                </button>
            </form>
            {message && (
                <p className={`mt-4 text-center text-sm font-medium ${message.includes('success') ? 'text-green-600' : 'text-red-600'}`}>
                    {message}
                </p>
            )}
            <button onClick={() => setView('dashboard')} className="mt-4 text-sm text-gray-600 hover:text-gray-800 transition duration-150">
                ← Back to Dashboard
            </button>
        </div>
    );
};


// --- 5. Dashboard Component (Updated) ---
const DashboardComponent = ({ user, setView, handleLogout, vehicles }) => {
    
    return (
        <div className="w-full p-8 bg-white rounded-xl shadow-2xl max-w-4xl min-h-[400px]">
            <div className="flex justify-between items-center border-b pb-4 mb-6">
                <h1 className="text-3xl font-bold text-gray-800">
                    <Home className="inline-block w-6 h-6 mr-2 text-indigo-500" />
                    Welcome, {user.name}!
                </h1>
                <button onClick={handleLogout} className="text-sm px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition">
                    Logout
                </button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="md:col-span-1 space-y-4">
                    <h2 className="text-xl font-semibold text-indigo-700 border-b pb-2">Quick Actions</h2>
                    
                    {/* NEW Booking Button */}
                    <button onClick={() => setView('booking')} 
                        className="flex items-center justify-center w-full p-4 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition font-medium shadow-md">
                        <Calendar className="w-5 h-5 mr-2" /> BOOK NEW SERVICE
                    </button>
                    
                    <button onClick={() => setView('add-vehicle')} 
                        className="flex items-center justify-center w-full p-4 bg-indigo-100 text-indigo-700 rounded-lg hover:bg-indigo-200 transition font-medium shadow-sm">
                        <Car className="w-5 h-5 mr-2" /> Register Vehicle
                    </button>
                    <button 
                        className="flex items-center justify-center w-full p-4 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium shadow-sm opacity-60 cursor-not-allowed">
                        <Clock className="w-5 h-5 mr-2" /> View Service History (WIP)
                    </button>
                </div>

                {/* Vehicle List */}
                <div className="md:col-span-2">
                    <h2 className="text-xl font-semibold text-gray-700 border-b pb-2 mb-4">Your Registered Vehicles ({vehicles.length})</h2>
                    {vehicles.length === 0 ? (
                        <div className="text-center p-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                            <Car className="w-10 h-10 mx-auto text-indigo-400" />
                            <p className="mt-2 text-gray-600">No vehicles registered yet.</p>
                            <button onClick={() => setView('add-vehicle')} className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-800">
                                Click here to add your first vehicle.
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {vehicles.map((v, index) => (
                                <div key={index} className="flex items-center justify-between p-4 bg-indigo-50 rounded-lg shadow-sm border-l-4 border-indigo-500">
                                    <div>
                                        <p className="font-semibold text-gray-800">{v.model} ({v.type})</p>
                                        <p className="text-sm text-gray-600">Reg No: <span className="font-mono">{v.registrationNumber}</span></p>
                                    </div>
                                    <button onClick={() => setView('booking')} className="text-xs font-semibold text-white bg-green-500 px-3 py-1 rounded-full hover:bg-green-600 transition">
                                        Book Service
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

// --- Main App Component ---
const App = () => {
    const { user, view, setView, handleLogin, handleLogout } = useAuth();
    const [vehicles, setVehicles] = useState([]); // State to hold user vehicles locally

    const renderView = () => {
        // If not logged in, force login view
        if (!user && view !== 'register') {
             return <LoginComponent handleLogin={handleLogin} setView={setView} />;
        }

        switch (view) {
            case 'login':
                return <LoginComponent handleLogin={handleLogin} setView={setView} />;
            case 'register':
                return <RegisterComponent setView={setView} />;
            case 'add-vehicle':
                return <AddVehicleComponent user={user} setView={setView} onVehicleAdded={setVehicles} />;
            case 'booking':
                return <BookingComponent user={user} setView={setView} vehicles={vehicles} />;
            case 'dashboard':
                return <DashboardComponent user={user} setView={setView} handleLogout={handleLogout} vehicles={vehicles} />;
            default:
                return <LoginComponent handleLogin={handleLogin} setView={setView} />;
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4 font-sans">
            <header className="mb-8 p-4 w-full max-w-4xl text-center">
                 <h1 className="text-5xl font-extrabold text-gray-900 tracking-tight">
                    <span className="text-indigo-600">Service</span> Booking Portal
                 </h1>
                 <p className="text-gray-500 mt-2">Find and book your next vehicle service easily.</p>
            </header>
            {renderView()}
            <footer className="mt-8 text-sm text-gray-400">
                Architecture Demo: React + Tailwind + Node/MongoDB
            </footer>
        </div>
    );
};

export default App;
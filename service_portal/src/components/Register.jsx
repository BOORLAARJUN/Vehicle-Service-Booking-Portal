// src/components/Register.jsx
import React, { useState } from 'react';
import axios from 'axios'; // You'll need to install 'axios'

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phone: '',
    });
    const [message, setMessage] = useState('');
    const { name, email, password, phone } = formData;

    const onChange = e => setFormData({ ...formData, [e.target.name]: e.target.value });

    const onSubmit = async e => {
        e.preventDefault();
        setMessage('Registering...');
        try {
            const config = { headers: { 'Content-Type': 'application/json' } };
            const body = JSON.stringify(formData);
            
            // Adjust the URL to your backend
            const res = await axios.post('http://localhost:5000/api/auth/register', body, config);
            
            setMessage(res.data.msg);
            setFormData({ name: '', email: '', password: '', phone: '' }); // Clear form
        } catch (err) {
            // Display specific error from backend or a generic error
            const errorMsg = err.response?.data?.msg || 'Registration failed due to a server error.';
            setMessage(errorMsg);
            console.error(err);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-xl shadow-lg">
                <h2 className="text-3xl font-bold text-center text-indigo-600">
                    Create Account
                </h2>
                <form onSubmit={onSubmit} className="space-y-4">
                    {/* Name Input */}
                    <div>
                        <input
                            type="text"
                            name="name"
                            value={name}
                            onChange={onChange}
                            placeholder="Full Name"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    {/* Email Input */}
                    <div>
                        <input
                            type="email"
                            name="email"
                            value={email}
                            onChange={onChange}
                            placeholder="Email Address"
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    {/* Password Input */}
                    <div>
                        <input
                            type="password"
                            name="password"
                            value={password}
                            onChange={onChange}
                            placeholder="Password"
                            required
                            minLength="6"
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                     {/* Phone Input */}
                    <div>
                        <input
                            type="text"
                            name="phone"
                            value={phone}
                            onChange={onChange}
                            placeholder="Phone Number (Optional)"
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="w-full py-2 px-4 bg-indigo-600 text-white font-semibold rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        Register
                    </button>
                </form>

                {/* Status Message */}
                {message && (
                    <p className="mt-4 text-center text-sm font-medium text-green-600">
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
};

export default Register;
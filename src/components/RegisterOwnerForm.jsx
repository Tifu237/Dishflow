// src/components/RegisterOwnerForm.jsx
import React, { useState } from 'react';

const RegisterOwnerForm = () => {
    // Captures your live inputs dynamically
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        restaurantName: '',
        country: '',
        city: '',
        location: '',
        currency: 'CFA'
    });
    const [message, setMessage] = useState('');

    // Tracks changes as you type into the form inputs
    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');

        try {
            // Sends what you ACTUALLY typed directly to the backend
            const response = await fetch('http://localhost:3000/api/vendors/register-owner', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData), 
            });

            const result = await response.json();

            if (result.success) {
                setMessage(`🎉 Success! ${formData.restaurantName} Registered into MySQL.`);
                // Resets the inputs to blank after a successful save
                setFormData({ email: '', password: '', restaurantName: '', country: '', city: '', location: '', currency: 'CFA' });
            } else {
                setMessage(`❌ Error: ${result.message}`);
            }
        } catch (error) {
            setMessage('❌ Failed to connect to the backend server.');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '20px auto', padding: '20px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#fff' }}>
            <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Register New Shop Layout</h2>
            <form onSubmit={handleSubmit}>
                <label style={labelStyle}>Shop Name</label>
                <input type="text" name="restaurantName" placeholder="e.g. Bertrand's Burger Hub" value={formData.restaurantName} onChange={handleChange} required style={inputStyle} />
                
                <label style={labelStyle}>Owner Email</label>
                <input type="email" name="email" placeholder="owner@email.com" value={formData.email} onChange={handleChange} required style={inputStyle} />
                
                <label style={labelStyle}>Password</label>
                <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} required style={inputStyle} />
                
                <label style={labelStyle}>Country</label>
                <input type="text" name="country" placeholder="e.g. Cameroon" value={formData.country} onChange={handleChange} style={inputStyle} />
                
                <label style={labelStyle}>City</label>
                <input type="text" name="city" placeholder="e.g. Yaoundé" value={formData.city} onChange={handleChange} style={inputStyle} />
                
                <label style={labelStyle}>Specific Location</label>
                <input type="text" name="location" placeholder="e.g. Omnisport" value={formData.location} onChange={handleChange} style={inputStyle} />
                
                <label style={labelStyle}>Currency</label>
                <select name="currency" value={formData.currency} onChange={handleChange} style={inputStyle}>
                    <option value="CFA">CFA</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                </select>

                <button type="submit" style={{ width: '100%', padding: '12px', backgroundColor: '#007BFF', color: 'white', border: 'none', borderRadius: '4px', fontSize: '16px', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
                    Register Shop Live
                </button>
            </form>
            {message && <p style={{ marginTop: '15px', textAlign: 'center', fontWeight: 'bold', color: message.includes('🎉') ? 'green' : 'red' }}>{message}</p>}
        </div>
    );
};

// Quick structural styling rules
const labelStyle = { display: 'block', marginBottom: '4px', fontSize: '13px', fontWeight: '600', color: '#555' };
const inputStyle = { width: '100%', padding: '10px', marginBottom: '14px', border: '1px solid #ccc', borderRadius: '4px', boxSizing: 'border-box' };

export default RegisterOwnerForm;
import React, { useState } from 'react';
import CustomerForm from '../pages/CustomerManagement/CustomerForm/CustomerForm.jsx';

const CustomerFormDemo = () => {
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [selectedCustomer, setSelectedCustomer] = useState(null);

    const handleSave = (customerData) => {
        console.log('Customer saved:', customerData);
        alert('Customer saved successfully!');
    };

    const openAddForm = () => {
        setSelectedCustomer(null);
        setIsFormOpen(true);
    };

    const openEditForm = () => {
        setSelectedCustomer({
            id: 1,
            name: 'John Doe',
            email: 'john.doe@example.com',
            phone: '+1234567890',
            address: '123 Main Street, City, Country',
            birthDate: '1990-01-15',
            gender: 'NAM',
            notes: 'VIP customer with special requirements'
        });
        setIsFormOpen(true);
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h1>Customer Form UI Demo</h1>
            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
                <button
                    onClick={openAddForm}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#10b981',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer'
                    }}
                >
                    Add New Customer
                </button>
                <button
                    onClick={openEditForm}
                    style={{
                        padding: '10px 20px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer'
                    }}
                >
                    Edit Customer (John Doe)
                </button>
            </div>

            <div style={{
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f9fafb'
            }}>
                <h3>UI Improvements Made:</h3>
                <ul>
                    <li>✅ Real-time validation with visual feedback icons</li>
                    <li>✅ Dynamic header with success animations</li>
                    <li>✅ Loading states for form submission</li>
                    <li>✅ Enhanced input styling with validation states</li>
                    <li>✅ Improved icons using Lucide React</li>
                    <li>✅ Better responsive design</li>
                    <li>✅ Success message with auto-close</li>
                    <li>✅ Form validation improvements</li>
                </ul>
            </div>

            <CustomerForm
                isOpen={isFormOpen}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSave}
                customer={selectedCustomer}
                title={selectedCustomer ? 'Edit Customer' : 'Add New Customer'}
            />
        </div>
    );
};

export default CustomerFormDemo;

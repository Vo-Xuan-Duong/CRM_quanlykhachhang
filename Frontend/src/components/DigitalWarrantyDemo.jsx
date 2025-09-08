import React, { useState } from 'react';
import DigitalWarranty from '../pages/CustomerManagement/CustomerDetailModal/DigitalWarranty.jsx';

const DigitalWarrantyDemo = () => {
    const [customerId, setCustomerId] = useState('1');
    const [showWarranty, setShowWarranty] = useState(true);

    return (
        <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
            <h1>Digital Warranty API Test</h1>

            <div style={{
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#f9fafb',
                marginBottom: '20px'
            }}>
                <h3>API Integration Status:</h3>
                <ul>
                    <li>✅ Import warranty APIs from src/api/warranties.js</li>
                    <li>✅ Real-time API calls to search warranties by customerId</li>
                    <li>✅ Enhanced error handling and loading states</li>
                    <li>✅ API status indicators in UI</li>
                    <li>✅ Create warranty with real API</li>
                    <li>✅ QR code generation for warranty cards</li>
                    <li>✅ Fallback data when API fails</li>
                </ul>
            </div>

            <div style={{ marginBottom: '20px' }}>
                <label>
                    <strong>Customer ID to test: </strong>
                    <input
                        type="text"
                        value={customerId}
                        onChange={(e) => setCustomerId(e.target.value)}
                        style={{
                            padding: '8px 12px',
                            border: '1px solid #ddd',
                            borderRadius: '4px',
                            marginLeft: '10px'
                        }}
                    />
                </label>
                <button
                    onClick={() => setShowWarranty(!showWarranty)}
                    style={{
                        padding: '8px 16px',
                        backgroundColor: '#3b82f6',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        marginLeft: '10px'
                    }}
                >
                    {showWarranty ? 'Hide' : 'Show'} Warranty Component
                </button>
            </div>

            <div style={{
                padding: '20px',
                border: '1px solid #ddd',
                borderRadius: '8px',
                backgroundColor: '#fff'
            }}>
                <h3>API Testing Features:</h3>
                <ul>
                    <li><strong>Loading State:</strong> Shows spinner while API call is in progress</li>
                    <li><strong>Success State:</strong> Displays warranty cards from API with QR codes</li>
                    <li><strong>Error State:</strong> Shows error message with retry option</li>
                    <li><strong>Empty State:</strong> When no warranties found for customer</li>
                    <li><strong>Create Warranty:</strong> Uses real API to create new warranty</li>
                    <li><strong>API Status:</strong> Shows connection status in header</li>
                </ul>
            </div>

            {showWarranty && (
                <div style={{ marginTop: '20px' }}>
                    <DigitalWarranty customerId={customerId} />
                </div>
            )}

            <div style={{
                marginTop: '20px',
                padding: '15px',
                backgroundColor: '#e0f2fe',
                border: '1px solid #0284c7',
                borderRadius: '8px'
            }}>
                <h4>🔍 API Debugging Info:</h4>
                <p><strong>Current Customer ID:</strong> {customerId}</p>
                <p><strong>API Endpoint:</strong> /api/v1/warranties/search?customerId={customerId}</p>
                <p><strong>Fallback:</strong> Demo data will show if API fails</p>
                <p><strong>Console:</strong> Check browser console for API call logs</p>
            </div>
        </div>
    );
};

export default DigitalWarrantyDemo;

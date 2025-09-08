// CustomerForm.jsx
import '../../../components/common/CommonStyles.css';
import './CustomerForm.css';
import React, { useState, useEffect } from 'react';
import { X, Save, User, Phone, Mail, MapPin, Calendar, Users, Eye, EyeOff, AlertCircle, CheckCircle2, UserPlus } from 'lucide-react';

const CustomerForm = ({
  isOpen,
  onClose,
  onSave,
  customer = null,
  title = "Add New Customer"
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    dateOfBirth: '',
    notes: '',
    gender: 'NAM'
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationStatus, setValidationStatus] = useState({});
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);

  useEffect(() => {
    if (customer) {
      setFormData({
        name: customer.name || '',
        email: customer.email || '',
        phone: customer.phone || '',
        address: customer.address || '',
        dateOfBirth: customer.birthDate || '',
        notes: customer.notes || '',
        gender: customer.gender || 'NAM'
      });
    } else {
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        dateOfBirth: '',
        gender: 'NAM',
        notes: ''
      });
    }
    setErrors({});
  }, [customer, isOpen]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^\+?[\d\s\-\(\)]+$/.test(formData.phone)) {
      newErrors.phone = 'Please enter a valid phone number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Real-time validation
  const validateField = (name, value) => {
    const newValidation = { ...validationStatus };

    switch (name) {
      case 'name':
        newValidation.name = value.trim().length >= 2 ? 'valid' : 'invalid';
        break;
      case 'email':
        newValidation.email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? 'valid' : 'invalid';
        break;
      case 'phone':
        newValidation.phone = /^\+?[\d\s\-\(\)]{10,}$/.test(value) ? 'valid' : 'invalid';
        break;
      default:
        break;
    }

    setValidationStatus(newValidation);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Real-time validation for critical fields
    if (['name', 'email', 'phone'].includes(name)) {
      validateField(name, value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      const customerData = {
        ...formData,
        id: customer?.id || Date.now(),
        createdAt: customer?.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await onSave(customerData);

      // Show success message
      setShowSuccessMessage(true);
      setTimeout(() => {
        setShowSuccessMessage(false);
        onClose();
      }, 1500);

    } catch (error) {
      console.error('Error saving customer:', error);
      // Handle error appropriately
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="customer-form-overlay">
      <div className="customer-form-modal">
        {/* Header */}
        <div className="form-header">
          <h2 className="form-title">
            {showSuccessMessage ? (
              <>
                <CheckCircle2 size={20} className="success-icon" />
                {customer ? 'Customer Updated!' : 'Customer Added!'}
              </>
            ) : (
              <>
                {customer ? <User size={20} /> : <UserPlus size={20} />}
                {title}
              </>
            )}
          </h2>
          <button
            onClick={onClose}
            className="close-button"
            type="button"
          >
            <X size={22} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="form-content form-grid">
          {/* Name */}
          <div className="form-group fullname">
            <label className="form-label">
              <User size={18} style={{ marginRight: 6 }} />
              Full Name <span className="required">*</span>
            </label>
            <div className="input-container">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={`form-input${errors.name ? ' error' : ''}${validationStatus.name === 'valid' ? ' valid' : ''}`}
                placeholder="Enter customer's full name"
              />
              {validationStatus.name === 'valid' && (
                <CheckCircle2 size={16} className="validation-icon success" />
              )}
              {validationStatus.name === 'invalid' && formData.name && (
                <AlertCircle size={16} className="validation-icon error" />
              )}
            </div>
            {errors.name && <span className="error-message">{errors.name}</span>}
          </div>

          <div className="form-group phone">
            <label className="form-label">
              <Phone size={18} style={{ marginRight: 6 }} />
              Phone Number <span className="required">*</span>
            </label>
            <div className="input-container">
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`form-input${errors.phone ? ' error' : ''}${validationStatus.phone === 'valid' ? ' valid' : ''}`}
                placeholder="Enter phone number"
              />
              {validationStatus.phone === 'valid' && (
                <CheckCircle2 size={16} className="validation-icon success" />
              )}
              {validationStatus.phone === 'invalid' && formData.phone && (
                <AlertCircle size={16} className="validation-icon error" />
              )}
            </div>
            {errors.phone && <span className="error-message">{errors.phone}</span>}
          </div>

          <div className="form-group email">
            <label className="form-label">
              <Mail size={18} style={{ marginRight: 6 }} />
              Email Address <span className="required">*</span>
            </label>
            <div className="input-container">
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={`form-input${errors.email ? ' error' : ''}${validationStatus.email === 'valid' ? ' valid' : ''}`}
                placeholder="Enter email address"
              />
              {validationStatus.email === 'valid' && (
                <CheckCircle2 size={16} className="validation-icon success" />
              )}
              {validationStatus.email === 'invalid' && formData.email && (
                <AlertCircle size={16} className="validation-icon error" />
              )}
            </div>
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          {/* Address */}
          <div className="form-group address">
            <label className="form-label">
              <MapPin size={18} style={{ marginRight: 6 }} />
              Address
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              rows={3}
              className="form-textarea"
              placeholder="Enter customer's address"
            />
          </div>

          {/* Date of Birth & Company */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                <Calendar size={18} style={{ marginRight: 6 }} />
                Date of Birth
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleInputChange}
                className="form-input"
              />
            </div>


          </div>

          <div className="form-group">
            <label className="form-label">
              <Users size={18} style={{ marginRight: 6 }} />
              Gender
            </label>
            <select
              name="gender"
              value={formData.gender}
              onChange={handleInputChange}
              className="form-input"
            >
              <option value="NAM">Male</option>
              <option value="NU">Female</option>
            </select>
          </div>

          {/* Notes */}
          <div className="form-group">
            <label className="form-label">
              <AlertCircle size={18} style={{ marginRight: 6 }} />
              Notes
            </label>
            <textarea
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              rows={4}
              className="form-textarea"
              placeholder="Additional notes about the customer..."
            />
          </div>

          {/* Form Actions */}
          <div className="form-footer">
            <button
              type="button"
              onClick={onClose}
              className="form-button secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="form-button primary"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <div className="loading-spinner"></div>
                  {customer ? 'Updating...' : 'Adding...'}
                </>
              ) : (
                <>
                  <Save size={18} style={{ marginRight: 6 }} />
                  {customer ? 'Update Customer' : 'Add Customer'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CustomerForm;
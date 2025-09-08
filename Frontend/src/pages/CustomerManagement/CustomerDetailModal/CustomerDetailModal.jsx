// src/pages/CustomerManagement/CustomerDetailModal/CustomerDetailModal.jsx
import React from 'react';
import CustomerHistory from './CustomerHistory';
import CustomerCare from './CustomerCare';
import CustomerLoyalty from './CustomerLoyalty';
import DigitalWarranty from './DigitalWarranty';
import {
  X, Edit, Phone, Mail, MapPin, Calendar,
  User, TrendingUp, ShoppingBag, Clock, Star
} from 'lucide-react';

const fmtMoney = (amount) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' })
    .format(Number(amount || 0));

const fmtDate = (s) => {
  if (!s) return 'Chưa có';
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  return d.toLocaleDateString('vi-VN', { year: 'numeric', month: 'long', day: 'numeric' });
};

const toISODate = (s) => {
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(s))) return s;
  const d = new Date(s);
  if (isNaN(d.getTime())) return s;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const showGender = (g) => {
  const x = String(g || '').toUpperCase();
  if (x === 'NAM' || x === 'MALE') return 'Nam';
  if (x === 'NU' || x === 'FEMALE') return 'Nữ';
  if (x === 'KHAC' || x === 'OTHER') return 'Khác';
  return 'Chưa có';
};

export default function CustomerDetailModal({ isOpen, onClose, customer, onEdit }) {
  if (!isOpen || !customer) return null;
  console.log("customer", customer);
  const name = customer.fullName || customer.name || 'Chưa có';
  const phone = customer.phone || 'Chưa có';
  const email = customer.email || 'Chưa có';
  const address = customer.fullAddress || customer.address || 'Chưa có';
  const birthDate = customer.birthDate ? toISODate(customer.birthDate) : '';
  const gender = showGender(customer.gender);
  const tier = (customer.tier || 'REGULAR').toUpperCase();
  const totalOrders = Number(customer.totalOrders || 0);
  const totalSpent = Number(customer.totalSpent || 0);
  const lastOrderDate = customer.lastOrderDate || null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 50,
      padding: '1rem'
    }}>
      <div style={{
        background: 'white',
        borderRadius: '8px',
        boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
        width: '100%',
        maxWidth: '900px',
        maxHeight: '85vh',
        overflowY: 'auto'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1.5rem',
          borderBottom: '1px solid #e5e7eb',
          background: '#f9fafb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              height: '3rem',
              width: '3rem',
              backgroundColor: '#dbeafe',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: '1rem'
            }}>
              <User style={{ color: '#2563eb' }} />
            </div>
            <div>
              <h2 style={{
                fontSize: '1.25rem',
                fontWeight: 600,
                color: '#111827',
                marginBottom: '0.25rem'
              }}>{name}</h2>
              <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                padding: '0.25rem 0.75rem',
                borderRadius: '12px',
                fontSize: '0.75rem',
                fontWeight: 500,
                backgroundColor: '#f3f4f6',
                color: '#374151'
              }}>
                Hạng: {tier === 'VIP' ? 'VIP' : 'Thường'}
              </span>
            </div>
          </div>
          <div className="header-actions">
            <button
              onClick={() => onEdit?.(customer)}
              className="btn-edit"
            >
              <Edit className="h-4 w-4 mr-2" />
              Chỉnh sửa
            </button>
            <button
              onClick={onClose}
              className="btn-close"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Lịch sử mua hàng & sửa chữa */}
          <CustomerHistory customerId={customer.id} />

          {/* Chăm sóc khách hàng */}
          <CustomerCare customerId={customer.id} />

          {/* Tích điểm & Xếp hạng */}
          <CustomerLoyalty customerId={customer.id} />

          {/* Phiếu bảo hành điện tử */}
          <DigitalWarranty customerId={customer.id} />
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Liên hệ + cá nhân */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin liên hệ</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Mail className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Email</p>
                    <p className="text-gray-900">{email}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Số điện thoại</p>
                    <p className="text-gray-900">{phone}</p>
                  </div>
                </div>
                <div className="flex items-start">
                  <MapPin className="h-5 w-5 text-gray-400 mr-3 mt-1" />
                  <div>
                    <p className="text-sm text-gray-500">Địa chỉ</p>
                    <p className="text-gray-900">{address}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Thông tin cá nhân</h3>
              <div className="space-y-3">
                <div className="flex items-center">
                  <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Ngày sinh</p>
                    <p className="text-gray-900">{birthDate ? fmtDate(birthDate) : "Chưa có"}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Star className="h-5 w-5 text-gray-400 mr-3" />
                  <div>
                    <p className="text-sm text-gray-500">Giới tính</p>
                    <p className="text-gray-900">{gender}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Thống kê */}
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Thống kê mua hàng</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <ShoppingBag className="h-6 w-6 text-blue-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-blue-600">Tổng đơn hàng</p>
                    <p className="text-2xl font-bold text-blue-900">{totalOrders}</p>
                  </div>
                </div>
              </div>

              <div className="bg-green-50 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp className="h-6 w-6 text-green-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-green-600">Tổng chi tiêu</p>
                    <p className="text-2xl font-bold text-green-900">
                      {fmtMoney(totalSpent)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-purple-50 rounded-lg p-4">
                <div className="flex items-center">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <Star className="h-6 w-6 text-purple-600" />
                  </div>
                  <div className="ml-4">
                    <p className="text-sm text-purple-600">Chi tiêu trung bình</p>
                    <p className="text-2xl font-bold text-purple-900">
                      {fmtMoney(totalOrders > 0 ? totalSpent / totalOrders : 0)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Lần mua cuối */}
          {lastOrderDate && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Hoạt động gần đây</h3>
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-yellow-600 mr-3" />
                  <div>
                    <p className="text-sm text-yellow-600">Lần mua cuối</p>
                    <p className="text-yellow-900 font-medium">{fmtDate(lastOrderDate)}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Ghi chú */}
          {customer.note && (
            <div className="mb-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Ghi chú</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="text-gray-700 leading-relaxed">{customer.note}</p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-4 p-6 border-t border-gray-200 bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
          >
            Đóng
          </button>
          <button
            onClick={() => onEdit?.(customer)}
            className="flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
          >
            <Edit className="h-4 w-4 mr-2" />
            Chỉnh sửa thông tin
          </button>
        </div>
      </div>
    </div>
  );
}

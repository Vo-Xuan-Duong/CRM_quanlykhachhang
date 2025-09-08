import React, { useState, useMemo, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit3,
  Trash2,
  Eye,
  Filter,
  Download,
  UserPlus,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  DollarSign,
  TrendingUp,
  Award,
  Building
} from 'lucide-react';
import "./EmployeeManagement.css";
import UserFormModal from "./EmploForm";
import {
  listUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  activateUser,
  deactivateUser,

} from "../../api/EmployeeManagement.js";

const EmployeeManagement = () => {
  
 const [employees, setEmployees] = useState([]);
 const [showAddModal, setShowAddModal] = useState(false);
 const [showDetailModal, setShowDetailModal] = useState(false);
 const [selectedEmployee, setSelectedEmployee] = useState(null);
 const [loading, setLoading] = useState(false);

 // Hàm xử lý submit thêm nhân viên mới
 const handleSubmitUser = async (payload) => {
   try {
     await createUser(payload);
     setShowAddModal(false);
     // Sau khi thêm thành công, reload lại danh sách
     const data = await listUsers({ page: 1, size: 8 });
     const employeeList = data?.data?.content || [];
     setEmployees(Array.isArray(employeeList) ? employeeList : []);
     alert("Thêm nhân viên thành công!");
   } catch (error) {
     alert("Thêm nhân viên thất bại!\n" + (error?.message || ""));
   }
 };
 const [searchTerm, setSearchTerm] = useState('');
 const [selectedDepartment, setSelectedDepartment] = useState('all');
 const [currentPage, setCurrentPage] = useState(1);
 const itemsPerPage = 8;
 const departments = ['all', 'IT', 'Design', 'HR', 'Marketing', 'Finance'];

  // Filter and search logic
  const filteredEmployees = useMemo(() => {
    return employees.filter(emp => {
      const matchesSearch = (emp.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.role || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (emp.department || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDepartment = selectedDepartment === 'all' || emp.department === selectedDepartment;
      return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, selectedDepartment]);

  // Pagination
 
  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );
 

  // Stats
  const stats = [
    { label: 'Tổng nhân viên', value: employees.length, icon: Users, color: 'bg-blue-500' },
    { label: 'Phòng ban', value: departments.length - 1, icon: Building, color: 'bg-green-500' },
    { label: 'Hoạt động', value: employees.filter(e => e.status === 'active').length, icon: TrendingUp, color: 'bg-purple-500' },
    
  ];

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('vi-VN');
  };

  const handleViewEmployee = (employee) => {
    setSelectedEmployee(employee);
    setShowDetailModal(true);
  };
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const data = await listUsers({ page: currentPage, size: itemsPerPage });
        console.log("Fetched employees:", data.items);
        // Đảm bảo data.data.content tồn tại và là array
        const employeeList = data?.items || [];
        setEmployees(Array.isArray(employeeList) ? employeeList : []);
      } catch (error) {
        console.error("Failed to fetch employees:", error);
        setEmployees([]); // Set empty array nếu có lỗi
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [currentPage]);
  return (
    <div className="employee-page-bg">
      {/* Header */}
      <div className="employee-header">
        <div>
          <h1 className="employee-title">Quản lý Nhân viên</h1>
          <p className="employee-desc">Quản lý thông tin và hồ sơ nhân viên</p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="employee-add-btn"
        >
          <UserPlus size={20} style={{ marginRight: 7 }} />
          Thêm nhân viên
        </button>
      </div>

      <div style={{ padding: 24 }}>
        {/* Stats Cards */}
        <div className="employee-stats">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div key={index} className="employee-stat-card">
                <div className="employee-stat-info">
                  <div className="employee-stat-label">{stat.label}</div>
                  <div className="employee-stat-value">{stat.value}</div>
                </div>
                <div className="employee-stat-icon">
                  <Icon size={28} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Filters and Search */}
        <div className="employee-filter-row">
          <div className="employee-search">
            <span className="employee-search-icon"><Search size={18} /></span>
            <input
              type="text"
              placeholder="Tìm kiếm nhân viên..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="employee-department">
            <span className="employee-filter-icon"><Filter size={18} /></span>
            <select
              value={selectedDepartment}
              onChange={(e) => setSelectedDepartment(e.target.value)}
            >
              <option value="all">Tất cả phòng ban</option>
              {departments.slice(1).map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
          <button className="employee-export-btn">
            <Download size={16} style={{ marginRight: 7 }} />
            Xuất Excel
          </button>
        </div>

        {/* Employee List */}
        <div className="employee-table-container">
          {loading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div>Đang tải dữ liệu...</div>
            </div>
          ) : (
            <table className="employee-table">
              <thead>
                <tr>
                  <th>Nhân viên</th>
                  <th>Chức vụ</th>
                 
                  <th>Liên hệ</th>
                  <th>Ngày cuối đăng nhập</th>

                  <th style={{ textAlign: 'center' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paginatedEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px' }}>
                      Không có dữ liệu nhân viên
                    </td>
                  </tr>
                ) : (
                  paginatedEmployees.map((employee) => (
                    <tr key={employee.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <img
                            src={employee.avatar || '/default-avatar.png'}
                            alt={employee.name || 'Employee'}
                            className="employee-avatar"
                            onError={(e) => {
                              e.target.src = '/default-avatar.png';
                            }}
                          />
                          <div>
                            <div style={{ fontWeight: 600 }}>{employee.name || 'N/A'}</div>
                            <div style={{ fontSize: 13, color: '#6b7280' }}>ID: {employee.id}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <Briefcase size={16} style={{ color: '#a1a1aa' }} />
                          <span>{employee.role || 'N/A'}</span>
                        </div>
                      </td>
                      
                      <td>
                        <div style={{ marginBottom: 2, fontSize: 14, color: '#374151' }}>
                          <Mail size={14} style={{ marginRight: 4 }} />
                          {employee.email || 'N/A'}
                        </div>
                        <div style={{ fontSize: 14, color: '#374151' }}>
                          <Phone size={14} style={{ marginRight: 4 }} />
                          {employee.phone || 'N/A'}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', fontSize: 14, color: '#374151' }}>
                          <Calendar size={14} style={{ marginRight: 4 }} />
                          {employee.lastLoginAt ? formatDate(employee.lastLoginAt) : 'Chưa đăng nhập'}
                        </div>
                      </td>
                      {/* <td>
                        <div style={{ fontWeight: 600, color: '#059669' }}>
                          {employee.salary ? formatCurrency(employee.salary) : 'N/A'}
                        </div>
                      </td> */}
                      <td style={{ textAlign: 'center' }}>
                        <button
                          onClick={() => handleViewEmployee(employee)}
                          className="employee-table action-btn"
                          title="Xem chi tiết"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="employee-table action-btn"
                          title="Chỉnh sửa"
                        >
                          <Edit3 size={16} style={{ color: '#059669' }} />
                        </button>
                        <button
                          className="employee-table action-btn delete"
                          title="Xóa"
                        >
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      {/* ...pagination và modal, bạn cũng đổi className tương tự... */}
  <UserFormModal open={showAddModal} onClose={() => setShowAddModal(false)} onSubmit={handleSubmitUser} />
      {/* <UserFormModal open={showDetailModal} onClose={() => setShowDetailModal(false)} /> */}
      </div>
    </div>
  );
};


export default EmployeeManagement;
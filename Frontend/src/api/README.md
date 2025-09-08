# API Documentation

## Tổng quan

Thư mục `src/api` chứa tất cả các API functions để giao tiếp với backend. Tất cả các file đều sử dụng chung một axios instance được cấu hình trong `customize-axios.js`.

## Cấu trúc

```
src/api/
├── index.js              # Export tất cả APIs và constants
├── customize-axios.js    # Axios instance chung với interceptors
├── customers.js          # API quản lý khách hàng cơ bản
├── CustomerManagement.js # API quản lý khách hàng nâng cao
├── EmployeeManagement.js # API quản lý nhân viên
├── productPage.js        # API quản lý sản phẩm
├── repairtickets.js      # API quản lý phiếu sửa chữa
├── user.js              # API authentication và user management
└── README.md            # Tài liệu này
```

## Cách sử dụng

### Import tất cả từ index.js (Khuyến nghị)

```javascript
import api, { 
  // Auth functions
  loginUser, 
  logoutUser, 
  registerUser,
  
  // Customer functions
  getCustomers, 
  postCustomer, 
  searchCustomers,
  
  // Employee functions
  listUsers, 
  createUser, 
  updateUser,
  
  // Product functions
  listProducts, 
  createProduct, 
  updateProduct,
  
  // Repair tickets functions
  getAllRepairTickets, 
  postRepairTicket, 
  updateRepairTicketStatus,
  
  // Constants
  API_ENDPOINTS, 
  API_STATUS 
} from '../api';
```

### Import từ file cụ thể

```javascript
import { loginUser, registerUser } from '../api/user';
import { getCustomers, postCustomer } from '../api/customers';
```

### Sử dụng axios instance trực tiếp

```javascript
import api from '../api/customize-axios';

const response = await api.get('/custom-endpoint');
```

## Tính năng chính

### 1. Axios Instance (`customize-axios.js`)
- **Base URL**: Tự động lấy từ `VITE_API_BASE` hoặc default `localhost:8080`
- **Timeout**: 30 giây
- **Authentication**: Tự động thêm Bearer token từ localStorage
- **Logging**: Log requests/responses trong development mode
- **Error Handling**: Xử lý lỗi toàn diện với thông báo tiếng Việt

### 2. Authentication (`user.js`)
- `loginUser(credentials)` - Đăng nhập
- `logoutUser()` - Đăng xuất  
- `registerUser(payload)` - Đăng ký
- `requestPasswordReset(email)` - Quên mật khẩu
- `resetPassword(token, newPassword)` - Reset mật khẩu
- `getCurrentUser()` - Lấy thông tin user hiện tại
- `updateProfile(payload)` - Cập nhật profile
- `changePassword(oldPassword, newPassword)` - Đổi mật khẩu

### 3. Customer Management (`customers.js` & `CustomerManagement.js`)
- `getCustomers(params)` - Lấy danh sách khách hàng
- `getCustomerById(id)` - Lấy chi tiết khách hàng
- `postCustomer(data)` - Tạo khách hàng mới
- `updateCustomer(id, data)` - Cập nhật khách hàng
- `deleteCustomer(id)` - Xóa khách hàng
- `searchCustomers(phone)` - Tìm kiếm theo SĐT
- `quickSearchCustomers(keyword)` - Tìm kiếm nhanh

### 4. Employee Management (`EmployeeManagement.js`)
- `listUsers(params)` - Lấy danh sách nhân viên
- `getUser(id)` - Lấy chi tiết nhân viên
- `createUser(payload)` - Tạo nhân viên mới
- `updateUser(id, payload)` - Cập nhật nhân viên
- `deleteUser(id)` - Xóa nhân viên
- `searchUsers(query)` - Tìm kiếm nhân viên
- `toggleUserStatus(id, active)` - Bật/tắt trạng thái

### 5. Product Management (`productPage.js`)
- `listProducts(params)` - Lấy danh sách sản phẩm
- `getProduct(id)` - Lấy chi tiết sản phẩm
- `createProduct(payload)` - Tạo sản phẩm mới
- `updateProduct(id, payload)` - Cập nhật sản phẩm
- `deleteProduct(id)` - Xóa sản phẩm
- `searchProducts(query)` - Tìm kiếm sản phẩm
- `getBrands()` - Lấy danh sách thương hiệu
- `getCategories()` - Lấy danh sách danh mục
- `importProductsFromExcel(file)` - Import từ Excel
- `exportProductsToExcel(filters)` - Export ra Excel

### 6. Repair Tickets (`repairtickets.js`)
- `getAllRepairTickets(page, size, filters)` - Lấy danh sách phiếu sửa chữa
- `getRepairTicketById(id)` - Lấy chi tiết phiếu
- `postRepairTicket(data)` - Tạo phiếu mới
- `putRepairTicket(id, data)` - Cập nhật phiếu
- `deleteRepairTicket(id)` - Xóa phiếu
- `updateRepairTicketStatus(id, status)` - Cập nhật trạng thái
- `searchRepairTickets(query)` - Tìm kiếm phiếu

## Constants

### API_ENDPOINTS
Chứa tất cả các endpoint URL:
```javascript
import { API_ENDPOINTS } from '../api';

// Sử dụng
const url = API_ENDPOINTS.CUSTOMERS; // "/api/customers"
const loginUrl = API_ENDPOINTS.AUTH.LOGIN; // "/api/auth/login"
```

### API_STATUS
Chứa các HTTP status codes:
```javascript
import { API_STATUS } from '../api';

// Sử dụng
if (response.status === API_STATUS.SUCCESS) {
  // Handle success
}
```

## Error Handling

Tất cả API functions đều có error handling:

```javascript
try {
  const customers = await getCustomers();
  // Handle success
} catch (error) {
  // Error object có format:
  // {
  //   status: 400,
  //   message: "Thông báo lỗi bằng tiếng Việt",
  //   errors: [...], // Validation errors nếu có
  //   data: {...}    // Raw data từ server
  // }
  console.error('Error:', error.message);
}
```

## Authentication

Sau khi login thành công, token sẽ tự động được lưu và sử dụng cho các request tiếp theo:

```javascript
// Login
const loginResult = await loginUser({ username: 'user', password: 'pass' });

// Tất cả các API calls sau sẽ tự động có Bearer token
const customers = await getCustomers(); // ✅ Có token

// Logout
await logoutUser(); // Xóa token và localStorage
```

## Development vs Production

- **Development**: Có logging chi tiết trong console
- **Production**: Không có logging, tối ưu performance

## Best Practices

1. **Luôn sử dụng try-catch** cho async functions
2. **Import từ index.js** thay vì import trực tiếp từ file
3. **Sử dụng constants** thay vì hardcode URLs
4. **Kiểm tra error.status** để xử lý các loại lỗi khác nhau
5. **Không hardcode timeout**, sử dụng default của axios instance

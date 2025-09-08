# Repair Tickets Module

Module quản lý phiếu sửa chữa đã được refactor thành cấu trúc modular để dễ bảo trì và nâng cấp.

## 📁 Cấu trúc thư mục

```
src/pages/Repair/
├── components/           # UI Components
│   ├── RepairTicketsHeader.jsx
│   ├── RepairTicketsTable.jsx
│   ├── RepairTicketsGrid.jsx
│   ├── RepairTicketsPagination.jsx
│   └── RepairTicketModal.jsx
├── hooks/               # Business Logic Hooks
│   └── useRepairTickets.js
├── utils/               # Utility Functions
│   └── index.js
├── constants/           # Constants & Config
│   └── index.js
├── mappers/            # Data Mapping Functions
│   └── index.js
├── RepairTickets.jsx        # Original file (backup)
├── RepairTicketsRefactored.jsx  # New main component
├── RepairTicketDetail.jsx      # Detail modal component
├── RepairTickets.css           # Styles
└── index.js            # Module exports
```

## 🧩 Components

### 1. **RepairTicketsHeader**
- Search box và filters
- View toggle (table/grid)
- Action buttons

### 2. **RepairTicketsTable**
- Hiển thị dạng bảng
- Sorting và actions

### 3. **RepairTicketsGrid** 
- Hiển thị dạng card
- Responsive layout

### 4. **RepairTicketsPagination**
- Phân trang và page size
- Navigation controls

### 5. **RepairTicketModal**
- Form tạo/sửa ticket
- Validation và customer search

### 6. **RepairTicketDetail**
- Modal xem chi tiết
- Print và export functions

## 🎣 Hooks

### **useRepairTickets**
- Quản lý tất cả state và business logic
- API calls và data management  
- Form validation và error handling
- Modal state management

## 🛠 Utils

### **Currency & Date Formatting**
```javascript
import { currency, formatDate, formatDateForInput } from './utils';
```

### **Status Helpers**
```javascript
import { statusClass } from './utils';
```

### **Error Handling**
```javascript
import { getServerError } from './utils';
```

## 📊 Data Mapping

### **API Response ↔ Form Data**
```javascript
import { mapTicketToForm, mapFormToCreatePayload, mapFormToUpdatePayload } from './mappers';
```

## 🎯 Constants

### **Form Defaults & Options**
```javascript
import { DEFAULT_FORM, STATUS_OPTIONS, REPAIR_PRIORITY } from './constants';
```

## 🚀 Cách sử dụng

### Import main component:
```javascript
import RepairTickets from './pages/Repair';
```

### Import individual components:
```javascript
import { 
  RepairTicketsHeader, 
  RepairTicketsTable,
  useRepairTickets 
} from './pages/Repair';
```

### Sử dụng hook riêng biệt:
```javascript
function MyCustomComponent() {
  const {
    items,
    loading,
    fetchData,
    openCreateModal
  } = useRepairTickets();
  
  // Custom UI logic here...
}
```

## ✅ Lợi ích của cấu trúc mới

1. **Separation of Concerns**: Logic tách biệt khỏi UI
2. **Reusability**: Components có thể tái sử dụng
3. **Maintainability**: Dễ sửa đổi và debug
4. **Testability**: Dễ viết unit tests
5. **Scalability**: Dễ thêm features mới
6. **Type Safety**: Chuẩn bị sẵn cho TypeScript

## 🔄 Migration

Để chuyển từ file cũ sang file mới:

1. **Backup file cũ**: `RepairTickets.jsx` đã được giữ lại
2. **Import component mới**: Thay đổi import path
3. **Kiểm tra functionality**: Tất cả features vẫn hoạt động như cũ
4. **Custom modifications**: Có thể dễ dàng customize individual components

## 🧪 Testing

Mỗi component có thể được test riêng biệt:

```javascript
// Test hook logic
import { renderHook } from '@testing-library/react-hooks';
import { useRepairTickets } from './hooks/useRepairTickets';

// Test components
import { render } from '@testing-library/react';
import RepairTicketsHeader from './components/RepairTicketsHeader';
```

## 📈 Future Enhancements

1. **TypeScript conversion**: Thêm type definitions
2. **Error boundaries**: Xử lý lỗi UI tốt hơn  
3. **Virtualization**: Cho danh sách lớn
4. **Real-time updates**: WebSocket integration
5. **Export functionality**: PDF/Excel export
6. **Advanced filters**: Date range, multiple status
7. **Bulk operations**: Multi-select actions

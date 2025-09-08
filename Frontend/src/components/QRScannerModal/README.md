# QRScannerModal Component

QRScannerModal là một component modal tái sử dụng để quét mã QR và barcode trong ứng dụng React. Component này được thiết kế để dễ dàng tích hợp vào bất kỳ trang nào trong ứng dụng.

## ✨ Tính năng

- 📱 Modal overlay với thiết kế hiện đại
- 📷 Hỗ trợ quét QR code và barcode bằng camera
- 🎯 Tự động nhận diện và highlight mã được quét
- 💡 Điều khiển đèn flash/torch
- 🔄 Khởi động lại quét
- 📱 Responsive design cho mobile và desktop
- 🌙 Hỗ trợ dark mode
- ⚡ Animation mượt mà
- 🎛️ Customizable props

## 📦 Installation

Component đã được tạo sẵn trong thư mục:
```
src/components/QRScannerModal/
├── QRScannerModal.jsx
├── QRScannerModal.css
└── index.js
```

## 🚀 Sử dụng cơ bản

### 1. Import component

```jsx
import { QRScannerModal } from '../components/QRScannerModal';
// hoặc
import QRScannerModal from '../components/QRScannerModal';
```

### 2. Thêm state để điều khiển modal

```jsx
const [showQRScanner, setShowQRScanner] = useState(false);
```

### 3. Thêm handlers

```jsx
const handleScanSuccess = (data, type) => {
    console.log(`${type} scanned:`, data);
    // Xử lý dữ liệu được quét
    setShowQRScanner(false);
};

const handleScanError = (error) => {
    console.error('Scan error:', error);
};

const handleScanClose = () => {
    setShowQRScanner(false);
};
```

### 4. Thêm component vào JSX

```jsx
<QRScannerModal
    isOpen={showQRScanner}
    onClose={handleScanClose}
    onScanSuccess={handleScanSuccess}
    onScanError={handleScanError}
    title="Quét Mã QR"
    subtitle="Hướng camera vào mã QR để quét"
    showInstructions={true}
    autoFormat={true}
/>
```

### 5. Thêm nút để mở scanner

```jsx
<button onClick={() => setShowQRScanner(true)}>
    <QrCode size={16} />
    Quét QR
</button>
```

## 🛠️ Props API

| Prop | Type | Default | Mô tả |
|------|------|---------|-------|
| `isOpen` | `boolean` | `false` | Điều khiển hiển thị modal |
| `onClose` | `function` | - | **Required** - Callback khi đóng modal |
| `onScanSuccess` | `function` | - | **Required** - Callback khi quét thành công |
| `onScanError` | `function` | - | Callback khi có lỗi quét |
| `title` | `string` | `"Quét Mã QR/Barcode"` | Tiêu đề modal |
| `subtitle` | `string` | `"Hướng camera vào mã QR hoặc mã vạch để quét"` | Phụ đề modal |
| `showInstructions` | `boolean` | `true` | Hiển thị hướng dẫn sử dụng |
| `autoFormat` | `boolean` | `true` | Tự động format dữ liệu quét được |
| `scanMode` | `string` | `"qr"` | Chế độ quét (`"qr"`, `"barcode"`, `"both"`) |

## 📱 Ví dụ thực tế

### 1. Quét thông tin khách hàng

```jsx
const handleCustomerScan = (data, type) => {
    // Tìm khách hàng theo SĐT, email, hoặc ID
    const customer = customers.find(c => 
        c.phone === data || 
        c.email === data || 
        c.id.toString() === data
    );
    
    if (customer) {
        setSelectedCustomer(customer);
        alert(`Đã chọn khách hàng: ${customer.name}`);
    } else {
        alert(`Không tìm thấy khách hàng: ${data}`);
    }
    
    setShowScanner(false);
};

<QRScannerModal
    isOpen={showScanner}
    onClose={() => setShowScanner(false)}
    onScanSuccess={handleCustomerScan}
    title="Quét QR Khách Hàng"
    subtitle="Quét mã QR chứa thông tin khách hàng"
/>
```

### 2. Quét mã sản phẩm

```jsx
const handleProductScan = (data, type) => {
    const product = products.find(p => 
        p.barcode === data || 
        p.sku === data || 
        p.id.toString() === data
    );
    
    if (product) {
        addProductToCart(product);
        alert(`Đã thêm sản phẩm: ${product.name}`);
    } else {
        alert(`Không tìm thấy sản phẩm: ${data}`);
    }
    
    setShowScanner(false);
};

<QRScannerModal
    isOpen={showScanner}
    onClose={() => setShowScanner(false)}
    onScanSuccess={handleProductScan}
    title="Quét Mã Sản Phẩm"
    subtitle="Quét barcode hoặc QR code sản phẩm"
    scanMode="both"
/>
```

### 3. Quét thông tin thanh toán

```jsx
const handlePaymentScan = (data, type) => {
    // Xử lý QR thanh toán (VietQR, momo, etc.)
    if (data.includes('vietqr') || data.includes('momo')) {
        processPaymentQR(data);
    } else {
        alert('QR không hợp lệ cho thanh toán');
    }
    
    setShowScanner(false);
};

<QRScannerModal
    isOpen={showScanner}
    onClose={() => setShowScanner(false)}
    onScanSuccess={handlePaymentScan}
    title="Quét QR Thanh Toán"
    subtitle="Quét mã QR từ ví điện tử hoặc ngân hàng"
/>
```

## 🎯 Đã tích hợp vào các trang

### 1. CustomerManagement.jsx
- **Tính năng**: Quét QR để tìm khách hàng
- **Button**: "Quét QR" trong toolbar
- **Xử lý**: Tìm khách hàng theo SĐT, email, ID hoặc tên

### 2. CreateOrder.jsx  
- **Tính năng**: Quét QR để chọn khách hàng
- **Button**: "Quét QR" trong phần chọn khách hàng
- **Xử lý**: Tự động chọn khách hàng hoặc tạo mới

### 3. QRScanPage.jsx (đã refactor)
- **Tính năng**: Trang chuyên dụng cho quét QR
- **UI**: Giao diện với intro và tips
- **Modal**: Sử dụng QRScannerModal thay vì fullscreen

## 🔧 Customization

### Thay đổi styling
Component sử dụng CSS modules. Bạn có thể:

1. Override CSS classes:
```css
.qr-scanner-modal {
    /* Custom styles */
}
```

2. Tạo theme mới:
```css
.qr-scanner-modal.dark-theme {
    background: #1e293b;
    color: white;
}
```

### Thêm tính năng mới
1. Extend component với props mới
2. Thêm custom handlers
3. Tích hợp với APIs khác

## 🐛 Troubleshooting

### Camera không hoạt động
1. Kiểm tra quyền camera trong browser
2. Đảm bảo HTTPS (required cho camera access)
3. Kiểm tra camera có khả dụng không

### Không quét được mã
1. Đảm bảo ánh sáng đủ
2. Kiểm tra chất lượng mã QR/barcode
3. Thử điều chỉnh khoảng cách camera

### Performance issues
1. Giảm `maxScansPerSecond` trong config
2. Tối ưu hóa `highlightScanRegion`
3. Cleanup camera streams properly

## 📚 Phụ thuộc

- `qr-scanner`: Thư viện quét QR chính
- `lucide-react`: Icons
- `react`: ^18.0.0

## 🎉 Lợi ích của modal approach

1. **Tái sử dụng**: Một component cho nhiều trang
2. **Consistency**: UI/UX nhất quán
3. **Maintainability**: Dễ bảo trì và cập nhật
4. **Flexibility**: Dễ tùy chỉnh cho từng use case
5. **Performance**: Lazy loading, chỉ render khi cần
6. **Mobile-friendly**: Responsive design
7. **Accessibility**: ARIA labels và keyboard support

---

🎯 **QRScannerModal** giúp bạn dễ dàng thêm tính năng quét QR vào bất kỳ component nào với chỉ vài dòng code!

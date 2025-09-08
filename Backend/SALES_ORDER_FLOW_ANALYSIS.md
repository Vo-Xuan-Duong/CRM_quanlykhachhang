# 📋 **PHÂN TÍCH LUỒNG XỬ LÝ TẠO ĐƠN HÀNG - CRM MOBILE STORE**

## 🔄 **LUỒNG XỬ LÝ CHÍNH**

### **1. ENTRY POINT - SalesOrderController**

```java
@PostMapping
@PreAuthorize("hasAuthority('SALES_CREATE')")
public ResponseEntity<ResponseData<PaymentResponseDTO>> createOrder(
    @Valid @RequestBody SalesOrderRequest request)
```

**Chức năng:**

- ✅ Kiểm tra quyền `SALES_CREATE`
- ✅ Validate request data
- ✅ Gọi `salesOrderService.createOrder(request)`
- ✅ Trả về `PaymentResponseDTO`

### **2. CORE LOGIC - SalesOrderService.createOrder()**

#### **2.1. Tạo Order Core (createOrderCore)**

```java
@Transactional
public SalesOrder createOrderCore(SalesOrderRequest request)
```

**Các bước:**

1. **Tìm Customer**: `findCustomerById(request.getCustomerId())`
2. **Lấy User hiện tại**: `authService.getCurrentUser()`
3. **Tạo Transaction ID**: `TXN{date}-{uuid}-{customerId}`
4. **Tạo SalesOrder**: Status = `CONFIRMED`
5. **Lưu Order**: `salesOrderRepository.saveAndFlush(order)`
6. **Thêm Items**: `addItemsToOrder(savedOrder, request.getItems())`
7. **Tính toán tổng**: `calculateOrderTotals(savedOrder)`

#### **2.2. Tạo Payment**

```java
public PaymentResponseDTO createOrder(SalesOrderRequest request)
```

**Các bước:**

1. **Tạo Order**: `createOrderCore(request)`
2. **Tạo Payment**: `paymentService.createPayment(paymentCreateDTO)`
3. **Trả về**: `PaymentResponseDTO`

### **3. ITEM PROCESSING - addItemsToOrder()**

#### **3.1. Xử lý từng Item**

```java
private void addItemsToOrder(SalesOrder order, List<SalesOrderItemRequest> itemRequests)
```

**Cho mỗi item:**

1. **Tìm SKU**: `findSkuById(itemRequest.getSkuId())`
2. **Kiểm tra loại sản phẩm**:
   - **Serialized (có IMEI)**: Kiểm tra IMEI availability
   - **Non-serialized**: Kiểm tra stock availability

#### **3.2. Xử lý Serialized Products**

```java
if (Boolean.TRUE.equals(sku.getIsSerialized())) {
    // Kiểm tra IMEI list
    if (imeis == null || imeis.size() != itemRequest.getQuantity()) {
        throw new OrderException("IMEI list is required...");
    }

    // Kiểm tra từng IMEI
    for (String imei : imeis) {
        if (!serialUnitService.checkIMEIsAvailable(sku.getId(), imei)) {
            throw new OrderException("Some IMEIs are not available...");
        }
    }
}
```

#### **3.3. Xử lý Non-serialized Products**

```java
else {
    // Kiểm tra stock availability
    boolean reserved = stockService.checkStockAvailability(sku.getId(), itemRequest.getQuantity());
    if (!reserved) {
        int available = stockService.getAvailable(sku.getId());
        throw new StockException("Insufficient stock...");
    }
}
```

### **4. STOCK MANAGEMENT - StockService**

#### **4.1. Kiểm tra Stock Availability**

```java
public boolean checkStockAvailability(Long skuId, Integer requiredQuantity) {
    return stockItemRepository.findBySkuId(skuId)
        .orElseThrow(() -> new StockException("Stock Item Not Found"))
        .getQuantity() >= requiredQuantity;
}
```

**Vấn đề phát hiện:**

- ❌ **Chỉ kiểm tra, không reserve stock**
- ❌ **Race condition có thể xảy ra**
- ❌ **Không có atomic operation**

#### **4.2. Lấy Available Quantity**

```java
public Integer getAvailable(Long skuId) {
    return stockItemRepository.countBySkuId(skuId);
}
```

**Vấn đề phát hiện:**

- ❌ **Sử dụng `countBySkuId` thay vì `getQuantity`**
- ❌ **Inconsistent với `checkStockAvailability`**

### **5. SERIAL UNIT MANAGEMENT - SerialUnitService**

#### **5.1. Kiểm tra IMEI Availability**

```java
public boolean checkIMEIsAvailable(long skuId, String imei) {
    return serialUnitRepository.existsBySkuIdAndImei(skuId, imei);
}
```

**Chức năng:**

- ✅ Kiểm tra IMEI có tồn tại không
- ✅ Kiểm tra IMEI có available không

#### **5.2. IMEI Validation**

```java
private void validateImei(String imei) {
    // Kiểm tra format (15-16 digits)
    if (!imei.matches("^[0-9]{15,16}$")) {
        throw new StockException("IMEI must be 15 or 16 digits");
    }

    // Kiểm tra checksum (Luhn algorithm)
    if (!isValidImeiChecksum(imei)) {
        throw new StockException("Invalid IMEI checksum");
    }
}
```

### **6. PAYMENT PROCESSING - PaymentService**

#### **6.1. Tạo Payment**

```java
public PaymentResponseDTO createPayment(PaymentCreateDTO createDTO)
```

**Các bước:**

1. **Validate Order**: Kiểm tra order tồn tại
2. **Validate Amount**: Kiểm tra amount > 0
3. **Tạo Payment**: Status = `PENDING`
4. **Xử lý MoMo**: Nếu method = `TRANSFER`
5. **Lưu Payment**: `paymentRepository.save(payment)`

#### **6.2. Complete Payment**

```java
public void completePayment(String orderId)
```

**Các bước:**

1. **Tìm Payment**: `paymentRepository.findByOrderId(orderId)`
2. **Update Status**: `COMPLETED`
3. **Tạo Warranty**: Cho từng IMEI
4. **Update Order**: Status = `PAID`

### **7. CALCULATION LOGIC - calculateOrderTotals()**

```java
private void calculateOrderTotals(SalesOrder order) {
    // Tính subtotal
    BigDecimal subtotal = order.getSalesOrderItems().stream()
        .map(SalesOrderItem::getLineTotal)
        .reduce(BigDecimal.ZERO, BigDecimal::add);

    // Tính tax (10%)
    BigDecimal tax = subtotal.multiply(new BigDecimal("0.10"));

    // Tính total
    BigDecimal discount = order.getDiscount() != null ? order.getDiscount() : BigDecimal.ZERO;
    order.setTotal(subtotal.add(tax).subtract(discount));
}
```

## ⚠️ **VẤN ĐỀ PHÁT HIỆN**

### **1. Stock Management Issues**

- ❌ **Race Condition**: Nhiều user cùng lúc có thể tạo order cho cùng 1 SKU
- ❌ **No Atomic Reservation**: Chỉ check, không reserve stock
- ❌ **Inconsistent Methods**: `checkStockAvailability` vs `getAvailable`

### **2. Transaction Issues**

- ❌ **Payment Failure**: Nếu payment fail, order vẫn được tạo
- ❌ **No Rollback**: Không có mechanism rollback khi payment fail

### **3. Data Consistency**

- ❌ **Stock Update**: Không update stock khi tạo order
- ❌ **Serial Unit Update**: Không update serial unit status

### **4. Error Handling**

- ❌ **Generic Exceptions**: Sử dụng generic exceptions
- ❌ **No Retry Logic**: Không có retry mechanism

## 🔧 **KHUYẾN NGHỊ SỬA CHỮA**

### **1. Sửa Stock Management**

```java
@Transactional
public boolean reserveStock(Long skuId, Integer quantity) {
    // Atomic operation để reserve stock
    int updated = stockItemRepository.reserveStock(skuId, quantity);
    return updated > 0;
}
```

### **2. Sửa Transaction Logic**

```java
@Transactional
public PaymentResponseDTO createOrder(SalesOrderRequest request) {
    try {
        // Tạo order
        SalesOrder order = createOrderCore(request);

        // Reserve stock
        reserveStockForOrder(order);

        // Tạo payment
        return paymentService.createPayment(paymentCreateDTO);
    } catch (Exception e) {
        // Rollback stock reservation
        rollbackStockReservation(order);
        throw e;
    }
}
```

### **3. Sửa Stock Service**

```java
public Integer getAvailable(Long skuId) {
    return stockItemRepository.findBySkuId(skuId)
        .orElseThrow(() -> new StockException("Stock Item Not Found"))
        .getQuantity();
}
```

### **4. Thêm Stock Update**

```java
private void updateStockAfterOrder(SalesOrder order) {
    for (SalesOrderItem item : order.getSalesOrderItems()) {
        if (!item.getSku().getIsSerialized()) {
            stockService.useStockItem(item.getSku().getId(), item.getQuantity());
        }
    }
}
```

## 📊 **TÓM TẮT LUỒNG**

1. **Controller** → Kiểm tra quyền → Gọi Service
2. **Service** → Tạo Order → Thêm Items → Tính toán
3. **Stock Check** → Kiểm tra availability → Reserve stock
4. **Payment** → Tạo payment → Xử lý MoMo
5. **Complete** → Update status → Tạo warranty

## 🎯 **KẾT LUẬN**

**Luồng hiện tại có vấn đề về:**

- Stock management không atomic
- Transaction handling không đúng
- Error handling không đầy đủ
- Data consistency không được đảm bảo

**Cần sửa chữa để đảm bảo:**

- Atomic stock operations
- Proper transaction management
- Better error handling
- Data consistency

---

**Trạng thái**: ⚠️ **CẦN SỬA CHỮA**  
**Ngày phân tích**: $(date)  
**Tác giả**: AI Assistant

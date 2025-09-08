package com.example.Backend.services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.dtos.payment.PaymentCreateDTO;
import com.example.Backend.dtos.payment.PaymentResponseDTO;
import com.example.Backend.dtos.salesorder.SalesOrderItemRequest;
import com.example.Backend.dtos.salesorder.SalesOrderRequest;
import com.example.Backend.dtos.salesorder.SalesOrderResponse;
import com.example.Backend.exceptions.OrderException;
import com.example.Backend.exceptions.StockException;
import com.example.Backend.mappers.SalesOrderMapper;
import com.example.Backend.models.Customer;
import com.example.Backend.models.SKU;
import com.example.Backend.models.SalesOrder;
import com.example.Backend.models.SalesOrder.OrderStatus;
import com.example.Backend.models.SalesOrderItem;
import com.example.Backend.models.User;
import com.example.Backend.repositorys.CustomerRepository;
import com.example.Backend.repositorys.SKURepository;
import com.example.Backend.repositorys.SalesOrderItemRepository;
import com.example.Backend.repositorys.SalesOrderRepository;
import com.example.Backend.repositorys.StockItemRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@Transactional
@Slf4j
@RequiredArgsConstructor
public class SalesOrderService {

    private final SalesOrderRepository salesOrderRepository;
    private final SalesOrderItemRepository salesOrderItemRepository;
    private final CustomerRepository customerRepository;
    private final SKURepository skuRepository;
    private final SaleOrderItemService  saleOrderItemService;
    private final PaymentService  paymentService;
    private final StockItemRepository stockItemRepository;
    private final SalesOrderMapper salesOrderMapper;
    private final LoyaltyService loyaltyService;
    private final AuthService authService;
    private final SerialUnitService  serialUnitService;
    private final StockService stockService;



    @Transactional // 1) Bao trùm transaction cho luồng tạo order
    public SalesOrder createOrderCore(SalesOrderRequest request) {
        Customer customer = findCustomerById(request.getCustomerId());
        User user = authService.getCurrentUser();

        String transactionId = "TXN" + LocalDate.now().format(DateTimeFormatter.BASIC_ISO_DATE)
                + "-" + UUID.randomUUID().toString().substring(0, 8) + "-" + customer.getId();

        SalesOrder order = SalesOrder.builder()
                .id(transactionId)
                .customer(customer)
                .user(user)
                .status(OrderStatus.CONFIRMED)
                .subtotal(BigDecimal.ZERO)
                .discount(request.getDiscount() != null ? request.getDiscount() : BigDecimal.ZERO)
                .total(BigDecimal.ZERO)
                .notes(request.getNotes())
                .build();

        SalesOrder savedOrder = salesOrderRepository.saveAndFlush(order); // 2) có ID ngay

        if (request.getItems() != null && !request.getItems().isEmpty()) {
            log.info("Order has been created");
            addItemsToOrder(savedOrder, request.getItems()); // 3) nhớ set item.setOrder(savedOrder)
            calculateOrderTotals(savedOrder);
        }

        // Lưu lại totals thay đổi
        return salesOrderRepository.save(savedOrder);
    }

    public PaymentResponseDTO createOrder(SalesOrderRequest request) {
        // 4) Tách payment ra để không rollback order nếu payment fail
        SalesOrder savedOrder = createOrderCore(request);

        log.info("request : {}", request);

        PaymentCreateDTO paymentCreateDTO = PaymentCreateDTO.builder()
                .orderId(savedOrder.getId())
                .amount(savedOrder.getTotal()) // dùng tổng đã tính
                .method(request.getPaymentMethod())
                .build();

        return paymentService.createPayment(paymentCreateDTO);
    }

    public SalesOrderResponse updateOrder(String id, SalesOrderRequest request) {
        try {
            log.info("Updating sales order ID: {}", id);

            SalesOrder order = findOrderById(id);

            if (!order.isCancellable()) {
                throw new OrderException("Order cannot be modified in current status: " + order.getStatus());
            }

            order.setDiscount(request.getDiscount() != null ? request.getDiscount() : BigDecimal.ZERO);

            order.setNotes(request.getNotes());

            // Update order items if provided
            if (request.getItems() != null) {
                updateOrderItems(order, request.getItems());
            }

            calculateOrderTotals(order);

            SalesOrder savedOrder = salesOrderRepository.save(order);
            log.info("Successfully updated sales order ID: {}", id);
            return salesOrderMapper.toResponse(savedOrder);
        } catch (Exception e) {
            log.error("Error updating sales order ID {}: {}", id, e.getMessage());
            throw e;
        }
    }

    public SalesOrderResponse getOrderById(String id) {
        SalesOrder order = findOrderById(id);
        return salesOrderMapper.toResponse(order);
    }

    public Page<SalesOrderResponse> getAllOrders(Pageable pageable) {
        return salesOrderRepository.findAll(pageable)
                .map(salesOrderMapper::toResponse);
    }

    public Page<SalesOrderResponse> getOrdersByStatus(OrderStatus status, Pageable pageable) {
        return salesOrderRepository.findByStatus(status, pageable)
                .map(salesOrderMapper::toResponse);
    }

    public List<SalesOrderResponse> getOrdersByCustomer(Long customerId) {
        return salesOrderRepository.findByCustomerId(customerId).stream()
                .map(salesOrderMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<SalesOrderResponse> getOrdersByDateRange(LocalDate startDate, LocalDate endDate) {
        return salesOrderRepository.findByOrderDateBetween(startDate, endDate).stream()
                .map(salesOrderMapper::toResponse)
                .collect(Collectors.toList());
    }

    public void confirmOrder(String id) {
        SalesOrder order = findOrderById(id);

        if (order.getStatus() != OrderStatus.DRAFT && order.getStatus() != OrderStatus.PENDING) {
            throw new OrderException("Order cannot be confirmed in current status: " + order.getStatus());
        }

        order.setStatus(OrderStatus.CONFIRMED);
        salesOrderRepository.save(order);
    }

    public void payOrder(String id) {
        SalesOrder order = findOrderById(id);

        if (order.getStatus() != OrderStatus.CONFIRMED) {
            throw new OrderException("Order must be confirmed before payment");
        }

        order.setStatus(OrderStatus.PAID);
        salesOrderRepository.save(order);

        try {
            if (order.getCustomer() != null && order.getTotal() != null) {
                loyaltyService.earnForOrder(order.getCustomer().getId(), order.getTotal(), order.getId());
            }
        } catch (Exception e) {
            log.warn("Loyalty earn failed for order {}: {}", order.getId(), e.getMessage());
        }

    }

    public void cancelOrder(String id) {
        SalesOrder order = findOrderById(id);

        if (!order.isCancellable()) {
            throw new OrderException("Order cannot be cancelled in current status: " + order.getStatus());
        }

        order.setStatus(OrderStatus.CANCELLED);
        salesOrderRepository.save(order);
    }

    public BigDecimal getTotalSales(LocalDate startDate, LocalDate endDate) {
        BigDecimal total = salesOrderRepository.getTotalSalesBetween(startDate, endDate);
        return total != null ? total : BigDecimal.ZERO;
    }

    public long getOrderCountByStatus(OrderStatus status) {
        return salesOrderRepository.countByStatus(status);
    }

    public List<SalesOrderResponse> getOrderStatistics() {
        return salesOrderRepository.getOrderCountByStatus().stream().map(salesOrderMapper::toResponse).toList();
    }

    public List<SalesOrderResponse> getDailySalesReport(LocalDate startDate, LocalDate endDate) {
        return salesOrderRepository.getDailySalesReport(startDate, endDate).stream().map(salesOrderMapper::toResponse).toList();
    }

    public List<SalesOrderResponse> getSalesPerformanceByUser(LocalDate startDate, LocalDate endDate) {
        return salesOrderRepository.getSalesPerformanceByUser(startDate, endDate).stream().map(salesOrderMapper::toResponse).toList();
    }

    private void addItemsToOrder(SalesOrder order, List<SalesOrderItemRequest> itemRequests) {
        for (SalesOrderItemRequest itemRequest : itemRequests) {

            SKU sku = findSkuById(itemRequest.getSkuId());

            List<String> imeis = itemRequest.getImeis();

            if (Boolean.TRUE.equals(sku.getIsSerialized())) {
                if (imeis == null || imeis.size() != itemRequest.getQuantity()) {
                    throw new OrderException("IMEI list is required and must match quantity for SKU: " + sku.getId());
                }

                for (String imei : imeis) {
                    if (!serialUnitService.checkIMEIsAvailable(sku.getId(), imei)) {
                        throw new OrderException("Some IMEIs are not available for SKU: " + sku.getId());
                    }
                }
            } else {
                // kiểm tra & giữ tồn kho (atomic)
                boolean reserved = stockService.checkStockAvailability(sku.getId(), itemRequest.getQuantity());
                if (!reserved) {
                    int available = stockService.getAvailable(sku.getId());
                    throw new StockException("Insufficient stock for SKU: " + sku.getId() +
                            " (requested=" + itemRequest.getQuantity() + ", available=" + available + ")");
                }
            }

            SalesOrderItem item = SalesOrderItem.builder()
                    .order(order)
                    .sku(sku)
                    .imeis(imeis)
                    .quantity(itemRequest.getQuantity())
                    .unitPrice(sku.getPrice())
                    .build();

            item.updateLineTotal();

            order.getSalesOrderItems().add(item);
            log.info("giá tiền tổng  " + item.getLineTotal());

        }
    }

    private void updateOrderItems(SalesOrder order, List<SalesOrderItemRequest> itemRequests) {
        // Get all existing items for this order
        List<SalesOrderItem> existingItems = saleOrderItemService.getOrderItems(order.getId());

        // Clear existing items
        salesOrderItemRepository.deleteAll(existingItems);

        // Add new items
        if (itemRequests != null && !itemRequests.isEmpty()) {
            for (SalesOrderItemRequest itemRequest : itemRequests) {

                SKU sku = findSkuById(itemRequest.getSkuId());

                List<String> imeis = itemRequest.getImeis();

                if (Boolean.TRUE.equals(sku.getIsSerialized())) {
                    if (imeis == null || imeis.size() != itemRequest.getQuantity()) {
                        throw new OrderException("IMEI list is required and must match quantity for SKU: " + sku.getId());
                    }

                    for (String imei : imeis) {
                        if (!serialUnitService.checkIMEIsAvailable(sku.getId(), imei)) {
                            throw new OrderException("Some IMEIs are not available for SKU: " + sku.getId());
                        }
                    }
                } else {
                    // kiểm tra & giữ tồn kho (atomic)
                    boolean reserved = stockService.checkStockAvailability(sku.getId(), itemRequest.getQuantity());
                    if (!reserved) {
                        int available = stockService.getAvailable(sku.getId());
                        throw new StockException("Insufficient stock for SKU: " + sku.getId() +
                                " (requested=" + itemRequest.getQuantity() + ", available=" + available + ")");
                    }
                }

                SalesOrderItem item = SalesOrderItem.builder()
                        .order(order)
                        .sku(sku)
                        .imeis(imeis)
                        .quantity(itemRequest.getQuantity())
                        .unitPrice(sku.getPrice())
                        .build();

                item.updateLineTotal();

                order.getSalesOrderItems().add(item);

                salesOrderItemRepository.save(item);
            }
        }
    }

    private void calculateOrderTotals(SalesOrder order) {
        BigDecimal subtotal = order.getSalesOrderItems().stream()
                .map(SalesOrderItem::getLineTotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        order.setSubtotal(subtotal);
        BigDecimal discount = order.getDiscount() != null ? order.getDiscount() : BigDecimal.ZERO;
        order.setTotal(subtotal.subtract(discount));
    }

    private SalesOrder findOrderById(String id) {
        return salesOrderRepository.findById(id)
                .orElseThrow(() -> new OrderException("Order not found with id: " + id));
    }

    private Customer findCustomerById(Long id) {
        return customerRepository.findById(id)
                .orElseThrow(() -> new OrderException("Customer not found with id: " + id));
    }

    public SKU findSkuById(Long id) {
        return skuRepository.findById(id)
                .orElseThrow(() -> new OrderException("SKU not found with id: " + id));
    }

    public SalesOrder findByOrderId(String orderId) {
        return salesOrderRepository.findById(orderId).orElseThrow(() -> new OrderException("Order not found with id: " + orderId));
    }
}

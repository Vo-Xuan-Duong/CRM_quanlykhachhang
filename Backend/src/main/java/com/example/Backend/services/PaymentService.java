package com.example.Backend.services;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import com.example.Backend.dtos.payment.InvoiceResponse;
import com.example.Backend.dtos.warranty.WarrantyRequest;
import com.example.Backend.exceptions.ResourceNotFoundException;
import com.example.Backend.mappers.SalesOrderMapper;
import com.example.Backend.models.*;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.dtos.momo.MomoResponse;
import com.example.Backend.dtos.payment.PaymentCreateDTO;
import com.example.Backend.dtos.payment.PaymentResponseDTO;
import com.example.Backend.exceptions.UserException;
import com.example.Backend.mappers.PaymentMapper;
import com.example.Backend.repositorys.PaymentRepository;
import com.example.Backend.repositorys.SalesOrderRepository;

import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
@Transactional
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final PaymentMapper paymentMapper;
    private final SalesOrderRepository salesOrderRepository;
    private final MomoService momoService;
    private final SaleOrderItemService saleOrderItemService;
    private final SalesOrderMapper  salesOrderMapper;
    private final WarrantyService warrantyService;

    public PaymentService(PaymentRepository paymentRepository,
                         PaymentMapper paymentMapper,
                         SalesOrderRepository salesOrderRepository,
                         MomoService momoService,
                         SaleOrderItemService saleOrderItemService,
                          SalesOrderMapper salesOrderMapper,
                          WarrantyService warrantyService) {
        this.paymentRepository = paymentRepository;
        this.paymentMapper = paymentMapper;
        this.salesOrderRepository = salesOrderRepository;
        this.momoService = momoService;
        this.saleOrderItemService = saleOrderItemService;
        this.salesOrderMapper = salesOrderMapper;
        this.warrantyService = warrantyService;
    }

    public PaymentResponseDTO createPayment(PaymentCreateDTO createDTO) {
        log.info("Creating payment for order ID: {} with amount: {}",
                createDTO.getOrderId(), createDTO.getAmount());

        // Validate order exists
        SalesOrder order = salesOrderRepository.findById(createDTO.getOrderId())
                .orElseThrow(() -> new UserException("Order not found with ID: " + createDTO.getOrderId()));

        // Validate payment amount
        if (createDTO.getAmount() == null || createDTO.getAmount().compareTo(BigDecimal.ZERO) <= 0) {
            throw new UserException("Amount must be positive");
        }

        Payment payment = Payment.builder()
                .order(order)
                .amount(createDTO.getAmount())
                .method(createDTO.getMethod())
                .status(Payment.PaymentStatus.PENDING)
                .paidAt(LocalDateTime.now())
                .build();

        Payment savedPayment = paymentRepository.save(payment);

        MomoResponse momoResponse = null;
        if(createDTO.getMethod().equals(Payment.PaymentMethod.TRANSFER)){
            String orderInfo = saleOrderItemService.getOrderInfo(createDTO.getOrderId());

            momoResponse = momoService.createQRMomo(createDTO.getOrderId(), createDTO.getAmount().longValue(), orderInfo);
        }

        savedPayment.setUrlQRMomo(momoResponse.getQrCodeUrl());

        Payment finalSavedPayment = paymentRepository.save(savedPayment);

        return paymentMapper.convertPayment(finalSavedPayment,  momoResponse);
    }

    public InvoiceResponse getInvoice(long paymentId) {
        SalesOrder salesOrder = paymentRepository.findById(paymentId).orElseThrow(() -> new ResourceNotFoundException("không tìm thấy payment")).getOrder();
        return salesOrderMapper.mapInvoice(salesOrder);
    }

    public void completePayment(String orderId) {

        log.info("Processing payment with orderId: {}", orderId);

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new UserException("Payment not found with orderId: " + orderId));


        payment.setStatus(Payment.PaymentStatus.COMPLETED);
        payment.setUrlQRMomo(null);
        payment.setPaidAt(LocalDateTime.now());

        log.info("Payment processed successfully with orderId: {}", orderId);

        Payment savep =  paymentRepository.save(payment);

        Customer customer = savep.getOrder().getCustomer();

        savep.getOrder().getSalesOrderItems().stream().map(item -> {
            List<String> imeis = item.getImeis();
            SKU sku = item.getSku();
            imeis.forEach(ime -> {
                WarrantyRequest warrantyRequest = WarrantyRequest.builder()
                        .customerId(customer.getId())
                        .IMEI(ime)
                        .notes("")
                        .months(sku.getModel().getDefaultWarrantyMonths())
                        .startDate(LocalDate.now())
                        .build();
                warrantyService.createWarranty(warrantyRequest);
            });
            return item;
        });
    }

    public void cancelPayment(String orderId) {
        log.info("Cancelling payment with ID: {}", orderId);

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new UserException("Payment not found with ID: " + orderId));

        payment.setStatus(Payment.PaymentStatus.CANCELLED);
        payment.setUrlQRMomo(null);
        paymentRepository.save(payment);

        log.info("Payment cancelled successfully with ID: {}", orderId);
    }

    public void failedPayment(String orderId) {
        log.info("Cancelling payment with ID: {}", orderId);

        Payment payment = paymentRepository.findByOrderId(orderId)
                .orElseThrow(() -> new UserException("Payment not found with ID: " + orderId));

        if (!payment.canCancel()) {
            throw new UserException("Payment cannot be cancelled in current status: " + payment.getStatus());
        }

        if (payment.getStatus() != Payment.PaymentStatus.PENDING) {
            throw new UserException("Payment is not in pending status");
        }

        payment.setStatus(Payment.PaymentStatus.FAILED);
        payment.setUrlQRMomo(null);
        paymentRepository.save(payment);

        log.info("Payment cancelled successfully with ID: {}", orderId);
    }

    @Transactional(readOnly = true)
    public PaymentResponseDTO getPaymentById(Long id) {

        Payment payment = paymentRepository.findById(id)
                .orElseThrow(() -> new UserException("Payment not found with ID: " + id));
        return paymentMapper.convertToResponseDTO(payment);
    }

    @Transactional(readOnly = true)
    public Page<PaymentResponseDTO> getPaymentsByCustomer(Long customerId, Pageable pageable) {
        Page<Payment> payments = paymentRepository.findByOrder_Customer_Id(customerId, pageable);
        return payments.map(paymentMapper::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<PaymentResponseDTO> getPaymentsByOrder(Long orderId, Pageable pageable) {
        Page<Payment> payments = paymentRepository.findByOrderId(orderId, pageable);
        return payments.map(paymentMapper::convertToResponseDTO);
    }

    public Page<PaymentResponseDTO> getAllPayments(Pageable pageable) {
        Page<Payment> payments = paymentRepository.findAll(pageable);
        return payments.map(paymentMapper::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        BigDecimal total = paymentRepository.getTotalPaymentsByDateRange(startDate, endDate);
        return total != null ? total : BigDecimal.ZERO;
    }

    @Transactional(readOnly = true)
    public BigDecimal getTotalPaymentsByMethodAndDateRange(Payment.PaymentMethod method,
                                                          LocalDateTime startDate,
                                                          LocalDateTime endDate) {
        BigDecimal total = paymentRepository.getTotalPaymentsByMethodAndDateRange(method.getValue(), startDate, endDate);
        return total != null ? total : BigDecimal.ZERO;
    }

    public List<PaymentResponseDTO> getByStatus(Payment.PaymentStatus status) {
        List<Payment> payments = paymentRepository.findPaymentByStatus(status);
        return payments.stream().map(paymentMapper::convertToResponseDTO).toList();
    }


    private void updateOrderPaymentStatus(SalesOrder order) {
        // Get total paid amount for this order
        List<Payment> completedPayments = paymentRepository.findAllByOrderId(order.getId())
                .stream()
                .filter(p -> p.getStatus() == Payment.PaymentStatus.COMPLETED)
                .toList();

        BigDecimal totalPaid = completedPayments.stream()
                .map(Payment::getAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Update order payment status based on total paid amount
        if (totalPaid.compareTo(order.getTotal()) >= 0) {
            order.setStatus(SalesOrder.OrderStatus.PAID);
        } else if (totalPaid.compareTo(BigDecimal.ZERO) > 0) {
            // Set to CONFIRMED if partially paid
            order.setStatus(SalesOrder.OrderStatus.CONFIRMED);
        }

        salesOrderRepository.save(order);
    }


}

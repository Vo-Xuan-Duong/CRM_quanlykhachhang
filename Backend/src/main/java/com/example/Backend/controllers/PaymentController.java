package com.example.Backend.controllers;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.momo.MomoIpnRequest;
import com.example.Backend.dtos.payment.PaymentCreateDTO;
import com.example.Backend.dtos.payment.PaymentResponseDTO;
import com.example.Backend.models.Payment;
import com.example.Backend.models.SalesOrder;
import com.example.Backend.services.MomoService;
import com.example.Backend.services.PaymentService;
import com.example.Backend.services.SalesOrderService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/payments")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Payment Management", description = "APIs for managing payments and refunds")
public class PaymentController {

    private final PaymentService paymentService;
    private final MomoService  momoService;
    private final SalesOrderService salesOrderService;

    @Value("${momo.secretKey}")
    private String SECRET_KEY;

    @Value("${momo.accessKey}")
    private String ACCESS_KEY;

    @Value("${momo.partnerCode}")
    private String PARTNER_CODE;

    @PostMapping
    @Operation(summary = "Create new payment", description = "Create a new payment record")
    @PreAuthorize("hasAuthority('PAYMENT_CREATE')")
    public ResponseEntity<ResponseData<PaymentResponseDTO>> createPayment(
            @Valid @RequestBody PaymentCreateDTO createDTO) {
        log.info("Creating payment for order ID: {}", createDTO.getOrderId());

        PaymentResponseDTO payment = paymentService.createPayment(createDTO);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseData.<PaymentResponseDTO>builder()
                        .status(HttpStatus.CREATED.value())
                        .message("Payment created successfully")
                        .data(payment)
                        .build());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get payment by ID", description = "Retrieve payment information by ID")
    @PreAuthorize("hasAuthority('PAYMENT_VIEW')")
    public ResponseEntity<ResponseData<PaymentResponseDTO>> getPaymentById(
            @Parameter(description = "Payment ID") @PathVariable Long id) {
        log.info("Getting payment with ID: {}", id);

        PaymentResponseDTO payment = paymentService.getPaymentById(id);

        return ResponseEntity.ok(ResponseData.<PaymentResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Payment retrieved successfully")
                .data(payment)
                .build());
    }

//    @GetMapping("/search")
//    @Operation(summary = "Search payments", description = "Search payments by keyword")
//    @PreAuthorize("hasAuthority('PAYMENT_VIEW')")
//    public ResponseEntity<ResponseData<Page<PaymentResponseDTO>>> searchPayments(
//            @Parameter(description = "Search keyword") @RequestParam(required = false) String keyword,
//            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
//            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size,
//            @Parameter(description = "Sort field") @RequestParam(defaultValue = "createdAt") String sortBy,
//            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "desc") String sortDir) {
//
//        Sort sort = sortDir.equalsIgnoreCase("desc") ?
//                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
//        Pageable pageable = PageRequest.of(page, size, sort);
//
//        Page<PaymentResponseDTO> payments = paymentService.searchPayments(keyword, pageable);
//
//        return ResponseEntity.ok(ResponseData.<Page<PaymentResponseDTO>>builder()
//                .status(HttpStatus.OK.value())
//                .message("Payments retrieved successfully")
//                .data(payments)
//                .build());
//    }


    @GetMapping("/customer/{customerId}")
    @Operation(summary = "Get payments by customer", description = "Get all payments for a specific customer")
    @PreAuthorize("hasAuthority('PAYMENT_VIEW')")
    public ResponseEntity<ResponseData<Page<PaymentResponseDTO>>> getPaymentsByCustomer(
            @Parameter(description = "Customer ID") @PathVariable Long customerId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<PaymentResponseDTO> payments = paymentService.getPaymentsByCustomer(customerId, pageable);

        return ResponseEntity.ok(ResponseData.<Page<PaymentResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Customer payments retrieved successfully")
                .data(payments)
                .build());
    }

    @GetMapping("/order/{orderId}")
    @Operation(summary = "Get payments by order", description = "Get all payments for a specific order")
    @PreAuthorize("hasAuthority('PAYMENT_VIEW')")
    public ResponseEntity<ResponseData<Page<PaymentResponseDTO>>> getPaymentsByOrder(
            @Parameter(description = "Order ID") @PathVariable Long orderId,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("createdAt").descending());
        Page<PaymentResponseDTO> payments = paymentService.getPaymentsByOrder(orderId, pageable);

        return ResponseEntity.ok(ResponseData.<Page<PaymentResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Order payments retrieved successfully")
                .data(payments)
                .build());
    }

    @GetMapping("/reports/revenue")
    @Operation(summary = "Get revenue report", description = "Get total revenue for date range")
    @PreAuthorize("hasAuthority('PAYMENT_REPORT')")
    public ResponseEntity<ResponseData<BigDecimal>> getRevenueReport(
            @Parameter(description = "Start date")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @Parameter(description = "End date")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        BigDecimal totalRevenue = paymentService.getTotalPaymentsByDateRange(startDate, endDate);

        return ResponseEntity.ok(ResponseData.<BigDecimal>builder()
                .status(HttpStatus.OK.value())
                .message("Revenue report generated successfully")
                .data(totalRevenue)
                .build());
    }

    @GetMapping("/reports/revenue/method")
    @Operation(summary = "Get revenue by payment method", description = "Get total revenue by payment method for date range")
    @PreAuthorize("hasAuthority('PAYMENT_REPORT')")
    public ResponseEntity<ResponseData<BigDecimal>> getRevenueByMethod(
            @Parameter(description = "Payment method") @RequestParam Payment.PaymentMethod method,
            @Parameter(description = "Start date")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @Parameter(description = "End date")
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        BigDecimal totalRevenue = paymentService.getTotalPaymentsByMethodAndDateRange(method, startDate, endDate);

        return ResponseEntity.ok(ResponseData.<BigDecimal>builder()
                .status(HttpStatus.OK.value())
                .message("Revenue by method report generated successfully")
                .data(totalRevenue)
                .build());
    }

    @GetMapping
    public ResponseEntity<?> getPayments(@PageableDefault(size = 10, page = 0, sort = "paidAt", direction = Sort.Direction.DESC) Pageable pageable) {
        try{
            ResponseData<?> responseData = ResponseData.builder()
                    .status(HttpStatus.OK.value())
                    .message("Successfully retrieved payments")
                    .data(paymentService.getAllPayments(pageable))
                    .build();

            return ResponseEntity.ok(responseData);

        }catch(Exception e){
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PatchMapping("/complete/{orderId}")
    public ResponseEntity<?> completePayment(@PathVariable String orderId){
        try{
            paymentService.completePayment(orderId);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(HttpStatus.OK.value())
                    .message("Successfully completed payment")
                    .build();
            return ResponseEntity.ok(responseData);

        }catch (Exception e){
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Unsuccessfully to complete payment")
                    .build();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(responseData);
        }
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<?> getPaymentStatus(@PathVariable Payment.PaymentStatus status){
        try {
            ResponseData<?> responseData = ResponseData.builder()
                    .status(HttpStatus.OK.value())
                    .message("Successfully retrieved payment")
                    .data(paymentService.getByStatus(status))
                    .build();
            return ResponseEntity.ok(responseData);
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    @PatchMapping("/cancel/{orderId}")
    public ResponseEntity<?> cancelPayment(@PathVariable String orderId){
        try{
            paymentService.cancelPayment(orderId);
            ResponseData<?> responseData = ResponseData.builder()
                    .status(HttpStatus.OK.value())
                    .message("Successfully cancel payment")
                    .build();
            return ResponseEntity.ok(responseData);

        }catch (Exception e){
            ResponseData<?> responseData = ResponseData.builder()
                    .status(500)
                    .message("Unsuccessfully to cancel payment")
                    .build();
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(responseData);
        }
    }

    @GetMapping("/invoice/{id}")
    public ResponseEntity<?> getInvoice(@PathVariable Long id){
        try{
            ResponseData<?> responseData = ResponseData.builder()
                    .status(HttpStatus.OK.value())
                    .message("Successfully retrieved invoice")
                    .data(paymentService.getInvoice(id))
                    .build();
            return ResponseEntity.ok(responseData);
        }catch (Exception e){
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).build();
        }
    }

    // --- 1) IPN dạng JSON ----------------------------------------------------
    @PostMapping("/momo/ipn")
    public ResponseEntity<Void> handleIpnJson(@RequestBody MomoIpnRequest ipn) {
        log.info("MomoIpnRequest: {}", ipn);
        return handle(ipn);
    }
    // --- Core handler dùng chung ---------------------------------------------
    private ResponseEntity<Void> handle(MomoIpnRequest ipn) {
        long start = System.currentTimeMillis();
        try {
            // 0) Validate tối thiểu
            if (ipn == null || ipn.getSignature() == null) {
                log.warn("[MoMo IPN] Invalid payload or missing signature");
                return ResponseEntity.badRequest().build();
            }

            // 1) Verify chữ ký
//            boolean signatureOk = momoService.verifyIpnSignature(ipn, SECRET_KEY); // key, data (đã fix trong service)
            boolean signatureOk = momoService.verifyIpnSignatureStrict(ipn, ACCESS_KEY, SECRET_KEY);

            if (!signatureOk) {
                log.warn("[MoMo IPN] Signature NOT match for orderId={}, requestId={}",
                        ipn.getOrderId(), ipn.getRequestId());
                return ResponseEntity.badRequest().build(); // cho MoMo retry
            }

            // 2) Kiểm tra partnerCode
            if (!PARTNER_CODE.equals(ipn.getPartnerCode())) {
                log.warn("[MoMo IPN] partnerCode mismatch: received={}, expected={}",
                        ipn.getPartnerCode(), PARTNER_CODE);
                return ResponseEntity.badRequest().build();
            }

            // 4) Tải & kiểm tra đơn hàng + amount
             SalesOrder order = salesOrderService.findByOrderId(ipn.getOrderId());
             if (order == null) {
                 log.warn("[MoMo IPN] Order not found: {}", ipn.getOrderId());
                 return ResponseEntity.badRequest().build();
             }
             // VND thường không có phần thập phân:
             try {
                 long expectedAmount = order.getTotal().setScale(0, RoundingMode.UNNECESSARY).longValueExact();
                 if (expectedAmount != ipn.getAmount()) {
                     log.warn("[MoMo IPN] Amount mismatch orderId={}, expected={}, received={}",
                             ipn.getOrderId(), expectedAmount, ipn.getAmount());
                     return ResponseEntity.badRequest().build();
                 }
             } catch (ArithmeticException ex) {
                 // order total có phần lẻ -> chuẩn hóa so sánh
                 if (BigDecimal.valueOf(ipn.getAmount())
                         .compareTo(order.getTotal().setScale(0, RoundingMode.HALF_UP)) != 0) {
                     log.warn("[MoMo IPN] Amount mismatch (fallback) orderId={}, expected={}, received={}",
                             order.getTotal(), ipn.getAmount());
                     return ResponseEntity.badRequest().build();
                 }
             }

             if (ipn.getResultCode() == 0) {
                 paymentService.completePayment(order.getId());
             } else {
                 salesOrderService.cancelOrder(order.getId());
                 paymentService.failedPayment(order.getId());
             }

            log.info("[MoMo IPN] OK - orderId={}, requestId={}, transId={}, resultCode={}, amount={}",
                    ipn.getOrderId(), ipn.getRequestId(), ipn.getTransId(), ipn.getResultCode(), ipn.getAmount());

            // 6) Trả về 204 No Content trong <= 15s
            return ResponseEntity.noContent().build();

        } catch (Exception e) {
            log.error("[MoMo IPN] Error: {}", e.getMessage(), e);
            // 500 để MoMo retry
            return ResponseEntity.status(500).build();
        } finally {
            log.debug("[MoMo IPN] handled in {} ms", System.currentTimeMillis() - start);
        }
    }

    // --- Chuẩn hóa FORM -> DTO (phòng khi MoMo gửi form-encoded) -------------
    private MomoIpnRequest fromForm(Map<String, String> f) {
        MomoIpnRequest ipn = new MomoIpnRequest();
        ipn.setOrderType(f.get("orderType"));
        ipn.setAmount(parseLong(f.get("amount")));
        ipn.setPartnerCode(f.get("partnerCode"));
        ipn.setOrderId(f.get("orderId"));
        ipn.setExtraData(f.getOrDefault("extraData", ""));
        ipn.setSignature(f.get("signature"));
        ipn.setTransId(parseLong(f.get("transId")));
        ipn.setResponseTime(parseLong(f.get("responseTime")));
        ipn.setResultCode(parseInt(f.get("resultCode")));
        ipn.setMessage(f.get("message"));
        ipn.setPayType(f.get("payType"));
        ipn.setRequestId(f.get("requestId"));
        ipn.setOrderInfo(f.get("orderInfo"));
        return ipn;
    }

    private Long parseLong(String v) { try { return v == null ? null : Long.valueOf(v); } catch (Exception e) { return null; } }
    private Integer parseInt(String v) { try { return v == null ? null : Integer.valueOf(v); } catch (Exception e) { return null; } }
}

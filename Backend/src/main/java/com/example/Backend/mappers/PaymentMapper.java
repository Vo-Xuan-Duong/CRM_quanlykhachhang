package com.example.Backend.mappers;

import com.example.Backend.dtos.momo.MomoResponse;
import com.example.Backend.dtos.payment.PaymentResponseDTO;
import com.example.Backend.models.Payment;
import org.springframework.stereotype.Service;

@Service
public class PaymentMapper {

    public PaymentResponseDTO convertToResponseDTO(Payment payment) {
        return PaymentResponseDTO.builder()
                .id(payment.getId())
                .orderId(payment.getOrder().getId())
                .method(payment.getMethod())
                .status(payment.getStatus())
                .amount(payment.getAmount())
                .urlQRMomo(payment.getUrlQRMomo())
                .paidAt(payment.getPaidAt())
                .customer(PaymentResponseDTO.CustomerInfo.builder()
                        .id(payment.getOrder().getCustomer().getId())
                        .fullName(payment.getOrder().getCustomer().getFullName())
                        .phone(payment.getOrder().getCustomer().getPhone())
                        .build())
                .createdBy(PaymentResponseDTO.UserInfo.builder()
                        .id(payment.getOrder().getUser().getId())
                        .fullName(payment.getOrder().getUser().getFullName())
                        .build())
                .build();
    }

    public PaymentResponseDTO convertPayment(Payment payment, MomoResponse  momoResponse) {
        return PaymentResponseDTO.builder()
                .id(payment.getId())
                .orderId(payment.getOrder().getId())
                .method(payment.getMethod())
                .status(payment.getStatus())
                .amount(payment.getAmount())
                .urlQRMomo(payment.getUrlQRMomo())
                .paidAt(payment.getPaidAt())
                .customer(PaymentResponseDTO.CustomerInfo.builder()
                        .id(payment.getOrder().getCustomer().getId())
                        .fullName(payment.getOrder().getCustomer().getFullName())
                        .phone(payment.getOrder().getCustomer().getPhone())
                        .build())
                .createdBy(PaymentResponseDTO.UserInfo.builder()
                        .id(payment.getOrder().getUser().getId())
                        .fullName(payment.getOrder().getUser().getFullName())
                        .build())
                .momo(momoResponse)
                .build();
    }
}

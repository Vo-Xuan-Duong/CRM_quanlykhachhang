package com.example.Backend.controllers;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.services.EmailService;
import com.example.Backend.services.MomoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/test")
@RequiredArgsConstructor
public class TestController {
    private final MomoService momoService;
    private final EmailService emailService;


    @GetMapping("/momo_test")
    public ResponseEntity<?>  getMomoTest(@RequestParam("orderId")String orderId, @RequestParam("amount")Long amount, @RequestParam("orderInfo")String orderInfo){
        try{
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Success")
                    .status(200)
                    .data(momoService.createQRMomo(orderId, amount, orderInfo))
                    .build();
            return ResponseEntity.ok(responseData);
        }catch(Exception e){
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Success")
                    .status(200)
                    .data(momoService.createQRMomo(orderId, amount, orderInfo))
                    .build();
            return ResponseEntity.ok(responseData);
        }
    }

    @GetMapping("/test-mail")
    public ResponseEntity<?> getSendEmail(@RequestParam("email")String email, @RequestParam("username")String username){
        try {
            emailService.sendOTPEmailAccountVerification(email, username, "123456", 15);
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Success")
                    .status(200)
                    .build();
            return ResponseEntity.ok(responseData);
        }catch (Exception e){
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Unsuccessful")
                    .build();
            return  ResponseEntity.ok(responseData);
        }
    }
}

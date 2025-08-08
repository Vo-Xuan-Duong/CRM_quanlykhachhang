package com.example.Backend.dtos.customer;

import com.example.Backend.models.Customer;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CustomerResponseDTO {
    private Long id;
    private String firstName;
    private String lastName;
    private String phoneNumber;
    private String email;
    private String address;
    private LocalDate dateOfBirth;
    private Customer.Gender gender;
    private Customer.CustomerStatus status;
    private String city;
    private String district;
    private String postalCode;
    private String notes;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Integer totalOrders;
    private String fullName;

    public String getFullName() {
        return firstName + " " + lastName;
    }
}

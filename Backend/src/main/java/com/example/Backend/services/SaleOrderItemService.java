package com.example.Backend.services;

import com.example.Backend.models.SalesOrderItem;
import com.example.Backend.repositorys.SalesOrderItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
@RequiredArgsConstructor
public class SaleOrderItemService {
    private final SalesOrderItemRepository salesOrderItemRepository;

    public List<SalesOrderItem> getOrderItems(String orderId) {
        List<SalesOrderItem> items = salesOrderItemRepository.findByOrder_Id(orderId);
        if (items == null || items.isEmpty()) {
            log.warn("No items found for order ID: {}", orderId);
            return new ArrayList<>();
        }
        return items;
    }

    public String getOrderInfo(String orderId) {
        List<SalesOrderItem> items = getOrderItems(orderId);
        return items.stream()
                .map(item -> item.getSku().getModel().getName())
                .collect(Collectors.joining(" + "));
    }
}

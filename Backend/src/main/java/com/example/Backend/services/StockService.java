package com.example.Backend.services;

import java.util.List;
import java.util.stream.Collectors;

import com.example.Backend.dtos.stock.StockItemRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.dtos.stock.StockItemResponse;
import com.example.Backend.exceptions.StockException;
import com.example.Backend.mappers.StockItemMapper;
import com.example.Backend.models.SKU;
import com.example.Backend.models.StockItem;
import com.example.Backend.models.User;
import com.example.Backend.repositorys.SKURepository;
import com.example.Backend.repositorys.SerialUnitRepository;
import com.example.Backend.repositorys.StockItemRepository;
import com.example.Backend.repositorys.UserRepository;

import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class StockService {

    private final StockItemRepository stockItemRepository;
    private final SKURepository skuRepository;
    private final UserRepository userRepository;
    private final SerialUnitRepository serialUnitRepository;
    private final StockItemMapper stockItemMapper;

    public StockItemResponse createStockItem(StockItemRequest stockItemRequest) {
        StockItem stockItem = StockItem.builder()
                .sku(findSkuById(stockItemRequest.getSkuId()))
                .quantity(stockItemRequest.getQuantity())
                .build();
        return stockItemMapper.toResponse(stockItemRepository.save(stockItem));
    }

    public StockItemResponse updateStockItem(long id, StockItemRequest stockItemRequest) {
        StockItem stockItem = stockItemRepository.findById(id).orElseThrow(() -> new StockException("Stock Item Not Found"));
        stockItem.setQuantity(stockItemRequest.getQuantity());
        return stockItemMapper.toResponse(stockItemRepository.save(stockItem));
    }

    public void  deleteStockItem(long id) {
        stockItemRepository.deleteById(id);
    }

    public void useStockItem(long id, Integer quantity) {
        StockItem stockItem = stockItemRepository.findById(id).orElseThrow(() -> new StockException("Stock Item Not Found"));
        if(stockItem.getQuantity() < quantity) {
            throw new StockException("Stock Item Quantity Not Enough");
        }
        stockItem.setQuantity(stockItem.getQuantity() - quantity);
        stockItemRepository.save(stockItem);
    }

    public StockItemResponse getStockBySkuId(Long skuId) {
        StockItem stockItem = stockItemRepository.findBySkuId(skuId)
                .orElseThrow(() -> new StockException("Stock item not found for SKU: " + skuId));
        return stockItemMapper.toResponse(stockItem);
    }

    public List<StockItemResponse> getAllStockItems() {
        return stockItemRepository.findAll().stream()
                .map(stockItemMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<StockItemResponse> getLowStockItems() {
        return stockItemRepository.findLowStockItems().stream()
                .map(stockItemMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<StockItemResponse> getOutOfStockItems() {
        return stockItemRepository.findOutOfStockItems().stream()
                .map(stockItemMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<StockItemResponse> getInStockItems() {
        return stockItemRepository.findInStockItems().stream()
                .map(stockItemMapper::toResponse)
                .collect(Collectors.toList());
    }

    public boolean checkStockAvailability(Long skuId, Integer requiredQuantity) {
        return  stockItemRepository.findBySkuId(skuId).orElseThrow(() -> new StockException("Stock Item Not Found")).getQuantity()  >= requiredQuantity;
    }

    public Integer getAvailable(Long skuId) {
        return stockItemRepository.countBySkuId(skuId);
    }

    public Long getTotalStockValue() {
        return stockItemRepository.findAll().stream()
                .mapToLong(stockItem -> {
                    if (stockItem.getSku().getCostPrice() != null) {
                        return stockItem.getQuantity() * stockItem.getSku().getCostPrice().longValue();
                    }
                    return 0L;
                })
                .sum();
    }

    public Long getTotalStockQuantity() {
        Long total = stockItemRepository.getTotalStockQuantity();
        return total != null ? total : 0L;
    }

    private SKU findSkuById(Long id) {
        return skuRepository.findById(id)
                .orElseThrow(() -> new StockException("SKU not found with id: " + id));
    }

    private User findUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new StockException("User not found with id: " + id));
    }
}

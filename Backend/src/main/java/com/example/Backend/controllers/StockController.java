package com.example.Backend.controllers;

import java.util.List;
import java.util.Map;

import org.jetbrains.annotations.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.stock.StockItemRequest;
import com.example.Backend.dtos.stock.StockItemResponse;
import com.example.Backend.services.StockService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/stock")
@RequiredArgsConstructor
@Validated
@Slf4j
@Tag(name = "Stock Management", description = "API quản lý kho hàng và tồn kho")
public class StockController {

    private final StockService stockService;

    @PostMapping
    @PreAuthorize("hasAuthority('STOCK_CREATE')")
    @Operation(summary = "Tạo item tồn kho", description = "Tạo một item tồn kho mới")
    public ResponseEntity<?> createStockItem(@Valid @RequestBody StockItemRequest stockItemRequest){
        try{
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Stock Item Created")
                    .status(HttpStatus.CREATED.value())
                    .data(stockService.createStockItem(stockItemRequest))
                    .build();
            return ResponseEntity.status(HttpStatus.CREATED).body(responseData);
        }catch(Exception ex){
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('STOCK_UPDATE')")
    @Operation(summary = "Cập nhật item tồn kho", description = "Cập nhật thông tin item tồn kho")
    public ResponseEntity<?> updateStockItem(@Valid @RequestBody StockItemRequest stockItemRequest,
                                             @PathVariable Long id){
        try{
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Stock Item Updated")
                    .status(HttpStatus.OK.value())
                    .data(stockService.updateStockItem(id, stockItemRequest))
                    .build();
            return ResponseEntity.status(HttpStatus.OK).body(responseData);
        }catch(Exception ex){
            return ResponseEntity.badRequest().body(ex.getMessage());
        }
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('STOCK_DELETE')")
    @Operation(summary = "Xóa item tồn kho", description = "Xóa item tồn kho khỏi hệ thống")
    public ResponseEntity<?> deleteStockItem(@PathVariable Long id){
        try{
            stockService.deleteStockItem(id);
            ResponseData<?> responseData = ResponseData.builder()
                    .message("Stock Item Deleted")
                    .status(HttpStatus.OK.value())
                    .build();
            return ResponseEntity.status(HttpStatus.OK).body(responseData);
        }catch(Exception ex){
            ResponseData<?> responseData = ResponseData.builder()
                    .message("không thể xóa Stock Item")
                    .status(HttpStatus.BAD_REQUEST.value())
                    .build();
            return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(responseData);
        }
    }

    @GetMapping("/sku/{skuId}")
    @PreAuthorize("hasAuthority('STOCK_VIEW')")
    @Operation(summary = "Lấy thông tin tồn kho theo SKU ID", description = "Lấy thông tin chi tiết về tồn kho của một SKU")
    public ResponseEntity<ResponseData<StockItemResponse>> getStockBySkuId(
            @Parameter(description = "SKU ID") @PathVariable Long skuId) {
        try {
            log.info("Getting stock for SKU ID: {}", skuId);
            StockItemResponse response = stockService.getStockBySkuId(skuId);
            return ResponseEntity.ok(ResponseData.<StockItemResponse>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy thông tin tồn kho thành công")
                    .data(response)
                    .build());
        } catch (Exception e) {
            log.error("Error getting stock for SKU ID {}: {}", skuId, e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<StockItemResponse>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy thông tin tồn kho: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/all")
    @PreAuthorize("hasAuthority('STOCK_VIEW')")
    @Operation(summary = "Lấy tất cả thông tin tồn kho", description = "Lấy danh sách tất cả các item trong kho")
    public ResponseEntity<ResponseData<List<StockItemResponse>>> getAllStockItems() {
        try {
            log.info("Getting all stock items");
            List<StockItemResponse> response = stockService.getAllStockItems();
            return ResponseEntity.ok(ResponseData.<List<StockItemResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy danh sách tồn kho thành công")
                    .data(response)
                    .build());
        } catch (Exception e) {
            log.error("Error getting all stock items: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<StockItemResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy danh sách tồn kho: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/low-stock")
    @PreAuthorize("hasAuthority('STOCK_VIEW')")
    @Operation(summary = "Lấy danh sách hàng sắp hết", description = "Lấy danh sách các item có tồn kho thấp")
    public ResponseEntity<ResponseData<List<StockItemResponse>>> getLowStockItems() {
        try {
            log.info("Getting low stock items");
            List<StockItemResponse> response = stockService.getLowStockItems();
            return ResponseEntity.ok(ResponseData.<List<StockItemResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy danh sách hàng sắp hết thành công")
                    .data(response)
                    .build());
        } catch (Exception e) {
            log.error("Error getting low stock items: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<StockItemResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy danh sách hàng sắp hết: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/out-of-stock")
    @PreAuthorize("hasAuthority('STOCK_VIEW')")
    @Operation(summary = "Lấy danh sách hàng hết hàng", description = "Lấy danh sách các item đã hết hàng")
    public ResponseEntity<ResponseData<List<StockItemResponse>>> getOutOfStockItems() {
        try {
            log.info("Getting out of stock items");
            List<StockItemResponse> response = stockService.getOutOfStockItems();
            return ResponseEntity.ok(ResponseData.<List<StockItemResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy danh sách hàng hết hàng thành công")
                    .data(response)
                    .build());
        } catch (Exception e) {
            log.error("Error getting out of stock items: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<StockItemResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy danh sách hàng hết hàng: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping
    @PreAuthorize("hasAuthority('STOCK_VIEW')")
    @Operation(summary = "Lấy danh sách tồn kho với phân trang", description = "Lấy danh sách tồn kho có phân trang và sắp xếp")
    public ResponseEntity<ResponseData<List<StockItemResponse>>> getStockItemsWithPagination(
            @Parameter(description = "Số trang (bắt đầu từ 0)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Kích thước trang") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Sắp xếp theo trường") @RequestParam(defaultValue = "id") String sortBy,
            @Parameter(description = "Hướng sắp xếp") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            log.info("Getting stock items with basic pagination simulation");

            // Use existing method as temporary solution until proper pagination is implemented
            List<StockItemResponse> allItems = stockService.getAllStockItems();

            // Basic manual pagination (temporary solution)
            int start = page * size;
            int end = Math.min(start + size, allItems.size());
            List<StockItemResponse> paginatedItems = start < allItems.size() ?
                allItems.subList(start, end) : List.of();

            return ResponseEntity.ok(ResponseData.<List<StockItemResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy danh sách tồn kho thành công (pagination cơ bản)")
                    .data(paginatedItems)
                    .build());
        } catch (Exception e) {
            log.error("Error getting stock items with pagination: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<StockItemResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy danh sách tồn kho: " + e.getMessage())
                            .build());
        }
    }

    // ==================== STOCK STATISTICS ====================

    @GetMapping("/statistics")
    @PreAuthorize("hasAuthority('REPORT_STOCK')")
    @Operation(summary = "Lấy thống kê tồn kho", description = "Lấy các số liệu thống kê về tồn kho")
    public ResponseEntity<ResponseData<Object>> getStockStatistics() {
        try {
            log.info("Getting stock statistics");

            var statistics = getStringIntegerMap(stockService);

            return ResponseEntity.ok(ResponseData.<Object>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy thống kê tồn kho thành công")
                    .data(statistics)
                    .build());
        } catch (Exception e) {
            log.error("Error getting stock statistics: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Object>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy thống kê tồn kho: " + e.getMessage())
                            .build());
        }
    }

    @NotNull
    private static Map<String, Integer> getStringIntegerMap(StockService stockService) {
        List<StockItemResponse> allItems = stockService.getAllStockItems();
        List<StockItemResponse> lowStock = stockService.getLowStockItems();
        List<StockItemResponse> outOfStock = stockService.getOutOfStockItems();

        var statistics = Map.of(
            "totalItems", allItems.size(),
            "lowStockItems", lowStock.size(),
            "outOfStockItems", outOfStock.size(),
            "inStockItems", allItems.size() - outOfStock.size()
        );
        return statistics;
    }
}

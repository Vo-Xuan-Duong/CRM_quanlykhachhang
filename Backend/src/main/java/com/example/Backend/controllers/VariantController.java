package com.example.Backend.controllers;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.Backend.dtos.ResponseData;
import com.example.Backend.dtos.product.SKURequest;
import com.example.Backend.dtos.product.SKUResponse;
import com.example.Backend.services.SKUService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/api/variant")
@RequiredArgsConstructor
@Validated
@Slf4j
@Tag(name = "Variant Management", description = "API quản lý biến thể sản phẩm")
public class VariantController {

    private final SKUService skuService;

    @PostMapping
    @Operation(summary = "Tạo variant mới", description = "Tạo một variant sản phẩm mới trong hệ thống")
    @PreAuthorize("hasAuthority('VARIANT_CREATE')")
    public ResponseEntity<ResponseData<SKUResponse>> createSKU(@Valid @RequestBody SKURequest sku) {
        try {
            log.info("Tạo SKU mới: {}", sku.getCode());
            SKUResponse createdSKU = skuService.createSKU(sku);
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body(ResponseData.<SKUResponse>builder()
                            .status(HttpStatus.CREATED.value())
                            .message("Tạo SKU thành công")
                            .data(createdSKU)
                            .build());
        } catch (Exception e) {
            log.error("Lỗi tạo SKU: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<SKUResponse>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi tạo SKU: " + e.getMessage())
                            .build());
        }
    }

    @PutMapping("/{id}")
    @Operation(summary = "Cập nhật SKU", description = "Cập nhật thông tin SKU theo ID")
    @PreAuthorize("hasAuthority('VARIANT_UPDATE')")
    public ResponseEntity<ResponseData<SKUResponse>> updateSKU(
            @Parameter(description = "ID của SKU") @PathVariable @Min(1) Long id,
            @Valid @RequestBody SKURequest sku) {
        try {
            log.info("Cập nhật SKU ID: {}", id);
            SKUResponse updatedSKU = skuService.updateSKU(id, sku);
            return ResponseEntity.ok(ResponseData.<SKUResponse>builder()
                    .status(HttpStatus.OK.value())
                    .message("Cập nhật SKU thành công")
                    .data(updatedSKU)
                    .build());
        } catch (Exception e) {
            log.error("Lỗi cập nhật SKU ID {}: {}", id, e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<SKUResponse>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi cập nhật SKU: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/{id}")
    @Operation(summary = "Lấy thông tin SKU theo ID", description = "Lấy chi tiết thông tin một SKU")
    @PreAuthorize("hasAuthority('VARIANT_VIEW')")
    public ResponseEntity<ResponseData<SKUResponse>> getSKUById(
            @Parameter(description = "ID của SKU") @PathVariable @Min(1) Long id) {
        try {
            SKUResponse sku = skuService.getSKUById(id);
            return ResponseEntity.ok(ResponseData.<SKUResponse>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy thông tin SKU thành công")
                    .data(sku)
                    .build());
        } catch (Exception e) {
            log.error("Không tìm thấy SKU ID: {}", id);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ResponseData.<SKUResponse>builder()
                            .status(HttpStatus.NOT_FOUND.value())
                            .message("Không tìm thấy SKU: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping
    @Operation(summary = "Lấy danh sách SKU", description = "Lấy danh sách tất cả SKU với phân trang")
    @PreAuthorize("hasAuthority('VARIANT_VIEW')")
    public ResponseEntity<ResponseData<Page<SKUResponse>>> getAllSKUs(
            @Parameter(description = "Số trang (bắt đầu từ 0)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Kích thước trang") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sắp xếp theo trường") @RequestParam(defaultValue = "code") String sortBy,
            @Parameter(description = "Hướng sắp xếp") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);

            Page<SKUResponse> skus = skuService.getAllSKUs(pageable);
            return ResponseEntity.ok(ResponseData.<Page<SKUResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy danh sách SKU thành công")
                    .data(skus)
                    .build());
        } catch (Exception e) {
            log.error("Lỗi lấy danh sách SKU: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Page<SKUResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy danh sách SKU: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/product-model/{productModelId}")
    @Operation(summary = "Lấy SKU theo mẫu sản phẩm", description = "Lấy danh sách SKU của một mẫu sản phẩm")
    @PreAuthorize("hasAuthority('VARIANT_VIEW')")
    public ResponseEntity<ResponseData<List<SKUResponse>>> getSKUsByProductModel(
            @Parameter(description = "ID mẫu sản phẩm") @PathVariable Long productModelId) {
        try {
            List<SKUResponse> response = skuService.getSKUsByProductModel(productModelId);
            return ResponseEntity.ok(ResponseData.<List<SKUResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy SKU theo mẫu sản phẩm thành công")
                    .data(response)
                    .build());
        } catch (Exception e) {
            log.error("Lỗi lấy SKU theo mẫu sản phẩm: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<SKUResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy SKU theo mẫu sản phẩm: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/barcode/{barcode}")
    @Operation(summary = "Lấy SKU theo mã barcode", description = "Lấy thông tin SKU theo mã barcode")
    @PreAuthorize("hasAuthority('VARIANT_VIEW')")
    public ResponseEntity<ResponseData<SKUResponse>> getSKUByBarcode(
            @Parameter(description = "Mã barcode của SKU") @PathVariable String barcode) {
        try {
            SKUResponse sku = skuService.getSKUByBarcode(barcode);
            return ResponseEntity.ok(ResponseData.<SKUResponse>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy SKU theo mã barcode thành công")
                    .data(sku)
                    .build());
        } catch (Exception e) {
            log.error("Không tìm thấy SKU với barcode: {}", barcode);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ResponseData.<SKUResponse>builder()
                            .status(HttpStatus.NOT_FOUND.value())
                            .message("Không tìm thấy SKU với barcode: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/IMEI/{IMEI}")
    @Operation(summary = "Lấy SKU theo mã IMEI", description = "Lấy thông tin biến thể theo mã IMEI")
    @PreAuthorize("hasAuthority('VARIANT_VIEW')")
    public ResponseEntity<ResponseData<SKUResponse>> getSKUByIMEI(
            @Parameter(description = "Mã IMEI của SKU") @PathVariable String IMEI) {
        try {
            SKUResponse sku = skuService.getSKUByIMEI(IMEI);
            return ResponseEntity.ok(ResponseData.<SKUResponse>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy SKU theo mã barcode thành công")
                    .data(sku)
                    .build());
        } catch (Exception e) {
            log.error("Không tìm thấy SKU với IMEI: {}", IMEI);
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(ResponseData.<SKUResponse>builder()
                            .status(HttpStatus.NOT_FOUND.value())
                            .message("Không tìm thấy SKU với IMEI: " + e.getMessage())
                            .build());
        }
    }

    // ==================== ACTIVATE, DEACTIVATE APIs ====================

    @PutMapping("/{id}/activate")
    @Operation(summary = "Kích hoạt SKU", description = "Kích hoạt SKU đã bị vô hiệu hóa")
    @PreAuthorize("hasAuthority('VARIANT_ACTIVATE')")
    public ResponseEntity<ResponseData<Void>> activateSKU(
            @Parameter(description = "ID của SKU") @PathVariable @Min(1) Long id) {
        try {
            log.info("Kích hoạt SKU ID: {}", id);
            skuService.activateSKU(id);
            return ResponseEntity.ok(ResponseData.<Void>builder()
                    .status(HttpStatus.OK.value())
                    .message("Kích hoạt SKU thành công")
                    .build());
        } catch (Exception e) {
            log.error("Lỗi kích hoạt SKU ID {}: {}", id, e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Void>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi kích hoạt SKU: " + e.getMessage())
                            .build());
        }
    }

    @PutMapping("/{id}/deactivate")
    @Operation(summary = "Vô hiệu hóa SKU", description = "Vô hiệu hóa SKU (soft delete)")
    @PreAuthorize("hasAuthority('VARIANT_DEACTIVATE')")
    public ResponseEntity<ResponseData<Void>> deactivateSKU(
            @Parameter(description = "ID của SKU") @PathVariable @Min(1) Long id) {
        try {
            log.info("Vô hiệu hóa SKU ID: {}", id);
            skuService.deactivateSKU(id);
            return ResponseEntity.ok(ResponseData.<Void>builder()
                    .status(HttpStatus.OK.value())
                    .message("Vô hiệu hóa SKU thành công")
                    .build());
        } catch (Exception e) {
            log.error("Lỗi vô hiệu hóa SKU ID {}: {}", id, e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Void>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi vô hiệu hóa SKU: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/search")
    @Operation(summary = "Tìm kiếm SKU", description = "Tìm kiếm SKU theo từ khóa với phân trang")
    @PreAuthorize("hasAuthority('VARIANT_VIEW')")
    public ResponseEntity<ResponseData<Page<SKUResponse>>> searchSKUs(
            @Parameter(description = "Từ khóa tìm kiếm") @RequestParam String keyword,
            @Parameter(description = "Số trang (bắt đầu từ 0)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Kích thước trang") @RequestParam(defaultValue = "10") int size,
            @Parameter(description = "Sắp xếp theo trường") @RequestParam(defaultValue = "code") String sortBy,
            @Parameter(description = "Hướng sắp xếp") @RequestParam(defaultValue = "asc") String sortDir) {
        try {
            Sort sort = sortDir.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
            Pageable pageable = PageRequest.of(page, size, sort);

            Page<SKUResponse> skus = skuService.searchSKUs(keyword, pageable);
            return ResponseEntity.ok(ResponseData.<Page<SKUResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Tìm kiếm SKU thành công")
                    .data(skus)
                    .build());
        } catch (Exception e) {
            log.error("Lỗi tìm kiếm SKU: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<Page<SKUResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi tìm kiếm SKU: " + e.getMessage())
                            .build());
        }
    }

    @GetMapping("/brand/{brandId}")
    @Operation(summary = "Lấy SKU theo thương hiệu", description = "Lấy danh sách SKU theo thương hiệu")
    @PreAuthorize("hasAuthority('VARIANT_VIEW')")
    public ResponseEntity<ResponseData<List<SKUResponse>>> getSKUsByBrand(
            @Parameter(description = "ID thương hiệu") @PathVariable Long brandId) {
        try {
            List<SKUResponse> response = skuService.getSKUsByBrand(brandId);
            return ResponseEntity.ok(ResponseData.<List<SKUResponse>>builder()
                    .status(HttpStatus.OK.value())
                    .message("Lấy SKU theo thương hiệu thành công")
                    .data(response)
                    .build());
        } catch (Exception e) {
            log.error("Lỗi lấy SKU theo thương hiệu: {}", e.getMessage());
            return ResponseEntity.badRequest()
                    .body(ResponseData.<List<SKUResponse>>builder()
                            .status(HttpStatus.BAD_REQUEST.value())
                            .message("Lỗi lấy SKU theo thương hiệu: " + e.getMessage())
                            .build());
        }
    }
}

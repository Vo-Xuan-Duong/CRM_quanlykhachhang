package com.example.Backend.controllers;

import java.math.BigDecimal;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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
import com.example.Backend.dtos.product.ProductCreateDTO;
import com.example.Backend.dtos.product.ProductResponseDTO;
import com.example.Backend.models.Product;
import com.example.Backend.services.ProductService;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@RestController
@RequestMapping("/products")
@RequiredArgsConstructor
@Slf4j
@Tag(name = "Product Management", description = "APIs for managing mobile products in store")
public class ProductController {

    private final ProductService productService;

    @PostMapping
    @Operation(summary = "Create new product", description = "Add a new mobile product to inventory")
    @PreAuthorize("hasAuthority('PRODUCT_CREATE')")
    public ResponseEntity<ResponseData<ProductResponseDTO>> createProduct(
            @Valid @RequestBody ProductCreateDTO createDTO) {
        log.info("Creating new product with SKU: {}", createDTO.getSku());

        ProductResponseDTO product = productService.createProduct(createDTO);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ResponseData.<ProductResponseDTO>builder()
                        .status(HttpStatus.CREATED.value())
                        .message("Product created successfully")
                        .data(product)
                        .build());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get product by ID", description = "Retrieve product information by ID")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<ProductResponseDTO>> getProductById(
            @Parameter(description = "Product ID") @PathVariable Long id) {
        log.info("Getting product with ID: {}", id);

        ProductResponseDTO product = productService.getProductById(id);

        return ResponseEntity.ok(ResponseData.<ProductResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Product retrieved successfully")
                .data(product)
                .build());
    }

    @GetMapping("/sku/{sku}")
    @Operation(summary = "Get product by SKU", description = "Retrieve product information by SKU")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<ProductResponseDTO>> getProductBySku(
            @Parameter(description = "Product SKU") @PathVariable String sku) {
        log.info("Getting product with SKU: {}", sku);

        ProductResponseDTO product = productService.getProductBySku(sku);

        return ResponseEntity.ok(ResponseData.<ProductResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Product retrieved successfully")
                .data(product)
                .build());
    }

    @GetMapping("/imei/{imei}")
    @Operation(summary = "Get product by IMEI", description = "Retrieve product information by IMEI")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<ProductResponseDTO>> getProductByImei(
            @Parameter(description = "Product IMEI") @PathVariable String imei) {
        log.info("Getting product with IMEI: {}", imei);

        ProductResponseDTO product = productService.getProductByImei(imei);

        return ResponseEntity.ok(ResponseData.<ProductResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Product retrieved successfully")
                .data(product)
                .build());
    }

    @GetMapping("/with-imei")
    @Operation(summary = "Get products with IMEI", description = "Get all products that have IMEI")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<List<ProductResponseDTO>>> getProductsWithImei() {
        log.info("Getting products with IMEI");

        List<ProductResponseDTO> products = productService.getProductsWithImei();

        return ResponseEntity.ok(ResponseData.<List<ProductResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Products with IMEI retrieved successfully")
                .data(products)
                .build());
    }

    @GetMapping("/without-imei")
    @Operation(summary = "Get products without IMEI", description = "Get all products that don't have IMEI")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<List<ProductResponseDTO>>> getProductsWithoutImei() {
        log.info("Getting products without IMEI");

        List<ProductResponseDTO> products = productService.getProductsWithoutImei();

        return ResponseEntity.ok(ResponseData.<List<ProductResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Products without IMEI retrieved successfully")
                .data(products)
                .build());
    }

    @GetMapping("/search")
    @Operation(summary = "Search products", description = "Search products by keyword")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<Page<ProductResponseDTO>>> searchProducts(
            @Parameter(description = "Search keyword") @RequestParam(required = false) String keyword,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size,
            @Parameter(description = "Sort field") @RequestParam(defaultValue = "createdAt") String sortBy,
            @Parameter(description = "Sort direction") @RequestParam(defaultValue = "desc") String sortDir) {

        Sort sort = sortDir.equalsIgnoreCase("desc") ?
                Sort.by(sortBy).descending() : Sort.by(sortBy).ascending();
        Pageable pageable = PageRequest.of(page, size, sort);

        Page<ProductResponseDTO> products = productService.searchProducts(keyword, pageable);

        return ResponseEntity.ok(ResponseData.<Page<ProductResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Products retrieved successfully")
                .data(products)
                .build());
    }

    @GetMapping("/category/{category}")
    @Operation(summary = "Get products by category", description = "Retrieve products by category")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<Page<ProductResponseDTO>>> getProductsByCategory(
            @Parameter(description = "Product category") @PathVariable Product.ProductCategory category,
            @Parameter(description = "Page number (0-based)") @RequestParam(defaultValue = "0") int page,
            @Parameter(description = "Page size") @RequestParam(defaultValue = "20") int size) {

        Pageable pageable = PageRequest.of(page, size, Sort.by("name").ascending());
        Page<ProductResponseDTO> products = productService.getProductsByCategory(category, pageable);

        return ResponseEntity.ok(ResponseData.<Page<ProductResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Products retrieved successfully")
                .data(products)
                .build());
    }

    @GetMapping("/low-stock")
    @Operation(summary = "Get low stock products", description = "Get products with low stock levels")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<List<ProductResponseDTO>>> getLowStockProducts() {
        log.info("Getting low stock products");

        List<ProductResponseDTO> products = productService.getLowStockProducts();

        return ResponseEntity.ok(ResponseData.<List<ProductResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Low stock products retrieved successfully")
                .data(products)
                .build());
    }

    @GetMapping("/out-of-stock")
    @Operation(summary = "Get out of stock products", description = "Get products that are out of stock")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<List<ProductResponseDTO>>> getOutOfStockProducts() {
        log.info("Getting out of stock products");

        List<ProductResponseDTO> products = productService.getOutOfStockProducts();

        return ResponseEntity.ok(ResponseData.<List<ProductResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Out of stock products retrieved successfully")
                .data(products)
                .build());
    }

    @GetMapping("/price-range")
    @Operation(summary = "Get products by price range", description = "Get products within price range")
    @PreAuthorize("hasAuthority('PRODUCT_READ')")
    public ResponseEntity<ResponseData<List<ProductResponseDTO>>> getProductsByPriceRange(
            @Parameter(description = "Minimum price") @RequestParam BigDecimal minPrice,
            @Parameter(description = "Maximum price") @RequestParam BigDecimal maxPrice) {

        List<ProductResponseDTO> products = productService.getProductsByPriceRange(minPrice, maxPrice);

        return ResponseEntity.ok(ResponseData.<List<ProductResponseDTO>>builder()
                .status(HttpStatus.OK.value())
                .message("Products in price range retrieved successfully")
                .data(products)
                .build());
    }

    @PutMapping("/{id}/stock")
    @Operation(summary = "Update product stock", description = "Update stock quantity for a product")
    @PreAuthorize("hasAuthority('PRODUCT_UPDATE')")
    public ResponseEntity<ResponseData<ProductResponseDTO>> updateStock(
            @Parameter(description = "Product ID") @PathVariable Long id,
            @Parameter(description = "New stock quantity") @RequestParam Integer quantity) {
        log.info("Updating stock for product ID: {} to quantity: {}", id, quantity);

        ProductResponseDTO product = productService.updateStock(id, quantity);

        return ResponseEntity.ok(ResponseData.<ProductResponseDTO>builder()
                .status(HttpStatus.OK.value())
                .message("Product stock updated successfully")
                .data(product)
                .build());
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete product", description = "Mark product as discontinued")
    @PreAuthorize("hasAuthority('PRODUCT_DELETE')")
    public ResponseEntity<ResponseData<Void>> deleteProduct(
            @Parameter(description = "Product ID") @PathVariable Long id) {
        log.info("Deleting product with ID: {}", id);

        productService.deleteProduct(id);

        return ResponseEntity.ok(ResponseData.<Void>builder()
                .status(HttpStatus.OK.value())
                .message("Product marked as discontinued successfully")
                .build());
    }
}

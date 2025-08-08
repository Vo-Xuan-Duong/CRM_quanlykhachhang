package com.example.Backend.services;

import java.math.BigDecimal;
import java.util.List;
import java.util.concurrent.TimeUnit;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.dtos.product.ProductCreateDTO;
import com.example.Backend.dtos.product.ProductResponseDTO;
import com.example.Backend.exceptions.UserException;
import com.example.Backend.models.Product;
import com.example.Backend.repositorys.ProductRepository;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional
public class ProductService {

    private final ProductRepository productRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private static final String PRODUCT_CACHE_PREFIX = "product:";
    private static final long CACHE_TTL = 2; // 2 hours

    public ProductResponseDTO createProduct(ProductCreateDTO createDTO) {
        log.info("Creating new product with SKU: {}", createDTO.getSku());

        // Validate SKU uniqueness
        if (productRepository.existsBySku(createDTO.getSku())) {
            throw new UserException("SKU already exists: " + createDTO.getSku());
        }

        // Validate IMEI if provided
        if (createDTO.getImei() != null && !createDTO.getImei().isEmpty()) {
            if (productRepository.existsByImei(createDTO.getImei())) {
                throw new UserException("IMEI already exists: " + createDTO.getImei());
            }
        }

        Product product = Product.builder()
                // Thông tin cơ bản
                .name(createDTO.getName())
                .sku(createDTO.getSku())
                .description(createDTO.getDescription())
                .brand(createDTO.getBrand())
                .model(createDTO.getModel())
                // Thông tin giá cả
                .price(createDTO.getPrice())
                .cost(createDTO.getCost())
                .originalPrice(createDTO.getOriginalPrice())
                .discountPercent(createDTO.getDiscountPercent())
                // Thông tin kho hàng
                .stockQuantity(createDTO.getStockQuantity())
                .minStockLevel(createDTO.getMinStockLevel())
                .category(createDTO.getCategory())
                // Thông tin kỹ thuật cơ bản
                .color(createDTO.getColor())
                .storage(createDTO.getStorage())
                .operatingSystem(createDTO.getOperatingSystem())
                .screenSize(createDTO.getScreenSize())
                .camera(createDTO.getCamera())
                .frontCamera(createDTO.getFrontCamera())
                .backCamera(createDTO.getBackCamera())
                .battery(createDTO.getBattery())
                .warranty(createDTO.getWarranty())
                // IMEI cho điện thoại
                .imei(createDTO.getImei())
                // Thông tin kỹ thuật chi tiết
                .chip(createDTO.getChip())
                .ram(createDTO.getRam())
                .screenType(createDTO.getScreenType())
                .batteryCapacity(createDTO.getBatteryCapacity())
                .chargingSpeed(createDTO.getChargingSpeed())
                // Thông tin bán hàng và đánh giá
                .soldCount(createDTO.getSoldCount())
                .rating(createDTO.getRating())
                .voteText(createDTO.getVoteText())
                .title10(createDTO.getTitle10())
                // Thông tin bổ sung từ CSV
                .utility(createDTO.getUtility())
                .utility5(createDTO.getUtility5())
                .utility6(createDTO.getUtility6())
                .utility7(createDTO.getUtility7())
                .utility8(createDTO.getUtility8())
                .utility9(createDTO.getUtility9())
                // Thông tin hình ảnh và URL
                .imageUrl(createDTO.getImageUrl())
                .productUrl(createDTO.getProductUrl())
                .status(Product.ProductStatus.ACTIVE)
                .build();

        Product savedProduct = productRepository.save(product);

        // Cache the product
        cacheProduct(savedProduct);

        log.info("Product created successfully with ID: {}", savedProduct.getId());
        return convertToResponseDTO(savedProduct);
    }

    @Transactional(readOnly = true)
    public ProductResponseDTO getProductById(Long id) {
        // Try to get from cache first
        ProductResponseDTO cachedProduct = getCachedProduct(id);
        if (cachedProduct != null) {
            return cachedProduct;
        }

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new UserException("Product not found with ID: " + id));

        ProductResponseDTO responseDTO = convertToResponseDTO(product);

        // Cache the result
        cacheProductResponse(id, responseDTO);

        return responseDTO;
    }

    @Transactional(readOnly = true)
    public ProductResponseDTO getProductBySku(String sku) {
        Product product = productRepository.findBySku(sku)
                .orElseThrow(() -> new UserException("Product not found with SKU: " + sku));

        return convertToResponseDTO(product);
    }

    @Transactional(readOnly = true)
    public ProductResponseDTO getProductByImei(String imei) {
        Product product = productRepository.findByImei(imei)
                .orElseThrow(() -> new UserException("Product not found with IMEI: " + imei));

        return convertToResponseDTO(product);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getProductsWithImei() {
        List<Product> products = productRepository.findProductsWithIMEI();
        return products.stream().map(this::convertToResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getProductsWithoutImei() {
        List<Product> products = productRepository.findProductsWithoutIMEI();
        return products.stream().map(this::convertToResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> searchProducts(String keyword, Pageable pageable) {
        Page<Product> products = productRepository.searchProducts(keyword, pageable);
        return products.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public Page<ProductResponseDTO> getProductsByCategory(Product.ProductCategory category, Pageable pageable) {
        Page<Product> products = productRepository.findByCategory(category, pageable);
        return products.map(this::convertToResponseDTO);
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getLowStockProducts() {
        List<Product> products = productRepository.findLowStockProducts();
        return products.stream().map(this::convertToResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getOutOfStockProducts() {
        List<Product> products = productRepository.findOutOfStockProducts();
        return products.stream().map(this::convertToResponseDTO).toList();
    }

    @Transactional(readOnly = true)
    public List<ProductResponseDTO> getProductsByPriceRange(BigDecimal minPrice, BigDecimal maxPrice) {
        List<Product> products = productRepository.findByPriceBetween(minPrice, maxPrice);
        return products.stream().map(this::convertToResponseDTO).toList();
    }

    public ProductResponseDTO updateStock(Long id, Integer quantity) {
        log.info("Updating stock for product ID: {} with quantity: {}", id, quantity);

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new UserException("Product not found with ID: " + id));

        product.setStockQuantity(quantity);

        // Update status based on stock
        if (quantity == 0) {
            product.setStatus(Product.ProductStatus.OUT_OF_STOCK);
        } else if (product.getStatus() == Product.ProductStatus.OUT_OF_STOCK) {
            product.setStatus(Product.ProductStatus.ACTIVE);
        }

        Product updatedProduct = productRepository.save(product);

        // Update cache
        cacheProduct(updatedProduct);

        log.info("Stock updated successfully for product ID: {}", id);
        return convertToResponseDTO(updatedProduct);
    }

    public void deleteProduct(Long id) {
        log.info("Deleting product with ID: {}", id);

        Product product = productRepository.findById(id)
                .orElseThrow(() -> new UserException("Product not found with ID: " + id));

        // Soft delete - mark as discontinued
        product.setStatus(Product.ProductStatus.DISCONTINUED);
        productRepository.save(product);

        // Remove from cache
        removeCachedProduct(id);

        log.info("Product marked as discontinued with ID: {}", id);
    }

    private ProductResponseDTO convertToResponseDTO(Product product) {
        return ProductResponseDTO.builder()
                // Thông tin cơ bản
                .id(product.getId())
                .name(product.getName())
                .sku(product.getSku())
                .description(product.getDescription())
                .brand(product.getBrand())
                .model(product.getModel())
                // Thông tin giá cả
                .price(product.getPrice())
                .cost(product.getCost())
                .originalPrice(product.getOriginalPrice())
                .discountPercent(product.getDiscountPercent())
                // Thông tin kho hàng
                .stockQuantity(product.getStockQuantity())
                .minStockLevel(product.getMinStockLevel())
                .status(product.getStatus())
                .category(product.getCategory())
                // Thông tin kỹ thuật cơ bản
                .color(product.getColor())
                .storage(product.getStorage())
                .operatingSystem(product.getOperatingSystem())
                .screenSize(product.getScreenSize())
                .camera(product.getCamera())
                .frontCamera(product.getFrontCamera())
                .backCamera(product.getBackCamera())
                .battery(product.getBattery())
                .warranty(product.getWarranty())
                // IMEI cho điện thoại
                .imei(product.getImei())
                // Thông tin kỹ thuật chi tiết
                .chip(product.getChip())
                .ram(product.getRam())
                .screenType(product.getScreenType())
                .batteryCapacity(product.getBatteryCapacity())
                .chargingSpeed(product.getChargingSpeed())
                // Thông tin bán hàng và đánh giá
                .soldCount(product.getSoldCount())
                .rating(product.getRating())
                .voteText(product.getVoteText())
                .title10(product.getTitle10())
                // Thông tin bổ sung từ CSV
                .utility(product.getUtility())
                .utility5(product.getUtility5())
                .utility6(product.getUtility6())
                .utility7(product.getUtility7())
                .utility8(product.getUtility8())
                .utility9(product.getUtility9())
                // Thông tin hình ảnh và URL
                .imageUrl(product.getImageUrl())
                .productUrl(product.getProductUrl())
                // Timestamps
                .createdAt(product.getCreatedAt())
                .updatedAt(product.getUpdatedAt())
                .build();
    }

    private void cacheProduct(Product product) {
        String key = PRODUCT_CACHE_PREFIX + product.getId();
        redisTemplate.opsForValue().set(key, convertToResponseDTO(product), CACHE_TTL, TimeUnit.HOURS);
    }

    private void cacheProductResponse(Long id, ProductResponseDTO responseDTO) {
        String key = PRODUCT_CACHE_PREFIX + id;
        redisTemplate.opsForValue().set(key, responseDTO, CACHE_TTL, TimeUnit.HOURS);
    }

    private ProductResponseDTO getCachedProduct(Long id) {
        String key = PRODUCT_CACHE_PREFIX + id;
        return (ProductResponseDTO) redisTemplate.opsForValue().get(key);
    }

    private void removeCachedProduct(Long id) {
        String key = PRODUCT_CACHE_PREFIX + id;
        redisTemplate.delete(key);
    }
}

package com.example.Backend.repositorys;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.Backend.dtos.report.ProductReportDto;
import com.example.Backend.dtos.report.TopProductDto;
import com.example.Backend.models.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySku(String sku);

    boolean existsBySku(String sku);

    // Tìm sản phẩm theo IMEI
    Optional<Product> findByImei(String imei);

    // Kiểm tra IMEI đã tồn tại chưa
    boolean existsByImei(String imei);

    // Tìm sản phẩm theo danh mục
    List<Product> findByCategory(Product.ProductCategory category);

    // Tìm sản phẩm theo trạng thái
    List<Product> findByStatus(Product.ProductStatus status);

    // Tìm sản phẩm theo thương hiệu
    List<Product> findByBrand(String brand);

    // Tìm sản phẩm theo IMEI (tìm kiếm mờ)
    List<Product> findByImeiContaining(String imei);

    // Tìm sản phẩm theo serial number (nếu có)
    List<Product> findBySerialNumberContaining(String serialNumber);

    @Query("SELECT p FROM Product p WHERE " +
           "(:keyword IS NULL OR :keyword = '' OR " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.brand) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "LOWER(p.model) LIKE LOWER(CONCAT('%', :keyword, '%')) OR " +
           "p.sku LIKE CONCAT('%', :keyword, '%') OR " +
           "p.imei LIKE CONCAT('%', :keyword, '%'))")
    Page<Product> searchProducts(@Param("keyword") String keyword, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.category = :category")
    Page<Product> findByCategory(@Param("category") Product.ProductCategory category, Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.price BETWEEN :minPrice AND :maxPrice")
    List<Product> findByPriceBetween(@Param("minPrice") BigDecimal minPrice,
                                   @Param("maxPrice") BigDecimal maxPrice);

    @Query("SELECT p FROM Product p WHERE p.stockQuantity <= p.minStockLevel")
    List<Product> findLowStockProducts();

    @Query("SELECT p FROM Product p WHERE p.stockQuantity = 0")
    List<Product> findOutOfStockProducts();

    @Query("SELECT COUNT(p) FROM Product p WHERE p.status = :status")
    Long countByStatus(@Param("status") Product.ProductStatus status);

    @Query("SELECT COUNT(p) FROM Product p WHERE p.category = :category")
    Long countByCategory(@Param("category") Product.ProductCategory category);

    @Query("SELECT p FROM Product p WHERE p.brand = :brand AND p.status = :status")
    List<Product> findByBrandAndStatus(@Param("brand") String brand,
                                     @Param("status") Product.ProductStatus status);

    // Tìm sản phẩm có IMEI
    @Query("SELECT p FROM Product p WHERE p.imei IS NOT NULL AND p.imei != ''")
    List<Product> findProductsWithIMEI();

    // Tìm sản phẩm không có IMEI
    @Query("SELECT p FROM Product p WHERE p.imei IS NULL OR p.imei = ''")
    List<Product> findProductsWithoutIMEI();

    // Statistics queries for reports
    @Query("SELECT COUNT(p) FROM Product p WHERE p.stockQuantity <= p.minStockLevel")
    Long countLowStockProducts();

    // Đếm sản phẩm có IMEI
    @Query("SELECT COUNT(p) FROM Product p WHERE p.imei IS NOT NULL AND p.imei != ''")
    Long countProductsWithIMEI();

    // Product report query
    @Query(value = """
        SELECT 
            p.id as productId,
            p.name as productName,
            p.sku as sku,
            p.brand as brand,
            p.category as category,
            p.stock_quantity as currentStock,
            COALESCE(SUM(oi.quantity), 0) as soldQuantity,
            COALESCE(SUM(oi.quantity * oi.unit_price), 0) as revenue,
            CASE 
                WHEN p.cost > 0 THEN ROUND(((p.price - p.cost) / p.cost) * 100, 2)
                ELSE 0 
            END as profitMargin,
            p.min_stock_level as reorderLevel,
            CASE 
                WHEN p.stock_quantity <= 0 THEN 'OUT_OF_STOCK'
                WHEN p.stock_quantity <= p.min_stock_level THEN 'LOW_STOCK'
                ELSE 'IN_STOCK'
            END as stockStatus
        FROM products p
        LEFT JOIN order_items oi ON p.id = oi.product_id
        LEFT JOIN orders o ON oi.order_id = o.id AND o.status = 'DELIVERED'
        WHERE (:category IS NULL OR :category = '' OR p.category = :category)
        GROUP BY p.id, p.name, p.sku, p.brand, p.category, p.stock_quantity, p.cost, p.price, p.min_stock_level
        ORDER BY 
            CASE WHEN :sortBy = 'revenue' AND :sortDirection = 'DESC' THEN COALESCE(SUM(oi.quantity * oi.unit_price), 0) END DESC,
            CASE WHEN :sortBy = 'revenue' AND :sortDirection = 'ASC' THEN COALESCE(SUM(oi.quantity * oi.unit_price), 0) END ASC,
            CASE WHEN :sortBy = 'soldQuantity' AND :sortDirection = 'DESC' THEN COALESCE(SUM(oi.quantity), 0) END DESC,
            CASE WHEN :sortBy = 'soldQuantity' AND :sortDirection = 'ASC' THEN COALESCE(SUM(oi.quantity), 0) END ASC,
            CASE WHEN :sortBy = 'currentStock' AND :sortDirection = 'DESC' THEN p.stock_quantity END DESC,
            CASE WHEN :sortBy = 'currentStock' AND :sortDirection = 'ASC' THEN p.stock_quantity END ASC,
            p.id
        """, nativeQuery = true)
    List<Object[]> getProductReportNative(@Param("category") String category,
                                         @Param("sortBy") String sortBy,
                                         @Param("sortDirection") String sortDirection);

    // Top products query
    @Query(value = """
        SELECT 
            p.id as productId,
            p.name as productName,
            p.sku as sku,
            p.brand as brand,
            COALESCE(SUM(oi.quantity), 0) as quantitySold,
            COALESCE(SUM(oi.quantity * oi.unit_price), 0) as revenue,
            ROW_NUMBER() OVER (ORDER BY COALESCE(SUM(oi.quantity * oi.unit_price), 0) DESC) as ranking
        FROM products p
        LEFT JOIN order_items oi ON p.id = oi.product_id
        LEFT JOIN orders o ON oi.order_id = o.id 
            AND o.status = 'DELIVERED'
            AND (:startDate IS NULL OR DATE(o.created_at) >= :startDate)
            AND (:endDate IS NULL OR DATE(o.created_at) <= :endDate)
        GROUP BY p.id, p.name, p.sku, p.brand
        ORDER BY revenue DESC
        LIMIT :limit
        """, nativeQuery = true)
    List<Object[]> getTopProductsByRevenueNative(@Param("limit") int limit,
                                                @Param("startDate") LocalDate startDate,
                                                @Param("endDate") LocalDate endDate);

    // Default method implementations
    default List<ProductReportDto> getProductReport(String category, String sortBy, String sortDirection) {
        List<Object[]> results = getProductReportNative(category, sortBy, sortDirection);
        return results.stream().map(row -> ProductReportDto.builder()
                .productId(((Number) row[0]).longValue())
                .productName((String) row[1])
                .sku((String) row[2])
                .brand((String) row[3])
                .category((String) row[4])
                .currentStock(((Number) row[5]).intValue())
                .soldQuantity(((Number) row[6]).intValue())
                .revenue((BigDecimal) row[7])
                .profitMargin((BigDecimal) row[8])
                .reorderLevel(((Number) row[9]).intValue())
                .stockStatus((String) row[10])
                .build()).toList();
    }

    default List<TopProductDto> getTopProductsByRevenue(int limit, LocalDate startDate, LocalDate endDate) {
        List<Object[]> results = getTopProductsByRevenueNative(limit, startDate, endDate);
        return results.stream().map(row -> TopProductDto.builder()
                .productId(((Number) row[0]).longValue())
                .productName((String) row[1])
                .sku((String) row[2])
                .brand((String) row[3])
                .quantitySold(((Number) row[4]).intValue())
                .revenue((BigDecimal) row[5])
                .ranking(((Number) row[6]).intValue())
                .build()).toList();
    }
}

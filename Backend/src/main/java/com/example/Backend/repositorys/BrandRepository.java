package com.example.Backend.repositorys;

import com.example.Backend.models.Brand;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BrandRepository extends JpaRepository<Brand, Long> {

    // Tìm theo tên thương hiệu
    Optional<Brand> findByName(String name);

    // Tìm kiếm theo tên (không phân biệt hoa thường)
    @Query("SELECT b FROM Brand b WHERE LOWER(b.name) LIKE LOWER(CONCAT('%', :keyword, '%'))")
    Page<Brand> findByNameContainingIgnoreCase(@Param("keyword") String keyword, Pageable pageable);

    // Kiểm tra tên thương hiệu đã tồn tại
    boolean existsByName(String name);

    // Lấy thương hiệu có sản phẩm
    @Query("SELECT DISTINCT b FROM Brand b INNER JOIN ProductModel m ON b.id = m.brand.id")
    List<Brand> findBrandsWithProducts();

    // Lấy thương hiệu phổ biến nhất (theo số lượng model)
    @Query("SELECT b FROM Brand b LEFT JOIN ProductModel m ON b.id = m.brand.id GROUP BY b.id ORDER BY COUNT(m.id) DESC")
    List<Brand> findTopBrandsByPopularity(Pageable pageable);

    // Đếm số thương hiệu có sản phẩm
    @Query("SELECT COUNT(DISTINCT b.id) FROM Brand b INNER JOIN ProductModel m ON b.id = m.brand.id")
    long countBrandsWithProducts();

    List<Brand> findByIsActiveTrue(Sort name);

    // Additional methods for statistics
    long countByIsActiveTrue();

    @Query("SELECT b.id, b.name, COUNT(pm.id), SUM(soi.quantity * soi.unitPrice) " +
           "FROM Brand b LEFT JOIN ProductModel pm ON b.id = pm.brand.id " +
           "LEFT JOIN SKU s ON pm.id = s.model.id " +
           "LEFT JOIN SalesOrderItem soi ON s.id = soi.sku.id " +
           "LEFT JOIN SalesOrder so ON soi.order.id = so.id " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY b.id, b.name ORDER BY SUM(soi.quantity * soi.unitPrice) DESC")
    List<Object[]> getBrandSummaryByRevenue(@Param("startDate") java.time.LocalDate startDate, @Param("endDate") java.time.LocalDate endDate);

    @Query("SELECT b.id, b.name, COUNT(pm.id), SUM(soi.quantity), SUM(soi.quantity * soi.unitPrice), " +
           "AVG(soi.unitPrice), COUNT(DISTINCT so.id) FROM Brand b " +
           "LEFT JOIN ProductModel pm ON b.id = pm.brand.id " +
           "LEFT JOIN SKU s ON pm.id = s.model.id " +
           "LEFT JOIN SalesOrderItem soi ON s.id = soi.sku.id " +
           "LEFT JOIN SalesOrder so ON soi.order.id = so.id " +
           "WHERE so.status = 'PAID' AND so.orderDate BETWEEN :startDate AND :endDate " +
           "GROUP BY b.id, b.name ORDER BY SUM(soi.quantity * soi.unitPrice) DESC")
    List<Object[]> getBrandProductStats(@Param("startDate") java.time.LocalDate startDate, @Param("endDate") java.time.LocalDate endDate);
}

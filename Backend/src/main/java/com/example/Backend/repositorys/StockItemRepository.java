package com.example.Backend.repositorys;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.example.Backend.models.SKU;
import com.example.Backend.models.StockItem;

@Repository
public interface StockItemRepository extends JpaRepository<StockItem, Long> {

    List<StockItem> findBySku(SKU sku);

    Optional<StockItem> findBySkuId(long sku);

    @Query("SELECT si FROM StockItem si WHERE si.quantity = 0")
    List<StockItem> findLowStockItems();

    @Query("SELECT si FROM StockItem si WHERE si.quantity = 0")
    List<StockItem> findOutOfStockItems();

    @Query("SELECT si FROM StockItem si WHERE si.quantity > 0")
    List<StockItem> findInStockItems();

    Integer countBySkuId(long skuId);

    @Modifying
    @Query("UPDATE StockItem si SET si.quantity = si.quantity + :quantity WHERE si.sku.id = :skuId")
    void increaseStock(@Param("skuId") Long skuId, @Param("quantity") Integer quantity);

    @Modifying
    @Query("UPDATE StockItem si SET si.quantity = si.quantity - :quantity WHERE si.sku.id = :skuId AND si.quantity >= :quantity")
    int decreaseStock(@Param("skuId") Long skuId, @Param("quantity") Integer quantity);

//    @Modifying
//    @Query("UPDATE StockItem si SET si.reservedQty = si.reservedQty + :quantity WHERE si.sku.id = :skuId AND (si.quantity - si.reservedQty) >= :quantity")
//    int reserveStock(@Param("skuId") Long skuId, @Param("quantity") Integer quantity);

//    @Modifying
//    @Query("UPDATE StockItem si SET si.reservedQty = si.reservedQty - :quantity WHERE si.sku.id = :skuId AND si.reservedQty >= :quantity")
//    int releaseReservation(@Param("skuId") Long skuId, @Param("quantity") Integer quantity);

    @Query("SELECT SUM(si.quantity) FROM StockItem si")
    Long getTotalStockQuantity();

    @Query("SELECT SUM(si.quantity * s.price) FROM StockItem si JOIN si.sku s")
    java.math.BigDecimal sumTotalValue();

    @Query("SELECT COUNT(si) FROM StockItem si WHERE si.quantity <= 5")
    Long countLowStockItems();

    @Query("SELECT COUNT(si) FROM StockItem si WHERE si.quantity = 0")
    Long countOutOfStockItems();

//    @Query("SELECT SUM(si.reservedQty) FROM StockItem si")
//    Long getTotalReservedQuantity();
//
//    @Query("SELECT COUNT(si) FROM StockItem si WHERE si.quantity <= si.minStock")
//    long countLowStockItems();
}

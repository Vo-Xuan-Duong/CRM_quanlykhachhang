package com.example.Backend.services;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.Backend.dtos.serial.SerialUnitRequest;
import com.example.Backend.dtos.serial.SerialUnitResponse;
import com.example.Backend.exceptions.StockException;
import com.example.Backend.mappers.SerialUnitMapper;
import com.example.Backend.models.SKU;
import com.example.Backend.models.SerialUnit;
import com.example.Backend.repositorys.SKURepository;
import com.example.Backend.repositorys.SerialUnitRepository;

import lombok.RequiredArgsConstructor;

@Service
@Transactional
@RequiredArgsConstructor
public class SerialUnitService {

    private final SerialUnitRepository serialUnitRepository;
    private final SKURepository skuRepository;
    private final SerialUnitMapper serialUnitMapper;

    public SerialUnitResponse createSerialUnit(SerialUnitRequest request) {
        SKU sku = findSkuById(request.getSkuId());

        // Validate IMEI format
        validateImei(request.getImei());

        if (serialUnitRepository.existsByImei(request.getImei())) {
            throw new StockException("IMEI already exists: " + request.getImei());
        }

        SerialUnit serialUnit = SerialUnit.builder()
                .sku(sku)
                .imei(request.getImei())
                .status(SerialUnit.SerialStatus.IN_STOCK)
                .purchaseDate(request.getPurchaseDate())
                .notes(request.getNotes())
                .build();

        SerialUnit saved = serialUnitRepository.save(serialUnit);
        return serialUnitMapper.toResponse(saved);
    }

    public SerialUnitResponse getSerialUnitById(Long id) {
        SerialUnit serialUnit = findSerialUnitById(id);
        return serialUnitMapper.toResponse(serialUnit);
    }

    public SerialUnitResponse getSerialUnitByImei(String imei) {
        SerialUnit serialUnit = serialUnitRepository.findByImei(imei)
                .orElseThrow(() -> new StockException("Serial unit not found with IMEI: " + imei));
        return serialUnitMapper.toResponse(serialUnit);
    }

    public List<SerialUnitResponse> getSerialUnitsBySkuId(Long skuId) {
        return serialUnitRepository.findBySkuId(skuId).stream()
                .map(serialUnitMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<SerialUnitResponse> getSerialUnitsByStatus(String status) {
        SerialUnit.SerialStatus serialStatus = SerialUnit.SerialStatus.valueOf(status.toUpperCase());
        return serialUnitRepository.findByStatus(serialStatus).stream()
                .map(serialUnitMapper::toResponse)
                .collect(Collectors.toList());
    }

    public List<SerialUnitResponse> getAvailableSerialUnits() {
        return serialUnitRepository.findAvailableSerialUnits().stream()
                .map(serialUnitMapper::toResponse)
                .collect(Collectors.toList());
    }

    public void updateStatus(Long id, String status) {
        SerialUnit serialUnit = findSerialUnitById(id);
        SerialUnit.SerialStatus newStatus = SerialUnit.SerialStatus.valueOf(status.toUpperCase());
        serialUnit.setStatus(newStatus);
        serialUnitRepository.save(serialUnit);
    }

    public void markAsSold(Long id) {
        SerialUnit serialUnit = findSerialUnitById(id);
        serialUnit.setStatus(SerialUnit.SerialStatus.SOLD);
        serialUnitRepository.save(serialUnit);
    }

    public Page<SerialUnitResponse> getAllSerialUnits(Pageable pageable) {
        return serialUnitRepository.findAll(pageable)
                .map(serialUnitMapper::toResponse);
    }

    private SerialUnit findSerialUnitById(Long id) {
        return serialUnitRepository.findById(id)
                .orElseThrow(() -> new StockException("Serial unit not found with id: " + id));
    }

    public SerialUnit findByImei(String imei) {
        return serialUnitRepository.findByImei(imei).orElseThrow(() -> new StockException("Serial unit not found with imei: " + imei));
    }

    private SKU findSkuById(Long id) {
        return skuRepository.findById(id)
                .orElseThrow(() -> new StockException("SKU not found with id: " + id));
    }

    public boolean checkNumberIMEI(long skuId, Integer requiredQuantity) {
        List<SerialUnit>  serialUnits = serialUnitRepository.findAllBySkuIdAndStatus(skuId, SerialUnit.SerialStatus.IN_STOCK);
        return serialUnits.size() >= requiredQuantity;
    }

    public boolean checkIMEIsAvailable(long skuId, String imei){
        return serialUnitRepository.existsBySkuIdAndImei(skuId, imei);
    }

    public Integer getNumberOfAvailableSerialUnits(long skuId) {
        List<SerialUnit>  serialUnits = serialUnitRepository.findAllBySkuIdAndStatus(skuId, SerialUnit.SerialStatus.IN_STOCK);
        return serialUnits.size();
    }

    private void validateImei(String imei) {
        if (imei == null || imei.trim().isEmpty()) {
            throw new StockException("IMEI cannot be null or empty");
        }
        
        // IMEI phải có 15 hoặc 16 ký tự số
        if (!imei.matches("^[0-9]{15,16}$")) {
            throw new StockException("IMEI must be 15 or 16 digits");
        }
        
        // Kiểm tra checksum (Luhn algorithm)
        if (!isValidImeiChecksum(imei)) {
            throw new StockException("Invalid IMEI checksum");
        }
    }

    private boolean isValidImeiChecksum(String imei) {
        if (imei.length() != 15) {
            return true; // Skip checksum validation for 16-digit IMEI
        }
        
        int sum = 0;
        boolean alternate = false;
        
        for (int i = imei.length() - 1; i >= 0; i--) {
            int n = Integer.parseInt(imei.substring(i, i + 1));
            if (alternate) {
                n *= 2;
                if (n > 9) {
                    n = (n % 10) + 1;
                }
            }
            sum += n;
            alternate = !alternate;
        }
        
        return (sum % 10) == 0;
    }
}

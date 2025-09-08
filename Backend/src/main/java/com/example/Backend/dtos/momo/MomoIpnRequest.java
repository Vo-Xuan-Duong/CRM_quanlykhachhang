package com.example.Backend.dtos.momo;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Data;

@Data
@JsonIgnoreProperties(ignoreUnknown = true)
public class MomoIpnRequest {
    private String orderType;     // "momo_wallet"
    private Long amount;          // 583000
    private String partnerCode;   // "MOMORK3O20210118"
    private String orderId;       // "300000446"
    private String extraData;     // ""
    private String signature;     // "b2a9b8..."
    private Long transId;         // 2540700569
    private Long responseTime;    // 1625469891892
    private Integer resultCode;   // 0
    private String message;       // "Thành công"
    private String payType;       // "webApp"
    private String requestId;     // "300000446"
    private String orderInfo;     // "Xổ số kiến thiết"
}

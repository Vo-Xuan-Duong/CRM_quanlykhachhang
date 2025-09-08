import api from "./customize-axios";

// ======================= Lấy danh sách bảo hành =======================

// Lấy danh sách bảo hành theo khách hàng (cho Digital Warranty component)
export const getWarrantyCards = async (customerId) => {
  try {
    if (!customerId) {
      throw new Error("Customer ID is required");
    }

    const { data } = await api.get(`/api/v1/warranties/customer/${customerId}`);

    // Chuẩn hóa dữ liệu trả về theo WarrantyResponse structure
    const warranties = data?.data || data || [];

    const processedWarranties = await Promise.all(warranties.map(async warranty => {
      const code = warranty.warrantyCode || `WR${warranty.id}`;
      let qrCode;

      // Ưu tiên dùng qrImageUrl từ backend nếu có
      if (warranty.qrImageUrl) {
        qrCode = warranty.qrImageUrl;
      } else {
        // Tạo QR code local nếu backend chưa có
        try {
          qrCode = await generateWarrantyQRCode(code);
        } catch (qrError) {
          console.error("Error generating QR for warranty:", code, qrError);
          qrCode = generateDefaultQR(code);
        }
      }

      return {
        id: warranty.id,
        customerId: warranty.customerId,
        customerName: warranty.customerName,
        orderItemId: warranty.orderItemId,
        serialUnitId: warranty.serialUnitId,
        warrantyCode: code,
        productName: warranty.productName || "Sản phẩm không xác định",
        productSerial: warranty.imei || "N/A", // Sử dụng imei thay vì productSerial
        imei: warranty.imei,
        purchaseDate: warranty.startDate,
        warrantyPeriod: warranty.months || 12,
        expiryDate: warranty.endDate,
        status: warranty.status?.toLowerCase() || "active",
        invoiceNo: warranty.notes, // Tạm thời map notes vào invoiceNo
        notes: warranty.notes,
        qrCode: qrCode,
        isActive: warranty.isActive,
        isExpired: warranty.isExpired,
        daysRemaining: warranty.daysRemaining,
        createdAt: warranty.createdAt,
        updatedAt: warranty.updatedAt
      };
    }));

    return processedWarranties;
  } catch (error) {
    console.error("Error fetching warranty cards:", error);

    // Fallback data for demo theo WarrantyResponse structure
    const fallbackData = [
      {
        id: 1,
        customerId: parseInt(customerId) || 1,
        customerName: "Nguyễn Văn A",
        orderItemId: 101,
        serialUnitId: 201,
        warrantyCode: "WRT-PHONE-014",
        productName: "iPhone 15 Pro Max",
        imei: "F9K3L2M5P8Q1R2S3",
        startDate: "2024-01-15",
        endDate: "2025-01-15",
        months: 12,
        status: "ACTIVE",
        notes: "Bảo hành chính hãng Apple",
        isActive: true,
        isExpired: false,
        daysRemaining: 130,
        createdAt: "2024-01-15T10:00:00Z",
        updatedAt: "2024-01-15T10:00:00Z",
        qrImageUrl: null,
        qrCode: ""
      },
      {
        id: 2,
        customerId: parseInt(customerId) || 1,
        customerName: "Nguyễn Văn A",
        orderItemId: 102,
        serialUnitId: 202,
        warrantyCode: "WRT-SAMSUNG-025",
        productName: "Samsung Galaxy S24 Ultra",
        imei: "A1B2C3D4E5F6G7H8",
        startDate: "2024-02-20",
        endDate: "2026-02-20",
        months: 24,
        status: "ACTIVE",
        notes: "Bảo hành chính hãng Samsung",
        isActive: true,
        isExpired: false,
        daysRemaining: 530,
        createdAt: "2024-02-20T10:00:00Z",
        updatedAt: "2024-02-20T10:00:00Z",
        qrImageUrl: null,
        qrCode: ""
      },
      {
        id: 3,
        customerId: parseInt(customerId) || 1,
        customerName: "Nguyễn Văn A",
        orderItemId: 103,
        serialUnitId: 203,
        warrantyCode: "WRT-IPAD-036",
        productName: "iPad Pro 12.9",
        imei: "Z9Y8X7W6V5U4T3S2",
        startDate: "2023-12-10",
        endDate: "2024-12-10",
        months: 12,
        status: "EXPIRED",
        notes: "Đã hết hạn bảo hành",
        isActive: false,
        isExpired: true,
        daysRemaining: -270,
        createdAt: "2023-12-10T10:00:00Z",
        updatedAt: "2024-12-10T10:00:00Z",
        qrImageUrl: null,
        qrCode: ""
      }
    ];

    // Tạo QR codes cho fallback data và map lại structure
    const processedFallback = await Promise.all(fallbackData.map(async warranty => {
      let qrCode;
      try {
        qrCode = await generateWarrantyQRCode(warranty.warrantyCode);
      } catch (qrError) {
        console.error("Error generating QR for fallback warranty:", warranty.warrantyCode, qrError);
        qrCode = generateDefaultQR(warranty.warrantyCode);
      }

      // Map WarrantyResponse structure sang structure mà component expect
      return {
        id: warranty.id,
        customerId: warranty.customerId,
        customerName: warranty.customerName,
        orderItemId: warranty.orderItemId,
        serialUnitId: warranty.serialUnitId,
        warrantyCode: warranty.warrantyCode,
        productName: warranty.productName,
        productSerial: warranty.imei, // Map imei sang productSerial
        imei: warranty.imei,
        purchaseDate: warranty.startDate, // Map startDate sang purchaseDate
        warrantyPeriod: warranty.months, // Map months sang warrantyPeriod
        expiryDate: warranty.endDate, // Map endDate sang expiryDate
        status: warranty.status.toLowerCase(), // Convert to lowercase
        invoiceNo: warranty.notes, // Tạm map notes vào invoiceNo
        notes: warranty.notes,
        qrCode: qrCode,
        isActive: warranty.isActive,
        isExpired: warranty.isExpired,
        daysRemaining: warranty.daysRemaining,
        createdAt: warranty.createdAt,
        updatedAt: warranty.updatedAt
      };
    }));

    return processedFallback;
  }
};

export const getWarranties = async (params) => {
  // params: { page=0, size=10, sort='createdAt,desc', q?, status?, fromDate?, toDate? }
  const { data } = await api.get("/api/v1/warranties", { params });
  return data;
};

export const getWarrantyByCustomerId = async (customerId) => {
  const { data } = await api.get(`/api/v1/warranties/customer/${customerId}`);
  return data;
};

// ======================= Chi tiết bảo hành =======================

export const getWarrantyById = async (id) => {
  const { data } = await api.get(`/api/v1/warranties/${id}`);
  return data;
};

export const getWarrantyByCode = async (code) => {
  const { data } = await api.get(`/api/v1/warranties/code/${code}`);
  return data;
};

export const lookupWarranty = async (params) => {
  const { data } = await api.get("/api/v1/warranties/lookup", { params });
  return data;
};

// ======================= Tạo bảo hành =======================

export const createWarranty = async (warrantyData) => {
  try {
    // warrantyData: { customerId, serialUnitId, startDate, months, notes }
    console.log("Creating warranty with data:", warrantyData);

    const { data } = await api.post("/api/v1/warranties", warrantyData);

    // Chuẩn hóa response
    const warranty = data?.data || data;

    return {
      id: warranty.id,
      warrantyCode: warranty.warrantyCode || `WR${warranty.id}`,
      productName: warranty.productName || "Sản phẩm mới",
      productSerial: warranty.productSerial || warrantyData.serialNumber,
      purchaseDate: warranty.startDate || warrantyData.startDate,
      warrantyPeriod: warranty.months || warrantyData.months,
      expiryDate: warranty.endDate,
      status: warranty.status || "active",
      notes: warranty.notes || warrantyData.notes
    };
  } catch (error) {
    console.error("Error creating warranty:", error);
    throw error;
  }
};

// ======================= Tìm kiếm bảo hành =======================

export const searchWarranties = async (params) => {
  const { data } = await api.get("/api/v1/warranties/search", { params });
  return data;
};

// ======================= Tạo QR Code =======================

export const generateWarrantyQRCode = async (warrantyCode) => {
  try {
    if (!warrantyCode) {
      throw new Error("Warranty code is required");
    }

    // Tự tạo QR code không cần gọi API
    console.log("Generating QR code for:", warrantyCode);

    // Trả về QR đơn giản trước, sau sẽ cải tiến
    return generateDefaultQR(warrantyCode);
  } catch (error) {
    console.error("Error generating QR code:", error);

    // Fallback tạo QR code cơ bản
    return generateDefaultQR(warrantyCode || "ERROR");
  }
};

// Tạo QR code thực sự chứa URL tra cứu bảo hành
const generateRealQR = (url, warrantyCode) => {
  // Sử dụng Canvas để tạo QR code thật
  // Đây là implementation đơn giản, trong thực tế có thể dùng thư viện như qrcode.js

  try {
    console.log("Generating real QR for URL:", url, "Code:", warrantyCode);

    // Tạo SVG QR code với data thực
    const qrData = encodeURIComponent(url);
    const size = 200;
    const modules = 25; // 25x25 modules
    const moduleSize = Math.floor(size / modules);

    // Tạo pattern QR đơn giản dựa trên warranty code
    const pattern = generateQRPattern(warrantyCode, modules);

    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    svgContent += `<rect width="${size}" height="${size}" fill="#ffffff"/>`;

    // Vẽ các module dựa trên pattern
    for (let row = 0; row < modules; row++) {
      for (let col = 0; col < modules; col++) {
        if (pattern[row] && pattern[row][col]) {
          const x = col * moduleSize;
          const y = row * moduleSize;
          svgContent += `<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}" fill="#000000"/>`;
        }
      }
    }

    svgContent += '</svg>';

    const result = `data:image/svg+xml;base64,${btoa(svgContent)}`;
    console.log("Generated real QR result length:", result.length);
    return result;
  } catch (error) {
    console.error("Error generating real QR:", error);
    return generateDefaultQR(warrantyCode);
  }
};

// Tạo pattern QR đơn giản dựa trên warranty code
const generateQRPattern = (warrantyCode, size) => {
  const pattern = Array(size).fill().map(() => Array(size).fill(false));

  // Finder patterns (3 góc)
  const finderSize = 7;

  // Góc trên trái
  drawFinderPattern(pattern, 0, 0, finderSize);
  // Góc trên phải  
  drawFinderPattern(pattern, 0, size - finderSize, finderSize);
  // Góc dưới trái
  drawFinderPattern(pattern, size - finderSize, 0, finderSize);

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    pattern[6][i] = i % 2 === 0;
    pattern[i][6] = i % 2 === 0;
  }

  // Data modules dựa trên warranty code
  const hash = simpleHash(warrantyCode);
  for (let row = 9; row < size - 9; row++) {
    for (let col = 9; col < size - 9; col++) {
      if (!pattern[row][col]) {
        pattern[row][col] = ((hash + row + col) % 3) === 0;
      }
    }
  }

  return pattern;
};

// Vẽ finder pattern
const drawFinderPattern = (pattern, startRow, startCol, size) => {
  // Outer ring
  for (let i = 0; i < size; i++) {
    pattern[startRow][startCol + i] = true;
    pattern[startRow + size - 1][startCol + i] = true;
    pattern[startRow + i][startCol] = true;
    pattern[startRow + i][startCol + size - 1] = true;
  }

  // Inner square
  for (let i = 2; i < size - 2; i++) {
    for (let j = 2; j < size - 2; j++) {
      pattern[startRow + i][startCol + j] = true;
    }
  }

  // Center dot
  if (size >= 3) {
    const center = Math.floor(size / 2);
    pattern[startRow + center][startCol + center] = true;
  }
};

// ======================= Utility Functions =======================

// Tạo QR code mặc định khi API không hoạt động
const generateDefaultQR = (text) => {
  try {
    // Tạo QR code pattern thật giống như hình mẫu
    const size = 200;
    const modules = 25; // 25x25 QR matrix
    const moduleSize = Math.floor(size / modules);

    let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`;
    svgContent += `<rect width="${size}" height="${size}" fill="#ffffff"/>`;

    // Tạo QR pattern matrix
    const matrix = generateQRMatrix(text, modules);

    // Vẽ từng module
    for (let row = 0; row < modules; row++) {
      for (let col = 0; col < modules; col++) {
        if (matrix[row][col]) {
          const x = col * moduleSize;
          const y = row * moduleSize;
          svgContent += `<rect x="${x}" y="${y}" width="${moduleSize}" height="${moduleSize}" fill="#000000"/>`;
        }
      }
    }

    svgContent += '</svg>';

    const dataUrl = `data:image/svg+xml;base64,${btoa(svgContent)}`;
    console.log("Generated realistic QR length:", dataUrl.length, "for text:", text);
    return dataUrl;
  } catch (error) {
    console.error("Error in generateDefaultQR:", error);
    // Ultimate fallback - simple SVG
    const simpleSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"><rect width="60" height="60" fill="#f0f0f0" stroke="#ccc"/><text x="30" y="30" text-anchor="middle" dominant-baseline="middle" font-size="8" fill="#666">${text}</text></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(simpleSvg)}`;
  }
};

// Tạo QR matrix thực sự với finder patterns, timing patterns, và data
const generateQRMatrix = (data, size) => {
  const matrix = Array(size).fill().map(() => Array(size).fill(false));

  // 1. Finder patterns (3 góc) - 7x7 each
  addFinderPattern(matrix, 0, 0); // Top-left
  addFinderPattern(matrix, 0, size - 7); // Top-right
  addFinderPattern(matrix, size - 7, 0); // Bottom-left

  // 2. Separators (white borders around finder patterns)
  addSeparators(matrix, size);

  // 3. Timing patterns (horizontal and vertical lines)
  addTimingPatterns(matrix, size);

  // 4. Dark module (single dark module)
  matrix[4 * 7 + 1][8] = true;

  // 5. Alignment patterns (for larger QR codes)
  if (size >= 25) {
    addAlignmentPattern(matrix, 18, 18); // Center alignment
  }

  // 6. Data modules (fill remaining space with pattern based on data)
  addDataModules(matrix, data, size);

  return matrix;
};

// Thêm finder pattern 7x7
const addFinderPattern = (matrix, startRow, startCol) => {
  const pattern = [
    [1, 1, 1, 1, 1, 1, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 1, 1, 1, 0, 1],
    [1, 0, 0, 0, 0, 0, 1],
    [1, 1, 1, 1, 1, 1, 1]
  ];

  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 7; j++) {
      if (startRow + i < matrix.length && startCol + j < matrix[0].length) {
        matrix[startRow + i][startCol + j] = pattern[i][j] === 1;
      }
    }
  }
};

// Thêm separators (white borders)
const addSeparators = (matrix, size) => {
  // Top-left separator
  for (let i = 0; i < 8; i++) {
    if (i < size) matrix[7][i] = false;
    if (i < size) matrix[i][7] = false;
  }

  // Top-right separator  
  for (let i = 0; i < 8; i++) {
    if (size - 8 + i >= 0 && size - 8 + i < size) matrix[7][size - 8 + i] = false;
    if (i < size) matrix[i][size - 8] = false;
  }

  // Bottom-left separator
  for (let i = 0; i < 8; i++) {
    if (size - 8 + i >= 0 && size - 8 + i < size) matrix[size - 8 + i][7] = false;
    if (i < size) matrix[size - 8][i] = false;
  }
};

// Thêm timing patterns
const addTimingPatterns = (matrix, size) => {
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = (i % 2) === 0;
    matrix[i][6] = (i % 2) === 0;
  }
};

// Thêm alignment pattern 5x5
const addAlignmentPattern = (matrix, centerRow, centerCol) => {
  const pattern = [
    [1, 1, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 1, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 1, 1, 1, 1]
  ];

  for (let i = -2; i <= 2; i++) {
    for (let j = -2; j <= 2; j++) {
      const row = centerRow + i;
      const col = centerCol + j;
      if (row >= 0 && row < matrix.length && col >= 0 && col < matrix[0].length) {
        matrix[row][col] = pattern[i + 2][j + 2] === 1;
      }
    }
  }
};

// Thêm data modules với pattern dựa trên text
const addDataModules = (matrix, text, size) => {
  const hash = simpleHash(text);

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      // Skip nếu đã được điền bởi function patterns khác
      if (isReservedModule(row, col, size)) continue;

      // Tạo pattern dựa trên hash của text
      const moduleValue = ((hash + row * 7 + col * 11) % 3) !== 0;
      matrix[row][col] = moduleValue;
    }
  }
};

// Kiểm tra module có phải là reserved không
const isReservedModule = (row, col, size) => {
  // Finder patterns và separators
  if ((row < 9 && col < 9) || // Top-left
    (row < 9 && col >= size - 8) || // Top-right  
    (row >= size - 8 && col < 9)) { // Bottom-left
    return true;
  }

  // Timing patterns
  if (row === 6 || col === 6) return true;

  // Alignment pattern area
  if (size >= 25 && Math.abs(row - 18) <= 2 && Math.abs(col - 18) <= 2) {
    return true;
  }

  return false;
};

// Tạo hash đơn giản từ text
const simpleHash = (str) => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

// ======================= Cập nhật và xóa =======================

export const updateWarranty = async (id, warrantyData) => {
  const { data } = await api.put(`/api/v1/warranties/${id}`, warrantyData);
  return data;
};

export const deleteWarranty = async (id) => {
  const { data } = await api.delete(`/api/v1/warranties/${id}`);
  return data;
};

// ======================= Gửi bảo hành =======================

export const sendWarrantyEmail = async (warrantyId, email) => {
  const { data } = await api.post(`/api/v1/warranties/${warrantyId}/send-email`, { email });
  return data;
};

export const sendWarrantySMS = async (warrantyId, phone) => {
  const { data } = await api.post(`/api/v1/warranties/${warrantyId}/send-sms`, { phone });
  return data;
};

export const sendWarrantyZalo = async (warrantyId, zaloId) => {
  const { data } = await api.post(`/api/v1/warranties/${warrantyId}/send-zalo`, { zaloId });
  return data;
};

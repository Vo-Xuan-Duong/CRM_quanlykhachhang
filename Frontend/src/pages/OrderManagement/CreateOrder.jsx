import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import {
    ShoppingCart,
    Plus,
    Minus,
    X,
    Search,
    User,
    Package,
    Calculator,
    Save,
    ArrowLeft,
    Phone,
    Mail,
    MapPin,
    CreditCard,
    Banknote,
    QrCode,
    ShoppingBag,
    Scan
} from "lucide-react";
import { createOrder } from "../../api/OrderManagement";
import { listCustomers, createCustomer } from "../../api/CustomerManagement";
import { searchCustomers } from "../../api/customers";
import { listProducts } from "../../api/productPage";
import { getVariantByIMEI } from "../../api/VariantManagement";
import QRScanner from "../../components/QRScanner";
import IMEIScanner from "../../components/IMEIScanner";
import BarcodeScanner from "../../components/BarcodeScanner/TestSimple.jsx";
import "../../components/common/CommonStyles.css";
import "./CreateOrder.css";

// ===== HELPER FUNCTIONS =====
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND"
    }).format(amount || 0);
};

// Customer helper functions
const getCustomerDisplayName = (customer) => {
    return customer.fullName || customer.name || 'Khách hàng';
};

const getCustomerTierDisplay = (tier) => {
    if (!tier || tier === 'REGULAR') return null;

    const tierConfig = {
        'VIP': { text: '👑 VIP', class: 'vip' },
        'PREMIUM': { text: '💎 Premium', class: 'premium' },
        'GOLD': { text: '🥇 Gold', class: 'gold' },
        'SILVER': { text: '🥈 Silver', class: 'silver' }
    };

    return tierConfig[tier.toUpperCase()] || { text: tier, class: 'default' };
};

const getCustomerStats = (customer) => {
    return {
        orders: customer.totalOrders || 0,
        spending: customer.totalSpent || 0,
        lastOrder: customer.lastOrderDate ?
            new Date(customer.lastOrderDate).toLocaleDateString('vi-VN') : null
    };
};

const validateCustomerField = (fieldName, value) => {
    if (!value || !value.trim()) return false;

    switch (fieldName) {
        case 'fullName':
            return value.trim().length >= 2;
        case 'phone':
            const phoneRegex = /^[0-9]{10,11}$/;
            return phoneRegex.test(value.trim());
        case 'email':
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(value.trim());
        default:
            return true;
    }
};

// ===== MAIN COMPONENT =====
export default function CreateOrder() {
    const navigate = useNavigate();

    // Form state
    const [orderForm, setOrderForm] = useState({
        customerId: "",
        customerName: "",
        customerPhone: "",
        customerEmail: "",
        items: [],
        note: "",
        deliveryAddress: "",
        discount: 0
    });

    // UI states
    const [loading, setLoading] = useState(false);
    const [customers, setCustomers] = useState([]);
    const [products, setProducts] = useState([]);
    const [showCustomerModal, setShowCustomerModal] = useState(false);
    const [showProductModal, setShowProductModal] = useState(false);
    const [searchCustomer, setSearchCustomer] = useState("");
    const [searchProduct, setSearchProduct] = useState("");

    // Payment & QR states
    const [paymentMethod, setPaymentMethod] = useState("CASH"); // CASH, CARD, TRANSFER
    const [showQRCode, setShowQRCode] = useState(false);
    const [qrCodeData, setQrCodeData] = useState(null);
    const [qrCodeType, setQrCodeType] = useState('banking'); // 'momo', 'system', 'banking', 'deeplink'
    const [paymentUrl, setPaymentUrl] = useState(null); // Store payUrl for payment button

    // IMEI Scanner states
    const [showImeiScanner, setShowImeiScanner] = useState(false);
    const [showDebugModal, setShowDebugModal] = useState(false);
    const [cameraActive, setCameraActive] = useState(false);

    // Customer QR Scanner states
    const [showCustomerQRScanner, setShowCustomerQRScanner] = useState(false);

    // Order Details Modal states
    const [showOrderDetailsModal, setShowOrderDetailsModal] = useState(false);
    const [selectedOrderDetails, setSelectedOrderDetails] = useState(null);

    // New customer form
    const [newCustomer, setNewCustomer] = useState({
        fullName: "",
        phone: "",
        email: "",
        address: ""
    });

    // Customer search states
    const [customerSearchTerm, setCustomerSearchTerm] = useState("");
    const [searchingCustomer, setSearchingCustomer] = useState(false);
    const [searchedCustomers, setSearchedCustomers] = useState([]);

    // Variant search states
    const [foundVariant, setFoundVariant] = useState(null);
    const [searchingVariant, setSearchingVariant] = useState(false);

    // ===== COMPUTED VALUES =====
    // Filter customers based on search
    const filteredCustomers = customers.filter(customer => {
        if (!searchCustomer.trim()) return true;

        const searchTerm = searchCustomer.toLowerCase();
        const fullName = (customer.fullName || customer.name || '').toLowerCase();
        const phone = (customer.phone || '').toLowerCase();
        const email = (customer.email || '').toLowerCase();

        return fullName.includes(searchTerm) ||
            phone.includes(searchTerm) ||
            email.includes(searchTerm);
    });

    // Filter products based on search
    const filteredProducts = products.filter(product => {
        if (!searchProduct.trim()) return true;

        const searchTerm = searchProduct.toLowerCase();
        return (product.name || '').toLowerCase().includes(searchTerm) ||
            (product.sku || '').toLowerCase().includes(searchTerm) ||
            (product.barcode || '').toLowerCase().includes(searchTerm);
    });

    // ===== HELPER FUNCTIONS =====
    const getCustomerTierDisplay = (tier) => {
        switch (tier?.toUpperCase()) {
            case 'VIP':
                return { text: '👑 VIP', class: 'vip' };
            case 'PREMIUM':
                return { text: '💎 Premium', class: 'premium' };
            case 'GOLD':
                return { text: '🥇 Gold', class: 'gold' };
            case 'SILVER':
                return { text: '🥈 Silver', class: 'silver' };
            default:
                return null;
        }
    };

    const getCustomerDisplayName = (customer) => {
        return customer.fullName || customer.name || 'Khách hàng';
    };

    const getCustomerStats = (customer) => {
        return {
            orders: customer.totalOrders || 0,
            spending: customer.totalSpent || 0,
            lastOrder: customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString('vi-VN') : null
        };
    };

    const isFormValid = () => {
        return newCustomer.fullName.trim() && newCustomer.phone.trim();
    };

    const clearNewCustomerForm = () => {
        setNewCustomer({ fullName: "", phone: "", email: "", address: "" });
    };

    const handleQuickCustomerSearch = (searchTerm) => {
        setSearchCustomer(searchTerm);
        if (!showCustomerModal) {
            setShowCustomerModal(true);
        }
    };

    // ===== DATA FETCHING =====
    useEffect(() => {
        loadCustomers();
        loadProducts();
    }, []);

    const loadCustomers = async () => {
        try {
            const response = await listCustomers({ page: 1, size: 100 });
            setCustomers(response.content || []);
        } catch (error) {
            console.error("Error loading customers:", error);
        }
    };

    const loadProducts = async () => {
        try {
            const response = await listProducts({ page: 1, size: 100 });
            setProducts(response.content || []);
        } catch (error) {
            console.error("Error loading products:", error);
        }
    };

    // ===== CUSTOMER HANDLING =====
    const handleSelectCustomer = (customer) => {
        setOrderForm({
            ...orderForm,
            customerId: customer.id,
            customerName: customer.fullName || customer.name,
            customerPhone: customer.phone,
            customerEmail: customer.email,
            deliveryAddress: customer.address || ""
        });
        setShowCustomerModal(false);

        // Show success notification
        const customerName = customer.fullName || customer.name;
        alert(`✅ Đã chọn khách hàng: ${customerName}`);
    };

    const handleCreateNewCustomer = async () => {
        try {
            // Validate required fields
            if (!validateCustomerField('fullName', newCustomer.fullName)) {
                alert("⚠️ Tên khách hàng phải có ít nhất 2 ký tự");
                return;
            }

            if (!validateCustomerField('phone', newCustomer.phone)) {
                alert("⚠️ Số điện thoại không hợp lệ. Vui lòng nhập 10-11 số");
                return;
            }

            // Validate email if provided
            if (newCustomer.email.trim() && !validateCustomerField('email', newCustomer.email)) {
                alert("⚠️ Email không đúng định dạng");
                return;
            }

            const customerData = await createCustomer({
                fullName: newCustomer.fullName.trim(),
                phone: newCustomer.phone.trim(),
                email: newCustomer.email.trim() || null,
                address: newCustomer.address.trim() || null
            });

            handleSelectCustomer(customerData);
            setNewCustomer({ fullName: "", phone: "", email: "", address: "" });
            setShowCustomerModal(false);

            // Reload customers list
            await loadCustomers();

            alert(`🎉 Đã tạo và chọn khách hàng mới: ${customerData.fullName}`);
        } catch (error) {
            alert("❌ Không thể tạo khách hàng mới: " + (error.message || "Lỗi không xác định"));
        }
    };

    // ===== PRODUCT HANDLING =====
    const handleAddProduct = (product) => {
        const existingItemIndex = orderForm.items.findIndex(
            item => item.productId === product.id
        );

        if (existingItemIndex >= 0) {
            // Increase quantity if product already exists
            const updatedItems = [...orderForm.items];
            updatedItems[existingItemIndex].quantity += 1;
            updatedItems[existingItemIndex].totalPrice =
                updatedItems[existingItemIndex].quantity * updatedItems[existingItemIndex].unitPrice;

            setOrderForm({ ...orderForm, items: updatedItems });
        } else {
            // Add new product
            const newItem = {
                productId: product.id,
                skuId: product.id, // Backend yêu cầu skuId
                productName: product.name,
                sku: product.sku,
                unitPrice: product.price || 0,
                quantity: 1,
                totalPrice: product.price || 0,
                imeis: [] // Backend yêu cầu imeis array
            };

            setOrderForm({
                ...orderForm,
                items: [...orderForm.items, newItem]
            });
        }

        setShowProductModal(false);
    };

    const handleAddProductWithImei = (product, imei) => {
        const existingItemIndex = orderForm.items.findIndex(
            item => item.productId === product.id
        );

        if (existingItemIndex >= 0) {
            // Add IMEI to existing item
            const updatedItems = [...orderForm.items];
            if (!updatedItems[existingItemIndex].imeis.includes(imei)) {
                updatedItems[existingItemIndex].imeis.push(imei);
                updatedItems[existingItemIndex].quantity += 1;
                updatedItems[existingItemIndex].totalPrice =
                    updatedItems[existingItemIndex].quantity * updatedItems[existingItemIndex].unitPrice;
            }

            setOrderForm({ ...orderForm, items: updatedItems });
        } else {
            // Add new product with IMEI
            const newItem = {
                productId: product.id,
                skuId: product.id, // Backend yêu cầu skuId
                productName: product.name,
                sku: product.sku,
                unitPrice: product.price || 0,
                quantity: 1,
                totalPrice: product.price || 0,
                imeis: [imei] // Thêm IMEI vào array
            };

            setOrderForm({
                ...orderForm,
                items: [...orderForm.items, newItem]
            });
        }

        setShowProductModal(false);
    };

    const handleUpdateQuantity = (index, newQuantity) => {
        if (newQuantity <= 0) {
            handleRemoveItem(index);
            return;
        }

        const updatedItems = [...orderForm.items];
        updatedItems[index].quantity = newQuantity;
        updatedItems[index].totalPrice = newQuantity * updatedItems[index].unitPrice;

        setOrderForm({ ...orderForm, items: updatedItems });
    };

    const handleRemoveItem = (index) => {
        const updatedItems = orderForm.items.filter((_, i) => i !== index);
        setOrderForm({ ...orderForm, items: updatedItems });
    };

    // ===== IMEI SCANNING =====
    const handleImeiScan = async (scannedCode) => {
        console.log("Scanned IMEI:", scannedCode);
        setShowImeiScanner(false);

        // Find product by IMEI
        await findProductByImei(scannedCode);
    };

    const findProductByImei = async (imei) => {
        console.log("=== STARTING IMEI SEARCH ===");
        console.log("IMEI:", imei);
        console.log("getVariantByIMEI function:", typeof getVariantByIMEI);

        setSearchingVariant(true);
        setFoundVariant(null);

        try {
            // First try to find variant by IMEI using API
            console.log("Calling getVariantByIMEI API...");
            const variantResponse = await getVariantByIMEI(imei);

            console.log("API Response:", variantResponse);
            console.log("Response success:", variantResponse?.success);
            console.log("Response data:", variantResponse?.data);

            if (variantResponse.success && variantResponse.data) {
                const variant = variantResponse.data;
                console.log("✅ Found variant:", variant);

                // Store found variant for display
                setFoundVariant(variant);

                // Convert variant to product format for order
                const productFromVariant = {
                    id: variant.id,
                    productId: variant.productId,
                    name: variant.productName + (variant.storageGb ? ` - ${variant.storageGb}GB` : '') + (variant.color ? ` - ${variant.color}` : ''),
                    variantName: variant.variantName,
                    code: variant.code,
                    price: variant.price || 0,
                    unitPrice: variant.price || 0, // Use price for display, costPrice for internal calculations
                    costPrice: variant.costPrice || 0,
                    brand: variant.brandName,
                    brandName: variant.brandName,
                    color: variant.color,
                    storage: variant.storageGb,
                    storageGb: variant.storageGb,
                    ram: variant.ramGb,
                    ramGb: variant.ramGb,
                    isSerialized: variant.isSerialized,
                    isActive: variant.isActive,
                    createdAt: variant.createdAt,
                    updatedAt: variant.updatedAt,
                    quantity: 1
                };

                console.log("✅ Product from variant:", productFromVariant);
                handleAddProductWithImei(productFromVariant, imei);
                alert(`✅ Đã thêm sản phẩm: ${productFromVariant.name} (IMEI: ${imei})`);
                return;
            } else {
                console.log("❌ API returned no data or failed");
                console.log("Variant response:", variantResponse);
            }

            // Fallback: Search in local products list
            console.log("🔍 Searching in local products...");
            console.log("Products array length:", products.length);

            const foundProduct = products.find(product =>
                product.imei === imei ||
                product.sku === imei ||
                product.serialNumber === imei ||
                product.barcode === imei ||
                product.id === imei ||
                product.name?.toLowerCase().includes(imei.toLowerCase())
            );

            if (foundProduct) {
                console.log("✅ Found in local products:", foundProduct);
                handleAddProductWithImei(foundProduct, imei);
                alert(`✅ Đã thêm sản phẩm: ${foundProduct.name} (IMEI: ${imei})`);
            } else {
                console.log("❌ Not found in local products either");
                alert(`❌ Không tìm thấy sản phẩm với mã IMEI: ${imei}`);
            }
        } catch (error) {
            console.error("💥 ERROR in findProductByImei:", error);
            console.error("Error details:", {
                message: error.message,
                stack: error.stack,
                name: error.name
            });
            alert(`❌ Lỗi khi tìm kiếm sản phẩm theo IMEI: ${error.message || 'Không xác định'}`);
        } finally {
            console.log("=== ENDING IMEI SEARCH ===");
            setSearchingVariant(false);
        }
    };

    const handleImeiScanError = (error) => {
        console.error("IMEI scan error:", error);
        console.error("Error type:", error.name);
        console.error("Error message:", error.message);

        setSearchingVariant(false);

        // Handle specific error types
        if (error.name === 'AbortError') {
            console.warn("Camera stream was interrupted - this is usually harmless");
            // Don't show alert for AbortError as it's often just a cleanup operation
            return;
        }

        if (error.name === 'NotAllowedError') {
            alert("❌ Bạn cần cho phép truy cập camera để quét mã");
            return;
        }

        if (error.name === 'NotFoundError') {
            alert("❌ Không tìm thấy camera trên thiết bị");
            return;
        }

        // Generic error
        alert(`❌ Lỗi khi quét IMEI: ${error.message || 'Không xác định'}`);
    };

    // Clear found variant
    const clearFoundVariant = () => {
        setFoundVariant(null);
    };

    // ===== CUSTOMER QR SCANNER =====
    const handleCustomerQRScanSuccess = (data, scanType) => {
        console.log(`Customer ${scanType?.toUpperCase() || 'QR'} scanned:`, data);
        setShowCustomerQRScanner(false);

        // Try to find customer by the scanned data (could be phone, email, customer ID)
        const foundCustomer = customers.find(customer =>
            customer.phone === data ||
            customer.email === data ||
            customer.id?.toString() === data ||
            customer.fullName?.toLowerCase().includes(data.toLowerCase())
        );

        if (foundCustomer) {
            setOrderForm(prev => ({ ...prev, customerId: foundCustomer.id }));
            alert(`✅ Đã chọn khách hàng: ${foundCustomer.fullName}\nSĐT: ${foundCustomer.phone}`);
        } else {
            const shouldCreate = window.confirm(
                `❌ Không tìm thấy khách hàng với thông tin: ${data}\n\nBạn có muốn tạo khách hàng mới không?`
            );

            if (shouldCreate) {
                // Pre-fill new customer form with scanned data
                if (data.includes('@')) {
                    setNewCustomer(prev => ({ ...prev, email: data }));
                } else if (/^\d+$/.test(data)) {
                    setNewCustomer(prev => ({ ...prev, phone: data }));
                } else {
                    setNewCustomer(prev => ({ ...prev, fullName: data }));
                }
                setShowCustomerModal(true);
            }
        }
    };

    const handleCustomerQRScanError = (error) => {
        console.error("Customer QR scan error:", error);
    };

    const handleCustomerQRScanClose = () => {
        setShowCustomerQRScanner(false);
    };

    // ===== ORDER DETAILS MODAL HANDLERS =====
    const handleShowOrderDetails = () => {
        console.log('Opening order details modal...'); // Debug log
        console.log('Current orderForm:', orderForm); // Debug log
        console.log('Items length:', orderForm.items?.length || 0);
        console.log('Customer ID:', orderForm.customerId);

        // Đảm bảo có dữ liệu cần thiết
        if (!orderForm.customerId || !orderForm.items || orderForm.items.length === 0) {
            alert('Vui lòng chọn khách hàng và thêm sản phẩm trước khi xem chi tiết!');
            return;
        }

        // Prepare order details for display
        const orderDetails = {
            orderCode: `ORD${String(Date.now()).slice(-6)}`,
            customer: {
                id: orderForm.customerId,
                name: orderForm.customerName || 'Chưa có tên',
                phone: orderForm.customerPhone || 'Chưa có SĐT',
                email: orderForm.customerEmail || 'Chưa có email'
            },
            items: orderForm.items || [],
            subtotal: subtotal,
            discount: orderForm.discount || 0,
            discountAmount: discountAmount,
            totalAmount: totalAmount,
            paymentMethod: paymentMethod,
            createdAt: new Date().toISOString(),
            status: 'DRAFT'
        };

        console.log('Order details prepared:', orderDetails); // Debug log
        setSelectedOrderDetails(orderDetails);
        setShowOrderDetailsModal(true);
        console.log('Modal state set to true'); // Debug log

        // Force a re-render
        setTimeout(() => {
            console.log('After timeout - Modal state:', showOrderDetailsModal);
            console.log('Selected details:', selectedOrderDetails);
        }, 100);
    };

    const handleCloseOrderDetails = () => {
        setShowOrderDetailsModal(false);
        setSelectedOrderDetails(null);
    };

    // ===== CUSTOMER SEARCH FUNCTIONS =====
    const handleCustomerSearch = async (searchTerm) => {
        if (!searchTerm.trim()) {
            setSearchedCustomers([]);
            return;
        }

        // Check if it's a phone number (only digits and has at least 9 characters)
        const isPhoneNumber = /^\d{9,}$/.test(searchTerm.replace(/[\s\-\(\)]/g, ''));

        if (isPhoneNumber) {
            setSearchingCustomer(true);
            try {
                console.log('Searching customer by phone:', searchTerm);
                const response = await searchCustomers(searchTerm);

                if (response && response.data) {
                    // If customer found, auto-select them
                    const customer = response.data;
                    console.log('Customer found:', customer);

                    setOrderForm(prev => ({
                        ...prev,
                        customerId: customer.id,
                        customerName: customer.fullName || customer.name || '',
                        customerPhone: customer.phone || '',
                        customerEmail: customer.email || ''
                    }));

                    setSearchedCustomers([customer]);
                } else {
                    setSearchedCustomers([]);
                    console.log('No customer found for phone:', searchTerm);
                }
            } catch (error) {
                console.error('Error searching customer by phone:', error);
                setSearchedCustomers([]);
            } finally {
                setSearchingCustomer(false);
            }
        }
    };

    const handleCustomerSearchChange = (e) => {
        const value = e.target.value;
        setCustomerSearchTerm(value);

        // Debounce search to avoid too many API calls
        if (window.searchTimeout) {
            clearTimeout(window.searchTimeout);
        }

        window.searchTimeout = setTimeout(() => {
            handleCustomerSearch(value);
        }, 500); // Wait 500ms after user stops typing
    };

    // Reset customer data to initial state
    const resetCustomerData = () => {
        setOrderForm(prev => ({
            ...prev,
            customerId: "",
            customerName: "",
            customerPhone: "",
            customerEmail: "",
            deliveryAddress: ""
        }));
        setNewCustomer({
            fullName: "",
            phone: "",
            email: "",
            address: ""
        });
        setCustomerSearchTerm("");
        setSearchedCustomers([]);
        setSearchingCustomer(false);
        setSearchCustomer("");

        // Clear any pending search timeout
        if (window.searchTimeout) {
            clearTimeout(window.searchTimeout);
        }
    };

    // ===== CALCULATIONS =====
    const subtotal = orderForm.items.reduce((sum, item) => sum + item.totalPrice, 0);
    const discountAmount = orderForm.discount || 0; // Discount is now direct amount, not percentage
    const totalAmount = subtotal - discountAmount;

    // ===== FORM SUBMISSION =====
    const handleSubmitOrder = async () => {
        try {
            // Validation
            if (!orderForm.customerId) {
                alert("Vui lòng chọn khách hàng");
                return;
            }

            if (orderForm.items.length === 0) {
                alert("Vui lòng thêm ít nhất một sản phẩm");
                return;
            }

            setLoading(true);

            const orderData = {
                customerId: orderForm.customerId,
                items: orderForm.items.map(item => ({
                    skuId: item.skuId || item.productId, // Ưu tiên skuId, fallback productId
                    quantity: item.quantity,
                    imeis: item.imeis || [] // Backend yêu cầu imeis array
                })),
                notes: orderForm.note || "", // Backend cần notes, không phải note
                discount: orderForm.discount || 0,
                paymentMethod: paymentMethod
            };

            console.log("🔄 [CreateOrder] Preparing order data:", orderData);
            console.log("📋 [CreateOrder] Order validation:");
            console.log("   - Customer ID:", orderData.customerId);
            console.log("   - Items count:", orderData.items.length);
            orderData.items.forEach((item, index) => {
                console.log(`   - Item ${index + 1}:`, {
                    skuId: item.skuId,
                    quantity: item.quantity,
                    imeis: item.imeis?.length || 0
                });
            });
            console.log("   - Notes:", orderData.notes);
            console.log("   - Discount:", orderData.discount);
            console.log("   - Payment method:", orderData.paymentMethod);

            const createdOrder = await createOrder(orderData);

            alert("Tạo đơn hàng thành công!");

            // Nếu phương thức thanh toán là chuyển khoản, hiển thị QR code
            if (paymentMethod === "TRANSFER") {
                await generatePaymentQR(createdOrder);
            } else {
                navigate(`/orders/${createdOrder.id}`);
            }
        } catch (error) {
            alert("Không thể tạo đơn hàng: " + (error.message || "Lỗi không xác định"));
        } finally {
            setLoading(false);
        }
    };

    // ===== QR CODE GENERATION =====
    const generatePaymentQR = async (orderData) => {
        try {
            console.log("🔄 [CreateOrder] Getting QR code from order response:", orderData);
            console.log("🔍 [DEBUG] Checking order data structure:");
            console.log("   - orderData.urlQRMomo:", orderData.urlQRMomo);
            console.log("   - orderData.qrCodeUrl:", orderData.qrCodeUrl);
            console.log("   - orderData.momo:", orderData.momo);
            if (orderData.momo) {
                console.log("   - orderData.momo.qrCodeUrl:", orderData.momo.qrCodeUrl);
                console.log("   - orderData.momo.deeplink:", orderData.momo.deeplink);
                console.log("   - orderData.momo.payUrl:", orderData.momo.payUrl);
            }

            // Lưu payUrl nếu có
            if (orderData.momo.payUrl) {
                setPaymentUrl(orderData.momo.payUrl);
            }

            // Kiểm tra xem order response có QR URL không (từ PaymentResponseDTO hoặc backend)
            if (orderData.urlQRMomo) {
                console.log("✅ [CreateOrder] Creating QR from urlQRMomo:", orderData.urlQRMomo);

                

                // Tạo QR code từ urlQRMomo
                const qrCodeDataURL = await QRCode.toDataURL(orderData.urlQRMomo, {
                    width: 256,
                    margin: 2,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    }
                });

                setQrCodeData(qrCodeDataURL);
                setQrCodeType('system');
                setShowQRCode(true);
                return;
            }

            // Kiểm tra qrCodeUrl (mapped từ backend)
            if (orderData.qrCodeUrl) {
                console.log("✅ [CreateOrder] Creating QR from qrCodeUrl:", orderData.qrCodeUrl);

                // Lưu payUrl nếu có
                if (orderData.payUrl) {
                    setPaymentUrl(orderData.payUrl);
                }

                // Tạo QR code từ qrCodeUrl
                const qrCodeDataURL = await QRCode.toDataURL(orderData.qrCodeUrl, {
                    width: 256,
                    margin: 2,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    }
                });

                setQrCodeData(qrCodeDataURL);
                setQrCodeType('momo');
                setShowQRCode(true);
                return;
            }

            // Kiểm tra trong momo object - ưu tiên qrCodeUrl
            if (orderData.momo && orderData.momo.qrCodeUrl) {
                console.log("✅ [CreateOrder] Creating QR from momo.qrCodeUrl:", orderData.momo.qrCodeUrl);

                // Lưu payUrl nếu có
                if (orderData.momo.payUrl) {
                    setPaymentUrl(orderData.momo.payUrl);
                }

                // Tạo QR code từ momo.qrCodeUrl
                const qrCodeDataURL = await QRCode.toDataURL(orderData.momo.qrCodeUrl, {
                    width: 256,
                    margin: 2,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    }
                });

                setQrCodeData(qrCodeDataURL);
                setQrCodeType('momo');
                setShowQRCode(true);
                return;
            }

            // Kiểm tra MoMo deeplink và tạo QR từ deeplink
            if (orderData.momo && orderData.momo.deeplink) {
                console.log("✅ [CreateOrder] Creating QR from MoMo deeplink:", orderData.momo.deeplink);

                // Lưu payUrl nếu có
                if (orderData.momo.payUrl) {
                    setPaymentUrl(orderData.momo.payUrl);
                }

                // Tạo QR code từ MoMo deeplink
                const qrCodeDataURL = await QRCode.toDataURL(orderData.momo.deeplink, {
                    width: 256,
                    margin: 2,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    }
                });

                setQrCodeData(qrCodeDataURL);
                setQrCodeType('deeplink');
                setShowQRCode(true);
                return;
            }

            // Kiểm tra MoMo payUrl làm fallback
            if (orderData.momo && orderData.momo.payUrl) {
                console.log("✅ [CreateOrder] Creating QR from MoMo payUrl:", orderData.momo.payUrl);

                // Lưu payUrl để sử dụng
                setPaymentUrl(orderData.momo.payUrl);

                // Tạo QR code từ MoMo payUrl
                const qrCodeDataURL = await QRCode.toDataURL(orderData.momo.payUrl, {
                    width: 256,
                    margin: 2,
                    color: {
                        dark: '#000000',
                        light: '#FFFFFF'
                    }
                });

                setQrCodeData(qrCodeDataURL);
                setQrCodeType('momo');
                setShowQRCode(true);
                return;
            }            // Fallback: Tạo QR code thông thường nếu backend không trả về QR URL
            console.log("⚠️ [CreateOrder] No MoMo QR/deeplink from backend, generating fallback QR");

            const totalAmount = orderForm.items.reduce((sum, item) =>
                sum + (item.quantity * item.unitPrice), 0
            ) - (orderForm.discount || 0);

            // Tạo thông tin thanh toán
            const paymentInfo = {
                bankAccount: "1234567890",
                bankName: "VietcomBank",
                amount: totalAmount,
                content: `Thanh toan don hang ${orderData.orderCode || orderData.id}`,
                orderCode: orderData.orderCode || orderData.id
            };

            // Tạo chuỗi QR code cho thanh toán ngân hàng
            const qrString = `BANK:${paymentInfo.bankName}|ACC:${paymentInfo.bankAccount}|AMOUNT:${paymentInfo.amount}|CONTENT:${paymentInfo.content}`;

            // Generate QR code
            const qrCodeDataURL = await QRCode.toDataURL(qrString, {
                width: 256,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            });

            setQrCodeData(qrCodeDataURL);
            setQrCodeType('banking');
            setShowQRCode(true);
        } catch (error) {
            console.error('Error generating QR code:', error);
            alert('Lỗi tạo mã QR thanh toán');
            navigate(`/orders/${orderData.id}`);
        }
    };

    // ===== TEST MOMO QR =====
    const testMoMoQR = async () => {
        try {
            console.log("🧪 [TEST] Testing MoMo deeplink QR generation...");

            const testDeeplink = "momo://app?action=payWithApp&isScanQR=true&serviceType=qr&sid=TU9NT05QVUIyMDIxMDYyOXxUWE4yMDI1MDkwNy00ZjU2OWYxZS0x&v=3.0";

            console.log("🔗 [TEST] Using deeplink:", testDeeplink);

            const qrCodeDataURL = await QRCode.toDataURL(testDeeplink, {
                width: 256,
                margin: 2,
                color: {
                    dark: '#000000',
                    light: '#FFFFFF'
                }
            });

            console.log("✅ [TEST] MoMo QR generated successfully!");
            setQrCodeData(qrCodeDataURL);
            setQrCodeType('deeplink');
            setShowQRCode(true);
        } catch (error) {
            console.error('❌ [TEST] Error generating MoMo QR:', error);
            alert('Lỗi tạo mã QR MoMo test');
        }
    };

    const printQRCode = () => {
        const totalAmount = orderForm.items.reduce((sum, item) =>
            sum + (item.quantity * item.unitPrice), 0
        ) - (orderForm.discount || 0);

        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <html>
                <head>
                    <title>Mã QR Thanh Toán</title>
                    <style>
                        body { 
                            display: flex; 
                            justify-content: center; 
                            align-items: center; 
                            height: 100vh; 
                            margin: 0; 
                            font-family: Arial, sans-serif;
                        }
                        .qr-container {
                            text-align: center;
                            padding: 30px;
                            border: 2px solid #000;
                            border-radius: 10px;
                        }
                        .qr-title {
                            margin-bottom: 20px;
                            font-size: 20px;
                            font-weight: bold;
                        }
                        .qr-image {
                            margin: 20px 0;
                        }
                        .qr-info {
                            margin-top: 20px;
                            font-size: 14px;
                            line-height: 1.5;
                        }
                        .bank-info {
                            background: #f5f5f5;
                            padding: 15px;
                            border-radius: 5px;
                            margin: 10px 0;
                        }
                    </style>
                </head>
                <body>
                    <div class="qr-container">
                        <div class="qr-title">MÃ QR THANH TOÁN</div>
                        <div class="qr-image">
                            <img src="${qrCodeData}" alt="QR Code" />
                        </div>
                        <div class="bank-info">
                            <strong>Ngân hàng:</strong> VietcomBank<br>
                            <strong>Số tài khoản:</strong> 1234567890<br>
                            <strong>Số tiền:</strong> ${formatCurrency(totalAmount)}<br>
                            <strong>Nội dung:</strong> Thanh toan don hang
                        </div>
                        <div class="qr-info">
                            <p><strong>Hướng dẫn thanh toán:</strong></p>
                            <p>1. Mở ứng dụng ngân hàng trên điện thoại</p>
                            <p>2. Chọn chức năng quét QR code</p>
                            <p>3. Quét mã QR ở trên để thanh toán</p>
                            <p><em>Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}</em></p>
                        </div>
                    </div>
                </body>
            </html>
        `);
        printWindow.document.close();
        printWindow.print();
    };

    // Hàm xử lý mở payment URL
    const handlePaymentUrl = () => {
        if (paymentUrl) {
            console.log("🌐 [CreateOrder] Opening payment URL:", paymentUrl);
            window.open(paymentUrl, '_blank');
        } else {
            console.warn("⚠️ [CreateOrder] No payment URL available");
            alert('Không có link thanh toán');
        }
    };

    // Hàm mở MoMo app thông qua payUrl
    const handleOpenMoMo = () => {
        console.log("📱 [CreateOrder] handleOpenMoMo called, paymentUrl:", paymentUrl);

        if (paymentUrl) {
            console.log("📱 [CreateOrder] Opening MoMo app with payUrl:", paymentUrl);

            // Kiểm tra nếu đang ở mobile device
            const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

            if (isMobile) {
                // Trên mobile: Thử mở MoMo app trước
                window.location.href = paymentUrl;

                // Fallback: Mở trong tab mới sau 3 giây nếu app không mở được
                setTimeout(() => {
                    console.log("📱 [CreateOrder] Fallback: Opening MoMo URL in browser");
                    window.open(paymentUrl, '_blank');
                }, 3000);
            } else {
                // Trên desktop: Mở trực tiếp trong tab mới
                console.log("💻 [CreateOrder] Desktop detected, opening MoMo URL in new tab");
                window.open(paymentUrl, '_blank');
            }
        } else {
            console.warn("⚠️ [CreateOrder] No payment URL available for MoMo");
            alert('❌ Không có link thanh toán MoMo!\n\nVui lòng:\n1. Đảm bảo backend trả về payUrl\n2. Kiểm tra console để debug\n3. Thử tạo order mới');
        }
    };

    // Hàm đóng QR modal và reset trạng thái
    const closeQRModal = () => {
        setShowQRCode(false);
        setPaymentUrl(null);
    };

    // ===== RENDER =====
    return (
        <div className="create-order">
            {/* Header */}
            <div className="page-header">
                <div className="header-left">
                    <button onClick={() => navigate("/orders")} className="back-btn">
                        <ArrowLeft size={20} />
                        Quay lại
                    </button>
                    <div className="header-title">
                        <h1 className="page-title">
                            <ShoppingCart size={28} />
                            Tạo đơn hàng mới
                        </h1>
                        <p className="page-subtitle">
                            Thêm khách hàng và sản phẩm để tạo đơn hàng mới
                        </p>
                    </div>
                </div>
                <div className="header-right">
                    <div className="order-progress">
                        <div className={`progress-step ${orderForm.customerId ? 'completed' : 'active'}`}>
                            <User size={16} />
                            <span>Khách hàng</span>
                        </div>
                        <div className={`progress-step ${orderForm.items.length > 0 ? 'completed' : orderForm.customerId ? 'active' : ''}`}>
                            <Package size={16} />
                            <span>Sản phẩm</span>
                        </div>
                        <div className={`progress-step ${orderForm.customerId && orderForm.items.length > 0 ? 'active' : ''}`}>
                            <CreditCard size={16} />
                            <span>Thanh toán</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="create-order-content">
                {/* Customer Section */}
                <div className="form-section">
                    <div className="section-header">
                        <User size={20} />
                        <h2>Thông tin khách hàng</h2>
                    </div>

                    {orderForm.customerId ? (
                        <div className="customer-info-card">
                            <div className="customer-avatar">
                                <User size={24} />
                            </div>
                            <div className="customer-details">
                                <h3 className="customer-name">{orderForm.customerName}</h3>
                                <div className="customer-contact">
                                    <div className="contact-item">
                                        <Phone size={16} />
                                        <span>{orderForm.customerPhone}</span>
                                    </div>
                                    {orderForm.customerEmail && (
                                        <div className="contact-item">
                                            <Mail size={16} />
                                            <span>{orderForm.customerEmail}</span>
                                        </div>
                                    )}
                                    {orderForm.deliveryAddress && (
                                        <div className="contact-item">
                                            <MapPin size={16} />
                                            <span>{orderForm.deliveryAddress}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div className="customer-actions">
                                <button
                                    onClick={resetCustomerData}
                                    className="btn btn-outline btn-sm"
                                >
                                    Đổi khách hàng
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="no-customer-card">
                            <div className="customer-search-form">
                                <div className="customer-search-row">
                                    <div className="search-field">
                                        <label>Tìm KH:</label>
                                        <input
                                            type="text"
                                            placeholder="Nhập tên hoặc SĐT"
                                            className="form-input"
                                            value={customerSearchTerm}
                                            onChange={handleCustomerSearchChange}
                                        />
                                        {searchingCustomer && (
                                            <div style={{ fontSize: '12px', color: '#666', marginTop: '4px' }}>
                                                Đang tìm kiếm...
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="customer-info-row">
                                    <div className="customer-field">
                                        <label>Họ tên:</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={orderForm.customerName || newCustomer.fullName}
                                            onChange={(e) => {
                                                if (orderForm.customerId) {
                                                    // If customer already selected, update order form
                                                    setOrderForm(prev => ({
                                                        ...prev,
                                                        customerName: e.target.value
                                                    }));
                                                } else {
                                                    // Otherwise update new customer form
                                                    setNewCustomer(prev => ({
                                                        ...prev,
                                                        fullName: e.target.value
                                                    }));
                                                }
                                            }}
                                        />
                                    </div>
                                    <div className="customer-field">
                                        <label>SĐT:</label>
                                        <input
                                            type="text"
                                            className="form-input"
                                            value={orderForm.customerPhone || newCustomer.phone}
                                            onChange={(e) => {
                                                if (orderForm.customerId) {
                                                    setOrderForm(prev => ({
                                                        ...prev,
                                                        customerPhone: e.target.value
                                                    }));
                                                } else {
                                                    setNewCustomer(prev => ({
                                                        ...prev,
                                                        phone: e.target.value
                                                    }));
                                                }
                                            }}
                                        />
                                    </div>
                                    <div className="customer-field">
                                        <label>Email:</label>
                                        <input
                                            type="email"
                                            className="form-input"
                                            placeholder="example@email.com"
                                            value={orderForm.customerEmail || newCustomer.email}
                                            onChange={(e) => {
                                                if (orderForm.customerId) {
                                                    setOrderForm(prev => ({
                                                        ...prev,
                                                        customerEmail: e.target.value
                                                    }));
                                                } else {
                                                    setNewCustomer(prev => ({
                                                        ...prev,
                                                        email: e.target.value
                                                    }));
                                                }
                                            }}
                                        />
                                    </div>
                                </div>

                                {/* Customer found notification */}
                                {orderForm.customerId && (
                                    <div style={{
                                        marginTop: '12px',
                                        padding: '8px 12px',
                                        backgroundColor: '#ecfdf5',
                                        border: '1px solid #10b981',
                                        borderRadius: '6px',
                                        fontSize: '14px',
                                        color: '#059669'
                                    }}>
                                        ✓ Đã tìm thấy khách hàng: {orderForm.customerName} - {orderForm.customerPhone}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* Products Section */}
                <div className="form-section">
                    <div className="section-header">
                        <Package size={20} />
                        <h2>Sản phẩm</h2>
                        <div className="product-actions">
                            <button
                                onClick={() => {
                                    console.log("📱 Camera IMEI Scanner button clicked");
                                    // Prevent multiple rapid clicks
                                    if (showImeiScanner || searchingVariant || cameraActive) {
                                        console.log("Scanner already active, ignoring click");
                                        return;
                                    }
                                    setCameraActive(true);
                                    setShowImeiScanner(true);
                                }}
                                className="btn btn-primary"
                                disabled={searchingVariant || cameraActive}
                            >
                                <Scan size={16} />
                                {searchingVariant ? "Đang tìm..." : cameraActive ? "Camera đang mở..." : "📱 Quét Camera"}
                            </button>

                            <button
                                onClick={() => {
                                    console.log("🧪 Debug modal button clicked");
                                    setShowDebugModal(true);
                                }}
                                className="btn btn-outline"
                                style={{ marginLeft: '8px' }}
                                disabled={searchingVariant}
                            >
                                🧪 Debug
                            </button>

                            {/* Test button for manual IMEI input */}
                            <button
                                onClick={() => {
                                    const testIMEI = prompt("Nhập IMEI test:");
                                    if (testIMEI) {
                                        console.log("Testing with IMEI:", testIMEI);
                                        handleImeiScan(testIMEI);
                                    }
                                }}
                                className="btn btn-outline btn-sm"
                                style={{ marginLeft: '8px' }}
                            >
                                Test IMEI
                            </button>
                        </div>
                    </div>

                    {/* Found Variant Display */}
                    {foundVariant && (
                        <div style={{
                            marginBottom: '20px',
                            padding: '16px',
                            backgroundColor: '#f0f9ff',
                            border: '2px solid #0ea5e9',
                            borderRadius: '8px',
                            position: 'relative'
                        }}>
                            <button
                                onClick={clearFoundVariant}
                                style={{
                                    position: 'absolute',
                                    top: '8px',
                                    right: '8px',
                                    background: 'transparent',
                                    border: 'none',
                                    fontSize: '18px',
                                    cursor: 'pointer',
                                    color: '#64748b',
                                    padding: '4px'
                                }}
                                title="Đóng"
                            >
                                <X size={16} />
                            </button>
                            <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                marginBottom: '12px',
                                fontSize: '16px',
                                fontWeight: '600',
                                color: '#0369a1'
                            }}>
                                <Package size={18} style={{ marginRight: '8px' }} />
                                Sản phẩm tìm thấy
                            </div>
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                                gap: '12px',
                                fontSize: '14px'
                            }}>
                                <div>
                                    <strong>Tên sản phẩm:</strong><br />
                                    {foundVariant.productName + ' ' + foundVariant.variantName || 'Không có tên'}
                                </div>
                                {foundVariant.sku && (
                                    <div>
                                        <strong>SKU:</strong><br />
                                        {foundVariant.sku}
                                    </div>
                                )}
                                {foundVariant.imei && (
                                    <div>
                                        <strong>IMEI:</strong><br />
                                        {foundVariant.imei}
                                    </div>
                                )}
                                {foundVariant.brandName && (
                                    <div>
                                        <strong>Thương hiệu:</strong><br />
                                        {foundVariant.brandName}
                                    </div>
                                )}

                                {foundVariant.color && (
                                    <div>
                                        <strong>Màu sắc:</strong><br />
                                        {foundVariant.color}
                                    </div>
                                )}
                                {foundVariant.storageGb && (
                                    <div>
                                        <strong>Dung lượng:</strong><br />
                                        {foundVariant.storageGb}
                                    </div>
                                )}
                                {(foundVariant.unitPrice) && (
                                    <div>
                                        <strong>Giá:</strong><br />
                                        {formatCurrency(foundVariant.unitPrice)}
                                    </div>
                                )}
                            </div>
                            <div style={{
                                marginTop: '12px',
                                fontSize: '13px',
                                color: '#059669',
                                fontWeight: '500'
                            }}>
                                ✓ Sản phẩm đã được thêm vào đơn hàng
                            </div>
                        </div>
                    )}

                    {orderForm.items.length > 0 ? (
                        <div className="items-list">
                            {orderForm.items.map((item, index) => (
                                <div key={index} className="item-row">
                                    <div className="item-info">
                                        <h4>{item.name || item.productName}</h4>
                                        {/* <p>SKU: {item.sku || item.code || 'N/A'}</p> */}
                                        <p>Đơn giá: {formatCurrency(item.unitPrice)}</p>
                                        {item.brandName && <p>Thương hiệu: {item.brand}</p>}
                                        {item.color && <p>Màu sắc: {item.color}</p>}
                                        {item.storageGb && <p>Dung lượng: {item.storageGb}GB</p>}
                                    </div>

                                    <div className="quantity-controls">
                                        <button
                                            onClick={() => handleUpdateQuantity(index, item.quantity - 1)}
                                            className="qty-btn"
                                        >
                                            <Minus size={16} />
                                        </button>

                                        <input
                                            type="number"
                                            value={item.quantity}
                                            onChange={(e) => handleUpdateQuantity(index, parseInt(e.target.value) || 0)}
                                            className="qty-input"
                                            min="1"
                                        />

                                        <button
                                            onClick={() => handleUpdateQuantity(index, item.quantity + 1)}
                                            className="qty-btn"
                                        >
                                            <Plus size={16} />
                                        </button>
                                    </div>

                                    <div className="item-total">
                                        {formatCurrency(item.totalPrice)}
                                    </div>

                                    <button
                                        onClick={() => handleRemoveItem(index)}
                                        className="remove-btn"
                                    >
                                        <X size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="no-items">
                            <p>Chưa có sản phẩm nào</p>
                        </div>
                    )}
                </div>

                {/* Order Summary */}
                <div className="form-section">
                    <div className="section-header">
                        <Calculator size={20} />
                        <h2>Tổng kết đơn hàng</h2>
                    </div>

                    <div className="order-summary">
                        <div className="summary-row">
                            <span>Tạm tính:</span>
                            <span>{formatCurrency(subtotal)}</span>
                        </div>

                        <div className="summary-row">
                            <span>Giảm giá:</span>
                            <div className="discount-input">
                                <input
                                    type="number"
                                    value={orderForm.discount}
                                    onChange={(e) => setOrderForm({
                                        ...orderForm,
                                        discount: Math.max(0, Math.min(subtotal, parseFloat(e.target.value) || 0))
                                    })}
                                    className="discount-field"
                                    min="0"
                                    max={subtotal}
                                    placeholder="0"
                                    style={{ width: '120px' }}
                                />
                                <span style={{ fontSize: '14px', color: '#666' }}>VNĐ</span>
                            </div>
                        </div>

                        <div className="payment-method-section">
                            <h4 className="payment-title">Phương thức thanh toán</h4>
                            <div className="payment-method-cards">
                                <div
                                    className={`payment-card ${paymentMethod === "CASH" ? "active" : ""}`}
                                    onClick={() => setPaymentMethod("CASH")}
                                >
                                    <div className="payment-icon">
                                        <Banknote size={24} />
                                    </div>
                                    <div className="payment-info">
                                        <h5>Tiền mặt</h5>
                                        <p>Thanh toán trực tiếp</p>
                                    </div>
                                    <div className="payment-radio">
                                        <input
                                            type="radio"
                                            value="CASH"
                                            checked={paymentMethod === "CASH"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div
                                    className={`payment-card ${paymentMethod === "CARD" ? "active" : ""}`}
                                    onClick={() => setPaymentMethod("CARD")}
                                >
                                    <div className="payment-icon">
                                        <CreditCard size={24} />
                                    </div>
                                    <div className="payment-info">
                                        <h5>Thẻ tín dụng</h5>
                                        <p>Thanh toán qua thẻ</p>
                                    </div>
                                    <div className="payment-radio">
                                        <input
                                            type="radio"
                                            value="CARD"
                                            checked={paymentMethod === "CARD"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div
                                    className={`payment-card ${paymentMethod === "TRANSFER" ? "active" : ""}`}
                                    onClick={() => setPaymentMethod("TRANSFER")}
                                >
                                    <div className="payment-icon">
                                        <QrCode size={24} />
                                    </div>
                                    <div className="payment-info">
                                        <h5>Chuyển khoản</h5>
                                        <p>Thanh toán qua QR code</p>
                                    </div>
                                    <div className="payment-radio">
                                        <input
                                            type="radio"
                                            value="TRANSFER"
                                            checked={paymentMethod === "TRANSFER"}
                                            onChange={(e) => setPaymentMethod(e.target.value)}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="summary-row total">
                            <span>Tổng cộng:</span>
                            <span>{formatCurrency(totalAmount)}</span>
                        </div>

                        {/* Debug info
                        <div style={{ fontSize: '10px', color: '#666', marginTop: '5px' }}>
                            Debug: Modal={showOrderDetailsModal ? 'true' : 'false'} | Details={selectedOrderDetails ? 'exist' : 'null'} | Customer={orderForm.customerId || 'none'} | Items={orderForm.items?.length || 0}
                        </div> */}
                    </div>
                </div>

                {/* Additional Info */}
                <div className="form-section">
                    <h3>Thông tin bổ sung</h3>

                    <div className="form-group">
                        <label>Ghi chú:</label>
                        <textarea
                            value={orderForm.note}
                            onChange={(e) => setOrderForm({ ...orderForm, note: e.target.value })}
                            placeholder="Ghi chú thêm về đơn hàng (tùy chọn)"
                            rows="3"
                        />
                    </div>
                </div>

                {/* Submit Section */}
                <div className="form-section submit-section">
                    <div className="submit-summary">
                        <div className="submit-info">
                            <ShoppingBag size={24} />
                            <div>
                                <h3>Sẵn sàng tạo đơn hàng</h3>
                                <p>
                                    {orderForm.items.length} sản phẩm • {formatCurrency(totalAmount)}
                                    {paymentMethod === "CASH" && " • Tiền mặt"}
                                    {paymentMethod === "CARD" && " • Thẻ tín dụng"}
                                    {paymentMethod === "TRANSFER" && " • Thanh toán QR"}
                                </p>
                            </div>
                        </div>
                        <div className="order-actions">
                            <button
                                onClick={handleShowOrderDetails}
                                disabled={!orderForm.customerId || orderForm.items.length === 0}
                                className="btn btn-outline btn-large"
                            >
                                <Package size={20} />
                                Xem chi tiết
                            </button>
                            <button
                                onClick={handleSubmitOrder}
                                disabled={loading || !orderForm.customerId || orderForm.items.length === 0}
                                className="btn btn-primary btn-large submit-btn"
                            >
                                {loading ? (
                                    "Đang tạo đơn hàng..."
                                ) : (
                                    <>
                                        <Save size={20} />
                                        Tạo đơn hàng
                                    </>
                                )}
                            </button>
                            <button
                                onClick={testMoMoQR}
                                className="btn btn-secondary btn-large"
                                style={{ backgroundColor: '#00a86b', color: 'white' }}
                            >
                                📱 Test MoMo QR
                            </button>
                        </div>
                    </div>
                    {(!orderForm.customerId || orderForm.items.length === 0) && (
                        <div className="submit-requirements">
                            <p>Để tạo đơn hàng, vui lòng:</p>
                            <ul>
                                {!orderForm.customerId && <li>Chọn khách hàng</li>}
                                {orderForm.items.length === 0 && <li>Thêm ít nhất một sản phẩm</li>}
                            </ul>
                        </div>
                    )}
                </div>
            </div>

            {/* Customer Modal */}
            {showCustomerModal && (
                <div className="modal-overlay">
                    <div className="modal-content customer-modal">
                        <div className="modal-header">
                            <div className="header-title">
                                <User size={20} />
                                <h3>Chọn khách hàng</h3>
                                <span className="customer-count">({filteredCustomers.length} khách hàng)</span>
                            </div>
                            <button onClick={() => setShowCustomerModal(false)} className="close-btn">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-body">
                            {/* Search and Quick Actions */}
                            <div className="search-section">
                                <div className="search-box">
                                    <Search size={16} />
                                    <input
                                        type="text"
                                        placeholder="Tìm kiếm theo tên, SĐT, email..."
                                        value={searchCustomer}
                                        onChange={(e) => setSearchCustomer(e.target.value)}
                                    />
                                    {searchCustomer && (
                                        <button
                                            onClick={() => setSearchCustomer("")}
                                            className="clear-search"
                                        >
                                            <X size={14} />
                                        </button>
                                    )}
                                </div>

                                <div className="quick-actions">
                                    <button
                                        onClick={() => {
                                            setShowCustomerModal(false);
                                            setShowCustomerQRScanner(true);
                                        }}
                                        className="btn btn-outline btn-sm"
                                        title="Quét QR khách hàng"
                                    >
                                        <QrCode size={14} />
                                        Quét QR
                                    </button>
                                </div>
                            </div>

                            {/* Customer List */}
                            <div className="customer-list">
                                <div className="list-header">
                                    <h4>Danh sách khách hàng</h4>
                                    {searchCustomer && (
                                        <span className="search-result">
                                            Tìm thấy {filteredCustomers.length} kết quả
                                        </span>
                                    )}
                                </div>

                                <div className="customer-grid">
                                    {filteredCustomers.length > 0 ? (
                                        filteredCustomers.map(customer => {
                                            const tierDisplay = getCustomerTierDisplay(customer.tier);
                                            const stats = getCustomerStats(customer);

                                            return (
                                                <div
                                                    key={customer.id}
                                                    onClick={() => handleSelectCustomer(customer)}
                                                    className="customer-card"
                                                >
                                                    <div className="customer-avatar">
                                                        <span className="avatar-text">
                                                            {getCustomerDisplayName(customer).charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div className="customer-info">
                                                        <div className="customer-name-row">
                                                            <h4>{getCustomerDisplayName(customer)}</h4>
                                                            {tierDisplay && (
                                                                <span className={`tier-badge ${tierDisplay.class}`}>
                                                                    {tierDisplay.text}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="customer-details">
                                                            <p className="phone">
                                                                <Phone size={12} />
                                                                {customer.phone}
                                                            </p>
                                                            {customer.email && (
                                                                <p className="email">
                                                                    <Mail size={12} />
                                                                    {customer.email}
                                                                </p>
                                                            )}
                                                            {customer.address && (
                                                                <p className="address">
                                                                    <MapPin size={12} />
                                                                    {customer.address.length > 40 ?
                                                                        customer.address.substring(0, 40) + '...' :
                                                                        customer.address}
                                                                </p>
                                                            )}
                                                        </div>
                                                        <div className="customer-stats">
                                                            <span className="stat orders">
                                                                📦 {stats.orders} đơn
                                                            </span>
                                                            <span className="stat spending">
                                                                💰 {formatCurrency(stats.spending)}
                                                            </span>
                                                            {stats.lastOrder && (
                                                                <span className="stat last-order">
                                                                    🕒 {stats.lastOrder}
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="select-indicator">
                                                        <User size={16} />
                                                    </div>
                                                </div>
                                            );
                                        })
                                    ) : (
                                        <div className="no-results">
                                            <Search size={48} />
                                            <h4>Không tìm thấy khách hàng</h4>
                                            <p>
                                                {searchCustomer ?
                                                    `Không tìm thấy khách hàng với từ khóa "${searchCustomer}"` :
                                                    'Chưa có khách hàng nào trong hệ thống'
                                                }
                                            </p>
                                            {searchCustomer && (
                                                <button
                                                    onClick={() => setSearchCustomer("")}
                                                    className="btn btn-outline btn-sm"
                                                >
                                                    Xóa bộ lọc
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Create New Customer */}
                            <div className="create-customer-section">
                                <div className="section-divider">
                                    <span>Hoặc tạo khách hàng mới</span>
                                </div>

                                <div className="new-customer-form">
                                    <div className="form-header">
                                        <User size={18} />
                                        <span>Thông tin khách hàng mới</span>
                                    </div>

                                    <div className="form-content">
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>
                                                    <span className="required">*</span>
                                                    Họ tên
                                                </label>
                                                <input
                                                    type="text"
                                                    placeholder="Ví dụ: Nguyễn Văn A"
                                                    value={newCustomer.fullName}
                                                    onChange={(e) => setNewCustomer({ ...newCustomer, fullName: e.target.value })}
                                                    className={`${validateCustomerField('fullName', newCustomer.fullName) ? 'valid' : newCustomer.fullName ? 'invalid' : ''}`}
                                                    required
                                                />
                                                {newCustomer.fullName && !validateCustomerField('fullName', newCustomer.fullName) && (
                                                    <span className="error-message">Tên phải có ít nhất 2 ký tự</span>
                                                )}
                                            </div>
                                            <div className="form-group">
                                                <label>
                                                    <span className="required">*</span>
                                                    Số điện thoại
                                                </label>
                                                <input
                                                    type="tel"
                                                    placeholder="Ví dụ: 0901234567"
                                                    value={newCustomer.phone}
                                                    onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                                                    className={`${validateCustomerField('phone', newCustomer.phone) ? 'valid' : newCustomer.phone ? 'invalid' : ''}`}
                                                    required
                                                />
                                                {newCustomer.phone && !validateCustomerField('phone', newCustomer.phone) && (
                                                    <span className="error-message">Số điện thoại không đúng định dạng (10-11 số)</span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Email</label>
                                                <input
                                                    type="email"
                                                    placeholder="Ví dụ: example@email.com"
                                                    value={newCustomer.email}
                                                    onChange={(e) => setNewCustomer({ ...newCustomer, email: e.target.value })}
                                                    className={`${newCustomer.email ? (validateCustomerField('email', newCustomer.email) ? 'valid' : 'invalid') : ''}`}
                                                />
                                                {newCustomer.email && !validateCustomerField('email', newCustomer.email) && (
                                                    <span className="error-message">Email không đúng định dạng</span>
                                                )}
                                            </div>
                                            <div className="form-group">
                                                <label>Địa chỉ</label>
                                                <input
                                                    type="text"
                                                    placeholder="Ví dụ: 123 Đường ABC, Quận 1, TP.HCM"
                                                    value={newCustomer.address}
                                                    onChange={(e) => setNewCustomer({ ...newCustomer, address: e.target.value })}
                                                />
                                            </div>
                                        </div>

                                        <div className="form-actions">
                                            <button
                                                onClick={handleCreateNewCustomer}
                                                className="btn btn-primary"
                                                disabled={!newCustomer.fullName.trim() || !newCustomer.phone.trim()}
                                            >
                                                <Plus size={16} />
                                                Tạo và chọn khách hàng
                                            </button>
                                            <button
                                                onClick={() => setNewCustomer({ fullName: "", phone: "", email: "", address: "" })}
                                                className="btn btn-outline btn-sm"
                                            >
                                                <X size={16} />
                                                Xóa form
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Product Modal */}
            {showProductModal && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <div className="modal-header">
                            <h3>Chọn sản phẩm</h3>
                            <button onClick={() => setShowProductModal(false)} className="close-btn">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="search-box">
                                <Search size={16} />
                                <input
                                    type="text"
                                    placeholder="Tìm kiếm sản phẩm..."
                                    value={searchProduct}
                                    onChange={(e) => setSearchProduct(e.target.value)}
                                />
                            </div>

                            <div className="product-list">
                                {filteredProducts.map(product => (
                                    <div
                                        key={product.id}
                                        onClick={() => handleAddProduct(product)}
                                        className="product-item"
                                    >
                                        <h4>{product.name}</h4>
                                        <p>Sản phẩm: {product.sku}</p>
                                        <p className="price">{formatCurrency(product.price)}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* QR Code Modal */}
            {showQRCode && (
                <div className="modal-overlay" onClick={closeQRModal}>
                    <div className="qr-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="qr-modal-header">
                            <h3>
                                {qrCodeType === 'deeplink'
                                    ? 'Mã QR Thanh Toán - MoMo Deeplink'
                                    : qrCodeType === 'momo'
                                        ? 'Mã QR Thanh Toán - MoMo'
                                        : qrCodeType === 'system'
                                            ? 'Mã QR Thanh Toán - Hệ Thống'
                                            : 'Mã QR Thanh Toán - Chuyển Khoản'}
                            </h3>
                            <button
                                onClick={closeQRModal}
                                className="close-btn"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="qr-modal-content">
                            {qrCodeData ? (
                                <>
                                    <div className="bank-info">
                                        <h4>
                                            {qrCodeType === 'deeplink'
                                                ? 'Thanh toán qua ứng dụng MoMo (Deeplink):'
                                                : qrCodeType === 'momo'
                                                    ? 'Thanh toán qua ứng dụng MoMo:'
                                                    : qrCodeType === 'system'
                                                        ? 'Thanh toán qua QR Code hệ thống:'
                                                        : 'Thông tin chuyển khoản:'}
                                        </h4>

                                        {(qrCodeType === 'deeplink' || qrCodeType === 'momo') ? (
                                            /* MoMo QR Info */
                                            <>
                                                <p><strong>Phương thức:</strong> Quét mã QR bằng ứng dụng MoMo</p>
                                                <p><strong>Số tiền:</strong> {formatCurrency(
                                                    orderForm.items.reduce((sum, item) =>
                                                        sum + (item.quantity * item.unitPrice), 0
                                                    ) - (orderForm.discount || 0)
                                                )}</p>
                                                <p><strong>Hướng dẫn:</strong> Mở ứng dụng MoMo → Quét mã QR → Xác nhận thanh toán</p>
                                                {qrCodeType === 'deeplink' && (
                                                    <p><strong>Loại:</strong> 🔥 MoMo Deeplink (Mở trực tiếp app)</p>
                                                )}
                                                <p><strong>Trạng thái:</strong> Chờ thanh toán</p>
                                            </>
                                        ) : qrCodeType === 'system' ? (
                                            /* System QR Info */
                                            <>
                                                <p><strong>Phương thức:</strong> Quét mã QR để thanh toán</p>
                                                <p><strong>Số tiền:</strong> {formatCurrency(
                                                    orderForm.items.reduce((sum, item) =>
                                                        sum + (item.quantity * item.unitPrice), 0
                                                    ) - (orderForm.discount || 0)
                                                )}</p>
                                                <p><strong>Nguồn:</strong> Hệ thống backend</p>
                                                <p><strong>Trạng thái:</strong> Chờ thanh toán</p>
                                            </>
                                        ) : (
                                            /* Bank Transfer Info */
                                            <>
                                                <p><strong>Ngân hàng:</strong> VietcomBank</p>
                                                <p><strong>Số tài khoản:</strong> 1234567890</p>
                                                <p><strong>Chủ tài khoản:</strong> CỬA HÀNG ĐIỆN THOẠI ABC</p>
                                                <p><strong>Số tiền:</strong> {formatCurrency(
                                                    orderForm.items.reduce((sum, item) =>
                                                        sum + (item.quantity * item.unitPrice), 0
                                                    ) - (orderForm.discount || 0)
                                                )}</p>
                                                <p><strong>Nội dung:</strong> Thanh toan don hang</p>
                                            </>
                                        )}
                                    </div>

                                    <div className="qr-code-container">
                                        {/* Display QR based on type */}
                                        {qrCodeType === 'deeplink' ? (
                                            // Display MoMo deeplink QR
                                            <div className="momo-deeplink-qr">
                                                <img src={qrCodeData} alt="MoMo Deeplink QR Code" className="qr-image" />
                                                <p className="qr-instruction">
                                                    📱 Mở ứng dụng MoMo và quét mã QR này để thanh toán
                                                </p>
                                                <p className="qr-source">🔥 Mã QR MoMo Deeplink</p>
                                            </div>
                                        ) : qrCodeType === 'momo' ? (
                                            // Display MoMo URL QR
                                            <div className="momo-qr">
                                                <img src={qrCodeData} alt="MoMo QR Code" className="qr-image" />
                                                <p className="qr-instruction">
                                                    📱 Quét mã QR này bằng ứng dụng MoMo để thanh toán
                                                </p>
                                                <p className="qr-source">💳 Mã QR MoMo</p>
                                            </div>
                                        ) : qrCodeType === 'system' ? (
                                            // Display System QR
                                            <div className="system-qr">
                                                <img src={qrCodeData} alt="System QR Code" className="qr-image" />
                                                <p className="qr-instruction">
                                                    Quét mã QR này để thanh toán
                                                </p>
                                                <p className="qr-source">⚙️ Mã QR từ hệ thống</p>
                                            </div>
                                        ) : (
                                            // Display banking QR fallback
                                            <div className="banking-qr">
                                                <img src={qrCodeData} alt="Banking QR Code" className="qr-image" />
                                                <p className="qr-instruction">
                                                    Khách hàng quét mã QR này bằng ứng dụng ngân hàng để thanh toán
                                                </p>
                                                <p className="qr-source">🏦 Mã QR chuyển khoản ngân hàng</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="qr-actions">
                                        <button
                                            onClick={printQRCode}
                                            className="btn btn-primary"
                                        >
                                            🖨️ In mã QR
                                        </button>

                                        {/* Luôn hiển thị nút MoMo để test */}
                                        <button
                                            onClick={handleOpenMoMo}
                                            className="btn btn-info"
                                            style={{
                                                marginLeft: '10px',
                                                backgroundColor: '#e91e63',
                                                borderColor: '#e91e63',
                                                color: 'white'
                                            }}
                                        >
                                            📱 Mở MoMo
                                        </button>
                                        <button
                                            onClick={() => {
                                                closeQRModal();
                                                navigate("/orders");
                                            }}
                                            className="btn btn-secondary"
                                        >
                                            Hoàn thành
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div className="qr-loading">
                                    <p>Đang tạo mã QR...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Debug Modal */}
            {showDebugModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '20px',
                        borderRadius: '8px',
                        minWidth: '400px'
                    }}>
                        <h3>🧪 Debug IMEI Scanner</h3>
                        <p>Modal is working! showDebugModal = {showDebugModal.toString()}</p>
                        <div style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>
                            <p>Current state:</p>
                            <p>- foundVariant: {foundVariant ? 'Yes' : 'No'}</p>
                            <p>- searchingVariant: {searchingVariant ? 'Yes' : 'No'}</p>
                            <p>- products length: {products.length}</p>
                        </div>
                        <input
                            type="text"
                            placeholder="Nhập IMEI test"
                            style={{
                                width: '100%',
                                padding: '8px',
                                margin: '10px 0'
                            }}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter' && e.target.value.trim()) {
                                    console.log("Testing with IMEI:", e.target.value);
                                    setShowDebugModal(false);
                                    handleImeiScan(e.target.value);
                                }
                            }}
                        />
                        <div style={{ marginTop: '10px' }}>
                            <button
                                onClick={() => setShowDebugModal(false)}
                                style={{ marginRight: '10px' }}
                            >
                                Đóng
                            </button>
                            <button
                                onClick={() => {
                                    console.log("🧪 Testing with sample IMEI...");
                                    setShowDebugModal(false);
                                    handleImeiScan('123456789012345');
                                }}
                                style={{ marginRight: '10px' }}
                            >
                                Test với IMEI mẫu
                            </button>
                            <button
                                onClick={() => {
                                    console.log("🧪 Testing with custom IMEI...");
                                    const testIMEI = prompt("Nhập IMEI để test:");
                                    if (testIMEI) {
                                        setShowDebugModal(false);
                                        handleImeiScan(testIMEI);
                                    }
                                }}
                            >
                                Test Custom
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Camera IMEI Scanner */}
            <IMEIScanner
                isOpen={showImeiScanner}
                onClose={() => {
                    console.log("📱 IMEIScanner onClose called - cleaning up camera");
                    setShowImeiScanner(false);
                    setCameraActive(false);
                    setSearchingVariant(false); // Reset searching state
                }}
                onScanSuccess={(scannedCode) => {
                    console.log("📱 IMEIScanner onScanSuccess called with:", scannedCode);
                    setShowImeiScanner(false); // Close scanner first
                    setCameraActive(false);
                    handleImeiScan(scannedCode);
                }}
                onScanError={(error) => {
                    console.log("📱 IMEIScanner onScanError called with:", error);
                    setCameraActive(false);
                    handleImeiScanError(error);
                    // Don't auto-close on error, let user try again or close manually
                }}
                title="📱 Quét IMEI/Barcode Sản Phẩm"
                subtitle="📱 Camera chỉ quét QR Code. Với barcode vui lòng nhập thủ công số từ mã vạch."
                placeholder="Nhập IMEI/SKU/Barcode sản phẩm..."
                showManualInput={true}
                showInstructions={true}
            />

            {/* Customer QR Scanner Modal */}
            <BarcodeScanner
                isOpen={showCustomerQRScanner}
                onClose={handleCustomerQRScanClose}
                onScanSuccess={handleCustomerQRScanSuccess}
                onScanError={handleCustomerQRScanError}
                title="Quét QR Khách Hàng"
                subtitle="Quét mã QR chứa thông tin khách hàng (SĐT, email, tên...)"
            />

            {/* Order Details Modal */}
            {showOrderDetailsModal && selectedOrderDetails && (
                <div
                    className="modal-overlay"
                    onClick={handleCloseOrderDetails}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 9999
                    }}
                >
                    <div className="order-details-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title">
                                <Package size={24} />
                                <h2>Chi tiết đơn hàng</h2>
                            </div>
                            <button
                                onClick={handleCloseOrderDetails}
                                className="modal-close-btn"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-content">
                            {/* Order Info */}
                            <div className="order-info-section">
                                <div className="section-title">
                                    <h3>Thông tin đơn hàng</h3>
                                </div>
                                <div className="info-grid">
                                    <div className="info-item">
                                        <span className="label">Mã đơn hàng:</span>
                                        <span className="value">{selectedOrderDetails.orderCode}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Trạng thái:</span>
                                        <span className="value status-draft">Nháp</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Ngày tạo:</span>
                                        <span className="value">
                                            {new Date(selectedOrderDetails.createdAt).toLocaleString('vi-VN')}
                                        </span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Phương thức thanh toán:</span>
                                        <span className="value">
                                            {selectedOrderDetails.paymentMethod === 'CASH' ? 'Tiền mặt' : 'Chuyển khoản'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Customer Info */}
                            <div className="customer-info-section">
                                <div className="section-title">
                                    <h3>Thông tin khách hàng</h3>
                                </div>
                                <div className="customer-details">
                                    <div className="customer-avatar">
                                        <User size={24} />
                                    </div>
                                    <div className="customer-text">
                                        <h4>{selectedOrderDetails.customer.name}</h4>
                                        <div className="contact-info">
                                            {selectedOrderDetails.customer.phone && (
                                                <div className="contact-item">
                                                    <Phone size={14} />
                                                    <span>{selectedOrderDetails.customer.phone}</span>
                                                </div>
                                            )}
                                            {selectedOrderDetails.customer.email && (
                                                <div className="contact-item">
                                                    <Mail size={14} />
                                                    <span>{selectedOrderDetails.customer.email}</span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Items List */}
                            <div className="items-section">
                                <div className="section-title">
                                    <h3>Danh sách sản phẩm ({selectedOrderDetails.items.length})</h3>
                                </div>
                                <div className="items-list">
                                    {selectedOrderDetails.items.map((item, index) => (
                                        <div key={index} className="item-row">
                                            <div className="item-info">
                                                <h4>{item.productName}</h4>
                                                <p className="item-sku">Sản phẩm: {item.sku}</p>
                                                {item.imeis && item.imeis.length > 0 && (
                                                    <p className="item-imeis">
                                                        IMEI: {item.imeis.join(', ')}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="item-details">
                                                <div className="quantity">
                                                    <span>SL: {item.quantity}</span>
                                                </div>
                                                <div className="price">
                                                    <span className="unit-price">
                                                        {formatCurrency(item.unitPrice)}
                                                    </span>
                                                    <span className="total-price">
                                                        {formatCurrency(item.totalPrice)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="summary-section">
                                <div className="section-title">
                                    <h3>Tổng kết đơn hàng</h3>
                                </div>
                                <div className="summary-details">
                                    <div className="summary-row">
                                        <span>Tạm tính:</span>
                                        <span>{formatCurrency(selectedOrderDetails.subtotal)}</span>
                                    </div>
                                    {selectedOrderDetails.discount > 0 && (
                                        <div className="summary-row discount">
                                            <span>Giảm giá:</span>
                                            <span>-{formatCurrency(selectedOrderDetails.discountAmount)}</span>
                                        </div>
                                    )}
                                    <div className="summary-row total">
                                        <span>Tổng cộng:</span>
                                        <span>{formatCurrency(selectedOrderDetails.totalAmount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                onClick={handleCloseOrderDetails}
                                className="btn btn-outline"
                            >
                                Đóng
                            </button>
                            <button
                                onClick={() => {
                                    handleCloseOrderDetails();
                                    handleSubmitOrder();
                                }}
                                disabled={loading}
                                className="btn btn-primary"
                            >
                                <Save size={16} />
                                Xác nhận tạo đơn
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* IMEI Scanner Modal */}
            {console.log("Rendering IMEIScanner with showImeiScanner:", showImeiScanner)}

            {/* Debug Modal */}
            {showDebugModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 9999
                }}>
                    <div style={{
                        backgroundColor: 'white',
                        padding: '20px',
                        borderRadius: '8px',
                        minWidth: '400px'
                    }}>
                        <h3>🧪 Debug IMEI Scanner</h3>
                        <div style={{ marginBottom: '10px' }}>
                            <strong>IMEI Scanner State:</strong> {showImeiScanner ? 'OPEN' : 'CLOSED'}
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                            <strong>getVariantByIMEI function:</strong> {typeof getVariantByIMEI}
                        </div>
                        <div style={{ marginBottom: '10px' }}>
                            <strong>Products loaded:</strong> {products.length}
                        </div>
                        <div style={{ marginBottom: '20px' }}>
                            <strong>Search state:</strong> {searchingVariant ? 'SEARCHING' : 'IDLE'}
                        </div>
                        <div>
                            <button onClick={() => setShowDebugModal(false)} style={{ marginRight: '10px' }}>
                                Close
                            </button>
                            <button onClick={() => setShowImeiScanner(true)}>
                                Open IMEI Scanner
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Order Details Modal */}
            {showOrderDetailsModal && selectedOrderDetails && (
                <div className="modal-overlay" onClick={handleCloseOrderDetails}>
                    <div className="order-details-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h3>Chi tiết đơn hàng</h3>
                            <button
                                onClick={handleCloseOrderDetails}
                                className="close-btn"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="modal-body">
                            {/* Customer Info */}
                            <div className="customer-section">
                                <div className="section-title">
                                    <h3>Thông tin khách hàng</h3>
                                </div>
                                <div className="customer-details">
                                    <p><strong>Tên:</strong> {selectedOrderDetails.customerName}</p>
                                    <p><strong>Số điện thoại:</strong> {selectedOrderDetails.customerPhone}</p>
                                    <p><strong>Email:</strong> {selectedOrderDetails.customerEmail}</p>
                                    <p><strong>Địa chỉ:</strong> {selectedOrderDetails.deliveryAddress}</p>
                                </div>
                            </div>

                            {/* Items List */}
                            <div className="items-section">
                                <div className="section-title">
                                    <h3>Danh sách sản phẩm ({selectedOrderDetails.items.length})</h3>
                                </div>
                                <div className="items-list">
                                    {selectedOrderDetails.items.map((item, index) => (
                                        <div key={index} className="item-row">
                                            <div className="item-info">
                                                <h4>{item.productName}</h4>
                                                <p className="item-sku">Sản phẩm: {item.sku}</p>
                                                {item.imeis && item.imeis.length > 0 && (
                                                    <p className="item-imeis">
                                                        IMEI: {item.imeis.join(', ')}
                                                    </p>
                                                )}
                                            </div>
                                            <div className="item-details">
                                                <div className="quantity">
                                                    <span>SL: {item.quantity}</span>
                                                </div>
                                                <div className="price">
                                                    <span className="unit-price">
                                                        {formatCurrency(item.unitPrice)}
                                                    </span>
                                                    <span className="total-price">
                                                        {formatCurrency(item.totalPrice)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Order Summary */}
                            <div className="summary-section">
                                <div className="section-title">
                                    <h3>Tổng kết đơn hàng</h3>
                                </div>
                                <div className="summary-details">
                                    <div className="summary-row">
                                        <span>Tạm tính:</span>
                                        <span>{formatCurrency(selectedOrderDetails.subtotal)}</span>
                                    </div>
                                    <div className="summary-row">
                                        <span>Giảm giá:</span>
                                        <span>-{formatCurrency(selectedOrderDetails.discount || 0)}</span>
                                    </div>
                                    <div className="summary-row total">
                                        <span>Tổng cộng:</span>
                                        <span>{formatCurrency(selectedOrderDetails.totalAmount)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <div className="confirmation-actions">
                                <button
                                    onClick={handleCloseOrderDetails}
                                    className="btn btn-secondary"
                                >
                                    <X size={16} />
                                    Hủy
                                </button>
                                <button
                                    onClick={() => {
                                        handleCloseOrderDetails();
                                        handleSubmitOrder();
                                    }}
                                    disabled={loading}
                                    className="btn btn-primary"
                                >
                                    <Save size={16} />
                                    Xác nhận tạo đơn
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

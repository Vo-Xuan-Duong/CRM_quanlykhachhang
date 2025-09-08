import React, { useState, useEffect } from "react";
import { CreditCard, DollarSign, Clock, CheckCircle, AlertTriangle, Calendar } from "lucide-react";
import "./DebtManagement.css";

// API giả định - bạn sẽ thay thế bằng API thực tế
async function getCustomerDebt(customerId) {
    return {
        totalDebt: 15000000,
        overdueAmount: 5000000,
        nextPaymentDate: "2024-09-15",
        creditLimit: 50000000,
        debts: [
            {
                id: 1,
                invoiceNo: "HD001",
                date: "2024-08-01",
                amount: 8000000,
                paid: 3000000,
                remaining: 5000000,
                dueDate: "2024-08-31",
                status: "overdue",
                description: "iPhone 15 Pro"
            },
            {
                id: 2,
                invoiceNo: "HD002",
                date: "2024-08-15",
                amount: 12000000,
                paid: 2000000,
                remaining: 10000000,
                dueDate: "2024-09-15",
                status: "pending",
                description: "MacBook Air M2"
            }
        ],
        paymentHistory: [
            {
                id: 1,
                date: "2024-08-10",
                amount: 3000000,
                method: "bank_transfer",
                invoiceNo: "HD001",
                note: "Thanh toán một phần"
            },
            {
                id: 2,
                date: "2024-08-20",
                amount: 2000000,
                method: "cash",
                invoiceNo: "HD002",
                note: "Đặt cọc"
            }
        ]
    };
}

async function addPayment(customerId, paymentData) {
    // TODO: Gọi API thêm thanh toán
    console.log("Adding payment:", { customerId, paymentData });
    return { success: true };
}

async function sendReminder(customerId, debtId) {
    // TODO: Gọi API gửi nhắc nợ
    console.log("Sending reminder:", { customerId, debtId });
    return { success: true };
}

const DEBT_STATUS = {
    pending: { name: "Chờ thanh toán", color: "#f59e0b", icon: Clock },
    overdue: { name: "Quá hạn", color: "#ef4444", icon: AlertTriangle },
    partial: { name: "Thanh toán một phần", color: "#3b82f6", icon: CreditCard },
    paid: { name: "Đã thanh toán", color: "#10b981", icon: CheckCircle }
};

const PAYMENT_METHODS = {
    cash: "Tiền mặt",
    bank_transfer: "Chuyển khoản",
    card: "Thẻ",
    other: "Khác"
};

export default function DebtManagement({ customerId }) {
    const [debtData, setDebtData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showPaymentForm, setShowPaymentForm] = useState(false);
    const [selectedDebt, setSelectedDebt] = useState(null);
    const [paymentForm, setPaymentForm] = useState({
        amount: "",
        method: "cash",
        note: ""
    });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        getCustomerDebt(customerId).then((data) => {
            setDebtData(data);
            setLoading(false);
        });
    }, [customerId]);

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(amount);
    };

    const handleAddPayment = async () => {
        if (!paymentForm.amount || !selectedDebt) return;

        setSubmitting(true);
        try {
            await addPayment(customerId, {
                debtId: selectedDebt.id,
                amount: parseFloat(paymentForm.amount),
                method: paymentForm.method,
                note: paymentForm.note
            });

            alert("Thêm thanh toán thành công!");
            setShowPaymentForm(false);
            setPaymentForm({ amount: "", method: "cash", note: "" });
            setSelectedDebt(null);

            // Refresh data
            const newData = await getCustomerDebt(customerId);
            setDebtData(newData);
        } catch (error) {
            alert("Thêm thanh toán thất bại!");
        } finally {
            setSubmitting(false);
        }
    };

    const handleSendReminder = async (debt) => {
        try {
            await sendReminder(customerId, debt.id);
            alert("Gửi nhắc nợ thành công!");
        } catch (error) {
            alert("Gửi nhắc nở thất bại!");
        }
    };

    if (loading) return <div>Đang tải thông tin công nợ...</div>;

    const creditUsagePercent = (debtData.totalDebt / debtData.creditLimit) * 100;

    return (
        <div className="debt-management">
            <h3>Quản lý công nợ</h3>

            {/* Tổng quan công nợ */}
            <div className="debt-summary">
                <div className="debt-card total">
                    <div className="debt-icon">
                        <DollarSign size={24} />
                    </div>
                    <div className="debt-info">
                        <div className="debt-amount">{formatCurrency(debtData.totalDebt)}</div>
                        <div className="debt-label">Tổng công nợ</div>
                    </div>
                </div>

                <div className="debt-card overdue">
                    <div className="debt-icon">
                        <AlertTriangle size={24} />
                    </div>
                    <div className="debt-info">
                        <div className="debt-amount">{formatCurrency(debtData.overdueAmount)}</div>
                        <div className="debt-label">Quá hạn</div>
                    </div>
                </div>

                <div className="debt-card credit">
                    <div className="debt-icon">
                        <CreditCard size={24} />
                    </div>
                    <div className="debt-info">
                        <div className="debt-amount">{formatCurrency(debtData.creditLimit)}</div>
                        <div className="debt-label">Hạn mức tín dụng</div>
                        <div className="credit-usage">
                            Đã sử dụng: {creditUsagePercent.toFixed(1)}%
                        </div>
                    </div>
                </div>
            </div>

            {/* Thanh tiến trình tín dụng */}
            <div className="credit-progress">
                <div className="progress-bar">
                    <div
                        className="progress-fill"
                        style={{
                            width: `${Math.min(creditUsagePercent, 100)}%`,
                            backgroundColor: creditUsagePercent > 80 ? '#ef4444' : creditUsagePercent > 60 ? '#f59e0b' : '#10b981'
                        }}
                    ></div>
                </div>
                <div className="progress-text">
                    {formatCurrency(debtData.totalDebt)} / {formatCurrency(debtData.creditLimit)}
                </div>
            </div>

            {/* Danh sách công nợ */}
            <div className="debt-section">
                <div className="section-header">
                    <h4>Chi tiết công nợ</h4>
                    <button
                        className="add-payment-btn"
                        onClick={() => setShowPaymentForm(true)}
                    >
                        Thêm thanh toán
                    </button>
                </div>

                <table className="debt-table">
                    <thead>
                        <tr>
                            <th>Hóa đơn</th>
                            <th>Ngày</th>
                            <th>Tổng tiền</th>
                            <th>Đã trả</th>
                            <th>Còn lại</th>
                            <th>Hạn trả</th>
                            <th>Trạng thái</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>
                    <tbody>
                        {debtData.debts.map((debt) => {
                            const statusInfo = DEBT_STATUS[debt.status];
                            const StatusIcon = statusInfo.icon;

                            return (
                                <tr key={debt.id}>
                                    <td>
                                        <div className="invoice-info">
                                            <div className="invoice-no">{debt.invoiceNo}</div>
                                            <div className="invoice-desc">{debt.description}</div>
                                        </div>
                                    </td>
                                    <td>{debt.date}</td>
                                    <td>{formatCurrency(debt.amount)}</td>
                                    <td>{formatCurrency(debt.paid)}</td>
                                    <td className="remaining-amount">{formatCurrency(debt.remaining)}</td>
                                    <td>{debt.dueDate}</td>
                                    <td>
                                        <span
                                            className="status-badge"
                                            style={{ color: statusInfo.color, borderColor: statusInfo.color }}
                                        >
                                            <StatusIcon size={14} />
                                            {statusInfo.name}
                                        </span>
                                    </td>
                                    <td>
                                        <div className="debt-actions">
                                            <button
                                                className="action-btn pay"
                                                onClick={() => {
                                                    setSelectedDebt(debt);
                                                    setShowPaymentForm(true);
                                                }}
                                            >
                                                Thanh toán
                                            </button>
                                            {debt.status === "overdue" && (
                                                <button
                                                    className="action-btn remind"
                                                    onClick={() => handleSendReminder(debt)}
                                                >
                                                    Nhắc nợ
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Lịch sử thanh toán */}
            <div className="payment-history">
                <h4>Lịch sử thanh toán</h4>
                <table className="payment-table">
                    <thead>
                        <tr>
                            <th>Ngày</th>
                            <th>Số tiền</th>
                            <th>Phương thức</th>
                            <th>Hóa đơn</th>
                            <th>Ghi chú</th>
                        </tr>
                    </thead>
                    <tbody>
                        {debtData.paymentHistory.map((payment) => (
                            <tr key={payment.id}>
                                <td>{payment.date}</td>
                                <td className="payment-amount">{formatCurrency(payment.amount)}</td>
                                <td>{PAYMENT_METHODS[payment.method]}</td>
                                <td>{payment.invoiceNo}</td>
                                <td>{payment.note}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Form thêm thanh toán */}
            {showPaymentForm && (
                <div className="payment-modal">
                    <div className="modal-content">
                        <h4>Thêm thanh toán</h4>

                        {selectedDebt && (
                            <div className="selected-debt">
                                <strong>Hóa đơn:</strong> {selectedDebt.invoiceNo} -
                                Còn lại: {formatCurrency(selectedDebt.remaining)}
                            </div>
                        )}

                        <div className="form-group">
                            <label>Số tiền thanh toán:</label>
                            <input
                                type="number"
                                value={paymentForm.amount}
                                onChange={(e) => setPaymentForm({ ...paymentForm, amount: e.target.value })}
                                placeholder="Nhập số tiền"
                                max={selectedDebt?.remaining || ""}
                            />
                        </div>

                        <div className="form-group">
                            <label>Phương thức:</label>
                            <select
                                value={paymentForm.method}
                                onChange={(e) => setPaymentForm({ ...paymentForm, method: e.target.value })}
                            >
                                {Object.entries(PAYMENT_METHODS).map(([key, value]) => (
                                    <option key={key} value={key}>{value}</option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label>Ghi chú:</label>
                            <textarea
                                value={paymentForm.note}
                                onChange={(e) => setPaymentForm({ ...paymentForm, note: e.target.value })}
                                placeholder="Ghi chú thêm"
                            />
                        </div>

                        <div className="modal-actions">
                            <button
                                className="cancel-btn"
                                onClick={() => {
                                    setShowPaymentForm(false);
                                    setSelectedDebt(null);
                                    setPaymentForm({ amount: "", method: "cash", note: "" });
                                }}
                            >
                                Hủy
                            </button>
                            <button
                                className="submit-btn"
                                onClick={handleAddPayment}
                                disabled={!paymentForm.amount || submitting}
                            >
                                {submitting ? "Đang xử lý..." : "Thêm thanh toán"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

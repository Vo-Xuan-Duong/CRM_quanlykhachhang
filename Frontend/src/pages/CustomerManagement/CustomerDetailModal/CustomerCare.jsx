import React, { useState, useEffect } from "react";
import { Mail, MessageSquare, Calendar, Send, Clock, Users } from "lucide-react";
import "./CustomerCare.css";

// Enhanced API functions for customer care
async function getCareTemplates() {
    try {
        console.log("🔄 [CustomerCare] Loading care templates...");

        // TODO: Replace with actual API endpoint
        // const response = await fetch('/api/care/templates');
        // if (!response.ok) throw new Error('Failed to fetch templates');
        // return await response.json();

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 300));

        const templates = [
            {
                id: 1,
                name: "Chúc mừng sinh nhật",
                type: "birthday",
                content: "🎉 Chúc mừng sinh nhật! Nhận ngay voucher giảm 10% cho đơn hàng tiếp theo. Mã: BIRTHDAY10",
                category: "celebration"
            },
            {
                id: 2,
                name: "Nhắc bảo hành",
                type: "warranty",
                content: "📱 Sản phẩm của bạn sắp hết bảo hành. Liên hệ ngay để được hỗ trợ gia hạn!",
                category: "service"
            },
            {
                id: 3,
                name: "Khuyến mãi mới",
                type: "promotion",
                content: "🔥 Flash Sale 50% tất cả phụ kiện! Chỉ còn 24h. Nhanh tay đặt hàng!",
                category: "marketing"
            },
            {
                id: 4,
                name: "Cảm ơn mua hàng",
                type: "thankyou",
                content: "💝 Cảm ơn bạn đã mua hàng! Đánh giá sản phẩm để nhận thêm ưu đãi nhé!",
                category: "followup"
            },
        ];

        console.log("✅ [CustomerCare] Templates loaded:", templates);
        return templates;
    } catch (error) {
        console.error("❌ [CustomerCare] Error loading templates:", error);
        return [];
    }
}

async function getCareHistory(customerId) {
    try {
        console.log("🔄 [CustomerCare] Loading care history for customer:", customerId);

        // TODO: Replace with actual API endpoint
        // const response = await fetch(`/api/customers/${customerId}/care-history`);
        // if (!response.ok) throw new Error('Failed to fetch care history');
        // return await response.json();

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 400));

        const history = [
            {
                id: 1,
                date: "2024-08-01",
                type: "SMS",
                template: "Chúc mừng sinh nhật",
                status: "sent",
                recipient: "0911000004",
                deliveredAt: "2024-08-01 10:30"
            },
            {
                id: 2,
                date: "2024-08-15",
                type: "Email",
                template: "Nhắc bảo hành",
                status: "delivered",
                recipient: "hoa@ex.com",
                deliveredAt: "2024-08-15 14:45"
            },
            {
                id: 3,
                date: "2024-09-01",
                type: "SMS",
                template: "Khuyến mãi mới",
                status: "delivered",
                recipient: "0911000004",
                deliveredAt: "2024-09-01 09:15"
            },
        ];

        console.log("✅ [CustomerCare] History loaded:", history);
        return history;
    } catch (error) {
        console.error("❌ [CustomerCare] Error loading history:", error);
        return [];
    }
}

async function sendCareMessage(customerId, templateId, type) {
    try {
        console.log("🔄 [CustomerCare] Sending message:", { customerId, templateId, type });

        // TODO: Replace with actual API endpoint
        // const response = await fetch('/api/care/send', {
        //     method: 'POST',
        //     headers: { 'Content-Type': 'application/json' },
        //     body: JSON.stringify({ customerId, templateId, type })
        // });
        // if (!response.ok) throw new Error('Failed to send message');
        // return await response.json();

        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        const result = {
            success: true,
            messageId: Date.now(),
            sentAt: new Date().toISOString()
        };

        console.log("✅ [CustomerCare] Message sent successfully:", result);
        return result;
    } catch (error) {
        console.error("❌ [CustomerCare] Error sending message:", error);
        throw new Error("Không thể gửi tin nhắn. Vui lòng thử lại.");
    }
}

export default function CustomerCare({ customerId }) {
    const [templates, setTemplates] = useState([]);
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("send");
    const [selectedTemplate, setSelectedTemplate] = useState("");
    const [messageType, setMessageType] = useState("SMS");
    const [sending, setSending] = useState(false);

    useEffect(() => {
        Promise.all([getCareTemplates(), getCareHistory(customerId)]).then(([templatesData, historyData]) => {
            setTemplates(templatesData);
            setHistory(historyData);
            setLoading(false);
        });
    }, [customerId]);

    const handleSendMessage = async () => {
        if (!selectedTemplate) return;
        setSending(true);
        try {
            await sendCareMessage(customerId, selectedTemplate, messageType);
            alert("Gửi tin nhắn thành công!");
            // Refresh history
            const historyData = await getCareHistory(customerId);
            setHistory(historyData);
        } catch (error) {
            alert("Gửi tin nhắn thất bại!");
        } finally {
            setSending(false);
        }
    };

    if (loading) return <div>Đang tải dữ liệu chăm sóc khách hàng...</div>;

    return (
        <div className="customer-care">
            <h3>Chăm sóc khách hàng</h3>

            <div className="care-tabs">
                <button
                    className={`tab-btn ${activeTab === "send" ? "active" : ""}`}
                    onClick={() => setActiveTab("send")}
                >
                    <Send size={16} /> Gửi tin nhắn
                </button>
                <button
                    className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
                    onClick={() => setActiveTab("history")}
                >
                    <Clock size={16} /> Lịch sử
                </button>
            </div>

            {activeTab === "send" && (
                <div className="send-message-panel">
                    <div className="form-group">
                        <label>Loại tin nhắn:</label>
                        <select value={messageType} onChange={(e) => setMessageType(e.target.value)}>
                            <option value="SMS">SMS</option>
                            <option value="Email">Email</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label>Mẫu tin nhắn:</label>
                        <select value={selectedTemplate} onChange={(e) => setSelectedTemplate(e.target.value)}>
                            <option value="">-- Chọn mẫu tin nhắn --</option>
                            {templates.map((template) => (
                                <option key={template.id} value={template.id}>
                                    {template.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {selectedTemplate && (
                        <div className="template-preview">
                            <label>Nội dung:</label>
                            <div className="preview-content">
                                {templates.find(t => t.id == selectedTemplate)?.content}
                            </div>
                        </div>
                    )}

                    <button
                        className="send-btn"
                        onClick={handleSendMessage}
                        disabled={!selectedTemplate || sending}
                    >
                        {sending ? "Đang gửi..." : `Gửi ${messageType}`}
                    </button>
                </div>
            )}

            {activeTab === "history" && (
                <div className="care-history">
                    {history.length === 0 ? (
                        <div>Chưa có lịch sử chăm sóc khách hàng.</div>
                    ) : (
                        <table className="history-table">
                            <thead>
                                <tr>
                                    <th>Ngày</th>
                                    <th>Loại</th>
                                    <th>Mẫu tin</th>
                                    <th>Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody>
                                {history.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.date}</td>
                                        <td>
                                            <span className={`type-badge ${item.type.toLowerCase()}`}>
                                                {item.type === "SMS" ? <MessageSquare size={14} /> : <Mail size={14} />}
                                                {item.type}
                                            </span>
                                        </td>
                                        <td>{item.template}</td>
                                        <td>
                                            <span className={`status-badge ${item.status}`}>
                                                {item.status === "sent" ? "Đã gửi" : "Đã nhận"}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

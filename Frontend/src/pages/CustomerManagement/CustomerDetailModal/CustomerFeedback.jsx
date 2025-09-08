import React, { useState, useEffect } from "react";
import { Star, MessageCircle, ThumbsUp, ThumbsDown, Send } from "lucide-react";
import "./CustomerFeedback.css";

// API giả định - bạn sẽ thay thế bằng API thực tế
async function getCustomerFeedback(customerId) {
    return [
        {
            id: 1,
            date: "2024-08-15",
            type: "review",
            rating: 5,
            title: "Dịch vụ tuyệt vời",
            content: "Nhân viên rất nhiệt tình, sửa máy nhanh chóng",
            orderNo: "DH001",
            status: "published"
        },
        {
            id: 2,
            date: "2024-09-01",
            type: "complaint",
            rating: 2,
            title: "Thời gian chờ lâu",
            content: "Phải chờ quá lâu để được phục vụ",
            orderNo: "DH002",
            status: "resolved"
        }
    ];
}

async function respondToFeedback(feedbackId, response) {
    // TODO: Gọi API phản hồi
    console.log("Responding to feedback:", { feedbackId, response });
    return { success: true };
}

async function updateFeedbackStatus(feedbackId, status) {
    // TODO: Gọi API cập nhật trạng thái
    console.log("Updating feedback status:", { feedbackId, status });
    return { success: true };
}

const FEEDBACK_TYPES = {
    review: { name: "Đánh giá", icon: Star, color: "#22c55e" },
    complaint: { name: "Khiếu nại", icon: ThumbsDown, color: "#ef4444" },
    suggestion: { name: "Góp ý", icon: MessageCircle, color: "#3b82f6" },
    compliment: { name: "Khen ngợi", icon: ThumbsUp, color: "#f59e0b" }
};

export default function CustomerFeedback({ customerId }) {
    const [feedback, setFeedback] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedFeedback, setSelectedFeedback] = useState(null);
    const [response, setResponse] = useState("");
    const [responding, setResponding] = useState(false);

    useEffect(() => {
        getCustomerFeedback(customerId).then((data) => {
            setFeedback(data);
            setLoading(false);
        });
    }, [customerId]);

    const renderStars = (rating) => {
        return Array.from({ length: 5 }, (_, i) => (
            <Star
                key={i}
                size={16}
                className={i < rating ? "star-filled" : "star-empty"}
            />
        ));
    };

    const handleRespond = async (feedbackItem) => {
        if (!response.trim()) return;

        setResponding(true);
        try {
            await respondToFeedback(feedbackItem.id, response);
            alert("Phản hồi thành công!");
            setResponse("");
            setSelectedFeedback(null);
            // Refresh feedback
            const newData = await getCustomerFeedback(customerId);
            setFeedback(newData);
        } catch (error) {
            alert("Phản hồi thất bại!");
        } finally {
            setResponding(false);
        }
    };

    const handleStatusChange = async (feedbackId, newStatus) => {
        try {
            await updateFeedbackStatus(feedbackId, newStatus);
            // Refresh feedback
            const newData = await getCustomerFeedback(customerId);
            setFeedback(newData);
        } catch (error) {
            alert("Cập nhật trạng thái thất bại!");
        }
    };

    if (loading) return <div>Đang tải phản hồi khách hàng...</div>;

    return (
        <div className="customer-feedback">
            <h3>Phản hồi & Đánh giá</h3>

            {feedback.length === 0 ? (
                <div className="no-feedback">
                    <MessageCircle size={48} className="no-feedback-icon" />
                    <p>Khách hàng chưa có phản hồi nào.</p>
                </div>
            ) : (
                <div className="feedback-list">
                    {feedback.map((item) => {
                        const typeInfo = FEEDBACK_TYPES[item.type] || FEEDBACK_TYPES.review;
                        const TypeIcon = typeInfo.icon;

                        return (
                            <div key={item.id} className="feedback-item">
                                <div className="feedback-header">
                                    <div className="feedback-meta">
                                        <div className="feedback-type">
                                            <TypeIcon size={16} style={{ color: typeInfo.color }} />
                                            <span style={{ color: typeInfo.color }}>{typeInfo.name}</span>
                                        </div>
                                        <div className="feedback-date">{item.date}</div>
                                        {item.orderNo && (
                                            <div className="order-ref">Đơn hàng: {item.orderNo}</div>
                                        )}
                                    </div>

                                    <div className="feedback-actions">
                                        <select
                                            value={item.status}
                                            onChange={(e) => handleStatusChange(item.id, e.target.value)}
                                            className="status-select"
                                        >
                                            <option value="new">Mới</option>
                                            <option value="processing">Đang xử lý</option>
                                            <option value="resolved">Đã giải quyết</option>
                                            <option value="published">Đã xuất bản</option>
                                        </select>
                                    </div>
                                </div>

                                {item.rating && (
                                    <div className="feedback-rating">
                                        {renderStars(item.rating)}
                                        <span className="rating-text">({item.rating}/5)</span>
                                    </div>
                                )}

                                <div className="feedback-content">
                                    <h4>{item.title}</h4>
                                    <p>{item.content}</p>
                                </div>

                                <div className="feedback-footer">
                                    <button
                                        className="respond-btn"
                                        onClick={() => setSelectedFeedback(item)}
                                    >
                                        <Send size={14} />
                                        Phản hồi
                                    </button>
                                </div>

                                {selectedFeedback?.id === item.id && (
                                    <div className="response-form">
                                        <textarea
                                            placeholder="Nhập phản hồi của bạn..."
                                            value={response}
                                            onChange={(e) => setResponse(e.target.value)}
                                            rows={3}
                                        />
                                        <div className="response-actions">
                                            <button
                                                className="cancel-btn"
                                                onClick={() => {
                                                    setSelectedFeedback(null);
                                                    setResponse("");
                                                }}
                                            >
                                                Hủy
                                            </button>
                                            <button
                                                className="send-btn"
                                                onClick={() => handleRespond(item)}
                                                disabled={!response.trim() || responding}
                                            >
                                                {responding ? "Đang gửi..." : "Gửi phản hồi"}
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

import React, { useState, useEffect } from "react";
import { MessageCircle, Send, ExternalLink, Settings, Phone } from "lucide-react";
import "./MultiChannelIntegration.css";

// API giả định - bạn sẽ thay thế bằng API thực tế
async function getChannelConnections(customerId) {
    return {
        zalo: {
            connected: true,
            userId: "zalo_user_123",
            name: "Nguyễn Văn A",
            lastContact: "2024-08-30"
        },
        facebook: {
            connected: false,
            userId: null,
            name: null,
            lastContact: null
        },
        whatsapp: {
            connected: true,
            userId: "+84987654321",
            name: "Nguyễn Văn A",
            lastContact: "2024-09-01"
        }
    };
}

async function getChatHistory(customerId, channel) {
    return [
        {
            id: 1,
            timestamp: "2024-08-30 14:30",
            sender: "customer",
            message: "Chào shop, em muốn hỏi về sản phẩm iPhone 15",
            channel: channel
        },
        {
            id: 2,
            timestamp: "2024-08-30 14:32",
            sender: "staff",
            message: "Chào bạn! iPhone 15 hiện đang có khuyến mãi 10%. Bạn có muốn tham khảo không?",
            channel: channel
        },
        {
            id: 3,
            timestamp: "2024-08-30 14:35",
            sender: "customer",
            message: "Có bảo hành bao lâu ạ?",
            channel: channel
        }
    ];
}

async function sendMessage(customerId, channel, message) {
    // TODO: Gọi API gửi tin nhắn qua kênh
    console.log("Sending message:", { customerId, channel, message });
    return { success: true };
}

const CHANNELS = {
    zalo: {
        name: "Zalo",
        icon: "💬",
        color: "#0068ff",
        description: "Chat qua Zalo OA"
    },
    facebook: {
        name: "Facebook",
        icon: "📘",
        color: "#1877f2",
        description: "Messenger Facebook"
    },
    whatsapp: {
        name: "WhatsApp",
        icon: "📱",
        color: "#25d366",
        description: "Chat qua WhatsApp"
    }
};

export default function MultiChannelIntegration({ customerId }) {
    const [connections, setConnections] = useState({});
    const [loading, setLoading] = useState(true);
    const [activeChannel, setActiveChannel] = useState("zalo");
    const [chatHistory, setChatHistory] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [sending, setSending] = useState(false);

    useEffect(() => {
        getChannelConnections(customerId).then((data) => {
            setConnections(data);
            setLoading(false);
        });
    }, [customerId]);

    useEffect(() => {
        if (activeChannel && connections[activeChannel]?.connected) {
            getChatHistory(customerId, activeChannel).then(setChatHistory);
        } else {
            setChatHistory([]);
        }
    }, [activeChannel, customerId, connections]);

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !connections[activeChannel]?.connected) return;

        setSending(true);
        try {
            await sendMessage(customerId, activeChannel, newMessage);
            // Add message to chat history locally
            const newChatMessage = {
                id: Date.now(),
                timestamp: new Date().toLocaleString('vi-VN'),
                sender: "staff",
                message: newMessage,
                channel: activeChannel
            };
            setChatHistory(prev => [...prev, newChatMessage]);
            setNewMessage("");
        } catch (error) {
            alert("Gửi tin nhắn thất bại!");
        } finally {
            setSending(false);
        }
    };

    if (loading) return <div>Đang tải thông tin kết nối...</div>;

    return (
        <div className="multichannel-integration">
            <h3>Tích hợp đa kênh</h3>

            <div className="channel-tabs">
                {Object.entries(CHANNELS).map(([key, channel]) => {
                    const connection = connections[key];
                    return (
                        <button
                            key={key}
                            className={`channel-tab ${activeChannel === key ? "active" : ""} ${connection?.connected ? "connected" : "disconnected"}`}
                            onClick={() => setActiveChannel(key)}
                        >
                            <span className="channel-icon">{channel.icon}</span>
                            <div className="channel-info">
                                <div className="channel-name">{channel.name}</div>
                                <div className="connection-status">
                                    {connection?.connected ? "Đã kết nối" : "Chưa kết nối"}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            <div className="channel-content">
                {connections[activeChannel]?.connected ? (
                    <div className="connected-channel">
                        <div className="channel-header">
                            <div className="customer-info">
                                <span className="channel-icon">{CHANNELS[activeChannel].icon}</span>
                                <div>
                                    <div className="customer-name">{connections[activeChannel].name}</div>
                                    <div className="customer-id">{connections[activeChannel].userId}</div>
                                    <div className="last-contact">
                                        Liên hệ cuối: {connections[activeChannel].lastContact}
                                    </div>
                                </div>
                            </div>

                            <div className="channel-actions">
                                <button className="action-btn">
                                    <ExternalLink size={16} />
                                    Mở chat
                                </button>
                                <button className="action-btn">
                                    <Settings size={16} />
                                    Cài đặt
                                </button>
                            </div>
                        </div>

                        <div className="chat-container">
                            <div className="chat-history">
                                {chatHistory.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`chat-message ${msg.sender === "staff" ? "outgoing" : "incoming"}`}
                                    >
                                        <div className="message-content">{msg.message}</div>
                                        <div className="message-time">{msg.timestamp}</div>
                                    </div>
                                ))}
                            </div>

                            <div className="chat-input">
                                <input
                                    type="text"
                                    placeholder={`Nhập tin nhắn gửi qua ${CHANNELS[activeChannel].name}...`}
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                                />
                                <button
                                    className="send-btn"
                                    onClick={handleSendMessage}
                                    disabled={!newMessage.trim() || sending}
                                >
                                    {sending ? "..." : <Send size={16} />}
                                </button>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="disconnected-channel">
                        <div className="disconnect-icon">
                            <span className="channel-icon">{CHANNELS[activeChannel].icon}</span>
                        </div>
                        <h4>Chưa kết nối {CHANNELS[activeChannel].name}</h4>
                        <p>{CHANNELS[activeChannel].description}</p>
                        <button className="connect-btn">
                            Kết nối ngay
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

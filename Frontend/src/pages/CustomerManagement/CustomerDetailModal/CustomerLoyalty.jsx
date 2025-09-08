import React, { useState, useEffect } from "react";
import { Star, Trophy, Award, TrendingUp, Gift } from "lucide-react";
import "./CustomerLoyalty.css";

// API giả định - bạn sẽ thay thế bằng API thực tế
async function getCustomerLoyalty(customerId) {
    try {
        // TODO: Thay thế bằng API thực tế
        // const response = await fetch(`/api/customers/${customerId}/loyalty`);
        // return await response.json();

        return {
            points: 1250,
            tier: "GOLD", // BRONZE, SILVER, GOLD, PLATINUM, VIP
            nextTierPoints: 2000,
            pointsToNextTier: 750,
            totalEarned: 3500,
            totalSpent: 2250,
            history: [
                { id: 1, date: "2024-08-01", type: "earn", points: 320, description: "Mua iPhone 15 Pro" },
                { id: 2, date: "2024-08-15", type: "redeem", points: -500, description: "Đổi voucher giảm giá 500k" },
                { id: 3, date: "2024-09-01", type: "earn", points: 60, description: "Mua AirPods Pro" },
            ]
        };
    } catch (error) {
        console.warn("Không thể tải thông tin tích điểm:", error);
        // Trả về dữ liệu mặc định khi gặp lỗi
        return {
            points: 0,
            tier: "BRONZE",
            nextTierPoints: 500,
            pointsToNextTier: 500,
            totalEarned: 0,
            totalSpent: 0,
            history: []
        };
    }
}

async function redeemPoints(customerId, rewardId, points) {
    // TODO: Gọi API đổi điểm
    console.log("Redeeming points:", { customerId, rewardId, points });
    return { success: true };
}

const TIER_INFO = {
    BRONZE: { name: "Đồng", color: "#cd7f32", icon: Award, minPoints: 0 },
    SILVER: { name: "Bạc", color: "#c0c0c0", icon: Award, minPoints: 500 },
    GOLD: { name: "Vàng", color: "#ffd700", icon: Trophy, minPoints: 1000 },
    PLATINUM: { name: "Bạch kim", color: "#e5e4e2", icon: Trophy, minPoints: 2000 },
    VIP: { name: "VIP", color: "#ff6b6b", icon: Star, minPoints: 5000 },
};

const REWARDS = [
    { id: 1, name: "Voucher giảm 10%", points: 200, description: "Áp dụng cho đơn hàng từ 1 triệu" },
    { id: 2, name: "Miễn phí vệ sinh máy", points: 150, description: "Vệ sinh máy miễn phí 1 lần" },
    { id: 3, name: "Voucher giảm 500k", points: 500, description: "Giảm 500k cho đơn hàng từ 10 triệu" },
    { id: 4, name: "Ốp lưng miễn phí", points: 300, description: "Tặng ốp lưng cao cấp" },
];

export default function CustomerLoyalty({ customerId }) {
    const [loyalty, setLoyalty] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("overview");
    const [redeeming, setRedeeming] = useState(null);

    useEffect(() => {
        getCustomerLoyalty(customerId).then((data) => {
            setLoyalty(data);
            setLoading(false);
        });
    }, [customerId]);

    const handleRedeem = async (reward) => {
        if (loyalty.points < reward.points) {
            alert("Không đủ điểm để đổi phần thưởng này!");
            return;
        }

        setRedeeming(reward.id);
        try {
            await redeemPoints(customerId, reward.id, reward.points);
            alert("Đổi phần thưởng thành công!");
            // Refresh loyalty data
            const newData = await getCustomerLoyalty(customerId);
            setLoyalty(newData);
        } catch (error) {
            alert("Đổi phần thưởng thất bại!");
        } finally {
            setRedeeming(null);
        }
    };

    if (loading) return <div>Đang tải thông tin tích điểm...</div>;

    const tierInfo = TIER_INFO[loyalty.tier] || TIER_INFO.BRONZE;
    const TierIcon = tierInfo.icon;
    const progressPercent = loyalty.nextTierPoints > 0
        ? ((loyalty.points - tierInfo.minPoints) / (loyalty.nextTierPoints - tierInfo.minPoints)) * 100
        : 100;

    return (
        <div className="customer-loyalty">
            <h3>Tích điểm & Xếp hạng</h3>

            <div className="loyalty-tabs">
                <button
                    className={`tab-btn ${activeTab === "overview" ? "active" : ""}`}
                    onClick={() => setActiveTab("overview")}
                >
                    <TrendingUp size={16} /> Tổng quan
                </button>
                <button
                    className={`tab-btn ${activeTab === "rewards" ? "active" : ""}`}
                    onClick={() => setActiveTab("rewards")}
                >
                    <Gift size={16} /> Đổi thưởng
                </button>
                <button
                    className={`tab-btn ${activeTab === "history" ? "active" : ""}`}
                    onClick={() => setActiveTab("history")}
                >
                    <Trophy size={16} /> Lịch sử
                </button>
            </div>

            {activeTab === "overview" && (
                <div className="loyalty-overview">
                    <div className="points-summary">
                        <div className="current-points">
                            <h4>Điểm hiện tại</h4>
                            <div className="points-value">{loyalty.points.toLocaleString()}</div>
                        </div>

                        <div className="tier-info">
                            <div className="tier-badge" style={{ borderColor: tierInfo.color }}>
                                <TierIcon size={20} style={{ color: tierInfo.color }} />
                                <span style={{ color: tierInfo.color }}>{tierInfo.name}</span>
                            </div>

                            {loyalty.nextTierPoints > 0 && (
                                <div className="tier-progress">
                                    <div className="progress-text">
                                        Còn {loyalty.pointsToNextTier} điểm để lên hạng tiếp theo
                                    </div>
                                    <div className="progress-bar">
                                        <div
                                            className="progress-fill"
                                            style={{ width: `${Math.min(progressPercent, 100)}%` }}
                                        ></div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="loyalty-stats">
                        <div className="stat-item">
                            <div className="stat-label">Tổng điểm đã tích</div>
                            <div className="stat-value">{loyalty.totalEarned.toLocaleString()}</div>
                        </div>
                        <div className="stat-item">
                            <div className="stat-label">Tổng điểm đã dùng</div>
                            <div className="stat-value">{loyalty.totalSpent.toLocaleString()}</div>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === "rewards" && (
                <div className="rewards-panel">
                    <div className="available-points">
                        Điểm khả dụng: <strong>{loyalty.points.toLocaleString()}</strong>
                    </div>

                    <div className="rewards-grid">
                        {REWARDS.map((reward) => (
                            <div key={reward.id} className="reward-card">
                                <div className="reward-header">
                                    <h5>{reward.name}</h5>
                                    <div className="reward-points">{reward.points} điểm</div>
                                </div>
                                <p className="reward-description">{reward.description}</p>
                                <button
                                    className="redeem-btn"
                                    onClick={() => handleRedeem(reward)}
                                    disabled={loyalty.points < reward.points || redeeming === reward.id}
                                >
                                    {redeeming === reward.id ? "Đang đổi..." :
                                        loyalty.points < reward.points ? "Không đủ điểm" : "Đổi ngay"}
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {activeTab === "history" && (
                <div className="loyalty-history">
                    {loyalty.history.length === 0 ? (
                        <div>Chưa có lịch sử tích điểm.</div>
                    ) : (
                        <table className="history-table">
                            <thead>
                                <tr>
                                    <th>Ngày</th>
                                    <th>Loại</th>
                                    <th>Điểm</th>
                                    <th>Mô tả</th>
                                </tr>
                            </thead>
                            <tbody>
                                {loyalty.history.map((item) => (
                                    <tr key={item.id}>
                                        <td>{item.date}</td>
                                        <td>
                                            <span className={`type-badge ${item.type}`}>
                                                {item.type === "earn" ? "Tích điểm" : "Sử dụng"}
                                            </span>
                                        </td>
                                        <td className={item.type === "earn" ? "points-earn" : "points-spend"}>
                                            {item.type === "earn" ? "+" : ""}{item.points.toLocaleString()}
                                        </td>
                                        <td>{item.description}</td>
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

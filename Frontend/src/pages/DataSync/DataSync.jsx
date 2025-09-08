import React, { useState, useEffect } from "react";
import { RefreshCw, Database, AlertCircle, CheckCircle, Clock, Settings } from "lucide-react";
import "./DataSync.css";

// API giả định - bạn sẽ thay thế bằng API thực tế
async function getSyncStatus() {
    return {
        systems: [
            {
                id: "accounting",
                name: "Phần mềm kế toán",
                description: "Đồng bộ hóa đơn, công nợ",
                status: "connected",
                lastSync: "2024-09-04 10:30",
                nextSync: "2024-09-04 11:00",
                autoSync: true,
                syncInterval: 30
            },
            {
                id: "inventory",
                name: "Quản lý kho",
                description: "Đồng bộ tồn kho, xuất nhập",
                status: "error",
                lastSync: "2024-09-03 15:20",
                nextSync: null,
                autoSync: false,
                syncInterval: 60,
                error: "Kết nối timeout"
            },
            {
                id: "pos",
                name: "Hệ thống POS",
                description: "Đồng bộ bán hàng, khách hàng",
                status: "syncing",
                lastSync: "2024-09-04 10:25",
                nextSync: "2024-09-04 10:45",
                autoSync: true,
                syncInterval: 15
            }
        ],
        syncHistory: [
            {
                id: 1,
                system: "accounting",
                timestamp: "2024-09-04 10:30",
                status: "success",
                recordsProcessed: 156,
                duration: 45
            },
            {
                id: 2,
                system: "pos",
                timestamp: "2024-09-04 10:25",
                status: "success",
                recordsProcessed: 89,
                duration: 23
            },
            {
                id: 3,
                system: "inventory",
                timestamp: "2024-09-03 15:20",
                status: "error",
                recordsProcessed: 0,
                duration: 0,
                error: "Connection timeout"
            }
        ]
    };
}

async function manualSync(systemId) {
    // TODO: Gọi API đồng bộ thủ công
    console.log("Manual sync:", systemId);
    return new Promise(resolve => {
        setTimeout(() => {
            resolve({ success: true, recordsProcessed: Math.floor(Math.random() * 200) });
        }, 2000);
    });
}

async function updateSyncSettings(systemId, settings) {
    // TODO: Gọi API cập nhật cài đặt
    console.log("Update sync settings:", { systemId, settings });
    return { success: true };
}

const SYNC_STATUS = {
    connected: { name: "Đã kết nối", color: "#10b981", icon: CheckCircle },
    syncing: { name: "Đang đồng bộ", color: "#f59e0b", icon: Clock },
    error: { name: "Lỗi", color: "#ef4444", icon: AlertCircle },
    disconnected: { name: "Chưa kết nối", color: "#6b7280", icon: Database }
};

export default function DataSync() {
    const [syncData, setSyncData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [syncing, setSyncing] = useState({});
    const [showSettings, setShowSettings] = useState(null);
    const [settingsForm, setSettingsForm] = useState({});

    useEffect(() => {
        getSyncStatus().then((data) => {
            setSyncData(data);
            setLoading(false);
        });
    }, []);

    const handleManualSync = async (system) => {
        setSyncing(prev => ({ ...prev, [system.id]: true }));
        try {
            const result = await manualSync(system.id);
            if (result.success) {
                alert(`Đồng bộ ${system.name} thành công! Xử lý ${result.recordsProcessed} bản ghi.`);
                // Refresh data
                const newData = await getSyncStatus();
                setSyncData(newData);
            }
        } catch (error) {
            alert(`Đồng bộ ${system.name} thất bại!`);
        } finally {
            setSyncing(prev => ({ ...prev, [system.id]: false }));
        }
    };

    const handleSaveSettings = async (systemId) => {
        try {
            await updateSyncSettings(systemId, settingsForm);
            alert("Cập nhật cài đặt thành công!");
            setShowSettings(null);
            // Refresh data
            const newData = await getSyncStatus();
            setSyncData(newData);
        } catch (error) {
            alert("Cập nhật cài đặt thất bại!");
        }
    };

    const openSettings = (system) => {
        setSettingsForm({
            autoSync: system.autoSync,
            syncInterval: system.syncInterval
        });
        setShowSettings(system.id);
    };

    if (loading) return <div>Đang tải thông tin đồng bộ...</div>;

    return (
        <div className="data-sync">
            <h3>Đồng bộ dữ liệu</h3>

            <div className="sync-systems">
                {syncData.systems.map((system) => {
                    const statusInfo = SYNC_STATUS[system.status];
                    const StatusIcon = statusInfo.icon;
                    const isSyncing = syncing[system.id];

                    return (
                        <div key={system.id} className="sync-system-card">
                            <div className="system-header">
                                <div className="system-info">
                                    <h4>{system.name}</h4>
                                    <p>{system.description}</p>
                                </div>

                                <div className="system-status">
                                    <span
                                        className="status-badge"
                                        style={{ color: statusInfo.color, borderColor: statusInfo.color }}
                                    >
                                        <StatusIcon size={14} />
                                        {statusInfo.name}
                                    </span>
                                </div>
                            </div>

                            <div className="system-details">
                                <div className="detail-row">
                                    <span className="label">Đồng bộ cuối:</span>
                                    <span className="value">{system.lastSync || "Chưa có"}</span>
                                </div>

                                {system.nextSync && (
                                    <div className="detail-row">
                                        <span className="label">Đồng bộ tiếp:</span>
                                        <span className="value">{system.nextSync}</span>
                                    </div>
                                )}

                                <div className="detail-row">
                                    <span className="label">Tự động:</span>
                                    <span className="value">
                                        {system.autoSync ? `Có (${system.syncInterval} phút)` : "Không"}
                                    </span>
                                </div>

                                {system.error && (
                                    <div className="detail-row error">
                                        <span className="label">Lỗi:</span>
                                        <span className="value">{system.error}</span>
                                    </div>
                                )}
                            </div>

                            <div className="system-actions">
                                <button
                                    className="sync-btn"
                                    onClick={() => handleManualSync(system)}
                                    disabled={isSyncing || system.status === "syncing"}
                                >
                                    <RefreshCw size={14} className={isSyncing ? "spinning" : ""} />
                                    {isSyncing ? "Đang đồng bộ..." : "Đồng bộ ngay"}
                                </button>

                                <button
                                    className="settings-btn"
                                    onClick={() => openSettings(system)}
                                >
                                    <Settings size={14} />
                                    Cài đặt
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="sync-history">
                <h4>Lịch sử đồng bộ</h4>

                <table className="history-table">
                    <thead>
                        <tr>
                            <th>Hệ thống</th>
                            <th>Thời gian</th>
                            <th>Trạng thái</th>
                            <th>Bản ghi</th>
                            <th>Thời lượng</th>
                            <th>Ghi chú</th>
                        </tr>
                    </thead>
                    <tbody>
                        {syncData.syncHistory.map((record) => {
                            const system = syncData.systems.find(s => s.id === record.system);

                            return (
                                <tr key={record.id}>
                                    <td>{system?.name || record.system}</td>
                                    <td>{record.timestamp}</td>
                                    <td>
                                        <span className={`status-badge ${record.status}`}>
                                            {record.status === "success" ? (
                                                <CheckCircle size={12} />
                                            ) : (
                                                <AlertCircle size={12} />
                                            )}
                                            {record.status === "success" ? "Thành công" : "Thất bại"}
                                        </span>
                                    </td>
                                    <td>{record.recordsProcessed}</td>
                                    <td>{record.duration}s</td>
                                    <td>{record.error || "-"}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Modal cài đặt */}
            {showSettings && (
                <div className="settings-modal">
                    <div className="modal-content">
                        <h4>Cài đặt đồng bộ</h4>

                        <div className="form-group">
                            <label>
                                <input
                                    type="checkbox"
                                    checked={settingsForm.autoSync}
                                    onChange={(e) => setSettingsForm({
                                        ...settingsForm,
                                        autoSync: e.target.checked
                                    })}
                                />
                                Bật đồng bộ tự động
                            </label>
                        </div>

                        {settingsForm.autoSync && (
                            <div className="form-group">
                                <label>Khoảng thời gian đồng bộ (phút):</label>
                                <select
                                    value={settingsForm.syncInterval}
                                    onChange={(e) => setSettingsForm({
                                        ...settingsForm,
                                        syncInterval: parseInt(e.target.value)
                                    })}
                                >
                                    <option value={5}>5 phút</option>
                                    <option value={15}>15 phút</option>
                                    <option value={30}>30 phút</option>
                                    <option value={60}>1 giờ</option>
                                    <option value={180}>3 giờ</option>
                                    <option value={360}>6 giờ</option>
                                </select>
                            </div>
                        )}

                        <div className="modal-actions">
                            <button
                                className="cancel-btn"
                                onClick={() => setShowSettings(null)}
                            >
                                Hủy
                            </button>
                            <button
                                className="save-btn"
                                onClick={() => handleSaveSettings(showSettings)}
                            >
                                Lưu cài đặt
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

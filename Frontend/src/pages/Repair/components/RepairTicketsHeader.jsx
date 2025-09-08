import React from "react";
import { Plus, Search, LayoutGrid, Columns3, RefreshCcw } from "lucide-react";
import { STATUS_OPTIONS } from "../constants";

export default function RepairTicketsHeader({
  onCreateNew,
  searchQuery,
  onSearchChange,
  status,
  onStatusChange,
  dateFrom,
  onDateFromChange,
  dateTo,
  onDateToChange,
  isGridView,
  onToggleView,
  onRefresh,
  onResetPage
}) {
  return (
    <>
      <div className="rt-title">
        <h1>Quản lý sửa chữa</h1>
        <button className="btn btn-primary" onClick={onCreateNew}>
          <Plus size={18} /> <span>Tạo phiếu</span>
        </button>
      </div>
      
      <div className="rt-toolbar">
        <div className="searchbox">
          <Search size={16} />
          <input
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo mã phiếu, IMEI, tên KH, SĐT..."
          />
        </div>

        <div className="filters">
          <select 
            value={status} 
            onChange={(e) => { 
              onStatusChange(e.target.value); 
              onResetPage(); 
            }}
          >
            <option value="">Tất cả trạng thái</option>
            {STATUS_OPTIONS.map(s => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          
          <input 
            type="date" 
            value={dateFrom} 
            onChange={(e) => onDateFromChange(e.target.value)} 
          />
          <span className="sep">→</span>
          <input 
            type="date" 
            value={dateTo} 
            onChange={(e) => onDateToChange(e.target.value)} 
          />
          
          <button 
            className="btn btn-ghost" 
            title="Đổi dạng hiển thị" 
            onClick={onToggleView}
          >
            {isGridView ? <Columns3 size={16} /> : <LayoutGrid size={16} />}
          </button>
          
          <button 
            className="btn btn-ghost" 
            title="Tải lại" 
            onClick={onRefresh}
          >
            <RefreshCcw size={16} />
          </button>
        </div>
      </div>
    </>
  );
}

import React from "react";

export default function RepairTicketsPagination({
  total,
  page,
  size,
  onPageChange,
  onSizeChange
}) {
  const pageCount = Math.max(1, Math.ceil(total / size));

  return (
    <div className="rt-paging">
      <div className="count">
        Tổng: <b>{total}</b>
      </div>
      
      <div className="pager">
        <button 
          className="btn btn-ghost" 
          disabled={page <= 0} 
          onClick={() => onPageChange(Math.max(0, page - 1))}
        >
          ‹ Trước
        </button>
        
        <span>{page + 1} / {pageCount}</span>
        
        <button 
          className="btn btn-ghost" 
          disabled={page + 1 >= pageCount} 
          onClick={() => onPageChange(page + 1)}
        >
          Sau ›
        </button>
        
        <div className="size">
          <span>Kích thước</span>
          <select 
            value={size} 
            onChange={(e) => {
              onSizeChange(Number(e.target.value)); 
              onPageChange(0);
            }}
          >
            {[10, 20, 50].map(n => (
              <option key={n} value={n}>{n}</option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}

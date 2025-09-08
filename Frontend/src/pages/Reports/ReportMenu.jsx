import React from "react";
import { Link } from "react-router-dom";

export default function ReportMenu() {
  return (
    <div className="report-menu">
      <h2>Báo cáo</h2>
      <ul>
        <li><Link to="/reports/business">Báo cáo kinh doanh</Link></li>
        <li><Link to="/reports/finance">Báo cáo tài chính</Link></li>
        <li><Link to="/reports/data">Báo cáo dữ liệu</Link></li>
      </ul>
    </div>
  );
}

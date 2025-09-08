import React, { useState } from "react";

// Hàm format text cho ngày, tháng, tuần
export function formatDateLabel(type, value) {
  if (type === "date") {
    // value: yyyy-mm-dd
    const [y, m, d] = value.split("-");
    return `${d}/${m}/${y}`;
  }
  if (type === "month") {
    // value: yyyy-mm
    const [y, m] = value.split("-");
    return `Tháng ${parseInt(m, 10)}/${y}`;
  }
  if (type === "week") {
    // value: yyyy-Www (ISO week)
    const [y, w] = value.split("-W");
    // Tính ngày đầu và cuối tuần
    const firstDay = getDateOfISOWeek(w, y);
    const lastDay = new Date(firstDay);
    lastDay.setDate(firstDay.getDate() + 6);
    return `Tuần ${w} (${formatShort(firstDay)} - ${formatShort(lastDay)})`;
  }
  return value;
}

function getDateOfISOWeek(week, year) {
  const simple = new Date(year, 0, 1 + (week - 1) * 7);
  const dow = simple.getDay();
  const ISOweekStart = simple;
  if (dow <= 4)
    ISOweekStart.setDate(simple.getDate() - simple.getDay() + 1);
  else
    ISOweekStart.setDate(simple.getDate() + 8 - simple.getDay());
  return ISOweekStart;
}
function formatShort(date) {
  const d = date.getDate().toString().padStart(2, "0");
  const m = (date.getMonth() + 1).toString().padStart(2, "0");
  const y = date.getFullYear();
  return `${d}/${m}/${y}`;
}

// Component chọn loại thời gian và giá trị
export default function TimeTypeSelector({ onChange }) {
  const [type, setType] = useState("date");
  const [value, setValue] = useState(() => {
    const now = new Date();
    return now.toISOString().slice(0, 10);
  });

  function handleTypeChange(e) {
    const t = e.target.value;
    setType(t);
    let v = value;
    if (t === "date") v = new Date().toISOString().slice(0, 10);
    if (t === "month") v = new Date().toISOString().slice(0, 7);
    if (t === "week") {
      const now = new Date();
      const y = now.getFullYear();
      const w = getWeekNumber(now);
      v = `${y}-W${w.toString().padStart(2, "0")}`;
    }
    setValue(v);
    onChange && onChange(t, v);
  }
  function handleValueChange(e) {
    setValue(e.target.value);
    onChange && onChange(type, e.target.value);
  }
  return (
    <div style={{ display: "flex", gap: 8 }}>
      <select value={type} onChange={handleTypeChange}>
        <option value="date">Ngày</option>
        <option value="week">Tuần</option>
        <option value="month">Tháng</option>
      </select>
      {type === "date" && (
        <input type="date" value={value} onChange={handleValueChange} />
      )}
      {type === "month" && (
        <input type="month" value={value} onChange={handleValueChange} />
      )}
      {type === "week" && (
        <input type="week" value={value} onChange={handleValueChange} />
      )}
      <span style={{ marginLeft: 8, fontWeight: 500 }}>{formatDateLabel(type, value)}</span>
    </div>
  );
}

function getWeekNumber(d) {
  d = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay()||7));
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1));
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1)/7);
  return weekNo;
}

// Opens a printable receipt. The person picks "Save as PDF" in the print window.
export function printReceipt(title: string, rows: [string, string][]) {
  const win = window.open("", "_blank", "width=420,height=640");
  if (!win) return false;
  const doc = win.document;
  doc.title = title;
  const style = doc.createElement("style");
  style.textContent = "body{font-family:system-ui;padding:24px}td{padding:6px 16px 6px 0;border-bottom:1px solid #ddd}";
  const heading = doc.createElement("h2");
  heading.textContent = title;
  const table = doc.createElement("table");
  rows.forEach(([key, value]) => {
    const tr = table.insertRow();
    tr.insertCell().textContent = key;
    tr.insertCell().textContent = value; // textContent keeps names from being read as HTML
  });
  doc.head.append(style);
  doc.body.append(heading, table);
  win.focus();
  win.print();
  return true;
}
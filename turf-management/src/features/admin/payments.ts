export interface Payment {
  id: string;
  owner: string;
  date: string;
  amount: number;
  method: "UPI" | "Cash" | "Bank transfer";
  status: "Paid" | "Pending";
}

// Sample data. Replace with API calls later.
export const samplePayments: Payment[] = [
  { id: "PAY-001", owner: "Green Arena", date: "2026-12-28", amount: 12000, method: "UPI", status: "Paid" },
  { id: "PAY-002", owner: "Kick Off Turf", date: "2026-12-26", amount: 6500, method: "Bank transfer", status: "Pending" },
  { id: "PAY-003", owner: "PlayBox Sports", date: "2026-11-15", amount: 2500, method: "Cash", status: "Paid" },
];

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const receiptRows = (p: Payment) => [
  ["Receipt no.", p.id],
  ["Owner", p.owner],
  ["Date", p.date],
  ["Amount", rupees(p.amount)],
  ["Method", p.method],
  ["Status", p.status],
];

export function downloadReceipt(p: Payment) {
  const text = ["Turf Management receipt", "", ...receiptRows(p).map(([k, v]) => `${k}: ${v}`)].join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${p.id}.txt`;
  link.click();
  URL.revokeObjectURL(url);
}
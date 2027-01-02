// wa.me opens WhatsApp with the text filled in. The person still has to press Send.
interface Message {
  mobile: string; customer: string; turf: string; ground: string;
  date: string; times: string; amount: number; paid: number; id: string;
}

export function openWhatsApp(m: Message) {
  const [year, month, day] = m.date.split("-");
  const text = [
    `Hello ${m.customer}, your booking is confirmed.`,
    "",
    `Turf: ${m.turf}`,
    `Ground: ${m.ground}`,
    `Date: ${day}-${month}-${year}`,
    `Time: ${m.times}`,
    `Total: ₹${m.amount}`,
    `Paid: ₹${m.paid}`,
    `Pending: ₹${Math.max(0, m.amount - m.paid)}`,
    `Booking ID: ${m.id}`,
    "",
    "Thank you!",
  ].join("\n");
  const win = window.open(`https://wa.me/91${m.mobile}?text=${encodeURIComponent(text)}`, "_blank");
  if (win) win.opener = null;
  return !!win;
}
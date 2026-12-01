// Small helpers for displaying prices and dates.
export function formatPrice(price) {
  const value = Number(price);
  return new Intl.NumberFormat('en-IL', {
    style: 'currency',
    currency: 'ILS',
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function formatDate(isoString) {
  return new Date(isoString).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

// Builds a WhatsApp link from a phone number. Israeli numbers starting with 0 become +972.
export function whatsappLink(phone, itemTitle) {
  let digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('00')) digits = digits.slice(2);
  else if (digits.startsWith('0')) digits = `972${digits.slice(1)}`;
  const text = encodeURIComponent(`Hi, I'm interested in "${itemTitle}" on Roomly.`);
  return `https://wa.me/${digits}?text=${text}`;
}

// All currency formatting helpers
const inr = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
});

export const formatINR = (rupeesOrPaise: number) => {
  // If value is >= 1e8, likely paise, otherwise rupees
  const rupees = rupeesOrPaise > 100000000 ? rupeesOrPaise / 100 : rupeesOrPaise;
  return inr.format(rupees);
};

export function formatCompactINR(amount: number): string {
  const r = amount > 100000000 ? amount / 100 : amount;
  if (r >= 1e7) return `₹${+(r / 1e7).toFixed(2)}Cr`;
  if (r >= 1e5) return `₹${+(r / 1e5).toFixed(1)}L`;
  if (r >= 1e3) return `₹${+(r / 1e3).toFixed(1)}k`;
  return `₹${r}`;
}

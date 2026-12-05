// Work in paise so every payment and transfer adds up exactly.
function parsePaid(text) {
  const value = text.trim();
  if (!value) return 0;
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(value)) {
    throw new Error('Enter a payment from ₹0 to ₹99,99,999.99 with at most two decimal places.');
  }
  const [rupees, fraction = ''] = value.split('.');
  return Number(rupees) * 100 + Number(fraction.padEnd(2, '0'));
}

function formatMoney(paise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: 2,
  }).format(paise / 100);
}

function splitFare(travellers) {
  if (travellers.length < 2) throw new Error('Add at least two travellers.');
  const names = new Set();
  const payments = travellers.map(({name, paid}, i) => {
    const label = name.trim();
    if (!label) throw new Error('Enter a name for traveller ' + (i + 1) + '.');
    if (names.has(label.toLowerCase())) throw new Error('Use a different name for each traveller.');
    names.add(label.toLowerCase());
    return {name: label, paid: parsePaid(paid)};
  });
  const total = payments.reduce((sum, p) => sum + p.paid, 0);
  if (total === 0) throw new Error('Enter at least one payment to split.');
  const baseShare = Math.floor(total / payments.length);
  const remainder = total % payments.length;
  const people = payments.map((p, i) => ({...p, share: baseShare + (i < remainder ? 1 : 0)}));
  const balances = people.map(p => ({name: p.name, amount: p.paid - p.share}));
  const debtors = balances.filter(p => p.amount < 0);
  const creditors = balances.filter(p => p.amount > 0);
  const transfers = [];
  let receiver = 0;
  for (const debtor of debtors) {
    while (debtor.amount < 0) {
      const creditor = creditors[receiver];
      const amount = Math.min(-debtor.amount, creditor.amount);
      transfers.push({from: debtor.name, to: creditor.name, amount});
      debtor.amount += amount;
      creditor.amount -= amount;
      if (creditor.amount === 0) receiver++;
    }
  }
  return {total, people, transfers};
}

module.exports = {parsePaid, formatMoney, splitFare};

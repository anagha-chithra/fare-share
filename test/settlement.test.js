const test = require('node:test');
const assert = require('node:assert/strict');
const {parsePaid, splitFare} = require('../settlement');

const people = values => values.map((paid, index) => ({name: 'ABCD'[index], paid}));
test('splits a three-person trip with two payers', () => {
  const {total, transfers} = splitFare(people(['120', '60', '']));
  assert.equal(total, 18000);
  assert.deepEqual(transfers, [{from: 'C', to: 'A', amount: 6000}]);
});
test('assigns indivisible paise in entry order', () => {
  const {people: rows, transfers} = splitFare(people(['10', '0', '0']));
  assert.deepEqual(rows.map(p => p.share), [334, 333, 333]);
  assert.deepEqual(transfers.map(t => t.amount), [333, 333]);
});
test('equal payments require no transfers', () => {
  assert.deepEqual(splitFare(people(['1.50', '1.5'])).transfers, []);
});
test('rejects ambiguous names, malformed money and empty trips', () => {
  for (const paid of ['-1', '1.001', '2e6', 'NaN', '10000000', '12x']) assert.throws(() => parsePaid(paid));
  for (const input of [people(['1']), people(['0', '']), [{name:'',paid:'2'}, {name:'X',paid:'0'}],
    [{name:'Sam',paid:'1'}, {name:' sam ',paid:'2'}]]) assert.throws(() => splitFare(input));
});
test('transfers exactly reconcile every traveller across small payments', () => {
  for (let i = 1; i <= 200; i++) {
    const initial = [i, i % 13, i % 5, i % 7];
    const {people: rows, transfers} = splitFare(people(initial.map(n => (n / 100).toFixed(2))));
    const paid = new Map(rows.map(p => [p.name, p.paid]));
    for (const {from, to, amount} of transfers) {
      assert.ok(Number.isSafeInteger(amount) && amount > 0);
      paid.set(from, paid.get(from) + amount);
      paid.set(to, paid.get(to) - amount);
    }
    for (const p of rows) assert.equal(paid.get(p.name), p.share);
  }
});

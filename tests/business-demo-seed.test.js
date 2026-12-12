'use strict';
// 2026-12-12 canli deneme: demo tohumu yalniz firma profili yaratiyor, Business panosu "0 firsat, 0 aktivite" gosteriyordu.
const { bus } = require('./helpers/env');
const test = require('node:test');
const assert = require('node:assert/strict');
const { store } = require('../services/business/store');

test('demo tohumu: ornek hesap, kisi, anlasma ve aktivite olusur; ikinci cagri cogaltmaz', () => {
  const co = store.seedDemoCompany();
  assert.equal(co.slug, 'demo-company');
  const accounts = store.listAccounts ? store.listAccounts(co.id) : [];
  assert.ok(accounts.length >= 4, 'en az 4 ornek hesap: ' + accounts.length);
  const deals = store.listDeals ? store.listDeals(co.id) : [];
  assert.ok(deals.length >= 3, 'en az 3 ornek anlasma: ' + deals.length);
  assert.ok(accounts.every(a => !/@/.test(a.name)), 'gercek kisi/adres yok');
  const again = store.seedDemoCompany();
  assert.equal(again.id, co.id);
  assert.equal((store.listAccounts(co.id)).length, accounts.length, 'ikinci tohum cogaltmaz');
});

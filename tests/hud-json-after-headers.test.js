// Baslik yazildiktan sonra olusan hata sureci dusurmemeli (uncaughtException: ERR_HTTP_HEADERS_SENT).
const { bus } = require('./helpers/env');
const test = require('node:test');
const assert = require('node:assert/strict');
const HUDServer = require('../services/hud-server');

test('json(): basliklar gonderilmisse firlatmaz, yaniti kapatir', () => {
  const hud = new HUDServer({ eventBus: bus(), agent: {}, services: {}, port: 0 });
  let ended = false;
  const res = { headersSent: true, writeHead() { throw new Error('ERR_HTTP_HEADERS_SENT'); }, end() { ended = true; } };
  assert.doesNotThrow(() => hud.json(res, 500, { success: false }));
  assert.equal(ended, true);
});

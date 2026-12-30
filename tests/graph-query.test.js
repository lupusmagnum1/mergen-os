require('./helpers/env');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { byName } = require('../services/core/tools');

test('graph_query araci read riskiyle kayitlidir', () => {
  assert.ok(byName.graph_query, 'byName.graph_query tanimli olmali');
  assert.equal(byName.graph_query.risk, 'read');
});

test('graph_query bos soruda QUESTION_REQUIRED doner', async () => {
  const res = await byName.graph_query.execute({ question: '   ' });
  assert.equal(res.ok, false);
  assert.equal(res.error, 'QUESTION_REQUIRED');
});

test('graph_query olmayan grafik dosyasinda GRAPH_NOT_FOUND doner', async () => {
  const prev = process.env.MERGEN_GRAPH_PATH;
  process.env.MERGEN_GRAPH_PATH = 'E:\\nonexistent-graphify-path\\graph.json';
  try {
    const res = await byName.graph_query.execute({ question: 'Agent', project: 'mergen' });
    assert.equal(res.ok, false);
    assert.equal(res.error, 'GRAPH_NOT_FOUND');
  } finally {
    if (prev === undefined) delete process.env.MERGEN_GRAPH_PATH;
    else process.env.MERGEN_GRAPH_PATH = prev;
  }
});

// Gercek CLI ve grafik dosyasi yoksa (CI, yeni makine) bu iki test atlanir; kurulu makinede calisir.
const CLI = fs.existsSync(path.join(os.homedir(), '.local', 'bin', process.platform === 'win32' ? 'graphify.exe' : 'graphify')) || !!process.env.GRAPHIFY_BIN;
const MERGEN_GRAPH = fs.existsSync(path.join(__dirname, '..', 'graphify-out', 'graph.json'));

test('graph_query mergen grafigini gercek graphify CLI ile sorgular', { skip: !(CLI && MERGEN_GRAPH) && 'graphify CLI ya da grafik yok' }, async () => {
  const res = await byName.graph_query.execute({ question: 'capabilityBlock', project: 'mergen', budget: 400 });
  assert.equal(res.ok, true);
  assert.equal(res.project, 'mergen');
  assert.equal(res.mode, 'query');
  assert.match(res.result, /capabilityBlock/i);
});

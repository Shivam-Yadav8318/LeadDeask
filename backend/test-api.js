/**
 * Lightweight integration test for the LeadDesk Mini API.
 * Mocks the Mongoose Lead model in-memory (no real DB needed) to verify
 * routing, validation, and controller logic work correctly end-to-end.
 * Run with: node test-api.js
 */
const Module = require('module');
const assert = require('assert');

// ---- In-memory fake "Lead" model store ----
let store = [];
let idCounter = 1;

function makeId() {
  return String(idCounter++).padStart(24, '0');
}

const FakeLead = {
  async create(data) {
    if (!data.name || data.name.trim().length < 2) throw Object.assign(new Error('Name required'), { name: 'ValidationError', errors: { name: { message: 'Name is required' } } });
    const doc = { _id: makeId(), status: 'New', createdAt: new Date(), updatedAt: new Date(), ...data };
    store.push(doc);
    return doc;
  },
  find(query = {}) {
    let results = [...store];
    if (query.status) results = results.filter((d) => d.status === query.status);
    if (query.$or) {
      results = results.filter((d) =>
        query.$or.some((cond) => {
          const [field] = Object.keys(cond);
          const regex = cond[field].$regex;
          return new RegExp(regex, 'i').test(d[field] || '');
        })
      );
    }
    // Mimic a chainable Mongoose Query: .sort() returns a thenable
    return {
      sort: () => Promise.resolve(results),
    };
  },
  async aggregate() {
    const counts = {};
    store.forEach((d) => { counts[d.status] = (counts[d.status] || 0) + 1; });
    return Object.entries(counts).map(([_id, count]) => ({ _id, count }));
  },
  async findByIdAndUpdate(id, update) {
    const doc = store.find((d) => d._id === id);
    if (!doc) return null;
    Object.assign(doc, update);
    return doc;
  },
  async findByIdAndDelete(id) {
    const idx = store.findIndex((d) => d._id === id);
    if (idx === -1) return null;
    return store.splice(idx, 1)[0];
  },
};

// ---- Intercept require('../models/Lead') to return our fake ----
const originalResolve = Module._resolveFilename;
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request.endsWith('models/Lead') || request.endsWith('models/Lead.js')) {
    return FakeLead;
  }
  return originalLoad.apply(this, arguments);
};

const request = require('supertest');
const createApp = require('./app');
const app = createApp();

async function run() {
  console.log('--- Test 1: Health check ---');
  let res = await request(app).get('/api/health');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.success, true);
  console.log('PASS: health check ok');

  console.log('--- Test 2: Reject invalid lead (missing fields) ---');
  res = await request(app).post('/api/leads').send({});
  assert.strictEqual(res.status, 400);
  assert.strictEqual(res.body.success, false);
  assert.ok(res.body.errors.length >= 4);
  console.log('PASS: validation rejects empty payload with', res.body.errors.length, 'errors');

  console.log('--- Test 3: Reject invalid email ---');
  res = await request(app).post('/api/leads').send({
    name: 'John Doe',
    email: 'not-an-email',
    budgetRange: '1k-5k',
    message: 'This is a test message for the lead form.',
  });
  assert.strictEqual(res.status, 400);
  assert.ok(res.body.errors.some((e) => e.field === 'email'));
  console.log('PASS: invalid email rejected');

  console.log('--- Test 4: Reject invalid budget range ---');
  res = await request(app).post('/api/leads').send({
    name: 'John Doe',
    email: 'john@example.com',
    budgetRange: 'not-a-real-range',
    message: 'This is a test message for the lead form.',
  });
  assert.strictEqual(res.status, 400);
  assert.ok(res.body.errors.some((e) => e.field === 'budgetRange'));
  console.log('PASS: invalid budget range rejected');

  console.log('--- Test 5: Create valid lead ---');
  res = await request(app).post('/api/leads').send({
    name: 'Jane Smith',
    email: 'jane@example.com',
    budgetRange: '5k-10k',
    message: 'I am interested in your services for a mid-size project.',
  });
  assert.strictEqual(res.status, 201);
  assert.strictEqual(res.body.success, true);
  assert.strictEqual(res.body.data.status, 'New');
  const leadId = res.body.data._id;
  console.log('PASS: lead created with id', leadId);

  console.log('--- Test 6: Create second lead for search/filter tests ---');
  await request(app).post('/api/leads').send({
    name: 'Bob Johnson',
    email: 'bob@company.com',
    budgetRange: '25k-plus',
    message: 'Looking for an enterprise-level solution for our team.',
  });
  console.log('PASS: second lead created');

  console.log('--- Test 7: Get all leads (admin) ---');
  res = await request(app).get('/api/leads');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.count, 2);
  assert.strictEqual(res.body.statusCounts.New, 2);
  console.log('PASS: admin listing returns', res.body.count, 'leads with correct status counts');

  console.log('--- Test 8: Search leads by name ---');
  res = await request(app).get('/api/leads?search=Jane');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.count, 1);
  assert.strictEqual(res.body.data[0].name, 'Jane Smith');
  console.log('PASS: search filter works');

  console.log('--- Test 9: Update lead status ---');
  res = await request(app).patch(`/api/leads/${leadId}/status`).send({ status: 'Contacted' });
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.data.status, 'Contacted');
  console.log('PASS: status updated to Contacted');

  console.log('--- Test 10: Reject invalid status value ---');
  res = await request(app).patch(`/api/leads/${leadId}/status`).send({ status: 'InvalidStatus' });
  assert.strictEqual(res.status, 400);
  console.log('PASS: invalid status rejected');

  console.log('--- Test 11: Filter by status ---');
  res = await request(app).get('/api/leads?status=Contacted');
  assert.strictEqual(res.status, 200);
  assert.strictEqual(res.body.count, 1);
  console.log('PASS: status filter works');

  console.log('--- Test 12: Delete a lead ---');
  res = await request(app).delete(`/api/leads/${leadId}`);
  assert.strictEqual(res.status, 200);
  console.log('PASS: lead deleted');

  console.log('--- Test 13: 404 on unknown route ---');
  res = await request(app).get('/api/nonexistent');
  assert.strictEqual(res.status, 404);
  console.log('PASS: 404 handler works');

  console.log('\n=== ALL 13 TESTS PASSED ===');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});

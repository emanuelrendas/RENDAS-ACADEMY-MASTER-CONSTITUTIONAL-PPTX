const test = require('node:test');
const assert = require('node:assert/strict');
const { updateLeadStatus } = require('../src/db/supabase-client');
const { run_cycle } = require('../src/core/run-cycle');

test('updateLeadStatus does not include metadata in PATCH payload', async () => {
  let capturedBody = null;
  let capturedTable = null;
  let capturedId = null;

  const mockSupabase = {
    from(table) {
      capturedTable = table;
      return {
        update(body) {
          capturedBody = body;
          return {
            eq(field, val) {
              capturedId = val;
              return Promise.resolve({ data: { id: val, ...body }, error: null });
            }
          };
        }
      };
    }
  };

  const extraData = {
    name: 'John Doe',
    metadata: { telegram_id: 12345, attempt: 2 },
    updated_at: '2026-08-30T00:00:00Z'
  };

  await updateLeadStatus('lead-123', 'contacted', extraData, mockSupabase);

  assert.equal(capturedTable, 'leads');
  assert.equal(capturedId, 'lead-123');
  assert.equal(capturedBody.status, 'contacted');
  assert.equal(capturedBody.name, 'John Doe');
  assert.equal(capturedBody.metadata, undefined);
  assert.equal('metadata' in capturedBody, false);
});

test('run_cycle strips riis_score, dira_risk, and metadata when writing to leads', async () => {
  let capturedBody = null;

  const mockSupabase = {
    from(table) {
      return {
        update(body) {
          capturedBody = body;
          return {
            eq(field, val) {
              return Promise.resolve({ data: { id: val, ...body }, error: null });
            }
          };
        }
      };
    }
  };

  const sampleLead = {
    id: 'lead-999',
    status: 'in_progress',
    riis_score: 85,
    dira_risk: 'LOW',
    metadata: { source: 'telegram' },
    phone: '+1234567890'
  };

  await run_cycle(sampleLead, mockSupabase);

  assert.equal(capturedBody.status, 'in_progress');
  assert.equal(capturedBody.phone, '+1234567890');
  assert.equal('riis_score' in capturedBody, false);
  assert.equal('dira_risk' in capturedBody, false);
  assert.equal('metadata' in capturedBody, false);
});

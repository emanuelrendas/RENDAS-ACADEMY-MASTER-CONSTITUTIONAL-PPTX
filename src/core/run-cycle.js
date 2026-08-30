/**
 * Run cycle core logic
 */
const { updateLeadStatus } = require('../db/supabase-client');

/**
 * Executes cycle logic for processing leads.
 * Note: `riis_score` and `dira_risk` MUST NOT be written to the `leads` table.
 */
async function run_cycle(lead, supabaseClient) {
  if (!lead) return null;

  // Extract lead updates without writing riis_score and dira_risk into leads
  const { id, riis_score, dira_risk, metadata, ...leadFields } = lead;

  const updatePayload = {
    ...leadFields
  };

  // Explicitly remove prohibited columns from lead update payload
  delete updatePayload.riis_score;
  delete updatePayload.dira_risk;
  delete updatePayload.metadata;

  const targetStatus = leadFields.status || 'processed';

  if (supabaseClient) {
    return await updateLeadStatus(id, targetStatus, updatePayload, supabaseClient);
  }

  return updatePayload;
}

module.exports = {
  run_cycle,
  runCycle: run_cycle
};

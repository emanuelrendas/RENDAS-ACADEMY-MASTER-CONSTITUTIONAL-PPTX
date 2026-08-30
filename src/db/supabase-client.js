/**
 * Supabase Client DB operations for Leads
 */

/**
 * Updates status of a lead in Supabase `leads` table.
 * Note: The live Supabase `leads` table does NOT have a `metadata` column.
 * `metadata` is explicitly excluded from the PATCH payload to prevent PostgREST errors.
 */
async function updateLeadStatus(leadId, status, extra = {}, supabaseClient = null) {
  // Support signature variations if supabaseClient is passed first or last
  let client = supabaseClient;
  let id = leadId;
  let newStatus = status;
  let payloadExtra = extra;

  if (leadId && typeof leadId === 'object' && typeof leadId.from === 'function') {
    client = leadId;
    id = status;
    newStatus = extra;
    payloadExtra = supabaseClient || {};
  }

  // Omit metadata from extra payload
  const { metadata, ...cleanExtra } = payloadExtra || {};

  const patchBody = {
    status: newStatus,
    ...cleanExtra
  };

  // Guarantee metadata is not sent in the PATCH body
  delete patchBody.metadata;

  if (client && typeof client.from === 'function') {
    const { data, error } = await client
      .from('leads')
      .update(patchBody)
      .eq('id', id);

    if (error) {
      throw error;
    }
    return data;
  }

  return patchBody;
}

module.exports = {
  updateLeadStatus
};

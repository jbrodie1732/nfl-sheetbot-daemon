
import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const POLL_MS = Number(process.env.POLL_MS || '4000');

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

async function claimJob(){
  const { data, error } = await sb.rpc('admin_claim_job');
  if (error) { console.error('claim error', error); return null; }
  return data;
}

async function runJob(job){
  console.log('Running', job.id, job.kind);
  const start = new Date().toISOString();
  await sb.from('admin_job').update({ status:'running', started_at: start }).eq('id', job.id);

  try {
    if (job.kind === 'INGEST') {
      // no-op placeholder; you can run your local script instead
    } else if (job.kind === 'FREEZE') {
      // no-op
    } else if (job.kind === 'VERIFY') {
      // no-op
    } else if (job.kind === 'OPEN_NOW') {
      // no-op
    } else if (job.kind === 'INGEST_RESULTS') {
      // no-op
    }
    await sb.from('admin_job').update({ status:'done', finished_at: new Date().toISOString() }).eq('id', job.id);
  } catch (e) {
    await sb.from('admin_job').update({ status:'error', error_message: String(e), finished_at: new Date().toISOString() }).eq('id', job.id);
  }
}

async function main(){
  while(true){
    const job = await claimJob();
    if (job) await runJob(job);
    await new Promise(r=>setTimeout(r, POLL_MS));
  }
}
main().catch(e=>{ console.error(e); process.exit(1); });

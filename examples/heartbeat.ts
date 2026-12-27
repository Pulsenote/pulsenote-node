/**
 * Watching a cron job with a Pulsecheck heartbeat monitor.
 *
 *   PULSENOTE_API_KEY=pk_live_... npx tsx examples/heartbeat.ts
 *
 * Run once to create the monitor, then put the printed ping URL in your job's
 * environment. The job itself needs no API key: the URL is the credential.
 */
import { Pulsenote } from 'pulsenote';

// --- once, at setup ------------------------------------------------------------

export async function createBackupMonitor(): Promise<string> {
  const pulsenote = new Pulsenote({ apiKey: process.env.PULSENOTE_API_KEY });

  const monitor = await pulsenote.monitors.create({
    type: 'heartbeat',
    name: 'Nightly backup',
    intervalSeconds: 86_400, // the job runs once a day…
    graceSeconds: 1_800, // …and may be up to 30 minutes late before anyone is alerted
  });

  return monitor.pingUrl!;
}

// --- in the cron job -----------------------------------------------------------

export async function runBackup(work: () => Promise<void>): Promise<void> {
  const pingUrl = process.env.BACKUP_PING_URL!;

  try {
    await work();
    await fetch(pingUrl, { method: 'POST' }); // success: the run is accounted for
  } catch (error) {
    // Opens an incident at once instead of waiting for the missed run.
    await fetch(`${pingUrl}/fail`, { method: 'POST' }).catch(() => {});
    throw error;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  createBackupMonitor().then((url) => console.log(`BACKUP_PING_URL=${url}`));
}

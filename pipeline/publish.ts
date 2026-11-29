/**
 * Sends an approved video to one platform. Runs in GitHub Actions (publish.yml), started by the Approve button (TikTok drafts)
 * or by a platform's Send button (YouTube as Private, Facebook as a draft, Instagram posted after you confirmed).
 */
import { getVideo } from '../netlify/lib/store';
import type { PlatformId } from '../src/lib/types';
import { sendOther, sendTikTok } from './lib/send';

async function main() {
  const id = process.env.VIDEO_ID ?? '';
  const v = await getVideo(id);
  if (!v) throw new Error(`Video ${id} not found.`);
  const platform = process.env.PLATFORM || 'tiktok';
  if (platform !== 'tiktok') return sendOther(v, platform as PlatformId);
  // Only a video you approved goes to TikTok (Approve sets "publishing"; Retry after a failed send too), even if this
  // job is started by hand from GitHub with any video id.
  if (!['approved', 'publishing', 'failed'].includes(v.status) || !v.sizeBytes) throw new Error(`Video ${id} is ${v.status}: approve it in the app first.`);
  return sendTikTok(v, 'drafts');
}

main().catch((e) => {
  console.error(e instanceof Error ? e.message : e);
  process.exit(1);
});

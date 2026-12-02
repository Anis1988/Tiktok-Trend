import { readJson, writeJson } from './store';
import type { KeyState } from '../../src/lib/types';

/**
 * 🗝️ Every key the app uses, for Settings → Keys on the server. Only "set or not" ever leaves the server, never a value.
 * `where`: netlify = the website's functions; github = only the GitHub jobs (Actions secrets, which Netlify can't see:
 * the video job notes which of them it had, as true/false, in `githubKeys`); both = needed in both places.
 */
const KEYS: Omit<KeyState, 'netlify' | 'github'>[] = [
  { name: 'App access code', env: ['APP_ACCESS_TOKEN'], for: 'The password you enter once on each device', where: 'netlify' },
  { name: 'Link signing secret', env: ['APP_SECRET'], for: 'Signs the review links in emails and on phones (same value in both places)', where: 'both' },
  { name: 'GitHub job starter', env: ['GH_DISPATCH_TOKEN'], for: 'Lets the app’s buttons start “Make a video” and “Send” jobs', url: 'https://github.com/settings/personal-access-tokens/new', where: 'netlify' },
  { name: 'Claude (paid AI)', env: ['ANTHROPIC_API_KEY'], for: 'Writes the scripts (capped per day in Cost control)', url: 'https://console.anthropic.com/settings/keys', where: 'github' },
  { name: 'Netlify storage', env: ['NETLIFY_SITE_ID', 'NETLIFY_AUTH_TOKEN'], for: 'Lets the GitHub jobs save videos into the app', url: 'https://app.netlify.com/user/applications#personal-access-tokens', where: 'github' },
  { name: 'Site address', env: ['SITE_URL'], for: 'The links in review emails', where: 'github' },
  { name: 'EmailJS', env: ['EMAILJS_SERVICE_ID', 'EMAILJS_TEMPLATE_ID', 'EMAILJS_USER_ID', 'EMAILJS_PRIVATE_KEY'], for: 'Sends the review emails', url: 'https://dashboard.emailjs.com/admin/account', where: 'github' },
  { name: 'Pixabay', env: ['PIXABAY_API_KEY'], for: 'Free stock clips and photos for the scenes', url: 'https://pixabay.com/api/docs/', where: 'github' },
  { name: 'Pexels', env: ['PEXELS_API_KEY'], for: 'More free stock clips and photos (optional)', url: 'https://www.pexels.com/api/', where: 'github' },
  { name: 'TikTok app', env: ['TIKTOK_CLIENT_KEY', 'TIKTOK_CLIENT_SECRET'], for: 'TikTok login and sending to your drafts', url: 'https://developers.tiktok.com/apps', where: 'both' },
  { name: 'Google (YouTube upload)', env: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'], for: 'YouTube login and uploading Shorts (optional)', url: 'https://console.cloud.google.com/apis/credentials', where: 'both' },
  { name: 'Meta (Facebook & Instagram)', env: ['META_APP_ID', 'META_APP_SECRET'], for: 'Facebook / Instagram login for Reels (optional)', url: 'https://developers.facebook.com/apps', where: 'netlify' },
  { name: 'YouTube trending', env: ['YOUTUBE_API_KEY'], for: 'YouTube’s trending chart as a topic source (optional)', url: 'https://console.cloud.google.com/apis/library/youtube.googleapis.com', where: 'both' },
  { name: 'Reddit', env: ['REDDIT_CLIENT_ID', 'REDDIT_CLIENT_SECRET'], for: 'Hot Reddit news links as topic ideas (optional)', url: 'https://www.reddit.com/prefs/apps', where: 'both' },
  { name: 'SerpApi', env: ['SERPAPI_API_KEY'], for: 'Backup for Google Trends when its free list fails (optional)', url: 'https://serpapi.com/manage-api-key', where: 'both' },
];

const has = (k: string) => Boolean(process.env[k]?.trim());
const GITHUB_ENV = [...new Set(KEYS.filter((k) => k.where !== 'netlify').flatMap((k) => k.env))];
export interface GithubKeys { at: string; set: Record<string, boolean> }

/** In the GitHub video job: note which of its secrets it has (true/false only), for Settings. */
export const recordGithubKeys = () => writeJson('githubKeys', { at: new Date().toISOString(), set: Object.fromEntries(GITHUB_ENV.map((e) => [e, has(e)])) } satisfies GithubKeys);

/** On Netlify: each key's state here, and in GitHub as seen by the last video job (null = no job has reported yet). */
export async function keyStatus(): Promise<{ keys: KeyState[]; githubAt: string | null }> {
  const gh = await readJson<GithubKeys | null>('githubKeys', null).catch(() => null);
  const keys = KEYS.map((k) => ({
    ...k,
    netlify: k.where === 'github' ? undefined : k.env.every(has),
    github: k.where === 'netlify' ? undefined : gh ? k.env.every((e) => gh.set[e] === true) : null,
  }));
  return { keys, githubAt: gh?.at ?? null };
}

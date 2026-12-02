import { useState } from 'react';
import type { KeyState } from '../lib/types';
import { Card } from './ui';

const WHERE = { netlify: 'Netlify', github: 'GitHub', both: 'Netlify + GitHub' } as const;

/** One place's state: ✓ Set up / ○ Missing / ? Unknown (GitHub before any video job reported). */
function Chip({ label, set }: { label: string; set: boolean | null | undefined }) {
  if (set === undefined) return null;
  const [cls, text] = set === null ? ['text-slate-400', '? Unknown'] : set ? ['text-emerald-300', '✓ Set up'] : ['text-amber-300', '○ Missing'];
  return <span className={`whitespace-nowrap text-xs font-semibold ${cls}`}>{text}<span className="font-normal text-slate-500"> · {label}</span></span>;
}

/** The rows of Settings → 🗝️ Keys on the server (also the Guide's example). Only "set or not", never a key. */
export function KeyRows({ keys }: { keys: KeyState[] }) {
  return (
    <ul className="divide-y divide-white/10" aria-label="Keys on the server">
      {keys.map((k) => {
        const missing = k.netlify === false || k.github === false;
        return (
          <li key={k.name} className="flex items-start gap-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-slate-100">{k.name}</p>
              <p className="text-xs text-slate-400">{k.for}</p>
              <p className="break-all font-mono text-[11px] text-slate-500">{k.env.join(' + ')} · {WHERE[k.where]}</p>
              <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
                <Chip label="Netlify" set={k.netlify} />
                <Chip label="GitHub" set={k.github} />
              </div>
            </div>
            {missing && k.url && <a className="btn shrink-0 !px-3 !py-1.5 text-xs" href={k.url} target="_blank" rel="noreferrer">Get key</a>}
          </li>
        );
      })}
    </ul>
  );
}

/** Settings card, folded: how many are set up, then the list and where to add a missing one. */
export function KeysCard({ keys, githubAt }: { keys: KeyState[]; githubAt: string | null }) {
  const [open, setOpen] = useState(false);
  const ok = keys.filter((k) => k.netlify !== false && k.github !== false && k.github !== null).length;
  return (
    <Card title="🗝️ Keys on the server" subtitle={`${ok} of ${keys.length} set up everywhere they're needed`}
      right={<button className="btn shrink-0 !px-3 !py-1.5 text-xs" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'}</button>}>
      {open && (
        <>
          <p className="text-sm text-slate-300">
            Netlify keys: Site configuration → Environment variables, then redeploy. GitHub keys: set in GitHub → Settings → Secrets and variables → Actions.
            Netlify can't read GitHub's secrets, so their state comes from the last video job{githubAt ? ` (${new Date(githubAt).toLocaleString()})` : ': none has run yet, so they show as unknown'}.
            Only “set up or missing” is shown, never a key.
          </p>
          <KeyRows keys={keys} />
        </>
      )}
    </Card>
  );
}

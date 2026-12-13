import { useState } from 'react';
import { KeyRound, Eye, EyeOff } from 'lucide-react';
import { useStore } from '../store';
import { repo } from '../data/repo';
import { Field } from './ui';

/**
 * Change your own passcode.
 *  - Demo Mode: 4-digit passcode, must enter the current one first.
 *  - Supabase: changes the account password (min 8 characters) through Supabase Auth.
 */
export function ChangePasscode({ who }: { who: 'student' | 'teacher' }) {
  const { db, me, saveStudent, saveSettings, toast } = useStore();
  const local = repo.mode !== 'supabase'; // 4-digit passcodes (demo or Netlify)
  const server = repo.mode === 'netlify';
  const [cur, setCur] = useState(''); const [next, setNext] = useState(''); const [again, setAgain] = useState('');
  const [show, setShow] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('');
  const current = who === 'teacher' ? db.settings.teacherPin : me?.pin ?? '';
  const valid = local ? /^\d{4}$/.test(next) : next.length >= 8;
  const digits = (v: string) => (local ? v.replace(/\D/g, '').slice(0, 4) : v);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (local && !server && cur !== current) return setErr('Your current passcode is not correct.');
    if (!valid) return setErr(local ? 'The new passcode must be exactly 4 digits.' : 'The new password must be at least 8 characters.');
    if (next !== again) return setErr('The two new passcodes do not match.');
    if (local && (server ? next === cur : next === current)) return setErr('Choose a passcode that is different from the current one.');
    setBusy(true);
    try {
      if (!local) await repo.changePassword!(next);
      else if (server) await repo.changePin!(who, next, cur, who === 'student' ? me?.id : undefined);
      else if (who === 'teacher') await saveSettings({ ...db.settings, teacherPin: next });
      else if (me) await saveStudent({ ...me, pin: next });
      setCur(''); setNext(''); setAgain('');
      toast('Passcode changed ✅ Use the new one next time you sign in.');
    } catch (x) { setErr((x as Error).message); }
    setBusy(false);
  };

  const type = show ? 'text' : 'password';
  const common = { className: 'input', type, autoComplete: 'new-password', inputMode: local ? 'numeric' as const : undefined, maxLength: local ? 4 : 128 };
  return (
    <form className="col" onSubmit={submit}>
      <h3 style={{ margin: 0 }}><KeyRound size={18} /> Change passcode</h3>
      <p className="small muted">{local ? 'Your passcode is the 4-digit code you type on the sign-in keypad.' : 'This changes the password for your sign-in email.'}</p>
      <div className={`grid ${local ? 'g3' : 'g2'}`}>
        {local && <Field label="Current passcode"><input {...common} autoComplete="current-password" value={cur} onChange={e => setCur(digits(e.target.value))} /></Field>}
        <Field label={local ? 'New passcode (4 digits)' : 'New password (8+ characters)'}><input {...common} value={next} onChange={e => setNext(digits(e.target.value))} /></Field>
        <Field label="Repeat new passcode"><input {...common} value={again} onChange={e => setAgain(digits(e.target.value))} /></Field>
      </div>
      {err && <span className="chip err" style={{ alignSelf: 'flex-start' }}>{err}</span>}
      <div className="row">
        <button className="btn primary" disabled={busy || !next || !again || (local && !cur)}>{busy ? 'Saving…' : 'Change passcode'}</button>
        <button type="button" className="btn ghost sm" onClick={() => setShow(s => !s)}>{show ? <EyeOff size={15} /> : <Eye size={15} />} {show ? 'Hide' : 'Show'}</button>
      </div>
      {who === 'student' && <p className="tiny dim">Forgot it? Your teacher can set a new one in Mission Control → Manage Students.</p>}
    </form>
  );
}

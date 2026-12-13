import { useEffect, useState } from 'react';
import { Modal } from './ui';

/** In-app confirm dialog (native confirm() is blocked in sandboxed frames and looks out of place). */
type Req = { message: string; danger: boolean; resolve: (v: boolean) => void };
let push: ((r: Req) => void) | null = null;
export function askConfirm(message: string, danger = true): Promise<boolean> {
  return new Promise(resolve => push ? push({ message, danger, resolve }) : resolve(window.confirm(message)));
}
export function ConfirmHost() {
  const [req, setReq] = useState<Req | null>(null);
  useEffect(() => { push = setReq; return () => { push = null; }; }, []);
  if (!req) return null;
  const close = (v: boolean) => { req.resolve(v); setReq(null); };
  return (
    <Modal title="Are you sure?" onClose={() => close(false)} footer={<><button className="btn ghost" onClick={() => close(false)}>Cancel</button><button className={`btn ${req.danger ? 'danger' : 'primary'}`} autoFocus onClick={() => close(true)}>Yes, continue</button></>}>
      <p style={{ whiteSpace: 'pre-wrap' }}>{req.message}</p>
    </Modal>
  );
}

import { Router, type Request, type Response } from 'express';
import { markEmailOpened, recordReplyOnEmail, markEmailBounced } from '@repo/backend';

export const trackRoutes = Router();

const PIXEL = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7',
  'base64',
);

trackRoutes.get('/open/:id', async (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? (req.params.id[0] ?? '') : (req.params.id ?? '');
  try {
    await markEmailOpened(id);
  } catch {
    // Tracking must never break the email client render.
  }
  res.setHeader('content-type', 'image/gif');
  res.setHeader('cache-control', 'no-store, no-cache, must-revalidate');
  res.send(PIXEL);
});

trackRoutes.post('/reply', async (req: Request, res: Response) => {
  const { emailId } = (req.body ?? {}) as { emailId?: string };
  if (emailId) {
    await recordReplyOnEmail(emailId).catch(() => undefined);
  }
  res.json({ ok: true });
});

trackRoutes.post('/bounce', async (req: Request, res: Response) => {
  const { emailId, detail } = (req.body ?? {}) as { emailId?: string; detail?: string | null };
  if (emailId) {
    await markEmailBounced(emailId, detail ?? null).catch(() => undefined);
  }
  res.json({ ok: true });
});
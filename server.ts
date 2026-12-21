import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const SYSTEME_CONTACTS_ENDPOINT = 'https://api.systeme.io/api/contacts';

interface SubscribeRequestBody {
  first_name?: unknown;
  email?: unknown;
  gdpr_consent?: unknown;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

const DEFAULT_GR_TAG_ID = 172061;

/**
 * Systeme.io Lead Subscription:
 * 1) POST /api/contacts with { email, fields: [{ slug: 'first_name', value }] }
 *    (or GET /api/contacts?email=... on 422 to retrieve existing contactId)
 * 2) POST /api/contacts/${contactId}/tags with { tagId: Number(process.env.SYSTEME_TAG_ID || 172061) }
 *    for tag "GR" to trigger the Free PDF email workflow immediately.
 */
async function subscribeToSystemeFreeLead(firstName: string, email: string): Promise<'api' | 'demo'> {
  const apiKey = (process.env.SYSTEME_API_KEY || '').trim();
  const parsedTagId = Number(process.env.SYSTEME_TAG_ID || DEFAULT_GR_TAG_ID);
  const tagId = Number.isInteger(parsedTagId) && parsedTagId > 0 ? parsedTagId : DEFAULT_GR_TAG_ID;

  if (!apiKey) {
    return 'demo';
  }

  const createResponse = await fetch(SYSTEME_CONTACTS_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-API-Key': apiKey,
    },
    body: JSON.stringify({
      email,
      fields: [{ slug: 'first_name', value: firstName }],
    }),
  });

  let contactId: number | null = null;

  if (createResponse.ok) {
    const created = (await createResponse.json().catch(() => ({}))) as { id?: unknown };
    if (typeof created.id === 'number') {
      contactId = created.id;
    }
  } else if (createResponse.status === 422) {
    // Contact already exists in Systeme.io; fetch their contact ID via GET ?email=...
    const lookupUrl = `${SYSTEME_CONTACTS_ENDPOINT}?email=${encodeURIComponent(email)}`;
    const lookupResp = await fetch(lookupUrl, {
      method: 'GET',
      headers: {
        'X-API-Key': apiKey,
      },
    });

    if (!lookupResp.ok) {
      throw new Error(`Systeme.io contact lookup returned status ${lookupResp.status}`);
    }

    const lookupData = (await lookupResp.json().catch(() => ({}))) as {
      items?: Array<{ id?: unknown }>;
    };
    const existingId = lookupData.items?.[0]?.id;
    if (typeof existingId === 'number') {
      contactId = existingId;
    }
  } else {
    throw new Error(`Systeme.io API returned status ${createResponse.status}`);
  }

  if (contactId !== null) {
    const tagResponse = await fetch(`${SYSTEME_CONTACTS_ENDPOINT}/${contactId}/tags`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': apiKey,
      },
      body: JSON.stringify({ tagId }),
    });

    // 422 on /tags can occur if the tag is already attached to this existing contact
    if (!tagResponse.ok && tagResponse.status !== 422) {
      throw new Error(`Systeme.io tag assignment returned status ${tagResponse.status}`);
    }
  }

  return 'api';
}

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/subscribe', async (req, res) => {
    const body = (req.body || {}) as SubscribeRequestBody;

    const firstName = typeof body.first_name === 'string' ? body.first_name.trim() : '';
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const gdprConsent = body.gdpr_consent === true;

    if (firstName.length < 2 || firstName.length > 100) {
      res.status(400).json({
        ok: false,
        error: 'Παρακαλούμε συμπλήρωσε έγκυρο όνομα (2–100 χαρακτήρες).',
      });
      return;
    }

    if (!isValidEmail(email)) {
      res.status(400).json({
        ok: false,
        error: 'Παρακαλούμε συμπλήρωσε έγκυρη διεύθυνση email.',
      });
      return;
    }

    if (!gdprConsent) {
      res.status(400).json({
        ok: false,
        error: 'Απαιτείται η αποδοχή της Πολιτικής Απορρήτου.',
      });
      return;
    }

    try {
      const mode = await subscribeToSystemeFreeLead(firstName, email);
      res.status(200).json({ ok: true, mode });
    } catch {
      res.status(502).json({
        ok: false,
        error: 'Προσωρινό σφάλμα σύνδεσης με την υπηρεσία email. Δοκίμασε ξανά σε λίγο.',
      });
    }
  });

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

createApp();

const SYSTEME_CONTACTS_ENDPOINT = 'https://api.systeme.io/api/contacts';
const DEFAULT_GR_TAG_ID = 172061;

interface SubscribeRequestBody {
  first_name?: unknown;
  email?: unknown;
  gdpr_consent?: unknown;
}

interface ServerlessRequest {
  method?: string;
  body?: unknown;
}

interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (payload: unknown) => void;
  setHeader: (name: string, value: string) => void;
  end: (body?: string) => void;
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function parseBody(rawBody: unknown): SubscribeRequestBody {
  if (!rawBody) return {};
  if (typeof rawBody === 'string') {
    try {
      const parsed: unknown = JSON.parse(rawBody);
      return typeof parsed === 'object' && parsed !== null ? (parsed as SubscribeRequestBody) : {};
    } catch {
      return {};
    }
  }
  if (typeof rawBody === 'object') {
    return rawBody as SubscribeRequestBody;
  }
  return {};
}

async function subscribeToSystemeFreeLead(firstName: string, email: string): Promise<'api' | 'demo'> {
  const apiKey = (process.env.SYSTEME_API_KEY || '').trim();
  const parsedTagId = Number(process.env.SYSTEME_TAG_ID || String(DEFAULT_GR_TAG_ID));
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
    if (typeof created.id === 'number' && Number.isInteger(created.id) && created.id > 0) {
      contactId = created.id;
    }
  } else if (createResponse.status === 422) {
    // Contact already exists in Systeme.io; fetch existing contact ID via GET ?email=...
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
    if (typeof existingId === 'number' && Number.isInteger(existingId) && existingId > 0) {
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

    // 422 on /tags can occur when tag "GR" (172061) is already attached to this contact
    if (!tagResponse.ok && tagResponse.status !== 422) {
      throw new Error(`Systeme.io tag assignment returned status ${tagResponse.status}`);
    }
  }

  return 'api';
}

export default async function handler(req: ServerlessRequest, res: ServerlessResponse): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(204).end();
    return;
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({
      ok: false,
      error: 'Method Not Allowed',
    });
    return;
  }

  const body = parseBody(req.body);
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
}

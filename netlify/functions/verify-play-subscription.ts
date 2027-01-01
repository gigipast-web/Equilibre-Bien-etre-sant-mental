import crypto from 'node:crypto';

const ALLOWED_PRODUCT_IDS = new Set(['equilibre_pro_monthly', 'equilibre_pro_yearly']);
const DEFAULT_PACKAGE_NAME = 'com.lescapadedejos.equilibre';

interface ServiceAccountCreds {
  client_email: string;
  private_key: string;
}

function base64Url(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

async function getGooglePlayAccessToken(creds: ServiceAccountCreds): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claim = base64Url(
    JSON.stringify({
      iss: creds.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      exp: now + 3600,
      iat: now,
    })
  );
  const unsigned = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(unsigned);
  const signature = base64Url(signer.sign(creds.private_key));
  const assertion = `${unsigned}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }),
  });

  if (!tokenRes.ok) {
    throw new Error('Failed to obtain Google OAuth access token');
  }
  const tokenData = (await tokenRes.json()) as { access_token?: string };
  if (!tokenData.access_token) {
    throw new Error('Missing access token in OAuth response');
  }
  return tokenData.access_token;
}

export default async (req: Request): Promise<Response> => {
  if (req.method !== 'POST') {
    return Response.json({ error: 'Method not allowed' }, { status: 405 });
  }

  try {
    const body = (await req.json()) as { purchaseToken?: unknown; productId?: unknown };
    const purchaseToken = typeof body.purchaseToken === 'string' ? body.purchaseToken.trim() : '';
    const productId = typeof body.productId === 'string' ? body.productId.trim() : '';

    if (!purchaseToken || purchaseToken.length > 4096 || !ALLOWED_PRODUCT_IDS.has(productId)) {
      return Response.json(
        { verified: false, active: false, error: 'Paramètres de vérification invalides.' },
        { status: 400 }
      );
    }

    const rawCreds = process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON;
    if (!rawCreds) {
      return Response.json({
        configured: false,
        verified: false,
        active: false,
        message: 'La vérification serveur Google Play n’est pas encore configurée.',
      });
    }

    const creds = JSON.parse(rawCreds) as ServiceAccountCreds;
    const packageName = (process.env.GOOGLE_PLAY_PACKAGE_NAME || DEFAULT_PACKAGE_NAME).trim();
    const accessToken = await getGooglePlayAccessToken(creds);

    const apiUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
      packageName
    )}/purchases/subscriptionsv2/tokens/${encodeURIComponent(purchaseToken)}`;

    const verifyRes = await fetch(apiUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    if (!verifyRes.ok) {
      return Response.json(
        { configured: true, verified: false, active: false, error: 'Abonnement introuvable ou invalide.' },
        { status: 402 }
      );
    }

    const subData = (await verifyRes.json()) as {
      subscriptionState?: string;
      lineItems?: Array<{ productId?: string; expiryTime?: string }>;
    };

    const matchingItem = subData.lineItems?.find((item) => item.productId === productId);
    const expiryMs = matchingItem?.expiryTime ? Date.parse(matchingItem.expiryTime) : 0;
    const state = subData.subscriptionState || '';
    const isActiveState =
      state === 'SUBSCRIPTION_STATE_ACTIVE' ||
      state === 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD';
    const active = Boolean(matchingItem && isActiveState && expiryMs > Date.now());

    return Response.json({
      configured: true,
      verified: true,
      active,
      productId,
      subscriptionState: state,
      expiryTime: matchingItem?.expiryTime || null,
    });
  } catch (err) {
    console.error('Play verification error:', err instanceof Error ? err.message : 'unknown');
    return Response.json(
      { configured: true, verified: false, active: false, error: 'Erreur lors de la vérification serveur.' },
      { status: 500 }
    );
  }
};

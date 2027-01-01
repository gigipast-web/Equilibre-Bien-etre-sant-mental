export const PLAY_BILLING_METHOD = 'https://play.google.com/billing';

export const PLAY_SUBSCRIPTION_SKUS = {
  monthly: 'equilibre_pro_monthly',
  annual: 'equilibre_pro_yearly',
} as const;

export type SubscriptionPlan = keyof typeof PLAY_SUBSCRIPTION_SKUS;

export interface DigitalGoodsPrice {
  currency: string;
  value: string;
}

export interface DigitalGoodsItemDetails {
  itemId: string;
  title: string;
  description?: string;
  price: DigitalGoodsPrice;
  type?: 'product' | 'subscription';
  subscriptionPeriod?: string;
  freeTrialPeriod?: string;
}

export interface DigitalGoodsPurchaseDetails {
  itemId: string;
  purchaseToken: string;
}

export interface DigitalGoodsService {
  getDetails: (itemIds: string[]) => Promise<DigitalGoodsItemDetails[]>;
  listPurchases: () => Promise<DigitalGoodsPurchaseDetails[]>;
  listPurchaseHistory?: () => Promise<DigitalGoodsPurchaseDetails[]>;
  acknowledge?: (purchaseToken: string, purchaseType: 'onetime' | 'repeatable') => Promise<void>;
}

declare global {
  interface Window {
    getDigitalGoodsService?: (serviceProvider: string) => Promise<DigitalGoodsService | undefined>;
  }
}

export interface PlanCatalogItem {
  plan: SubscriptionPlan;
  sku: string;
  priceLabel: string;
  rawAmount: string;
  currency: string;
  hasFreeTrial: boolean;
}

export interface PlayCatalogResult {
  isLivePlayStore: boolean;
  plans: Record<SubscriptionPlan, PlanCatalogItem>;
}

const DEFAULT_CATALOG: Record<SubscriptionPlan, PlanCatalogItem> = {
  monthly: {
    plan: 'monthly',
    sku: PLAY_SUBSCRIPTION_SKUS.monthly,
    priceLabel: '4,99 € / mois',
    rawAmount: '4.99',
    currency: 'EUR',
    hasFreeTrial: true,
  },
  annual: {
    plan: 'annual',
    sku: PLAY_SUBSCRIPTION_SKUS.annual,
    priceLabel: '39,99 € / an',
    rawAmount: '39.99',
    currency: 'EUR',
    hasFreeTrial: true,
  },
};

function formatPrice(value: string, currency: string, locale = 'fr-FR'): string {
  const num = Number(value);
  if (Number.isNaN(num)) return `${value} ${currency}`;
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
    }).format(num);
  } catch {
    return `${value} ${currency}`;
  }
}

export async function getDigitalGoodsPlayService(): Promise<DigitalGoodsService | null> {
  if (typeof window === 'undefined' || typeof window.getDigitalGoodsService !== 'function') {
    return null;
  }
  try {
    const service = await window.getDigitalGoodsService(PLAY_BILLING_METHOD);
    return service ?? null;
  } catch {
    return null;
  }
}

export async function fetchPlaySubscriptionCatalog(locale = 'fr-FR'): Promise<PlayCatalogResult> {
  const service = await getDigitalGoodsPlayService();
  if (!service) {
    return {
      isLivePlayStore: false,
      plans: DEFAULT_CATALOG,
    };
  }

  try {
    const items = await service.getDetails([
      PLAY_SUBSCRIPTION_SKUS.monthly,
      PLAY_SUBSCRIPTION_SKUS.annual,
    ]);

    const nextPlans: Record<SubscriptionPlan, PlanCatalogItem> = {
      monthly: { ...DEFAULT_CATALOG.monthly },
      annual: { ...DEFAULT_CATALOG.annual },
    };

    for (const item of items) {
      if (item.itemId === PLAY_SUBSCRIPTION_SKUS.monthly) {
        const formatted = formatPrice(item.price.value, item.price.currency, locale);
        nextPlans.monthly = {
          plan: 'monthly',
          sku: item.itemId,
          priceLabel: `${formatted} / mois`,
          rawAmount: item.price.value,
          currency: item.price.currency,
          hasFreeTrial: Boolean(item.freeTrialPeriod ?? true),
        };
      } else if (item.itemId === PLAY_SUBSCRIPTION_SKUS.annual) {
        const formatted = formatPrice(item.price.value, item.price.currency, locale);
        nextPlans.annual = {
          plan: 'annual',
          sku: item.itemId,
          priceLabel: `${formatted} / an`,
          rawAmount: item.price.value,
          currency: item.price.currency,
          hasFreeTrial: Boolean(item.freeTrialPeriod ?? true),
        };
      }
    }

    return {
      isLivePlayStore: true,
      plans: nextPlans,
    };
  } catch {
    return {
      isLivePlayStore: true,
      plans: DEFAULT_CATALOG,
    };
  }
}

export interface ServerVerificationResult {
  configured: boolean;
  verified: boolean;
  active: boolean;
  expiryTime?: string | null;
  error?: string;
}

export async function verifyPlaySubscriptionOnServer(
  productId: string,
  purchaseToken: string
): Promise<ServerVerificationResult> {
  try {
    const res = await fetch('/api/verify-play-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ productId, purchaseToken }),
    });
    const data = (await res.json().catch(() => ({}))) as Partial<ServerVerificationResult>;
    if (!res.ok) {
      return {
        configured: Boolean(data.configured ?? true),
        verified: false,
        active: false,
        error: data.error || 'Vérification impossible.',
      };
    }
    return {
      configured: Boolean(data.configured),
      verified: Boolean(data.verified),
      active: Boolean(data.active),
      expiryTime: data.expiryTime ?? null,
    };
  } catch {
    return {
      configured: false,
      verified: false,
      active: false,
      error: 'Réseau indisponible pour la vérification serveur.',
    };
  }
}

export async function checkExistingPlaySubscription(): Promise<{
  isLivePlayStore: boolean;
  activePlan: SubscriptionPlan | null;
  purchaseToken?: string;
  expiryTime?: string | null;
  serverVerified?: boolean;
}> {
  const service = await getDigitalGoodsPlayService();
  if (!service) {
    return { isLivePlayStore: false, activePlan: null };
  }

  try {
    const purchases = await service.listPurchases();
    for (const purchase of purchases) {
      const plan: SubscriptionPlan | null =
        purchase.itemId === PLAY_SUBSCRIPTION_SKUS.annual
          ? 'annual'
          : purchase.itemId === PLAY_SUBSCRIPTION_SKUS.monthly
          ? 'monthly'
          : null;
      if (!plan) continue;

      const serverCheck = await verifyPlaySubscriptionOnServer(
        purchase.itemId,
        purchase.purchaseToken
      );

      // If server verification is configured, strictly enforce its active result
      if (serverCheck.configured) {
        if (serverCheck.verified && serverCheck.active) {
          return {
            isLivePlayStore: true,
            activePlan: plan,
            purchaseToken: purchase.purchaseToken,
            expiryTime: serverCheck.expiryTime,
            serverVerified: true,
          };
        }
        continue;
      }

      // If server verification is not yet configured, trust Play Store's local purchase list
      return {
        isLivePlayStore: true,
        activePlan: plan,
        purchaseToken: purchase.purchaseToken,
        serverVerified: false,
      };
    }
    return { isLivePlayStore: true, activePlan: null };
  } catch {
    return { isLivePlayStore: true, activePlan: null };
  }
}

export interface PlayPurchaseResult {
  ok: boolean;
  cancelled?: boolean;
  isLivePlayStore: boolean;
  plan?: SubscriptionPlan;
  purchaseToken?: string;
  expiryTime?: string | null;
  serverVerified?: boolean;
  errorMessage?: string;
}

export async function purchasePlaySubscription(
  plan: SubscriptionPlan,
  catalogItem?: PlanCatalogItem
): Promise<PlayPurchaseResult> {
  const service = await getDigitalGoodsPlayService();
  if (!service || typeof window.PaymentRequest !== 'function') {
    return {
      ok: false,
      isLivePlayStore: false,
      errorMessage: 'Google Play Billing est disponible uniquement dans l’application Android publiée sur Google Play.',
    };
  }

  const sku = PLAY_SUBSCRIPTION_SKUS[plan];
  const item = catalogItem ?? DEFAULT_CATALOG[plan];

  try {
    const paymentMethods = [
      {
        supportedMethods: PLAY_BILLING_METHOD,
        data: { sku },
      },
    ];

    const paymentDetails = {
      total: {
        label: plan === 'annual' ? 'Équilibre PRO — Abonnement Annuel' : 'Équilibre PRO — Abonnement Mensuel',
        amount: {
          currency: item.currency,
          value: item.rawAmount,
        },
      },
    };

    const request = new PaymentRequest(paymentMethods, paymentDetails);
    const paymentResponse = await request.show();
    const details = (paymentResponse.details || {}) as { purchaseToken?: string };
    const purchaseToken = details.purchaseToken;

    let serverVerified = false;
    let expiryTime: string | null = null;

    if (purchaseToken) {
      const serverCheck = await verifyPlaySubscriptionOnServer(sku, purchaseToken);
      if (serverCheck.configured) {
        if (!serverCheck.verified || !serverCheck.active) {
          await paymentResponse.complete('fail');
          return {
            ok: false,
            isLivePlayStore: true,
            errorMessage: serverCheck.error || "L'abonnement n'a pas pu être validé par le serveur.",
          };
        }
        serverVerified = true;
        expiryTime = serverCheck.expiryTime ?? null;
      }

      if (typeof service.acknowledge === 'function') {
        try {
          await service.acknowledge(purchaseToken, 'repeatable');
        } catch {
          // Play Billing Library handles or defers acknowledgement if already acknowledged
        }
      }
    }

    await paymentResponse.complete('success');

    return {
      ok: true,
      isLivePlayStore: true,
      plan,
      purchaseToken,
      expiryTime,
      serverVerified,
    };
  } catch (err) {
    const error = err as { name?: string; message?: string };
    if (error?.name === 'AbortError') {
      return {
        ok: false,
        cancelled: true,
        isLivePlayStore: true,
      };
    }
    return {
      ok: false,
      isLivePlayStore: true,
      errorMessage: error?.message || 'Le paiement Google Play n’a pas pu aboutir.',
    };
  }
}

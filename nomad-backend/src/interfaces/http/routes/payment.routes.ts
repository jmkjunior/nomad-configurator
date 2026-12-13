import { Router, Request, Response } from 'express';
import Stripe from 'stripe';
import axios from 'axios';
import { PrismaClient } from '@prisma/client';
import { authMiddleware } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key || key === 'sk_test_dummy') {
    console.warn('⚠️ STRIPE_SECRET_KEY non configurée — paiements Stripe désactivés');
    return null;
  }
  return new Stripe(key, {

// ── Conversion XOF → EUR (taux fixe zone franc CFA) ──────────────────────────
const XOF_TO_EUR = 0.00152;
const EUR_TO_XOF = 655.957;

function convertCurrency(amount: number, from: string, to: string): number {
  if (from === to) return amount;
  if (from === 'XOF' && to === 'EUR') return Math.round(amount * XOF_TO_EUR);
  if (from === 'EUR' && to === 'XOF') return Math.round(amount * EUR_TO_XOF);
  return amount;
}

// ============================================================================
// STRIPE — Paiement carte bancaire (Europe)
// ============================================================================

// POST /api/payment/stripe/create-intent
router.post('/stripe/create-intent', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    const userId = (req as any).userId;

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { items: { include: { product: true } } },
    });

    if (!order) return res.status(404).json({ error: 'Commande introuvable' });
    if (order.status !== 'PENDING') return res.status(400).json({ error: 'Commande déjà payée' });

    // Convertir en EUR si nécessaire (Stripe ne supporte pas XOF)
    const amountEUR = order.currency === 'XOF'
      ? convertCurrency(order.totalAmount, 'XOF', 'EUR')
      : order.totalAmount;

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountEUR,
      currency: 'eur',
      metadata: {
        orderId: order.id,
        userId,
        originalCurrency: order.currency,
        originalAmount: order.totalAmount.toString(),
      },
    });

    await prisma.order.update({
      where: { id: orderId },
      data: { paymentId: paymentIntent.id, paymentMethod: 'stripe' },
    });

    res.json({ clientSecret: paymentIntent.client_secret, paymentIntentId: paymentIntent.id });
  } catch (err: any) {
    console.error('Stripe error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payment/stripe/webhook
router.post('/stripe/webhook', async (req: Request, res: Response) => {
  const sig = req.headers['stripe-signature']!;
  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch (err: any) {
    return res.status(400).json({ error: `Webhook error: ${err.message}` });
  }

  if (event.type === 'payment_intent.succeeded') {
    const intent = event.data.object as Stripe.PaymentIntent;
    const orderId = intent.metadata.orderId;

    await prisma.order.update({
      where: { id: orderId },
      data: { status: 'PAID' },
    });

    // Email confirmation envoyé via email.service.ts
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { user: true, items: { include: { product: true } } },
    });
    if (order) await sendOrderConfirmation(order);
  }

  if (event.type === 'payment_intent.payment_failed') {
    const intent = event.data.object as Stripe.PaymentIntent;
    await prisma.order.update({
      where: { id: intent.metadata.orderId },
      data: { status: 'CANCELLED' },
    });
  }

  res.json({ received: true });
});

// ============================================================================
// CINETPAY — Mobile Money (Wave, Orange Money, MTN, Moov, Airtel...)
// ============================================================================

// POST /api/payment/cinetpay/init
router.post('/cinetpay/init', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { orderId } = req.body;
    const userId = (req as any).userId;

    const order = await prisma.order.findFirst({
      where: { id: orderId, userId },
      include: { user: true },
    });

    if (!order) return res.status(404).json({ error: 'Commande introuvable' });

    const transactionId = `NOMAD_${orderId}_${Date.now()}`;

    // Montant en XOF (CinetPay travaille en XOF)
    const amountXOF = order.currency === 'EUR'
      ? convertCurrency(order.totalAmount, 'EUR', 'XOF')
      : order.totalAmount;

    const payload = {
      apikey: process.env.CINETPAY_API_KEY,
      site_id: process.env.CINETPAY_SITE_ID,
      transaction_id: transactionId,
      amount: amountXOF,
      currency: 'XOF',
      alternative_currency: '',
      description: `Commande NOMAD #${orderId.slice(0, 8)}`,
      customer_id: userId,
      customer_name: order.user.name,
      customer_email: order.user.email,
      customer_phone_number: '',
      customer_address: '',
      customer_city: '',
      customer_country: order.user.country || 'CI',
      customer_state: '',
      customer_zip_code: '',
      notify_url: `${process.env.BACKEND_URL}/api/payment/cinetpay/notify`,
      return_url: `${process.env.FRONTEND_URL}/order/success?orderId=${orderId}`,
      channels: 'ALL', // Wave, Orange Money, MTN, Moov, Airtel...
      metadata: JSON.stringify({ orderId, userId }),
      lang: 'FR',
    };

    const response = await axios.post(
      'https://api-checkout.cinetpay.com/v2/payment',
      payload,
      { headers: { 'Content-Type': 'application/json' } }
    );

    const data = response.data;

    if (data.code !== '201') {
      return res.status(400).json({ error: data.message || 'Erreur CinetPay' });
    }

    await prisma.order.update({
      where: { id: orderId },
      data: { paymentId: transactionId, paymentMethod: 'cinetpay' },
    });

    res.json({
      paymentUrl: data.data.payment_url,
      transactionId,
    });
  } catch (err: any) {
    console.error('CinetPay error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /api/payment/cinetpay/notify (webhook CinetPay)
router.post('/cinetpay/notify', async (req: Request, res: Response) => {
  try {
    const { cpm_trans_id, cpm_site_id } = req.body;

    // Vérifier le paiement auprès de CinetPay
    const verifyResponse = await axios.post(
      'https://api-checkout.cinetpay.com/v2/payment/check',
      {
        apikey: process.env.CINETPAY_API_KEY,
        site_id: cpm_site_id,
        transaction_id: cpm_trans_id,
      }
    );

    const data = verifyResponse.data;

    if (data.code === '00' && data.data?.status === 'ACCEPTED') {
      const meta = JSON.parse(data.data.metadata || '{}');
      const orderId = meta.orderId;

      if (orderId) {
        await prisma.order.update({
          where: { id: orderId },
          data: { status: 'PAID' },
        });

        const order = await prisma.order.findUnique({
          where: { id: orderId },
          include: { user: true, items: { include: { product: true } } },
        });
        if (order) await sendOrderConfirmation(order);
      }
    }

    res.json({ message: 'OK' });
  } catch (err: any) {
    console.error('CinetPay notify error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /api/payment/cinetpay/verify/:transactionId
router.get('/cinetpay/verify/:transactionId', authMiddleware, async (req: Request, res: Response) => {
  try {
    const { transactionId } = req.params;

    const verifyResponse = await axios.post(
      'https://api-checkout.cinetpay.com/v2/payment/check',
      {
        apikey: process.env.CINETPAY_API_KEY,
        site_id: process.env.CINETPAY_SITE_ID,
        transaction_id: transactionId,
      }
    );

    const data = verifyResponse.data;
    const status = data.data?.status === 'ACCEPTED' ? 'PAID' : 'PENDING';

    res.json({ status, raw: data.data });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// ============================================================================
// COMMUN — Récupérer méthodes de paiement disponibles selon le pays
// ============================================================================

// GET /api/payment/methods?country=CI
router.get('/methods', (req: Request, res: Response) => {
  const country = (req.query.country as string || 'FR').toUpperCase();

  const africaCountries = ['CI', 'SN', 'ML', 'BF', 'TG', 'BJ', 'NE', 'GN', 'CM', 'GA', 'CG', 'CD', 'MG'];

  const methods = [];

  if (africaCountries.includes(country)) {
    methods.push(
      { id: 'wave', name: 'Wave', icon: '💙', description: 'Wave Money CI/SN', via: 'cinetpay' },
      { id: 'orange_money', name: 'Orange Money', icon: '🟠', description: 'Orange Money', via: 'cinetpay' },
      { id: 'mtn', name: 'MTN Mobile Money', icon: '💛', description: 'MTN MoMo', via: 'cinetpay' },
      { id: 'moov', name: 'Moov Money', icon: '🔵', description: 'Moov Africa', via: 'cinetpay' },
    );
  }

  // Stripe disponible partout
  methods.push(
    { id: 'stripe', name: 'Carte bancaire', icon: '💳', description: 'Visa, Mastercard, American Express', via: 'stripe' },
  );

  res.json({ country, methods });
});

// ── Helper email confirmation (import circulaire évité) ──────────────────────
async function sendOrderConfirmation(order: any) {
  try {
    const { Resend } = await import('resend');
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send({
      from: 'NOMAD <noreply@nomad-sport.com>',
      to: order.user.email,
      subject: `✅ Commande confirmée — NOMAD #${order.id.slice(0, 8)}`,
      html: `
        <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;background:#0a0a0a;color:#fff;padding:32px;border-radius:12px">
          <img src="${process.env.FRONTEND_URL}/logo_officiel.png" width="120" style="margin-bottom:24px">
          <h1 style="color:#d4af37">Commande confirmée ✅</h1>
          <p>Bonjour ${order.user.name},</p>
          <p>Votre commande <b>#${order.id.slice(0, 8)}</b> a bien été reçue et payée.</p>
          <div style="background:#1a1a2e;padding:16px;border-radius:8px;margin:16px 0">
            ${order.items.map((item: any) => `<p>• ${item.product.name} × ${item.quantity} — ${(item.unitPrice / 100).toLocaleString()} ${item.currency}</p>`).join('')}
            <hr style="border-color:#333">
            <p><b>Total : ${(order.totalAmount / 100).toLocaleString()} ${order.currency}</b></p>
          </div>
          <p style="color:#888;font-size:12px">Vous recevrez un email dès que votre commande sera expédiée.</p>
          <p style="color:#d4af37">— L'équipe NOMAD</p>
        </div>
      `,
    });
  } catch (err) {
    console.error('Email confirmation error:', err);
  }
}

export default router;

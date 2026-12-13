// ============================================================================
// email.service.ts — Emails transactionnels via Resend
// Copie dans : nomad-backend/src/main/services/email.service.ts
// ============================================================================
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);
const FROM = 'NOMAD <noreply@nomad-sport.com>';
const LOGO = process.env.FRONTEND_URL + '/logo_officiel.png';

// ── Template de base ──────────────────────────────────────────────────────────
const baseTemplate = (content: string) => `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0f0f0f;font-family:Arial,sans-serif">
  <div style="max-width:600px;margin:0 auto;padding:32px 16px">
    <div style="text-align:center;margin-bottom:32px">
      <img src="${LOGO}" alt="NOMAD" width="120" style="border-radius:8px">
    </div>
    <div style="background:#1a1a2e;border-radius:16px;padding:32px;border:1px solid rgba(212,175,55,0.15)">
      ${content}
    </div>
    <div style="text-align:center;margin-top:24px;color:#444;font-size:12px">
      <p>© 2025 NOMAD Sport — Abidjan, Côte d'Ivoire</p>
      <p><a href="${process.env.FRONTEND_URL}" style="color:#d4af37">nomad-sport.com</a></p>
    </div>
  </div>
</body>
</html>`;

const h1 = (text: string) => `<h1 style="color:#d4af37;margin:0 0 16px;font-size:24px">${text}</h1>`;
const p = (text: string) => `<p style="color:#ccc;line-height:1.6;margin:8px 0">${text}</p>`;
const btn = (url: string, text: string) => `
  <div style="text-align:center;margin:24px 0">
    <a href="${url}" style="background:#d4af37;color:#0a0a0a;padding:12px 32px;border-radius:99px;text-decoration:none;font-weight:700;font-size:14px">${text}</a>
  </div>`;
const divider = () => `<hr style="border:none;border-top:1px solid rgba(255,255,255,0.1);margin:24px 0">`;

// ============================================================================
// 1. Bienvenue — inscription
// ============================================================================
export async function sendWelcomeEmail(user: { email: string; name: string }) {
  await resend.emails.send({
    from: FROM,
    to: user.email,
    subject: '🎉 Bienvenue chez NOMAD !',
    html: baseTemplate(`
      ${h1('Bienvenue chez NOMAD 🎉')}
      ${p(`Bonjour <b>${user.name}</b>,`)}
      ${p('Votre compte a été créé avec succès. Vous pouvez maintenant personnaliser vos articles et passer commande.')}
      ${btn(process.env.FRONTEND_URL!, 'Accéder à mon compte')}
      ${divider()}
      ${p('Si vous avez des questions, répondez à cet email — on est là.')}
      ${p('<span style="color:#d4af37">— L\'équipe NOMAD</span>')}
    `),
  });
}

// ============================================================================
// 2. Confirmation de commande
// ============================================================================
export async function sendOrderConfirmationEmail(order: {
  id: string;
  user: { email: string; name: string };
  items: Array<{ product: { name: string }; quantity: number; unitPrice: number; currency: string }>;
  totalAmount: number;
  currency: string;
  paymentMethod: string;
}) {
  const itemsHtml = order.items.map(item => `
    <div style="display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(255,255,255,0.06)">
      <span style="color:#ccc">${item.product.name} × ${item.quantity}</span>
      <span style="color:#d4af37;font-weight:600">${(item.unitPrice / 100).toLocaleString()} ${item.currency}</span>
    </div>
  `).join('');

  const paymentLabel: Record<string, string> = {
    stripe: '💳 Carte bancaire',
    cinetpay: '📱 Mobile Money',
    wave: '💙 Wave',
    orange_money: '🟠 Orange Money',
    mtn: '💛 MTN MoMo',
  };

  await resend.emails.send({
    from: FROM,
    to: order.user.email,
    subject: `✅ Commande confirmée #${order.id.slice(0, 8).toUpperCase()}`,
    html: baseTemplate(`
      ${h1('Commande confirmée ✅')}
      ${p(`Bonjour <b>${order.user.name}</b>,`)}
      ${p(`Votre commande <b>#${order.id.slice(0, 8).toUpperCase()}</b> a bien été reçue et payée.`)}
      ${divider()}
      <div style="margin:16px 0">
        <p style="color:#888;font-size:12px;margin-bottom:8px">ARTICLES COMMANDÉS</p>
        ${itemsHtml}
        <div style="display:flex;justify-content:space-between;padding:12px 0;margin-top:8px">
          <span style="color:#fff;font-weight:700">Total</span>
          <span style="color:#d4af37;font-weight:700;font-size:18px">${(order.totalAmount / 100).toLocaleString()} ${order.currency}</span>
        </div>
      </div>
      ${divider()}
      <div style="background:rgba(212,175,55,0.08);border-radius:8px;padding:12px;margin:16px 0">
        <p style="color:#888;font-size:11px;margin:0 0 4px">MODE DE PAIEMENT</p>
        <p style="color:#d4af37;margin:0;font-weight:600">${paymentLabel[order.paymentMethod] || order.paymentMethod}</p>
      </div>
      ${btn(`${process.env.FRONTEND_URL}/orders/${order.id}`, 'Voir ma commande')}
      ${p('Vous recevrez un email dès que votre commande sera expédiée.')}
      ${p('<span style="color:#d4af37">— L\'équipe NOMAD</span>')}
    `),
  });
}

// ============================================================================
// 3. Commande expédiée
// ============================================================================
export async function sendShippingEmail(order: {
  id: string;
  user: { email: string; name: string };
  trackingNumber?: string;
}) {
  await resend.emails.send({
    from: FROM,
    to: order.user.email,
    subject: `📦 Votre commande NOMAD est en route !`,
    html: baseTemplate(`
      ${h1('En route ! 📦')}
      ${p(`Bonjour <b>${order.user.name}</b>,`)}
      ${p(`Votre commande <b>#${order.id.slice(0, 8).toUpperCase()}</b> est expédiée et en chemin vers vous.`)}
      ${order.trackingNumber ? `
        <div style="background:rgba(212,175,55,0.08);border-radius:8px;padding:16px;margin:16px 0;text-align:center">
          <p style="color:#888;font-size:11px;margin:0 0 4px">NUMÉRO DE SUIVI</p>
          <p style="color:#d4af37;font-size:20px;font-weight:700;margin:0;letter-spacing:2px">${order.trackingNumber}</p>
        </div>
      ` : ''}
      ${btn(`${process.env.FRONTEND_URL}/orders/${order.id}`, 'Suivre ma commande')}
      ${p('<span style="color:#d4af37">— L\'équipe NOMAD</span>')}
    `),
  });
}

// ============================================================================
// 4. Réinitialisation mot de passe
// ============================================================================
export async function sendPasswordResetEmail(user: { email: string; name: string }, resetToken: string) {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;

  await resend.emails.send({
    from: FROM,
    to: user.email,
    subject: '🔐 Réinitialisation de votre mot de passe NOMAD',
    html: baseTemplate(`
      ${h1('Réinitialisation du mot de passe 🔐')}
      ${p(`Bonjour <b>${user.name}</b>,`)}
      ${p('Vous avez demandé la réinitialisation de votre mot de passe. Cliquez sur le bouton ci-dessous pour en créer un nouveau :')}
      ${btn(resetUrl, 'Réinitialiser mon mot de passe')}
      ${divider()}
      ${p('Ce lien est valable <b>1 heure</b>. Si vous n\'avez pas fait cette demande, ignorez cet email.')}
      ${p('<span style="color:#d4af37">— L\'équipe NOMAD</span>')}
    `),
  });
}

// ============================================================================
// 5. Commande annulée
// ============================================================================
export async function sendCancellationEmail(order: {
  id: string;
  user: { email: string; name: string };
  totalAmount: number;
  currency: string;
}) {
  await resend.emails.send({
    from: FROM,
    to: order.user.email,
    subject: `❌ Commande annulée #${order.id.slice(0, 8).toUpperCase()}`,
    html: baseTemplate(`
      ${h1('Commande annulée ❌')}
      ${p(`Bonjour <b>${order.user.name}</b>,`)}
      ${p(`Votre commande <b>#${order.id.slice(0, 8).toUpperCase()}</b> a été annulée.`)}
      ${p(`Montant : <b>${(order.totalAmount / 100).toLocaleString()} ${order.currency}</b>`)}
      ${divider()}
      ${p('Si vous avez été débité, le remboursement sera effectué sous 3 à 5 jours ouvrés.')}
      ${btn(process.env.FRONTEND_URL!, 'Passer une nouvelle commande')}
      ${p('<span style="color:#d4af37">— L\'équipe NOMAD</span>')}
    `),
  });
}

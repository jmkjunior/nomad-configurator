# NOMAD Sport — Guide d'intégration final

## Ce que contient ce ZIP

```
nomad_final/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma        → Schéma DB final (PostgreSQL + Order)
│   │   └── seed.ts              → 511 articles + techniques + admin
│   ├── routes/
│   │   ├── auth.routes.ts       → Login, Register, Forgot/Reset password
│   │   ├── catalogue.routes.ts  → Catalogue + Configurations
│   │   ├── payment.routes.ts    → Stripe + CinetPay (Wave, Orange Money, MTN...)
│   │   ├── order.routes.ts      → Commandes CRUD
│   │   ├── upload.routes.ts     → Upload Cloudinary
│   │   └── server.ts            → Serveur Express complet
│   ├── middleware/
│   │   └── auth.middleware.ts   → Vérification JWT
│   ├── services/
│   │   └── email.service.ts     → Emails Resend (welcome, commande, reset...)
│   └── package.json             → Toutes les dépendances
├── frontend/
│   └── hooks/
│       └── index.js             → useAuth, useCatalogue, useConfiguration,
│                                   usePayment, useUpload, useCurrency, useOrders
└── deploy/
    ├── .env.example             → Toutes les variables d'environnement
    ├── vercel.json              → Config déploiement Vercel (frontend)
    └── render.yaml              → Config déploiement Render (backend)
```

---

## ÉTAPE 1 — Préparer le backend

### 1.1 Copier les fichiers

```powershell
# Depuis le dossier nomad_final/backend/
copy prisma\schema.prisma    C:\PROJET-PERSO\nomad-configurator\nomad-backend\prisma\schema.prisma
copy prisma\seed.ts          C:\PROJET-PERSO\nomad-configurator\nomad-backend\prisma\seed.ts
copy routes\auth.routes.ts   C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\routes\
copy routes\catalogue.routes.ts C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\routes\
copy routes\payment.routes.ts   C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\routes\
copy routes\order.routes.ts     C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\routes\
copy routes\upload.routes.ts    C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\routes\
copy routes\server.ts           C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\
copy middleware\auth.middleware.ts C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\middleware\
copy services\email.service.ts  C:\PROJET-PERSO\nomad-configurator\nomad-backend\src\main\services\
```

### 1.2 Installer les dépendances

```powershell
cd C:\PROJET-PERSO\nomad-configurator\nomad-backend
npm install stripe resend cloudinary multer express-rate-limit helmet axios
npm install -D @types/multer
```

### 1.3 Configurer le .env

```powershell
copy C:\PROJET-PERSO\nomad_final\deploy\.env.example .env
```

Ouvre `.env` et remplis **toutes** les valeurs.

### 1.4 Migrer la DB et seeder

```powershell
npx prisma migrate dev --name init_final
npx prisma db seed
```

✅ Tu dois voir : `511 articles insérés`

### 1.5 Lancer le backend

```powershell
npm run dev
# → http://localhost:5001/api
```

---

## ÉTAPE 2 — Préparer le frontend

### 2.1 Copier les hooks

```powershell
# Créer le dossier hooks si nécessaire
mkdir C:\PROJET-PERSO\nomad-configurator\src\hooks

copy C:\PROJET-PERSO\nomad_final\frontend\hooks\index.js ^
     C:\PROJET-PERSO\nomad-configurator\src\hooks\index.js
```

### 2.2 Créer le .env frontend

Crée `C:\PROJET-PERSO\nomad-configurator\.env` :

```
REACT_APP_API_URL=http://localhost:5001/api
REACT_APP_STRIPE_PUBLIC_KEY=pk_test_REMPLACE_PAR_TA_CLE_PUBLIQUE_STRIPE
```

### 2.3 Modifier App.js

Remplace le début de `App.js` :

```js
// AVANT — import statique
import { CATALOGUE_DATA } from './data/catalogueData';

// APRÈS — import depuis les hooks
import { useCatalogue, useAuth, useConfiguration, usePayment, useCurrency } from './hooks';
```

Dans le composant App, remplace :
```js
// AVANT
const [categories, setCategories] = useState(CATALOGUE_DATA);

// APRÈS
const { catalogue, loading } = useCatalogue();
const { user, login, logout } = useAuth();
const { currency, format } = useCurrency();
```

### 2.4 Installer les dépendances frontend

```powershell
cd C:\PROJET-PERSO\nomad-configurator
npm install @stripe/react-stripe-js @stripe/stripe-js
```

---

## ÉTAPE 3 — Tester en local

```powershell
# Terminal 1 — Backend
cd C:\PROJET-PERSO\nomad-configurator\nomad-backend
npm run dev

# Terminal 2 — Frontend
cd C:\PROJET-PERSO\nomad-configurator
npm start
```

### Tests à faire :
- [ ] `http://localhost:5001/health` → `{"status":"ok"}`
- [ ] `http://localhost:5001/api/catalogue` → liste des 511 articles
- [ ] `http://localhost:5001/api/techniques` → 3 techniques
- [ ] Inscription sur le frontend → email de bienvenue reçu
- [ ] Sauvegarder une configuration → visible en DB

---

## ÉTAPE 4 — Déploiement

### 4.1 Backend sur Render

1. Va sur **render.com** → New → Web Service
2. Connecte ton repo GitHub
3. Sélectionne `nomad-backend` comme root directory
4. Render détecte automatiquement `render.yaml`
5. Ajoute les variables secrètes manuellement (Stripe, CinetPay, etc.)
6. Clique **Deploy**

### 4.2 Frontend sur Vercel

```powershell
# Installer Vercel CLI
npm install -g vercel

# Depuis le dossier frontend
cd C:\PROJET-PERSO\nomad-configurator
vercel

# Ajouter les variables d'environnement
vercel env add REACT_APP_API_URL
# → https://nomad-api.onrender.com/api

vercel env add REACT_APP_STRIPE_PUBLIC_KEY
# → pk_live_... (ta clé publique Stripe)
```

### 4.3 Configurer les webhooks Stripe

1. Dashboard Stripe → Developers → Webhooks → Add endpoint
2. URL : `https://nomad-api.onrender.com/api/payment/stripe/webhook`
3. Events : `payment_intent.succeeded`, `payment_intent.payment_failed`
4. Copie le Webhook Secret → mets-le dans `STRIPE_WEBHOOK_SECRET`

### 4.4 Configurer CinetPay

1. Dashboard CinetPay → Paramètres → URLs de notification
2. Notify URL : `https://nomad-api.onrender.com/api/payment/cinetpay/notify`
3. Return URL : `https://nomad-sport.vercel.app/order/success`

### 4.5 Configurer Resend

1. resend.com → Domains → Add Domain → `nomad-sport.com`
2. Ajouter les DNS records demandés chez ton hébergeur de domaine
3. Copie la clé API → `RESEND_API_KEY`

---

## Comptes à créer (tous gratuits pour commencer)

| Service | Lien | Gratuit jusqu'à |
|---|---|---|
| Stripe | stripe.com | Illimité (commission 1.4% + 0.25€) |
| CinetPay | cinetpay.com | Commission sur transaction |
| Cloudinary | cloudinary.com | 25 GB storage |
| Resend | resend.com | 3 000 emails/mois |
| Render | render.com | 750h/mois (backend) |
| Vercel | vercel.com | Illimité (frontend statique) |

---

## Ce qui reste à coder (pages frontend)

Ces pages React sont à créer selon ton design NOMAD :

| Page | Description |
|---|---|
| `/login` | Formulaire connexion |
| `/register` | Formulaire inscription |
| `/reset-password` | Réinitialisation mdp |
| `/checkout` | Récap commande + choix paiement |
| `/order/success` | Confirmation après paiement |
| `/orders` | Historique commandes |
| `/orders/:id` | Détail commande |
| `/profile` | Profil utilisateur |

Pour chaque page, utilise les hooks fournis dans `src/hooks/index.js`.

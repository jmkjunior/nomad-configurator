# NOMAD Sport — Notice complète d'intégration
# Tu as tous les ZIPs, tu pars de zéro. Suis exactement cet ordre.

---

## AVANT DE COMMENCER — Crée cette structure de dossiers

Ouvre PowerShell et tape ces commandes une par une :

```powershell
cd C:\PROJET-PERSO\nomad-configurator

REM Frontend
mkdir src\components\auth
mkdir src\components\client
mkdir src\components\admin
mkdir src\components\marketing
mkdir src\components\catalogue
mkdir src\components\configurateur
mkdir src\components\3d
mkdir src\hooks

REM Backend
mkdir nomad-backend\src\infrastructure\services
mkdir C:\PROJET-PERSO\scripts-3d
```

---

## ZIP 1 — NOMAD_Final_Complete.zip

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_Final_Complete\
```

### Copier les fichiers :

```powershell
set ZIP1=C:\PROJET-PERSO\NOMAD_Final_Complete\nomad_final
set BACK=C:\PROJET-PERSO\nomad-configurator\nomad-backend
set FRONT=C:\PROJET-PERSO\nomad-configurator

REM Backend routes
copy "%ZIP1%\backend\routes\auth.routes.ts"      "%BACK%\src\interfaces\http\routes\auth.routes.ts"
copy "%ZIP1%\backend\routes\catalogue.routes.ts"  "%BACK%\src\interfaces\http\routes\catalogue.routes.ts"
copy "%ZIP1%\backend\routes\order.routes.ts"      "%BACK%\src\interfaces\http\routes\order.routes.ts"
copy "%ZIP1%\backend\routes\payment.routes.ts"    "%BACK%\src\interfaces\http\routes\payment.routes.ts"
copy "%ZIP1%\backend\routes\upload.routes.ts"     "%BACK%\src\interfaces\http\routes\upload.routes.ts"
copy "%ZIP1%\backend\routes\server.ts"            "%BACK%\src\main\server.ts"

REM Backend services et middleware
copy "%ZIP1%\backend\middleware\auth.middleware.ts" "%BACK%\src\interfaces\http\middlewares\auth.ts"
copy "%ZIP1%\backend\services\email.service.ts"    "%BACK%\src\infrastructure\services\email.service.ts"

REM Prisma (base de données)
copy "%ZIP1%\backend\prisma\schema.prisma"  "%BACK%\prisma\schema.prisma"
copy "%ZIP1%\backend\prisma\seed.ts"        "%BACK%\prisma\seed.ts"

REM Frontend hooks de base
copy "%ZIP1%\frontend\hooks\index.js"  "%FRONT%\src\hooks\index.js"

REM Déploiement
copy "%ZIP1%\deploy\vercel.json"   "%FRONT%\vercel.json"
copy "%ZIP1%\deploy\render.yaml"   "%BACK%\render.yaml"
copy "%ZIP1%\deploy\.env.example"  "%BACK%\.env.example"
```

### Créer le fichier .env :
Ouvre `%BACK%\.env.example`, copie son contenu dans un nouveau fichier `.env`
et remplis les valeurs :

```env
DATABASE_URL="file:../prisma/dev.db"
PORT=5001
JWT_SECRET="nomad_super_secret_2025"
FRONTEND_URL="http://localhost:3000"
BACKEND_URL="http://localhost:5001"
STRIPE_SECRET_KEY="sk_test_..."
CINETPAY_API_KEY="..."
CINETPAY_SITE_ID="..."
CLOUDINARY_CLOUD_NAME="..."
CLOUDINARY_API_KEY="..."
CLOUDINARY_API_SECRET="..."
RESEND_API_KEY="re_..."
RESEND_DOMAIN="nomad-sport.com"
MESHY_API_KEY="msy_..."
```

### Initialiser la base de données :
```powershell
cd C:\PROJET-PERSO\nomad-configurator\nomad-backend
npm install
npx prisma migrate dev --name init
npx prisma db seed
```

Tu devrais voir : `✅ 511 articles créés`

### Tester le backend :
```powershell
npm run dev
```
→ Ouvre http://localhost:5001/api/catalogue dans ton navigateur
→ Tu dois voir une liste JSON de produits

---

## ZIP 2 — NOMAD_Features_Complete.zip

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_Features_Complete\
```

### Copier les fichiers :

```powershell
set ZIP2=C:\PROJET-PERSO\NOMAD_Features_Complete\nomad_features
set BACK=C:\PROJET-PERSO\nomad-configurator\nomad-backend
set FRONT=C:\PROJET-PERSO\nomad-configurator\src

REM Backend routes
copy "%ZIP2%\backend\routes\cart.routes.ts"   "%BACK%\src\interfaces\http\routes\cart.routes.ts"
copy "%ZIP2%\backend\routes\admin.routes.ts"  "%BACK%\src\interfaces\http\routes\admin.routes.ts"
copy "%ZIP2%\backend\routes\misc.routes.ts"   "%BACK%\src\interfaces\http\routes\misc.routes.ts"

REM Frontend
copy "%ZIP2%\frontend\hooks\features.js"                          "%FRONT%\hooks\features.js"
copy "%ZIP2%\frontend\components\admin\AdminDashboard.js"         "%FRONT%\components\admin\AdminDashboard.js"
copy "%ZIP2%\frontend\components\marketing\MarketingComponents.js" "%FRONT%\components\marketing\MarketingComponents.js"
copy "%ZIP2%\frontend\components\client\ClientPages.js"           "%FRONT%\components\client\ClientPages.js"
copy "%ZIP2%\frontend\components\client\Checkout.js"              "%FRONT%\components\client\Checkout.js"

REM PWA
copy "%ZIP2%\pwa\sw.js"          "C:\PROJET-PERSO\nomad-configurator\public\sw.js"
copy "%ZIP2%\pwa\manifest.json"  "C:\PROJET-PERSO\nomad-configurator\public\manifest.json"
```

### Ajouter dans server.ts :
Ouvre `%BACK%\src\main\server.ts` et ajoute :

```typescript
// Imports à ajouter en haut
import cartRoutes  from '../interfaces/http/routes/cart.routes';
import adminRoutes from '../interfaces/http/routes/admin.routes';
import miscRoutes  from '../interfaces/http/routes/misc.routes';

// Routes à ajouter avec les autres app.use
app.use('/api/cart',      cartRoutes);
app.use('/api/admin',     adminRoutes);
app.use('/api/addresses', miscRoutes);
app.use('/api',           miscRoutes);
```

### Migration base de données :
```powershell
cd C:\PROJET-PERSO\nomad-configurator\nomad-backend
npx prisma migrate dev --name add_features
```

---

## ZIP 3 — NOMAD_Admin.zip

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_Admin\
```

### Copier les fichiers :

```powershell
set ZIP3=C:\PROJET-PERSO\NOMAD_Admin
set FRONT=C:\PROJET-PERSO\nomad-configurator\src

copy "%ZIP3%\NomadAdmin_v3.js"    "%FRONT%\components\admin\NomadAdmin.js"
copy "%ZIP3%\FinanceModule.js"    "%FRONT%\components\admin\FinanceModule.js"
copy "%ZIP3%\SourcingModule.js"   "%FRONT%\components\admin\SourcingModule.js"
copy "%ZIP3%\LivraisonModule.js"  "%FRONT%\components\admin\LivraisonModule.js"
copy "%ZIP3%\ParametresModule.js" "%FRONT%\components\admin\ParametresModule.js"
```

### Ajouter dans App.js :
```javascript
import NomadAdmin from './components/admin/NomadAdmin';

// Au début de ta fonction App(), avant le return principal :
if (window.location.pathname === '/admin') {
  return <NomadAdmin />;
}
```

### Tester :
→ http://localhost:3000/admin
→ Login : admin@nomad.com / admin123

---

## ZIP 4 — NOMAD_Pages_Frontend.zip

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_Pages_Frontend\
```

### Copier les fichiers :

```powershell
set ZIP4=C:\PROJET-PERSO\NOMAD_Pages_Frontend
set FRONT=C:\PROJET-PERSO\nomad-configurator\src

copy "%ZIP4%\AuthPages.js"     "%FRONT%\components\auth\AuthPages.js"
copy "%ZIP4%\ProfilePage.js"   "%FRONT%\components\client\ProfilePage.js"
copy "%ZIP4%\OrdersPage.js"    "%FRONT%\components\client\OrdersPage.js"
copy "%ZIP4%\CheckoutPage.js"  "%FRONT%\components\client\CheckoutPage.js"
```

⚠️ Pour App.integration.js : NE PAS copier directement.
Ouvre-le, lis-le, et intègre manuellement les imports et routes
dans ton App.js existant (pour ne pas écraser ton configurateur).

Les routes à ajouter dans App.js :
```javascript
import { LoginPage, RegisterPage, ForgotPasswordPage, ResetPasswordPage } from './components/auth/AuthPages';
import ProfilePage from './components/client/ProfilePage';
import OrdersPage  from './components/client/OrdersPage';
import CheckoutPage, { OrderSuccessPage } from './components/client/CheckoutPage';

// Dans le routing :
if (path === '/login')          return <LoginPage />;
if (path === '/register')       return <RegisterPage />;
if (path === '/forgot-password') return <ForgotPasswordPage />;
if (path === '/reset-password')  return <ResetPasswordPage />;
if (path === '/profile')         return <ProfilePage />;
if (path === '/orders')          return <OrdersPage />;
if (path === '/checkout')        return <CheckoutPage />;
if (path === '/order/success')   return <OrderSuccessPage />;
```

### Routes backend manquantes — ajouter dans auth.routes.ts :
```typescript
// PATCH /api/auth/me/update
router.patch('/me/update', authMiddleware, async (req, res) => {
  const userId = (req as any).userId;
  const { name, country } = req.body;
  const user = await prisma.user.update({
    where: { id: userId },
    data: { ...(name && { name }), ...(country && { country }) },
    select: { id: true, name: true, email: true, role: true, country: true },
  });
  res.json(user);
});

// POST /api/auth/change-password
router.post('/change-password', authMiddleware, async (req, res) => {
  const userId = (req as any).userId;
  const { currentPassword, newPassword } = req.body;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!valid) return res.status(401).json({ error: 'Mot de passe incorrect' });
  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await bcrypt.hash(newPassword, 12) },
  });
  res.json({ message: 'Mot de passe mis à jour' });
});

// DELETE /api/auth/delete-account
router.delete('/delete-account', authMiddleware, async (req, res) => {
  await prisma.user.delete({ where: { id: (req as any).userId } });
  res.json({ message: 'Compte supprimé' });
});
```

---

## ZIP 5 — NOMAD_PDF_Factures.zip

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_PDF_Factures\
```

### Installer PDFKit D'ABORD :
```powershell
cd C:\PROJET-PERSO\nomad-configurator\nomad-backend
npm install pdfkit
npm install -D @types/pdfkit
```

### Copier les fichiers :

```powershell
set ZIP5=C:\PROJET-PERSO\NOMAD_PDF_Factures
set BACK=C:\PROJET-PERSO\nomad-configurator\nomad-backend
set FRONT=C:\PROJET-PERSO\nomad-configurator\src

copy "%ZIP5%\invoice.service.ts"  "%BACK%\src\infrastructure\services\invoice.service.ts"
copy "%ZIP5%\invoice.routes.ts"   "%BACK%\src\interfaces\http\routes\invoice.routes.ts"
copy "%ZIP5%\useInvoice.js"       "%FRONT%\hooks\useInvoice.js"
```

### ⚠️ CORRECTION OBLIGATOIRE dans invoice.routes.ts :
Ouvre `invoice.routes.ts` et remplace :
```typescript
// AVANT (à supprimer) :
import { authMiddleware } from '../middleware/auth.middleware';

// APRÈS (à mettre) :
import { authMiddleware } from '../../middlewares/auth';
```

### Ajouter dans server.ts :
```typescript
import invoiceRoutes from '../interfaces/http/routes/invoice.routes';
app.use('/api/invoices', invoiceRoutes);
```

---

## ZIP 6 — NOMAD_Comparateur_Templates.zip

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_Comparateur_Templates\
```

### Copier les fichiers :

```powershell
set ZIP6=C:\PROJET-PERSO\NOMAD_Comparateur_Templates
set FRONT=C:\PROJET-PERSO\nomad-configurator\src

copy "%ZIP6%\ProductComparator.js"  "%FRONT%\components\catalogue\ProductComparator.js"
copy "%ZIP6%\TemplateGallery.js"    "%FRONT%\components\configurateur\TemplateGallery.js"
copy "%ZIP6%\useTemplates.js"       "%FRONT%\hooks\useTemplates.js"
```

### Utiliser dans le configurateur :
```javascript
import TemplateGallery from './components/configurateur/TemplateGallery';
import ProductComparator from './components/catalogue/ProductComparator';

// Ajouter des boutons pour ouvrir ces composants :
<button onClick={() => setShowTemplates(true)}>🎨 Templates</button>
<button onClick={() => setShowComparator(true)}>⚖️ Comparer</button>

{showTemplates && (
  <div style={{ position: 'fixed', inset: 0, zIndex: 1000, overflowY: 'auto' }}>
    <TemplateGallery
      onApplyTemplate={(config) => { /* appliquer couleur, technique, texte */ }}
      onClose={() => setShowTemplates(false)}
    />
  </div>
)}
```

---

## ZIP 7 — NOMAD_Mode_Equipe.zip

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_Mode_Equipe\
```

### Copier les fichiers :

```powershell
set ZIP7=C:\PROJET-PERSO\NOMAD_Mode_Equipe
set BACK=C:\PROJET-PERSO\nomad-configurator\nomad-backend
set FRONT=C:\PROJET-PERSO\nomad-configurator\src

copy "%ZIP7%\TeamMode.js"     "%FRONT%\components\configurateur\TeamMode.js"
copy "%ZIP7%\team.routes.ts"  "%BACK%\src\interfaces\http\routes\team.routes.ts"
```

### ⚠️ CORRECTION OBLIGATOIRE dans team.routes.ts :
```typescript
// AVANT (à supprimer) :
import { authMiddleware } from '../middleware/auth.middleware';

// APRÈS (à mettre) :
import { authMiddleware } from '../../middlewares/auth';
```

### Ajouter dans server.ts :
```typescript
import teamRoutes from '../interfaces/http/routes/team.routes';
app.use('/api/orders', teamRoutes);
```

---

## ZIP 8 — NOMAD_3D_Suite.zip (EN DERNIER)

### Extraire ici :
```
C:\PROJET-PERSO\NOMAD_3D_Suite\
```

### Copier les fichiers frontend :

```powershell
set ZIP8=C:\PROJET-PERSO\NOMAD_3D_Suite\nomad_3d_suite
set FRONT=C:\PROJET-PERSO\nomad-configurator\src

copy "%ZIP8%\viewer\ModelViewer.jsx"  "%FRONT%\components\3d\ModelViewer.jsx"
copy "%ZIP8%\viewer\LayerPanel.jsx"   "%FRONT%\components\3d\LayerPanel.jsx"
copy "%ZIP8%\viewer\useGlbUrl.js"     "%FRONT%\hooks\useGlbUrl.js"
```

### Copier les scripts Python :
```powershell
copy "%ZIP8%\config\config.py"              "C:\PROJET-PERSO\scripts-3d\config.py"
copy "%ZIP8%\downloader\downloader.py"      "C:\PROJET-PERSO\scripts-3d\downloader.py"
copy "%ZIP8%\downloader\check_models.py"    "C:\PROJET-PERSO\scripts-3d\check_models.py"
```

### CRÉER TON COMPTE MESHY :
1. Va sur https://meshy.ai
2. Clique "Sign Up" → crée un compte gratuit
3. Une fois connecté → clique sur ton avatar en haut à droite
4. Va dans "API Keys" ou "Settings"
5. Copie ta clé (elle commence par msy_...)

### Mettre ta clé dans config.py :
Ouvre `C:\PROJET-PERSO\scripts-3d\config.py` et remplace :
```python
MESHY_API_KEY = "msy_TON_API_KEY_ICI"
```

### Installer la dépendance Python :
```powershell
pip install requests
```

### Lancer la génération des 511 modèles 3D :
```powershell
cd C:\PROJET-PERSO\scripts-3d
python downloader.py
```

Ce que tu verras :
```
⏳ [1/511] Maillot foot col V...
✅ [1/511] Téléchargé → models/maillot_foot_col_v.glb
⏳ [2/511] Short sport élastique...
...
```

Durée estimée : 2 à 4 heures selon le plan Meshy.
Le script sauvegarde la progression → tu peux l'arrêter et relancer.

---

## VÉRIFICATION FINALE

### Test backend complet :
```powershell
cd C:\PROJET-PERSO\nomad-configurator\nomad-backend
npm run dev
```

Routes à tester dans le navigateur :
- http://localhost:5001/api/catalogue    → liste des produits ✅
- http://localhost:5001/api/techniques  → liste des techniques ✅

### Test frontend :
```powershell
cd C:\PROJET-PERSO\nomad-configurator
npm start
```

Pages à tester :
- http://localhost:3000/          → configurateur ✅
- http://localhost:3000/login     → page login ✅
- http://localhost:3000/admin     → admin (login admin@nomad.com / admin123) ✅
- http://localhost:3000/orders    → mes commandes ✅
- http://localhost:3000/checkout  → paiement ✅

---

## RÉSUMÉ DES CORRECTIONS À NE PAS OUBLIER

1. Dans invoice.routes.ts ET team.routes.ts :
   Changer l'import du middleware :
   DE : import { authMiddleware } from '../middleware/auth.middleware';
   À  : import { authMiddleware } from '../../middlewares/auth';

2. Dans server.ts — ajouter TOUS ces imports et app.use :
   import cartRoutes    from '../interfaces/http/routes/cart.routes';
   import adminRoutes   from '../interfaces/http/routes/admin.routes';
   import miscRoutes    from '../interfaces/http/routes/misc.routes';
   import invoiceRoutes from '../interfaces/http/routes/invoice.routes';
   import teamRoutes    from '../interfaces/http/routes/team.routes';

   app.use('/api/cart',      cartRoutes);
   app.use('/api/admin',     adminRoutes);
   app.use('/api/addresses', miscRoutes);
   app.use('/api',           miscRoutes);
   app.use('/api/invoices',  invoiceRoutes);
   app.use('/api/orders',    teamRoutes);

3. App.integration.js → NE PAS copier tel quel dans App.js.
   Ouvrir et intégrer manuellement les imports et routes.

// Chemins des fichiers du dossier public (compatible avec un projet déployé dans un sous-dossier)
export const PUBLIC = process.env.PUBLIC_URL || '';
export const LOGO = {
  complet: PUBLIC + '/images/logo/logo_nomad_transparent.png',
  embleme: PUBLIC + '/images/logo/logo_nomad_embleme.png',
  officiel: PUBLIC + '/images/logo/logo_officiel.png',
};

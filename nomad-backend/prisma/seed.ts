import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const CATALOGUE = [
  {
    name: '🏆 Sports Collectifs', icon: '🏆',
    subs: [
      { name: '⚽ Ballons & Accessoires', items: ['Ballon de football','Ballon de futsal','Ballon de handball','Ballon de basket-ball','Ballon de volley-ball','Ballon de rugby','Ballon de water-polo','Ballon de football américain',"Ballon d'entraînement",'Ballon de match','Ballon de rechange','Pompe à ballon','Aiguille de gonflage','Adaptateur de valve'] },
      { name: '🏟️ Matériel de terrain', items: ['Filet de but','Cage de but','Barre transversale','Poteaux de but','Filet de basket','Panier de basket','Support de panier','Filet de volley','Antennes de volley','Poteaux de volley','Filet de rugby','Drapeaux de touche','Plots','Coupelles','Cônes',"Bornes d'entraînement"] },
      { name: '👕 Tenues & Protections', items: ['Chasubles','Brassards de capitaine','Survêtement','Maillot','Short','Chaussettes de sport','Sous-maillot','Sous-short','Protège-tibias','Chevillères','Genouillères','Coudières','Protège-dents','Coquille','Gants de gardien','Maillot de gardien','Pantalon de gardien'] },
      { name: '💪 Maintien', items: ['Tape de strapping','Tape de cheville','Tape de doigt','Bandes élastiques','Bracelets en silicone','Sleeves de compression','Manchons de mollet','Manchons de bras','Genouillères de compression','Coudières de compression','Leggings de compression'] },
    ],
  },
  {
    name: '⚔️ Sports de Combat', icon: '⚔️',
    subs: [
      { name: '🥊 Gants & Protections', items: ['Gants de boxe','Gants de sparring','Gants de compétition','Gants MMA','Mitaines de boxe','Sous-gants','Bandages de boxe','Bandes de main','Tape de boxe','Protège-dents boxe','Coquille boxe','Casque de boxe','Casque à visage grillagé','Protège-tibias boxe','Protège-pieds','Protège-avant-bras','Protège-coudes','Protège-genoux'] },
      { name: '🎯 Équipements de frappe', items: ['Protège-poitrine','Plastron','Sac de frappe','Sac de frappe sur pied','Sac de frappe mural','Sac poire','Poire de vitesse','Plateforme de poire','Double end bag','Punching ball','Mannequin de frappe',"Buste d'entraînement","Pattes d'ours",'Paos','Bouclier de frappe'] },
      { name: '🥋 Tenues Combat', items: ['Short de combat','Pantalon de combat','Rashguard','Legging de compression combat','Débardeur technique','T-shirt technique','Tatami','Tapis de combat','Ring de boxe','Corde à sauter','Timer de round'] },
    ],
  },
  {
    name: '🥋 Arts Martiaux', icon: '🥋',
    subs: [
      { name: '🥋 Tenues traditionnelles', items: ['Kimono','Judogi','Karategi','Taekwondogi','Aikidogi','Hapkidogi','Gi de jiu-jitsu','Ceinture blanche','Ceinture jaune','Ceinture orange','Ceinture verte','Ceinture bleue','Ceinture marron','Ceinture noire','Ceinture de compétition'] },
      { name: '🛡️ Protections AM', items: ['Protège-dents AM','Coquille AM','Casque AM','Plastron AM','Protège-tibias AM','Protège-pieds AM','Protège-mains','Mitaines AM','Gants de karaté','Gants de taekwondo',"Gants de judo d'entraînement",'Tatami puzzle','Tapis de dojo'] },
      { name: "🗡️ Armes d'entraînement", items: ["Couteau d'entraînement","Bâton d'entraînement",'Bokken','Jo','Bo',"Nunchaku d'entraînement","Sabre d'entraînement",'Épée en mousse','Arme en bois','Support à armes'] },
    ],
  },
  {
    name: '💪 Musculation', icon: '💪',
    subs: [
      { name: '🏋️ Charges libres', items: ['Haltères fixes','Haltères ajustables','Barres olympiques','Barres droites','Barres EZ','Barres de curl','Disques olympiques','Disques standards','Bumper plates','Kettlebells','Medicine balls','Slam balls','Sandbags','Gilet lesté'] },
      { name: '🪑 Machines & Bancs', items: ['Ceinture de lest','Chaînes de lest','Colliers de serrage','Colliers olympiques','Banc plat','Banc incliné','Banc décliné','Banc réglable','Rack à squat','Half rack','Power rack','Cage de musculation'] },
      { name: '🔧 Accessoires muscu', items: ['Station de traction','Station dips','Station multifonction','Poulie haute','Poulie basse','Poulie vis-à-vis','Machine à leg extension','Machine à leg curl','Presse à jambes','Hack squat','Smith machine','Barre de traction','Anneaux de gymnastique'] },
    ],
  },
  {
    name: '👕 Hauts Quotidiens', icon: '👕',
    subs: [
      { name: '👕 T-shirts & Débardeurs', items: ['T-shirt manches courtes','T-shirt manches longues','T-shirt oversize','T-shirt slim fit','T-shirt col rond','T-shirt col V','T-shirt col montant','Débardeur classique','Débardeur slim','Débardeur oversize','Débardeur de sport','Sleeveless tee','Sleeveless Hoodie'] },
      { name: '🧥 Sweats & Hoodies', items: ['Pull classique','Pull à col roulé','Pull à col V','Pull zippé','Pull oversize','Hoodie classique','Hoodie à capuche','Hoodie zippé','Hoodie oversize','Hoodie sans manches','Hoodie à capuche sans manches'] },
      { name: '👔 Autres hauts', items: ['Sweatshirt classique','Sweatshirt à capuche','Sweatshirt sans manches','Sweatshirt à capuche sans manches','Gilet classique','Gilet zippé','Gilet polaire','Gilet sans manches','Gilet hoodie','Chemise casual','Chemise oxford','Chemise à carreaux','Chemise manches courtes','Polo classique','Polo slim','Polo à manches longues','Blouse légère','Top brassière','Crop top'] },
    ],
  },
  {
    name: '👖 Bas Quotidiens', icon: '👖',
    subs: [
      { name: '👖 Pantalons', items: ['Jean slim','Jean straight','Jean bootcut','Jean destroy','Jean taille haute','Pantalon chino','Pantalon cargo','Pantalon cargo slim','Pantalon cargo large','Pantalon de jogging','Jogger slim','Jogger avec poches'] },
      { name: '🩳 Shorts & Jupes', items: ['Short casual','Short avec poches','Short basketteur','Short cargo','Short de sport','Short taille haute','Bermuda classique','Bermuda cargo','Legging classique','Legging de sport','Legging push-up','Jupe crayon','Jupe patineuse','Jupe longue','Jupe midi','Robe chemise','Robe trapèze','Robe fluide','Robe midi','Combinaison pantalon','Combinaison short'] },
    ],
  },
  {
    name: '🧥 Vestes & Extérieur', icon: '🧥',
    subs: [
      { name: '🧥 Vestes', items: ['Veste légère','Veste à capuche','Veste sans manches','Veste mi-saison',"Veste d'hiver",'Veste en jean','Veste en cuir','Veste bomber','Veste blouson','Veste parka','Veste coupe-vent','Veste imperméable','Veste matelassée','Veste polaire','Veste de survêtement','Veste softshell','Blouson zippé','Blouson à capuche','Manteau long','Manteau trois-quarts','Trench coat','Doudoune','Doudoune sans manches'] },
    ],
  },
  {
    name: '🩲 Sous-vêtements', icon: '🩲',
    subs: [
      { name: '🩲 Sous-vêtements', items: ['Boxer','Slip','Caleçon','Culotte classique','Culotte taille haute','String','Soutien-gorge classique','Soutien-gorge sport','Soutien-gorge push-up','Soutien-gorge sans armatures','Brassière','Chaussettes mi-basses','Chaussettes montantes','Chaussettes de sport','Chaussettes fantaisie','Chaussettes de compression','Pyjama haut et pantalon','Pyjama short','Nuisette','Peignoir',"Tenue d'intérieur"] },
    ],
  },
  {
    name: '🕶️ Accessoires', icon: '🕶️',
    subs: [
      { name: '🎒 Accessoires', items: ['Ceinture classique','Ceinture en toile','Ceinture large','Casquette','Bonnet','Beanie','Chapeau fedora','Bob','Écharpe légère','Écharpe épaisse','Foulard','Gants légers',"Gants d'hiver",'Lunettes de soleil','Montre','Bracelet','Colliers',"Boucles d'oreilles",'Bagues','Sac à main','Sac à dos','Sac bandoulière','Sac seau','Porte-monnaie','Pochette','Trousse de toilette','Parapluie','Parapluie compact'] },
    ],
  },
  {
    name: '❤️ Récupération & Maintien', icon: '❤️',
    subs: [
      { name: '🩺 Récupération', items: ['Tape de strapping recup','Tape médical','Bande cohésive','Bande élastique adhésive','Bandage compressif','Sleeve de genou','Sleeve de coude','Sleeve de mollet','Sleeve de bras','Manchette de compression','Semelles orthopédiques','Attelle de poignet','Attelle de cheville','Attelle de genou','Genouillère articulée','Coudière articulée','Ceinture lombaire','Ceinture abdominale','Balle de massage','Rouleau de massage','Pistolet de massage','Coussin chauffant','Poche de glace','Pack froid','Pack chaud','Bottes de compression','Chaussettes de compression recup','Leggings de compression recup','T-shirt de compression','Short de compression','Bracelet en silicone','Élastique de posture','Sangle de soutien','Taping pour doigts','Taping pour poignet','Taping pour cheville','Taping pour genou'] },
    ],
  },
  {
    name: '🎒 Transport & Rangement', icon: '🎒',
    subs: [
      { name: '🎒 Sacs & Rangement', items: ['Sac de sport','Sac à dos transport','Sac à roulettes','Sac de combat','Sac de judo','Sac de boxe','Sac de musculation','Sac à gants','Sac à protège-dents','Sac à linge','Filet à ballons','Sac de ballons','Cage de rangement','Étagère de rangement','Support mural','Porte-barres','Porte-disques','Rack de rangement','Support à kettlebells','Coffre de matériel','Boîte de rangement','Trousse de secours',"Trousse d'entretien",'Trousse de bandage','Trousse de coaching','Gourde','Shaker','Pochette zippée','Étui rigide','Pochette à téléphone','Porte-clés','Étiquette nominative','Kit de nettoyage','Filet de lavage','Housse de protection','Sac étanche','Tapis de coffre','Conteneur de transport','Valise de matériel'] },
    ],
  },
  {
    name: '🎯 Arbitrage & Coaching', icon: '🎯',
    subs: [
      { name: '📋 Coaching', items: ['Sifflet','Sifflet à main','Chronomètre','Montre de coaching','Tableau tactique','Ardoise de coach','Magnets tactiques','Carton jaune','Carton rouge','Carton blanc',"Drapeau d'arbitre",'Fanion','Talkie-walkie','Mégaphone','Cône de marquage','Chasuble coach','Brassard',"Tenue d'arbitre","Maillot d'entraîneur",'Carnet de notes','Stylo','Clipboard','Tablette','Support de téléphone','Support de caméra','Trépied','Casquette coach','Gilet de coach','Trousse médicale','Glacière','Sac de matériel'] },
    ],
  },
  {
    name: '🧼 Hygiène & Entretien', icon: '🧼',
    subs: [
      { name: '🧴 Hygiène', items: ['Serviette','Serviette microfibre','Lingette désinfectante','Spray désinfectant','Gel hydroalcoolique','Savon','Shampooing','Gel douche','Désodorisant de sac','Déodorant','Lessive sportive','Spray antibactérien','Nettoyant pour tapis','Nettoyant pour gants','Nettoyant pour chaussures','Brosse de nettoyage','Chiffon','Brosse à crampons','Désinfectant pour protège-dents','Boîte à protège-dents','Boîte à lentilles','Sac à linge sale','Sac étanche pour vêtements humides','Tapis absorbant','Papier essuie-tout','Gants jetables','Masque jetable','Poubelle de vestiaire'] },
    ],
  },
  {
    name: '☀️ Vêtements de Saison', icon: '☀️',
    subs: [
      { name: '🌡️ Saison', items: ['Vêtements thermiques','Sous-vêtements thermiques','Veste imperméable saison','Pantalon de pluie',"Vêtements d'été légers",'Short de bain','Maillot de bain','Paréo','Vêtements de mi-saison','Veste polaire saison','Pull en laine','Veste en laine'] },
    ],
  },
];

const TECHNIQUES = [
  { name: 'Sublimation Pro-Tech', price: 1200, color: '#ec4899', description: 'Impression HD résistante dans le temps' },
  { name: 'Broderie', price: 1500, color: '#3b82f6', description: 'Finition brodée haut de gamme' },
  { name: 'Bleach Art', price: 1000, color: '#f59e0b', description: 'Effet décoloré unique sur le textile' },
];

async function main() {
  console.log('🌱 Seed NOMAD démarré...\n');

  // Nettoyage
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.configuration.deleteMany();
  await prisma.product.deleteMany();
  await prisma.subCategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.technique.deleteMany();
  await prisma.user.deleteMany();
  console.log('🧹 Base nettoyée\n');

  // Techniques
  for (const t of TECHNIQUES) await prisma.technique.create({ data: t });
  console.log(`🎨 ${TECHNIQUES.length} techniques créées`);

  // Catalogue
  let total = 0;
  for (const cat of CATALOGUE) {
    const category = await prisma.category.create({ data: { name: cat.name, icon: cat.icon } });
    for (const sub of cat.subs) {
      const subCategory = await prisma.subCategory.create({ data: { name: sub.name, categoryId: category.id } });
      for (const name of sub.items) {
        await prisma.product.create({ data: { name, subCategoryId: subCategory.id } });
        total++;
      }
    }
    console.log(`  ✅ ${cat.name} — ${cat.subs.reduce((a, s) => a + s.items.length, 0)} articles`);
  }
  console.log(`\n📦 ${total} articles insérés`);

  // Admin
  const admin = await prisma.user.create({
    data: {
      email: 'admin@nomad.com',
      name: 'Admin NOMAD',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'ADMIN',
      country: 'CI',
      currency: 'XOF',
    },
  });
  console.log(`\n👤 Admin créé : ${admin.email}`);

  console.log('\n🎉 Seed terminé !');
  console.log('='.repeat(40));
  console.log(`✅ ${TECHNIQUES.length} techniques`);
  console.log(`✅ ${CATALOGUE.length} catégories`);
  console.log(`✅ ${total} articles`);
  console.log(`✅ 1 admin`);
  console.log('='.repeat(40));
  console.log('📧 admin@nomad.com  🔑 admin123');
}

main()
  .catch(e => { console.error('❌', e); process.exit(1); })
  .finally(() => prisma.$disconnect());

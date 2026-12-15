// Contenu de BMS Véhicule — thème de l'affiche (anthracite + vert citron)
import heroImage from './assets/hero-bms.jpg'

export const BRAND = {
  name: 'BMS Véhicule',
  short: 'BMS',
  tagline: 'Location de véhicules avec chauffeur.',
  slogan: 'Vos déplacements en toute sérénité.',
  cta: 'Réserver un véhicule',
  phone: '+243 976 541 552',
  phoneHref: 'tel:+243976541552',
}

// Numéro WhatsApp au format international sans « + ». Laisser vide pour masquer le bouton.
export const WHATSAPP_NUMBER = '243976541552'

// Ville desservie : centre de la carte et zone de recherche d'adresses
export const CITY = {
  name: 'Lubumbashi',
  country: 'cd',
  center: [-11.664, 27.48],
  // lon_min, lat_max, lon_max, lat_min
  viewbox: '27.30,-11.50,27.65,-11.85',
  hidden: ['Lubumbashi', 'Ville de Lubumbashi', 'Haut-Katanga', 'République démocratique du Congo'],
}

export const COLORS = {
  bg: '#0F120F',
  surface: '#161A15',
  abyss: '#080A08',
  ink: '#F2F5EC',
  accent: '#A8DD2C',
  accent2: '#5CB82E',
}

// Diaporama en fond du hero : promotions et activités.
// Pour remplacer une photo : mettre l'image dans src/assets, l'importer comme heroImage, et la mettre dans `image`.
// `mobile` : classes de recadrage sur téléphone (facultatif). Les photos Unsplash sont des illustrations provisoires.
const unsplash = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=2000&q=80`

export const HERO_SLIDES = [
  {
    image: heroImage,
    tag: 'Black Friday',
    label: 'Mazda Biante · 75 $ / jour',
    alt: 'Mazda Biante blanche avec son chauffeur',
    mobile: 'origin-[60%_58%] scale-[1.75] md:origin-center md:scale-100',
    position: 'object-[50%_52%]',
  },
  {
    image: unsplash('1436491865332-7a61a109cc05'),
    tag: 'Transfert aéroport',
    label: 'Accueil à Luano, bagages inclus',
    alt: 'Aile d’avion au-dessus des nuages',
  },
  {
    image: unsplash('1519741497674-611481863552'),
    tag: 'Mariages & cérémonies',
    label: 'Vos invités arrivent ensemble',
    alt: 'Mariés tenant un bouquet de fleurs',
  },
  {
    image: unsplash('1521791136064-7986c2920216'),
    tag: 'Entreprises',
    label: 'Missions et séminaires',
    alt: 'Poignée de main entre partenaires',
  },
]

// Durée d'affichage de chaque image du diaporama (millisecondes)
export const HERO_SLIDE_DURATION = 6000

export const IMAGES = {
  hero: heroImage,
  manifesto: 'https://images.unsplash.com/photo-1702725542848-ab2f0b29ffae?auto=format&fit=crop&w=2000&q=80',
}

export const NAV_LINKS = [
  { label: 'Services', href: '#service' },
  { label: 'Méthode', href: '#protocole' },
  { label: 'Réservation', href: '#devis' },
  { label: 'Tarifs', href: '#tarifs' },
]

// Flotte : ajouter d'autres véhicules ici, ils apparaîtront dans le formulaire.
export const VEHICLES = [
  {
    id: 'biante',
    name: 'Mazda Biante',
    seats: 8,
    pricePerDay: 75,
    perks: ['8 places', 'Confort familial', 'Chauffeur professionnel'],
  },
]

export const FEATURES = {
  shuffler: {
    title: 'Spacieuse : 8 places',
    desc: 'Idéale pour vos déplacements en groupe : famille, collègues, invités.',
    items: [
      { step: '01', label: 'Transfert aéroport', meta: 'Accueil à Luano, bagages inclus' },
      { step: '02', label: 'Mariages & cérémonies', meta: 'Vos invités arrivent ensemble' },
      { step: '03', label: 'Missions d’entreprise', meta: 'Équipe transportée à la journée' },
    ],
  },
  typewriter: {
    title: 'Chauffeur professionnel',
    desc: 'Un chauffeur expérimenté qui connaît la ville et vous tient informé à chaque étape.',
    messages: [
      '> Réservation BMS-2049 confirmée',
      '> Véhicule nettoyé et contrôlé — 07:40',
      '> Chauffeur en route vers le centre-ville',
      '> Arrivée prévue dans 12 min',
      '> Votre chauffeur vous attend ✓',
    ],
  },
  scheduler: {
    title: 'Réservez à la journée',
    desc: '75 $ par jour, chauffeur inclus. Choisissez vos dates, on s’occupe du reste.',
  },
}

export const MANIFESTO = {
  common: 'La plupart des loueurs se concentrent sur : la voiture, et vous laissent seul au volant dans les embouteillages.',
  ours: ['Nous', 'nous', 'concentrons', 'sur :'],
  keyword: 'votre sérénité.',
}

export const PROTOCOL = [
  {
    step: '01',
    title: 'Réservation',
    desc: 'Choisissez vos dates et votre point de prise en charge, en ligne ou sur WhatsApp.',
  },
  {
    step: '02',
    title: 'Confirmation',
    desc: 'Un conseiller confirme votre chauffeur et l’itinéraire. Le véhicule est préparé et contrôlé.',
  },
  {
    step: '03',
    title: 'En route',
    desc: 'Votre chauffeur vous attend à l’heure. Il ne vous reste qu’à profiter du trajet.',
  },
]

export const PRICING = [
  {
    name: 'Événements',
    price: 'Sur devis',
    unit: 'mariages, cérémonies',
    for: 'Pour transporter vos invités',
    features: ['Chauffeur en tenue', 'Navettes entre les lieux', 'Plusieurs véhicules possibles'],
  },
  {
    name: 'Mazda Biante',
    price: '75 $',
    unit: 'par jour · avec chauffeur',
    for: 'Spacieuse, confortable, 8 places',
    featured: true,
    features: ['8 places', 'Confort familial', 'Chauffeur professionnel', 'Carburant non inclus'],
  },
  {
    name: 'Entreprises',
    price: 'Sur devis',
    unit: 'missions, séminaires',
    for: 'Pour vos équipes et partenaires',
    features: ['Mise à disposition multi-jours', 'Facturation entreprise', 'Interlocuteur unique'],
  },
]

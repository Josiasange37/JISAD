/*
  LISTE DES EXPOSANTS
  -------------------
  This is the only file to edit to add, change or remove a company.

  One block per company:
    nom          required  Company name (big title on the flyer)
    logo         required  Path to the logo file in /logos (png, jpg, svg or webp)
    categorie    optional  Category or activity (the light-green line)
    description  optional  One to three sentences, about 220 characters at most
    stand        optional  Stand number, shown in the olive band
    telephone    optional  Shown in the olive band
    site         optional  Website or email, shown in the olive band
    id           optional  Web address of the flyer (#/id). Generated from the name if missing.

  The companies below are SAMPLES (made-up names and logos).
  Replace them with the real exhibitors before going live.
*/
window.JISAD_EXPOSANTS = [
  {
    nom: "Kora Semences",
    categorie: "Semences certifiées",
    description: "Semences de maïs, soja et niébé adaptées aux sols tropicaux, testées sur nos parcelles avant chaque saison.",
    logo: "logos/kora-semences.svg",
    stand: "A04",
    telephone: "+237 6 90 00 00 01",
    site: "korasemences.cm",
  },
  {
    nom: "Mbaya Agro",
    categorie: "Transformation agroalimentaire",
    description: "Nous transformons le maïs et le sorgho en farines enrichies pour les familles et les cantines scolaires.",
    logo: "logos/mbaya-agro.svg",
    stand: "A07",
    telephone: "+237 6 90 00 00 02",
  },
  {
    nom: "Sahel Drip",
    categorie: "Irrigation goutte-à-goutte",
    description: "Kits d'irrigation solaires pour petites exploitations : jusqu'à moitié moins d'eau pour la même récolte.",
    logo: "logos/sahel-drip.svg",
    stand: "B02",
    site: "saheldrip.org",
  },
  {
    nom: "Cacao Lumière",
    categorie: "Cacao fin et chocolat",
    description: "Une coopérative de 120 planteurs qui fermente, sèche et transforme son propre cacao en chocolat.",
    logo: "logos/cacao-lumiere.svg",
    stand: "B05",
    telephone: "+237 6 90 00 00 04",
    site: "cacaolumiere.cm",
  },
  {
    nom: "NyongAqua",
    categorie: "Pisciculture",
    description: "Alevins de tilapia et de silure, aliments locaux et formation pour démarrer un étang rentable.",
    logo: "logos/nyong-aqua.svg",
    stand: "C01",
  },
  {
    nom: "Manioc Plus",
    categorie: "Filière manioc",
    description: "Boutures saines, mécanisation du râpage et du pressage : du champ au gari en moins de temps.",
    logo: "logos/manioc-plus.svg",
    stand: "C03",
    telephone: "+237 6 90 00 00 06",
  },
  {
    nom: "SolFerme",
    categorie: "Énergie solaire agricole",
    description: "Séchoirs et chambres froides solaires pour réduire les pertes après récolte.",
    logo: "logos/solferme.svg",
    stand: "C06",
    site: "solferme.africa",
  },
  {
    nom: "Miel du Plateau",
    categorie: "Apiculture",
    description: "Miel brut des hauts plateaux, ruches modernes et accompagnement des jeunes apiculteurs.",
    logo: "logos/miel-du-plateau.svg",
    stand: "D02",
    telephone: "+237 6 90 00 00 08",
  },
  {
    nom: "AgriData Lab",
    categorie: "Agritech",
    description: "Une application qui donne aux producteurs les prix du marché et la météo de leur village, même hors ligne.",
    logo: "logos/agridata-lab.svg",
    stand: "D04",
    site: "agridatalab.com",
  },
  {
    nom: "Ferme Verte Bafia",
    categorie: "Maraîchage biologique",
    description: "Légumes bio livrés chaque semaine et formations au compostage pour les maraîchers.",
    logo: "logos/ferme-verte-bafia.svg",
    stand: "D07",
    telephone: "+237 6 90 00 00 10",
  },
];

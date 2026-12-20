// Le Carnet des mystères — distribution
// Modifier les fiches ici. Les sauvegardes identifient chaque personne par son id.
// Pour ajouter une personne, choisir un nouvel id et déposer le fichier dans
// images/portraits/. Les six premiers rôles (id 0 à 5) ouvrent le prologue.
// Garder six initiales distinctes pour eux et au moins huit au total.

const Personnages = (() => {
  const fiches = [
    { id:  0, nom: 'Adèle', genre: 'F', couleur: '#416132', image: '00-adele.webp' },
    { id:  1, nom: 'Basile', genre: 'M', couleur: '#72402b', image: '01-basile.webp' },
    { id:  2, nom: 'Clémence', genre: 'F', couleur: '#873e6b', image: '02-clemence.webp' },
    { id:  3, nom: 'Daniel', genre: 'M', couleur: '#2c446c', image: '03-daniel.webp' },
    { id:  4, nom: 'Élise', genre: 'F', couleur: '#865d04', image: '04-elise.webp' },
    { id:  5, nom: 'Victor', genre: 'M', couleur: '#772336', image: '05-victor.webp' },
    { id:  6, nom: 'Félix', genre: 'M', couleur: '#656218', image: '06-felix.webp' },
    { id:  7, nom: 'Gabrielle', genre: 'F', couleur: '#1a5b88', image: '07-gabrielle.webp' },
    { id:  8, nom: 'Henri', genre: 'M', couleur: '#46414d', image: '08-henri.webp' },
    { id:  9, nom: 'Iris', genre: 'F', couleur: '#196772', image: '09-iris.webp' },
    { id: 10, nom: 'Karim', genre: 'M', couleur: '#9b481f', image: '10-karim.webp' },
    { id: 11, nom: 'Léonie', genre: 'F', couleur: '#9e2931', image: '11-louise.webp' },
    { id: 12, nom: 'Marcel', genre: 'M', couleur: '#525b3e', image: '12-marcel.webp' },
    { id: 13, nom: 'Nora', genre: 'F', couleur: '#704489', image: '13-nora.webp' },
    { id: 14, nom: 'Octave', genre: 'M', couleur: '#ae4127', image: '14-oscar.webp' },
    { id: 15, nom: 'Rose', genre: 'F', couleur: '#006250', image: '15-rose.webp' },
    { id: 16, nom: 'Albert', genre: 'M', couleur: '#8a4619', image: '16-albert.webp' },
    { id: 17, nom: 'Blanche', genre: 'F', couleur: '#006c66', image: '17-blanche.webp' },
    { id: 18, nom: 'Charles', genre: 'M', couleur: '#832844', image: '18-charles.webp' },
    { id: 19, nom: 'Diane', genre: 'F', couleur: '#75426b', image: '19-diane.webp' },
    { id: 20, nom: 'Émile', genre: 'M', couleur: '#916003', image: '20-emile.webp' },
    { id: 21, nom: 'Violette', genre: 'F', couleur: '#65488e', image: '21-violette.webp' },
    { id: 22, nom: 'Florence', genre: 'F', couleur: '#a33c36', image: '22-florence.webp' },
    { id: 23, nom: 'Georges', genre: 'M', couleur: '#435e24', image: '23-georges.webp' },
    { id: 24, nom: 'Hélène', genre: 'F', couleur: '#006653', image: '24-helene.webp' },
    { id: 25, nom: 'Isidore', genre: 'M', couleur: '#304e77', image: '25-isidore.webp' },
    { id: 26, nom: 'Kenza', genre: 'F', couleur: '#97511b', image: '26-kenza.webp' },
    { id: 27, nom: 'Luc', genre: 'M', couleur: '#195760', image: '27-lucien.webp' },
    { id: 28, nom: 'Madeleine', genre: 'F', couleur: '#943250', image: '28-madeleine.webp' },
    { id: 29, nom: 'Niels', genre: 'M', couleur: '#46566c', image: '29-nicolas.webp' },
    { id: 30, nom: 'Odette', genre: 'F', couleur: '#373951', image: '30-odette.webp' },
    { id: 31, nom: 'Raymond', genre: 'M', couleur: '#884029', image: '31-raymond.webp' },

    { id: 32, nom: 'Nathalie', genre: 'F', couleur: '#81002E', image: '32-portrait.webp' },
    { id: 33, nom: 'Samuel', genre: 'M', couleur: '#004532', image: '33-portrait.webp' },
    { id: 34, nom: 'Anne', genre: 'F', couleur: '#007679', image: '34-portrait.webp' },
    { id: 35, nom: 'Françoise', genre: 'F', couleur: '#187813', image: '35-portrait.webp' },
    { id: 36, nom: 'Louis', genre: 'M', couleur: '#63340F', image: '36-portrait.webp' },
    { id: 37, nom: 'Ellie', genre: 'F', couleur: '#8237BC', image: '37-portrait.webp' },
    { id: 38, nom: 'Vincent', genre: 'M', couleur: '#1C1917', image: '38-portrait.webp' },
    { id: 39, nom: 'Pascale', genre: 'F', couleur: '#374055', image: '39-portrait.webp' },
    { id: 40, nom: 'Hestia', genre: 'F', couleur: '#BD0C80', image: '40-portrait.webp' },
    { id: 41, nom: 'Marius', genre: 'M', couleur: '#C21512', image: '41-portrait.webp' },
    { id: 42, nom: 'Gabin', genre: 'M', couleur: '#184FCA', image: '42-portrait.webp' },
    { id: 43, nom: 'Manu', genre: 'M', couleur: '#530E59', image: '43-portrait.webp' },
    { id: 44, nom: 'Oscar', genre: 'M', couleur: '#647000', image: '44-portrait.webp' },
    { id: 45, nom: 'Lucien', genre: 'M', couleur: '#AE4900', image: '45-portrait.webp' },
    { id: 46, nom: 'Elphias', genre: 'M', couleur: '#416B83', image: '46-portrait.webp' }

  ]


  // Les entrées ci-dessous sont dérivées des fiches, dans l’ordre des id.
  const cast = []
  const female = []
  const portraits = {}
  const couleurs = []
  for (const {id, nom, genre, couleur, image} of fiches) {
    if (!Number.isSafeInteger(id) || id < 0 || cast[id] !== undefined)
      throw new Error('Identifiant de personnage invalide ou répété : ' + id)
    if (!nom || cast.includes(nom) || !['F', 'M'].includes(genre))
      throw new Error('Vérifier le prénom et le genre de la fiche ' + id)
    cast[id] = nom
    if (genre === 'F') female.push(id)
    portraits[id + '.webp'] = 'images/portraits/' + image
    couleurs[id] = couleur
  }

  // Élisions communes aux indices, à la lettre et au prologue.
  const de = nom => (/^[AÀÂÄÆEÉÈÊËHIÎÏOÔÖŒUÙÛÜYŸ]/.test(nom) ? 'd’' : 'de ') + nom
  const eliderQue = texte => texte.replace(/\b(lors|puis|quoi)?que (?=[AÀÂÄÆEÉÈÊËHIÎÏOÔÖŒUÙÛÜYŸ])/g, '$1qu’')

  return {cast, female, portraits, couleurs, de, eliderQue}
})()

// Pour le moteur utilisé seul sous Node.js.
if (typeof module !== 'undefined') module.exports = Personnages

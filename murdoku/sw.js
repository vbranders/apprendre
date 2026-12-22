
    
  
// Augmenter VERSION à chaque publication. Déployer ce fichier en dernier.
const VERSION = '1.0.0'
const BASE = self.registration.scope
const PREFIXE = 'le-carnet:' + BASE + '::'
const CACHE = PREFIXE + VERSION
const INDEX = new URL('index.html', BASE).href
const fichiers = [
  'audio/valse.mp3',
  'css/01-base.css',
  'css/02-plan-et-interrogatoire.css',
  'css/03-dossier-lumiere-et-affichage.css',
  'css/04-vue-centree.css',
  'css/05-menu-et-curseur.css',
  'css/06-fiches-enqueteur.css',
  'css/07-gsm.css',
  'css/08-exterieurs.css',
  'css/09-belvedere.css',
  'images/exterieurs/citron.webp',
  'images/exterieurs/fer.webp',
  'images/exterieurs/geranium.webp',
  'images/exterieurs/grass.webp',
  'images/exterieurs/hedge.webp',
  'images/exterieurs/hortensia.webp',
  'images/exterieurs/jonc.webp',
  'images/exterieurs/lanterne.webp',
  'images/exterieurs/laurier.webp',
  'images/exterieurs/lime.webp',
  'images/exterieurs/osier.webp',
  'images/exterieurs/rayures.webp',
  'images/exterieurs/service.webp',
  'images/exterieurs/stones.webp',
  'images/exterieurs/table.webp',
  'images/exterieurs/tresse.webp',
  'images/interface/apple-touch-icon.png',
  'images/interface/curseur-nuit.svg',
  'images/interface/fenetre.svg',
  'images/interface/icone-192.png',
  'images/interface/icone-512.png',
  'images/interface/icone-maskable-512.png',
  'images/interface/icone.webp',
  'images/jardins/buissons.webp',
  'images/jardins/cadran.webp',
  'images/jardins/erable.webp',
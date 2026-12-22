// Le Carnet des mystères
// Modifier VERSION à chaque publication

importScripts('./js/version.js')

const VERSION = globalThis.CARNET_BUILD

const BASE = self.registration.scope
const PREFIXE = 'le-carnet:' + BASE + '::'
const CACHE = PREFIXE + VERSION

const url = f => new URL(f, BASE).href

// Construction des chemins

const liste = (d, noms, ext) =>
  noms.trim().split(/\s+/).map(n => d + '/' + n + '.' + ext)

const images = (d, noms) =>
  liste('images/' + d, noms, 'webp')

// Fichiers à conserver hors connexion

const fichiers = [

  'index.html',
  'manifest.webmanifest',
  'audio/valse.mp3',

  // Feuilles de style

  ...liste('css', `
    01-base
    02-plan-et-interrogatoire
    03-dossier-lumiere-et-affichage
    04-vue-centree
    05-menu-et-curseur
    06-fiches-enqueteur
    07-gsm
    08-exterieurs
    09-belvedere
  `, 'css'),

  // Scripts

  ...liste('js', `
    01-fiches-enqueteur
    02-gsm
    03-belvedere
    03-exterieurs
    04-moteur
    05-recits
    06-plan
    07-gestes
    08-jeu
    09-vue-centree
    10-menu
    11-bruits
    12-installation
    personnages
    version
  `, 'js'),

  // Interface

  'images/interface/icone.webp',

  ...liste('images/interface', `
    curseur-nuit
    fenetre
  `, 'svg'),

  ...liste('images/interface', `
    apple-touch-icon
    icone-192
    icone-512
    icone-maskable-512
  `, 'png'),

  // Extérieurs

  ...images('exterieurs', `
    citron fer geranium grass
    hedge hortensia jonc lanterne
    laurier lime osier rayures
    service stones table tresse
  `),

  // Jardins

  ...images('jardins', `
    buissons cadran erable etabli
    fleurs fontaine gazon hortensias
    iris lavandes magnolia pommier
    roses tulipes
  `),

  // Lieux et images de fond

  ...images('lieux', `
    arrivee-chateau
    arrivee-hotel
    arrivee-manoir
    arrivee-serres
    arrivee-theatre
    fond
    vignette-chateau
    vignette-hotel
    vignette-manoir
    vignette-serres
    vignette-theatre
  `),

  // Mobilier

  ...images('mobilier', `
    armoire armure bibliotheque
    brouette coiffeuse commode-the
    divan fauteuil-club fauteuil
    fougere malle piano plante
    reveil table-the tapis-0
    tapis-1 tourne-disque
  `),

  // Personnages

  ...images('portraits', `
    00-adele 01-basile 02-clemence
    03-daniel 04-elise 05-victor
    06-felix 07-gabrielle 08-henri
    09-iris 10-karim 11-louise
    12-marcel 13-nora 14-oscar
    15-rose 16-albert 17-blanche
    18-charles 19-diane 20-emile
    21-violette 22-florence 23-georges
    24-helene 25-isidore 26-kenza
    27-lucien 28-madeleine 29-nicolas
    30-odette 31-raymond inspecteur
  `),

  // Portraits numérotés de 32 à 46

  ...Array.from({length:15}, (_,i) =>
    'images/portraits/' + (32+i) + '-portrait.webp'
  ),

  // Sols

  ...images('sols', `
    carreaux damier parquet tomettes
  `),

  // Tables

  ...images('table', `
    courrier couvert-rouge couvert-vert
    fruits plateau roti
  `)

]

const ressources = new Set(fichiers.map(url))


// ─────────────────────────────
// Installation et téléchargement
// ─────────────────────────────

self.addEventListener('install', e => {

  e.waitUntil(

    caches.open(CACHE).then(c =>

      c.addAll(
        [...ressources].map(u =>
          new Request(u, {cache:'reload'})
        )
      )

    )

  )

})


// ─────────────────────────────
// Activation et mises à jour
// ─────────────────────────────

self.addEventListener('activate', e => {

  e.waitUntil((async () => {

    const noms = await caches.keys()

    await Promise.all(

      noms
        .filter(n =>
          n.startsWith(PREFIXE) && n !== CACHE
        )
        .map(n => caches.delete(n))

    )

    await self.clients.claim()

  })())

})


// ─────────────────────────────
// Lecture partielle de la musique
// ─────────────────────────────

async function morceau(rep, plage){

  const m = /^bytes=(\d*)-(\d*)$/.exec(plage)

  if(!m || (!m[1] && !m[2])) return rep

  const b = await rep.blob()
  const n = b.size

  const i = m[1]
    ? Number(m[1])
    : Math.max(0, n - Number(m[2]))

  const j = m[1] && m[2]
    ? Math.min(n-1, Number(m[2]))
    : n-1

  if(i > j){

    return new Response(null, {
      status:416,
      headers:{
        'Content-Range':'bytes */'+n
      }
    })

  }

  return new Response(b.slice(i,j+1), {

    status:206,

    headers:{
      'Content-Type':'audio/mpeg',
      'Accept-Ranges':'bytes',
      'Content-Length':String(j-i+1),
      'Content-Range':'bytes '+i+'-'+j+'/'+n
    }

  })

}


// ─────────────────────────────
// Chargement depuis le cache
// ─────────────────────────────

self.addEventListener('fetch', e => {

  const req = e.request

  if(req.method !== 'GET') return

  const u = new URL(req.url)

  u.search = ''
  u.hash = ''

  const cle = u.href === BASE
    ? url('index.html')
    : u.href

  if(!ressources.has(cle)) return

  e.respondWith((async () => {

    const c = await caches.open(CACHE)

    const rep = await c.match(cle)

    if(!rep) return fetch(req)

    const plage = req.headers.get('range')

    if(plage && cle.endsWith('.mp3')){
      return morceau(rep, plage)
    }

    return rep

  })())

})


// ─────────────────────────────
// Vérification du téléchargement
// ─────────────────────────────

self.addEventListener('message', e => {

  const port = e.ports[0]

  if(e.data !== 'carnet:verifier' || !port) return

  e.waitUntil((async () => {

    try{

      const c = await caches.open(CACHE)

      const absents = []

      for(const f of fichiers){

        const r = await c.match(url(f))

        if(
          !r?.ok ||
          (
            f.endsWith('.webp') &&
            !r.headers.get('content-type')
              ?.startsWith('image/')
          )
        ){
          absents.push(f)
        }

      }

      port.postMessage({
        total:fichiers.length,
        absents
      })

    }
    catch{

      port.postMessage({
        erreur:true
      })

    }

  })())

})

// FIN DU FICHIER sw.js
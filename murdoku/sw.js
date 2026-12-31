// Le Carnet des mystères
// La version et les fichiers du jeu sont définis dans js/version.js.

importScripts('./js/version.js')

const VERSION = globalThis.CARNET_BUILD

const BASE = self.registration.scope
const PREFIXE = 'le-carnet:' + BASE + '::'
const CACHE = PREFIXE + 'jeu-' + VERSION
const {css,js} = globalThis.CARNET_RESSOURCES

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

  'js/version.js',
  ...[...css,...js].map(([f]) => f),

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
    service stones tresse
  `),

  // Jardins

  ...images('jardins', `
    buissons erable etabli
    fleurs fontaine gazon hortensias
    iris lavandes magnolia pommier
    roses tulipes
  `),

  // Séries de Belvédère.
  ...['roseraie','iris','ete','tropical','verger','simples','francais','hiver']
    .flatMap(n=>images('jardins',n+'-1 '+n+'-2 '+n+'-trio')),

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
    armoire armure brouette coiffeuse commode-the divan
    malle piano reveil table-echecs tourne-disque
  `),
  ...images('mobilier/tables', `
    table-angle table-dressee table-solo table-the table-exterieure
    courrier couvert-rouge couvert-vert fruits plateau roti
  `),
  ...images('mobilier/bibliotheques', `
    bibliotheque bibliotheque-courte bibliotheque-longue bibliotheque-escabeau
    bibliotheque-courte-angle bibliotheque-courte-alcove
    bibliotheque-longue-angle bibliotheque-longue-alcove
    bibliotheque-escabeau-angle bibliotheque-escabeau-alcove
  `),
  ...images('mobilier/plantes', 'plante fougere trois-pots'),
  ...images('mobilier/bureaux', 'bureau-de-ministre-2-cases bureau-de-ministre-3-cases'),
  ...images('mobilier/comptoirs', 'comptoir-2-cases comptoir-3-cases'),
  ...images('mobilier/chariots', 'chariot-linge-ecru chariot-linge-gris-vert'),
  ...images('mobilier/coffres', 'coffre-chene-miel coffre-chene-fonce'),
  ...images('mobilier/telephones', 'telephone-noir telephone-rose'),
  ...images('mobilier/fauteuils', 'fauteuil fauteuil-club'),
  ...images('mobilier/tapis', 'tapis-0 tapis-1'),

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

  // Sols

  ...images('sols', `
    carreaux damier parquet tomettes
    ardoise cabochons calcaire chevrons grenat herbier
    marbre noyer paon scene terrazzo versailles
  `)

]

const codes = new Set([...css, ...js].map(([f]) => f))
const ressources = new Set(fichiers.map(url))
const version = '?v=' + encodeURIComponent(VERSION)
const cleFichier = f => url(codes.has(f) ? f + version : f)
const medias = fichiers.filter(f => /^(images|audio)\//.test(f))

// Un statut 200 peut aussi masquer une page HTML ou un transfert interrompu.
// Le conteneur WebP annonce sa longueur exacte dans les huit premiers octets.
async function imageComplete(rep){
  if(rep?.status!==200 || !rep.headers.get('Content-Type')?.toLowerCase().startsWith('image/'))return false
  try{
    const b=new DataView(await rep.arrayBuffer())
    return b.byteLength>=20 && b.getUint32(0)===0x52494646 &&
      b.getUint32(8)===0x57454250 && b.getUint32(4,true)+8===b.byteLength
  }catch{return false}
}
async function validerMedia(f,rep){
  if(rep.status!==200 || rep.headers.get('Content-Type')?.startsWith('text/html') ||
     (f.endsWith('.webp') && !await imageComplete(rep.clone()))){
    throw new Error('Ressource indisponible ou incomplète : '+f)
  }
}
async function verifierEtRanger(cache,f,rep){
  await validerMedia(f,rep)
  await cache.put(url(f),rep)
}

// Réutiliser la copie hors connexion uniquement si le serveur confirme
// qu'elle reste valable, même si le cache HTTP du navigateur a été vidé.
async function actualiserMedia(cache, precedent, f){
  const u = url(f)
  const copie = precedent && await precedent.match(u)
  const etag = copie?.headers.get('ETag')
  const date = copie?.headers.get('Last-Modified')
  let reponse
  if(copie?.status === 200 && (etag || date)){
    const headers = etag ? {'If-None-Match':etag} : {'If-Modified-Since':date}
    reponse = await fetch(u, {headers, cache:'no-store'})
    if(reponse.status === 304) reponse = copie
  }else{
    reponse = await fetch(u, {cache:'no-cache'})
  }
  await verifierEtRanger(cache,f,reponse)
}

// Sur une panne ponctuelle, un seul second essai indépendant du cache HTTP.
async function installerMedia(cache,precedent,f){
  try{await actualiserMedia(cache,precedent,f)}
  catch{await verifierEtRanger(cache,f,await fetch(url(f),{cache:'no-store'}))}
}

// Une image absente de la version active peut être réparée sans attendre
// la prochaine publication. Laisser les fichiers de code à leur version.
const imageDeTable=f=>f.startsWith('images/mobilier/tables/') ||
  /\/(?:commode-the|table-echecs|telephone-(?:noir|rose)|bibliotheque-(?:courte|longue|escabeau)(?:-angle|-alcove)?)\.webp$/.test(f)
const enCours=new Map()
async function reparerImage(cache,f,lecture=false){
  if(!enCours.has(f)){
    const t=(async()=>{
      const rep=await fetch(url(f),{cache:'no-store'})
      await validerMedia(f,rep)
      // En cas de quota atteint, montrer l'image en ligne tout en signalant
      // le stockage incomplet au contrôle hors connexion.
      let stockee=true
      try{await cache.put(url(f),rep.clone())}catch{stockee=false}
      return {rep,stockee}
    })().finally(()=>enCours.delete(f))
    enCours.set(f,t)
  }
  const {rep,stockee}=await enCours.get(f)
  if(lecture)return rep.clone()
  return stockee
}

async function installerVersion(){
  const noms = await caches.keys()
  const ancien = noms.filter(n => n.startsWith(PREFIXE) && n !== CACHE).pop()
  const precedent = ancien && await caches.open(ancien)
  const cache = await caches.open(CACHE)
  try{
    // Conserver exactement la version lue par importScripts. Une publication
    // en cours ne peut ainsi pas remplacer le numéro au milieu du chargement.
    const configuration = 'globalThis.CARNET_BUILD = ' + JSON.stringify(VERSION)
      + ';\nglobalThis.CARNET_RESSOURCES = ' + JSON.stringify(globalThis.CARNET_RESSOURCES)
    await cache.put(url('js/version.js'),new Response(configuration,{
      headers:{'Content-Type':'text/javascript; charset=utf-8'}
    }))
    await cache.addAll(['index.html','manifest.webmanifest',...codes].map(f =>
      new Request(cleFichier(f),{cache:'reload'})
    ))
    // Certains hébergeurs renvoient la page d'accueil avec un statut 200
    // même pour une feuille de style ou un script manquant.
    for(const f of codes){
      const rep = await cache.match(cleFichier(f))
      if(!rep || rep.headers.get('Content-Type')?.startsWith('text/html')){
        throw new Error('Code indisponible : ' + f)
      }
    }
    const file = medias.slice()
    async function telecharger(){
      while(file.length) await installerMedia(cache,precedent,file.shift())
    }
    await Promise.all(Array.from({length:6},telecharger))
  }catch(erreur){
    if(!noms.includes(CACHE)) await caches.delete(CACHE)
    throw erreur
  }
}

// L'ancienne version reste utilisable jusqu'à la fermeture des parties ouvertes.
self.addEventListener('install', e => e.waitUntil(installerVersion()))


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
  const v = u.searchParams.get('v')
  u.search = ''
  u.hash = ''
  const adresse = u.href === BASE ? url('index.html') : u.href
  if(!ressources.has(adresse)) return

  const f = adresse.slice(BASE.length)
  // Ne jamais satisfaire une demande de code d'une autre version avec celle-ci.
  if(codes.has(f) && v !== null && v !== VERSION) return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    const rep = await cache.match(cleFichier(f))
    if(f.endsWith('.webp') && (!rep || (imageDeTable(f) && !await imageComplete(rep.clone())))){
      try{return await reparerImage(cache,f,true)}
      catch{return Response.error()}
    }
    if(!rep) return fetch(req)
    const plage = req.headers.get('range')
    if(plage && f.endsWith('.mp3')) return morceau(rep, plage)
    return rep
  })())
})


// Vérification du téléchargement
// ─────────────────────────────

self.addEventListener('message', e => {

  const port = e.ports[0]

  if(e.data !== 'carnet:verifier' || !port) return

  e.waitUntil((async () => {

    try{

      const c = await caches.open(CACHE)

      const absents=[]
      let tentatives=0
      for(const f of fichiers){
        const r=await c.match(cleFichier(f))
        const webp=f.endsWith('.webp')
        // Les médias sont vérifiés en entier à l'installation. Recontrôler
        // aussi les fichiers du service de table lors du bilan hors connexion.
        const table=imageDeTable(f)
        if(r?.status===200 && (!webp || (table ? await imageComplete(r) :
             r.headers.get('Content-Type')?.toLowerCase().startsWith('image/'))))continue
        if(webp && self.navigator?.onLine!==false && tentatives<10){
          tentatives++
          try{if(await reparerImage(c,f))continue}catch{}
        }
        absents.push(f)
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
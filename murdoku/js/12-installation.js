const installationCarnet = (() => {

  let invitation = null
  let installe = false

  let etat = 'Vérification du mode hors connexion…'

  const mode = matchMedia(
    '(display-mode: standalone), ' +
    '(display-mode: minimal-ui)'
  )


  // ─────────────────────────────
  // Visibilité du bouton
  // ─────────────────────────────

  const visible = () =>
    !installe &&
    !mode.matches &&
    !navigator.standalone


  // ─────────────────────────────
  // Actualisation du texte
  // ─────────────────────────────

  function afficher(texte){

    etat = texte

    const p = document.getElementById(
      'etatInstallation'
    )

    if(p) p.textContent = texte

  }


  // ─────────────────────────────
  // Installation native
  // ─────────────────────────────

  window.addEventListener(
    'beforeinstallprompt',
    e => {

      e.preventDefault()

      invitation = e

    }
  )

  window.addEventListener('appinstalled', () => {

    installe = true
    invitation = null

  })


  // ─────────────────────────────
  // Instructions selon le navigateur
  // ─────────────────────────────

async function installer(){

  // Installation automatique

  try{

    if(invitation){

      const demande = invitation
      invitation = null

      await demande.prompt()

      return

    }

    if(typeof navigator.install === 'function'){

      await navigator.install()

      return

    }

  }
  catch(e){

    if(e.name === 'AbortError') return

  }


  // Identification de l’appareil

  const ua = navigator.userAgent

  const appareil =
    /iPhone/.test(ua) ? 'iPhone' :
    /iPad/.test(ua) ||
    (navigator.platform === 'MacIntel' &&
     navigator.maxTouchPoints > 1) ? 'iPad' :
    /Android/.test(ua) ? 'Android' :
    /Macintosh/.test(ua) ? 'Mac' :
    /Windows/.test(ua) ? 'Windows' :
    /Linux/.test(ua) ? 'Linux' :
    'mon appareil'


  // Identification du navigateur

  const navigateur =
    await navigator.brave?.isBrave?.() ? 'Brave' :
    /Firefox|FxiOS/.test(ua) ? 'Firefox' :
    /Edg/.test(ua) ? 'Microsoft Edge' :
    /SamsungBrowser/.test(ua) ? 'Samsung Internet' :
    /OPR|Opera/.test(ua) ? 'Opera' :
    /Chrome|CriOS/.test(ua) ? 'Chrome' :
    /Safari/.test(ua) ? 'Safari' :
    'mon navigateur'


  // Recherche préremplie

  const recherche =
    `Comment installer un site web en tant que PWA ` +
    `(Progressive Web App) sur ${appareil} ` +
    `avec ${navigateur} ?`

  const lien =
    'https://www.google.com/search?q=' +
    encodeURIComponent(recherche)


  // Proposition d’aide

  dialog(
    'Installer Le Carnet',

    `<p>
      L’installation automatique n’est pas
      disponible pour le moment.
    </p>

    <p>${recherche}</p>`,

    [
      [
        'Chercher en ligne',
        () => window.open(lien, '_blank', 'noopener,noreferrer')
      ],
      [
        'Fermer',
        () => {}
      ]
    ]
  )

}


  // ─────────────────────────────
  // Mode hors connexion
  // ─────────────────────────────

  // Un chargement raté ne déclenche pas automatiquement un nouvel essai
  // quand le service worker termine sa première installation.
  function servir(img){
    if(img.naturalWidth && img.matches('.placeSetting img'))
      img.parentElement.classList.add('servie')
  }
  document.addEventListener('load',e=>{
    if(e.target instanceof HTMLImageElement)servir(e.target)
  },true)
  const reessayees=new WeakSet()
  document.addEventListener('error',e=>{
    const img=e.target
    if(!(img instanceof HTMLImageElement) || !img.matches('#grid img[src],.key img[src]'))return
    if(reessayees.has(img) || navigator.onLine===false)return
    reessayees.add(img)
    setTimeout(()=>{
      if(img.isConnected && img.complete && !img.naturalWidth)img.src=img.src
    },1200)
  },true)
  function relireImages(){
    if(typeof Secours!=='undefined')Secours.restaurer()
    for(const img of document.querySelectorAll('#grid img[src],.key img[src]')){
      if(!img.complete)continue
      if(img.naturalWidth)servir(img)
      else img.src=img.src
    }
  }
  // Ni reconstruction du plan ni perte des annotations.
  window.addEventListener('online',relireImages)
  navigator.serviceWorker?.addEventListener('controllerchange',relireImages)

  const service = navigator.serviceWorker

  const attente =
    'Préparation du jeu hors connexion… ' +
    'Gardez cette fenêtre ouverte et restez connecté.'

  const echec =
    'Préparation échouée. ' +
    'Vérifiez la connexion et rechargez le jeu.'

  const doute =
    'Mode hors connexion non vérifié. ' +
    'Rouvrez le jeu en ligne.'

  let numero = 0


  async function preparer(){

    // Vérification de l'environnement

    if(
      location.protocol === 'file:' ||
      !window.isSecureContext
    ){

      return afficher(
        'Ouvrez le jeu en HTTPS pour préparer le mode hors connexion.'
      )

    }

    if(!service){

      return afficher(
        'Mode hors connexion non pris en charge ou bloqué par ce navigateur.'
      )

    }


    // Enregistrement du Service Worker

    const reg = await service.register('./sw.js', {
      updateViaCache:'none'
    })


    // Vérification des fichiers

    function verifier(){

      const id = ++numero

      const worker = service.controller

      if(
        !worker ||
        worker.scriptURL !==
          new URL('./sw.js', document.baseURI).href
      ){

        if(reg.active?.state === 'activated'){

          return afficher(
            'Rechargez la page pour activer le mode hors connexion.'
          )

        }

        return afficher(
          reg.installing || reg.waiting || reg.active
            ? attente
            : echec
        )

      }


      afficher(
        'Vérification des fichiers hors connexion…'
      )

      const canal = new MessageChannel()


      function fin(texte){

        clearTimeout(delai)

        canal.port1.close()

        if(id === numero) afficher(texte)

      }


      const delai = setTimeout(
        () => fin(doute),
        20000
      )


      canal.port1.onmessage = ({data}) => {

        if(
          !data?.total ||
          !Array.isArray(data.absents)
        ){

          return fin(doute)

        }


        // Des fichiers sont manquants

        if(data.absents.length){

          console.warn(
            'Fichiers manquants',
            data.absents
          )

          return fin(
            'Téléchargement incomplet. ' +
            'Gardez une connexion pour jouer.'
          )

        }


        // Les images demandées avant la réparation peuvent être en échec.
        if(id===numero)relireImages()

        // Tous les fichiers sont disponibles

        if(reg.installing){

          return fin(
            'Jeu disponible hors connexion. ' +
            'Mise à jour en préparation…'
          )

        }

        if(reg.waiting){

          return fin(
            'Jeu disponible hors connexion. ' +
            'Mise à jour après fermeture.'
          )

        }

        fin('Jeu disponible hors connexion.')

      }


      try{

        worker.postMessage(
          'carnet:verifier',
          [canal.port2]
        )

      }
      catch{

        fin(doute)

      }

    }


    // Surveillance du téléchargement

    function suivre(){

      const w =
        reg.installing ||
        reg.waiting ||
        reg.active

      if(w){
        w.addEventListener('statechange', verifier)
      }

      verifier()

    }


    service.addEventListener(
      'controllerchange',
      verifier
    )

    reg.addEventListener(
      'updatefound',
      suivre
    )

    window.addEventListener(
      'offline',
      verifier
    )

    suivre()

    // Une application installée peut revenir au premier plan sans navigation.
    // Ne jamais recharger de force une enquête en cours.
    let derniereVerification = Date.now()
    function rechercherMiseAJour(){
      if(document.hidden || !navigator.onLine || reg.installing || reg.waiting) return
      if(Date.now() - derniereVerification < 60000) return
      derniereVerification = Date.now()
      reg.update().catch(() => { /* Le jeu hors connexion reste disponible. */ })
    }
    document.addEventListener('visibilitychange', rechercherMiseAJour)
    window.addEventListener('online', () => {
      verifier()
      derniereVerification = 0
      rechercherMiseAJour()
    })

  }


  // Lancement automatique

  preparer().catch(e => {

    console.warn(e)

    afficher(echec)

  })


  return {
    visible,
    installer,
    sousTitre: () => etat
  }

})()

// FIN DU FICHIER 12-installation.js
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

  // ─────────────────────────────
  // Installation manuelle de secours
  // ─────────────────────────────

  function aide(){

    const ua = navigator.userAgent

    const mac = /Macintosh/.test(ua)

    const ios =
      /iPhone|iPad|iPod/.test(ua) ||
      (
        navigator.platform === 'MacIntel' &&
        navigator.maxTouchPoints > 1
      )


    // Navigateurs intégrés

    if(/FBAN|FBAV|Instagram|; wv\)/i.test(ua)){

      return `
        Rouvrez cette page dans
        <b>${ios ? 'Safari' : 'Chrome'}</b>.
      `

    }


    // iPhone et iPad

    if(ios){

      return `
        Touchez <b>Partager</b>,
        puis <b>Sur l’écran d’accueil</b>.<br><br>

        Confirmez avec <b>Ajouter</b>.
      `

    }


    // Android

    if(/Android/.test(ua)){

      return `
        Dans le menu du navigateur,
        choisissez <b>Installer</b>
        ou <b>Ajouter à l’écran d’accueil</b>.
      `

    }


    // Firefox sur Mac

    if(/Firefox/.test(ua) && mac){

      return `
        Pour installer Le Carnet,
        rouvrez cette page dans
        <b>Safari</b> ou <b>Chrome</b>.
      `

    }


    // Firefox sur Windows

    if(/Firefox/.test(ua) && /Windows/.test(ua)){

      return `
        Utilisez le bouton d’application web
        à droite de la barre d’adresse.<br><br>

        S’il est absent, rouvrez le jeu
        dans Edge ou Chrome.
      `

    }


    // Microsoft Edge

    if(/Edg\//.test(ua)){

      return `
        Dans le menu d’Edge, choisissez
        <b>Applications</b>, puis
        <b>Installer ce site en tant qu’application</b>.
      `

    }


    // Safari sur Mac

    if(
      mac &&
      /Version\/.*Safari\//.test(ua) &&
      !/Chrome/.test(ua)
    ){

      return `
        Choisissez <b>Partager</b>,
        puis <b>Ajouter au Dock</b>.<br><br>

        Confirmez avec <b>Ajouter</b>.
      `

    }


    // Brave, Chrome et autres navigateurs
    // lorsque l'installation native est indisponible

    return `
      L’installation directe n’est pas
      disponible pour le moment.<br><br>

      Cherchez <b>Installer</b> dans la barre
      d’adresse ou le menu du navigateur.
    `

  }


  // ─────────────────────────────
  // Clic sur Installer
  // ─────────────────────────────

  async function installer(){

    try{

      // Première méthode : invitation native

      if(invitation){

        const demande = invitation

        invitation = null

        await demande.prompt()

        return

      }


      // Deuxième méthode : API d'installation directe

      if(typeof navigator.install === 'function'){

        await navigator.install()

        return

      }

    }
    catch(e){

      // Respecter une annulation

      if(e.name === 'AbortError') return

      console.warn(e)

    }


    // Dernier recours : instructions manuelles

    dialog(
      'Installer Le Carnet',
      '<p>' + aide() + '</p>',
      [
        ['Fermer', () => {}]
      ]
    )

  }


  // ─────────────────────────────
  // Mode hors connexion
  // ─────────────────────────────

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
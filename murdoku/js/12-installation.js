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

  function aide(){

    const ua = navigator.userAgent

    const mac = /Macintosh/.test(ua)

    const ios =
      /iPhone|iPad|iPod/.test(ua) ||
      (
        navigator.platform === 'MacIntel' &&
        navigator.maxTouchPoints > 1
      )

    const chrome = `
      <b>Google Chrome</b><br><br>
      1. Ouvrez le menu ⋮ en haut à droite.<br><br>
      2. Choisissez « Caster, enregistrer et partager ».<br><br>
      3. Cliquez sur « Installer la page en tant qu’appli ».<br><br>
      4. Confirmez l’installation.
    `

    const safari = `
      <b>Safari</b><br><br>
      1. Cliquez sur « Partager ».<br><br>
      2. Choisissez « Ajouter au Dock ».<br><br>
      3. Confirmez avec « Ajouter ».<br><br>
      Disponible à partir de macOS Sonoma 14.
    `


    // Navigateurs intégrés

    if(/FBAN|FBAV|Instagram|; wv\)/i.test(ua)){

      return `
        Ouvrez ce lien dans
        <b>${ios ? 'Safari' : 'Chrome'}</b>.<br><br>

        Ouvrez ensuite les options du jeu
        et choisissez « Installer le jeu ».
      `

    }


    // iPhone et iPad

    if(ios){

      const partage = /CriOS/.test(ua)
        ? 'Touchez « Partager » à droite de la barre d’adresse.'
        : 'Touchez « Partager », parfois dans le menu …'

      return `
        <b>Sur votre iPhone ou iPad</b><br><br>

        1. ${partage}<br><br>

        2. Choisissez « Sur l’écran d’accueil ».<br><br>

        3. Activez « Ouvrir comme app web »
        si cette option est proposée.<br><br>

        4. Touchez « Ajouter ».<br><br>

        Si l’option manque, ouvrez le jeu dans Safari
        et vérifiez « Modifier les actions »
        en bas du menu de partage.
      `

    }


    // Android

    if(/Android/.test(ua)){

      if(/Firefox/.test(ua)){

        return `
          <b>Firefox sur Android</b><br><br>

          1. Ouvrez le menu ⋮.<br><br>

          2. Choisissez « Installer »
          ou « Ajouter à l’écran d’accueil ».<br><br>

          3. Confirmez.
        `

      }

      if(/SamsungBrowser/.test(ua)){

        return `
          <b>Samsung Internet</b><br><br>

          1. Ouvrez le menu ☰.<br><br>

          2. Choisissez « Ajouter la page à ».<br><br>

          3. Sélectionnez « Écran d’accueil ».
        `

      }

      if(/EdgA/.test(ua)){

        return `
          <b>Microsoft Edge sur Android</b><br><br>

          Ouvrez le menu et choisissez
          « Ajouter au téléphone »
          ou « Ajouter à l’écran d’accueil ».
        `

      }

      return `
        <b>Chrome sur Android</b><br><br>

        1. Ouvrez le menu ⋮.<br><br>

        2. Choisissez « Ajouter à l’écran d’accueil ».<br><br>

        3. Sélectionnez « Installer ».<br><br>

        4. Confirmez.
      `

    }


    // Firefox sur ordinateur

    if(/Firefox/.test(ua)){

      if(mac){

        return `
          <b>Firefox sur Mac</b><br><br>

          Firefox permet de jouer directement ici,
          mais ne propose pas l’installation
          dans le Dock.<br><br>

          Copiez l’adresse du jeu et ouvrez-la
          dans Safari ou Chrome.<br><br>

          ${safari}<br><br>

          ${chrome}<br><br>

          Vos sauvegardes Firefox restent
          dans Firefox.
        `

      }

      if(/Windows/.test(ua)){

        return `
          <b>Firefox sur Windows</b><br><br>

          Cliquez sur le bouton d’application web
          à droite de la barre d’adresse.<br><br>

          Si ce bouton est absent, ouvrez
          le jeu dans Chrome ou Edge.
        `

      }

      return `
        Ouvrez le jeu dans Chrome.<br><br>
        ${chrome}
      `

    }


    // Microsoft Edge

    if(/Edg\//.test(ua)){

      return `
        <b>Microsoft Edge</b><br><br>

        1. Ouvrez le menu …<br><br>

        2. Cherchez « Applications »,
        éventuellement dans « Plus d’outils ».<br><br>

        3. Choisissez « Installer ce site
        en tant qu’application ».<br><br>

        4. Confirmez.
      `

    }


    // Opera et Vivaldi

    if(/OPR|Vivaldi/.test(ua)){

      return `
        Cherchez « Installer » dans le menu
        du navigateur.<br><br>

        Si cette option est absente,
        ouvrez le jeu dans Chrome ou Edge.
      `

    }


    // Chrome sur ordinateur

    if(/Chrome/.test(ua)) return chrome


    // Safari sur Mac

    if(mac && /Safari/.test(ua)) return safari


    // Autres navigateurs

    return `
      Ouvrez le jeu dans Chrome ou Edge.<br><br>
      ${chrome}
    `

  }


  // ─────────────────────────────
  // Clic sur Installer
  // ─────────────────────────────

  async function installer(){

    if(invitation){

      const demande = invitation

      invitation = null

      try{

        await demande.prompt()

        return

      }
      catch(e){

        console.warn(e)

      }

    }

    dialog(
      'Installer Le Carnet',
      '<p>' + aide() + '</p>',
      [['J’ai compris', () => {}]]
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
const installationCarnet = (() => {

  let invitation = null
  let installe = false

  let etatHorsConnexion = 'Préparation du jeu hors connexion…'

  function modifierEtat(texte){
    etatHorsConnexion = texte
  
    const element = document.getElementById('etatInstallation')
  
    if(element) element.textContent = texte
  }
  
  function sousTitre(){
    return etatHorsConnexion
  }

  const autonome = matchMedia(
    '(display-mode: standalone), ' +
    '(display-mode: fullscreen), ' +
    '(display-mode: minimal-ui)'
  )

  // Mémoriser la possibilité d'installation native

  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault()
    invitation = e
  })

  // Installation terminée

  window.addEventListener('appinstalled', () => {
    installe = true
    invitation = null
  })

  // Vérifier si le bouton doit être visible

  function visible(){
    return !installe &&
           !autonome.matches &&
           !navigator.standalone
  }

  // Instructions adaptées au navigateur

  function instructions(){

    const ua = navigator.userAgent

    const ios =
      /iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' &&
       navigator.maxTouchPoints > 1)

    // Fichier local ou connexion non sécurisée

    if(!window.isSecureContext ||
       location.protocol === 'file:'){
      return `
        Ouvrez le jeu sur son site en HTTPS
        pour pouvoir l’installer.
      `
    }

    // Navigateurs intégrés à certaines applications

    if(/FBAN|FBAV|Instagram|; wv\)/i.test(ua)){
      return `
        Ouvrez ce lien dans
        <b>${ios ? 'Safari' : 'Chrome'}</b>,
        puis choisissez à nouveau
        « Installer le jeu ».
      `
    }

    // iPhone et iPad

    if(ios){
      return `
        1. Touchez <b>Partager</b>,
        parfois dans le menu …<br><br>

        2. Sélectionnez
        <b>Sur l’écran d’accueil</b>.<br><br>

        3. Activez <b>Ouvrir comme app web</b>
        si cette option est proposée.<br><br>

        4. Touchez <b>Ajouter</b>.<br><br>

        Si l’option manque, ouvrez le site
        dans Safari et vérifiez
        « Modifier les actions »
        en bas du menu de partage.
      `
    }

    // Android

    if(/Android/.test(ua)){

      if(/SamsungBrowser/.test(ua)){
        return `
          Ouvrez le menu ☰.<br><br>

          Choisissez <b>Ajouter la page à</b>,
          puis <b>Écran d’accueil</b>.
        `
      }

      if(/Firefox/.test(ua)){
        return `
          Ouvrez le menu ⋮.<br><br>

          Choisissez <b>Installer</b>
          ou <b>Ajouter à l’écran d’accueil</b>,
          puis confirmez.
        `
      }

      return `
        Ouvrez le menu ⋮ du navigateur.<br><br>

        Choisissez <b>Ajouter à l’écran d’accueil</b>
        ou <b>Installer l’application</b>.<br><br>

        Confirmez l’installation.<br><br>

        Si nécessaire, ouvrez le site dans Chrome.
      `
    }

    // Microsoft Edge

    if(/Edg\//.test(ua)){
      return `
        Ouvrez le menu …<br><br>

        Cherchez <b>Applications</b>,
        puis <b>Installer ce site
        en tant qu’application</b>.
      `
    }

    // Opera ou Vivaldi

    if(/OPR|Vivaldi/.test(ua)){
      return `
        Cherchez « Installer » dans le menu
        du navigateur.<br><br>

        Si cette option manque, ouvrez
        le jeu dans Chrome ou Edge.
      `
    }

    // Chrome sur ordinateur

    if(/Chrome/.test(ua)){
      return `
        Cherchez l’option d’installation
        dans la barre d’adresse.<br><br>

        Vous pouvez également ouvrir le menu ⋮,
        puis <b>Caster, enregistrer et partager</b>,
        puis <b>Installer la page
        en tant qu’application</b>.
      `
    }

    // Safari sur Mac

    if(/Macintosh/.test(ua) && /Safari/.test(ua)){
      return `
        Dans Safari, ouvrez <b>Fichier</b>,
        puis <b>Ajouter au Dock</b>.<br><br>

        Confirmez avec <b>Ajouter</b>.<br><br>

        Si cette option manque,
        essayez Chrome ou Edge.
      `
    }

    // Autres navigateurs

    return `
      Cherchez « Installer » dans la barre
      d’adresse ou le menu du navigateur.<br><br>

      Si cette option manque, ouvrez
      le jeu dans Chrome ou Edge.
    `
  }

  // Installation du jeu

  async function installer(){

    if(invitation){

      const demande = invitation
      invitation = null

      try{
        await demande.prompt()
        return
      }
      catch(e){
        console.warn('Installation manuelle', e)
      }
    }

    // Réutilisation de la fenêtre existante du jeu

    dialog(
      'Installer Le Carnet',
      '<p>' + instructions() + '</p>',
      [['J’ai compris', () => {}]]
    )
  }

  // Préparation du jeu hors connexion

  // Préparation du jeu hors connexion

if(
   'serviceWorker' in navigator &&
   location.protocol !== 'file:' &&
   window.isSecureContext
 ){
 
   navigator.serviceWorker.register('./sw.js', {
     updateViaCache: 'none'
   })
 
   .then(reg => {
 
     function surveiller(worker){
 
       if(!worker) return
 
       worker.addEventListener('statechange', () => {
 
         if(worker.state === 'redundant' && !reg.active){
 
           modifierEtat(
             'Mode hors connexion indisponible'
           )
 
         }
 
       })
     }
 
     surveiller(reg.installing)
 
     reg.addEventListener('updatefound', () => {
       surveiller(reg.installing)
     })
 
     return navigator.serviceWorker.ready
 
   })
 
   .then(() => {
 
     modifierEtat(
       'Gratuit · Jouable hors connexion'
     )
 
   })
 
   .catch(e => {
 
     modifierEtat(
       'Mode hors connexion indisponible'
     )
 
     console.warn(e)
 
   })
 
 }else{
 
   modifierEtat(
     'Mode hors connexion indisponible'
   )
 
 }

  return {visible, installer, sousTitre}

})()
// À chaque publication, changer uniquement le numéro ci-dessous.
// Utiliser un numéro inédit, puis publier ce fichier en dernier.
globalThis.CARNET_BUILD = '1.4.3.0'

// Ordre de chargement commun au site et à l’application hors connexion.
// Le second élément éventuel est l’identifiant HTML de la ressource.
globalThis.CARNET_RESSOURCES = {
  css: [
    ['css/01-base.css'],
    ['css/02-plan-et-interrogatoire.css'],
    ['css/03-dossier-lumiere-et-affichage.css'],
    ['css/04-vue-centree.css', 'carnet-vue-css'],
    ['css/05-menu-et-curseur.css', 'carnet-menu-css'],
    ['css/06-fiches-enqueteur.css', 'carnet-fiches-css'],
    ['css/07-gsm.css', 'carnet-gsm-css'],
    ['css/08-exterieurs.css', 'carnet-plein-air-css'],
    ['css/09-belvedere.css'],
    ['css/10-reglages.css'],
    ['css/11-sols.css'],
    ['css/12-mobilier.css'],
  ],
  js: [
    ['js/01-fiches-enqueteur.js', 'carnet-fiches-js'],
    ['js/02-gsm.js', 'carnet-gsm-js'],
    ['js/03-exterieurs.js', 'carnet-plein-air'],
    ['js/03-belvedere.js'],
    ['js/personnages.js'],
    ['js/album.js'],
    ['js/objets.js'],
    ['js/04-moteur.js'],
    ['js/preparation.js'],
    ['js/05-recits.js'],
    ['js/secours.js'],
    ['js/06-plan.js'],
    ['js/sols.js'],
    ['js/07-gestes.js'],
    ['js/12-installation.js'],
    ['js/reglages.js'],
    ['js/08-jeu.js'],
    ['js/09-vue-centree.js', 'carnet-vue-js'],
    ['js/10-menu.js', 'carnet-menu-js'],
    ['js/11-bruits.js', 'carnet-bruits'],
  ],
}

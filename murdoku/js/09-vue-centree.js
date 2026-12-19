
/* Le mode d’affichage appartient à la page, indépendamment de l’outil choisi. */
;(() => {
  const page = document.documentElement
  const petit = matchMedia('(max-width:1024px), (max-height:575px)')
  const options = document.getElementById('settings')
  const regles = document.getElementById('help')
  const relire = document.getElementById('replay')
  const adresse = relire.parentElement
  const bouton = document.createElement('button')
  bouton.type = 'button'
  bouton.id = 'vueJeu'
  bouton.setAttribute('aria-label','Vue centrée sur le jeu')
  bouton.setAttribute('aria-controls','game')
  bouton.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2"/>
      <path d="M12 4v16M12 10h10"/>
    </svg>`
  options.before(bouton)

  const cle = () => 'carnet.vue.' + (petit.matches ? 'petit' : 'grand')
  const session = new Map()
  function afficher(jeu) {
    page.classList.toggle('vue-jeu', jeu)
    bouton.setAttribute('aria-pressed',String(jeu))
    bouton.title = jeu ? 'Revenir à la vue classique' : 'Centrer sur le jeu'
    if (jeu) regles.before(relire)
    else adresse.append(relire)
    document.dispatchEvent(new Event('carnet-vue'))
  }

  function reprendre() {
    let choix = session.get(cle())
    if (!choix) {
      try { choix = localStorage.getItem(cle()) } catch {}
    }
    afficher(choix ? choix === 'jeu' : petit.matches)
  }

  bouton.addEventListener('click', () => {
    const jeu = !page.classList.contains('vue-jeu')
    const choix = jeu ? 'jeu' : 'classique'
    session.set(cle(),choix)
    try { localStorage.setItem(cle(),choix) } catch {}
    afficher(jeu)
  })

  for (const outil of document.querySelectorAll('.tools button[aria-label]')) {
    if (!outil.title) outil.title = outil.getAttribute('aria-label')
  }
  petit.addEventListener('change', reprendre)
  reprendre()
})()

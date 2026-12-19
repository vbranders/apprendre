
/* La barre est au-dessus de la zone de jeu, comme à l’arrivée sur les lieux. */
;(() => {
  const jeu = document.getElementById('game')
  const barre = document.querySelector('header nav')
  let attente = 0

  function cadrer() {
    cancelAnimationFrame(attente)
    if (jeu.hidden) return
    attente = requestAnimationFrame(() => {
      if (jeu.hidden) return
      if (document.documentElement.classList.contains('vue-jeu')) {
        jeu.scrollIntoView({block:'start', behavior:'instant'})
        if (barre.contains(document.activeElement)) {
          jeu.tabIndex = -1
          jeu.focus({preventScroll:true})
        }
      } else {
        window.scrollTo({top:0, behavior:'instant'})
      }
    })
  }

  // Les placements et les onglets ne changent pas l’attribut hidden du jeu.
  new MutationObserver(cadrer).observe(jeu, {
    attributes:true, attributeFilter:['hidden']
  })
  document.addEventListener('carnet-vue', cadrer)
  window.addEventListener('pageshow', cadrer)
  barre.addEventListener('focusin', e => {
    if (e.target.matches(':focus-visible') && barre.getBoundingClientRect().top < 0)
      window.scrollTo({top:0, behavior:'instant'})
  })
  cadrer()
})()

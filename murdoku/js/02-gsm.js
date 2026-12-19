
document.addEventListener('DOMContentLoaded',()=>{
  const jeu=document.getElementById('game')
  const guide=jeu?.querySelector('.left .guide')
  const pied=jeu?.querySelector('aside footer')
  const onglets=jeu?.querySelector('aside .tabs')
  const volet=document.getElementById('paperScroll')
  if(!guide || !pied || !onglets || !volet)return
  const telephone=matchMedia('(max-width:699px), (max-width:1024px) and (max-height:575px) and (orientation:landscape)')
  const origine=document.createComment('Emplacement de la légende')
  guide.before(origine)
  function disposer(){
    const actif=telephone.matches && document.documentElement.classList.contains('vue-jeu')
    if(actif===jeu.hasAttribute('data-gsm'))return
    jeu.toggleAttribute('data-gsm',actif)
    // Déplacer les boutons existants conserve les actions et l’ordre de tabulation.
    if(actif){
      volet.after(onglets)
      pied.prepend(guide)
    }else{
      volet.before(onglets)
      origine.after(guide)
    }
  }
  // Après rotation, la barre du menu peut avoir changé de hauteur.
  const paysage=matchMedia('(orientation:landscape) and (min-width:540px)')
  paysage.addEventListener('change',()=>{
    if(jeu.hidden || !jeu.hasAttribute('data-gsm') || window.scrollY<2)return
    if(document.activeElement===document.getElementById('notes'))return
    requestAnimationFrame(()=>{
      if(!jeu.hidden && jeu.hasAttribute('data-gsm'))
        jeu.scrollIntoView({block:'start',behavior:'instant'})
    })
  })
  telephone.addEventListener('change',disposer)
  document.addEventListener('carnet-vue',disposer)
  disposer()
},{once:true})

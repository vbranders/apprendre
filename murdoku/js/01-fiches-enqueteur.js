
document.addEventListener(globalThis.CARNET_RESSOURCES ? 'carnet:pret' : 'DOMContentLoaded',()=>{
  const mini=80 // Taille minimale en pourcentage
  const liste=document.getElementById('people')
  const volet=document.getElementById('paperScroll')
  const panneau=document.getElementById('clues')
  const jeu=document.getElementById('game')
  if(!liste || !volet || !panneau || !jeu || typeof mention!=='function')return

  let ouvert=false, signature='', cadre=0, focusDemi=null
  const modele=document.createElement('template')

  function portraits(){
    for(const ligne of liste.querySelectorAll('.person')){
      const texte=ligne.querySelector(':scope > button[data-who]')
      const image=texte?.querySelector('img')
      if(!image || ligne.querySelector('.halves'))continue
      const i=Number(texte.dataset.who)
      // Réutiliser exactement les deux boutons Placer et Brouillon de la lettre.
      modele.innerHTML=mention(i)
      const double=modele.content.querySelector('.halves')
      if(!double)continue
      for(const moitie of double.querySelectorAll('button')){
        moitie.id='fiche-'+i+'-'+moitie.dataset.kind
      }
      image.remove()
      texte.before(double)
    }
    const aide=document.getElementById('task')
    if(aide)aide.textContent='Cliquez ou faites glisser le portrait. Moitié gauche en couleur pour placer, moitié droite en gris pour essayer. Le prénom conserve l’outil choisi.'
    liste.classList.add('fiches')
    if(focusDemi && document.activeElement===document.body && !panneau.hidden){
      document.getElementById(focusDemi)?.focus({preventScroll:true})
    }
    focusDemi=null
  }

  function ajuster(){
    if(panneau.hidden || jeu.hidden || !liste.childElementCount){
      ouvert=false
      return
    }
    const hauteur=volet.clientHeight
    if(!hauteur || !liste.clientWidth)return
    if(!['auto','scroll'].includes(getComputedStyle(volet).overflowY)){
      liste.style.removeProperty('--espace')
      liste.style.removeProperty('--taille')
      liste.style.removeProperty('--air')
      liste.classList.remove('court')
      signature=''
      ouvert=false
      return
    }
    const ouvrir=!ouvert
    ouvert=true
    const cle=[hauteur,liste.clientWidth,innerHeight,innerWidth,
      getComputedStyle(document.documentElement).fontSize,liste.textContent].join('|')
    if(cle===signature && !ouvrir)return
    signature=cle
    const ancien=volet.scrollTop
    const haut=()=>liste.getBoundingClientRect().top-volet.getBoundingClientRect().top
      -volet.clientTop+volet.scrollTop
    const premiereVisible=ancien>=haut()-2
    liste.style.setProperty('--espace',hauteur+'px')
    liste.classList.remove('court')
    const airMax=innerHeight<=575?4:7
    function tient(taille,air){
      liste.style.setProperty('--taille',taille/100)
      liste.style.setProperty('--air',air+'px')
      return liste.getBoundingClientRect().height<=hauteur+.1
    }
    // Chercher la plus grande valeur qui tient, sans tronquer aucun indice.
    function maximum(bas,haut,essai){
      while(bas<haut){
        const m=Math.ceil((bas+haut)/2)
        if(essai(m))bas=m
        else haut=m-1
      }
      essai(bas)
    }
    if(!tient(100,airMax)){
      if(tient(100,1)){
        maximum(1,airMax,n=>tient(100,n))
      }else{
        // La disposition sur une ligne est réservée aux très petites hauteurs.
        if(!tient(mini,1))liste.classList.add('court')
        maximum(mini,100,n=>tient(n,1))
      }
    }
    // L’aide reste au-dessus de la première fiche, accessible en remontant.
    // Un nouveau dessin du plan conserve la position de lecture.
    const debut=haut()
    const toutVisible=liste.getBoundingClientRect().height<=hauteur+.1
    volet.scrollTop=ouvrir || (toutVisible && premiereVisible) ? debut : ancien
  }

  // Accrocher uniquement entre l'aide et la première fiche, une fois le geste fini.
  function accrocherAide(){
    if(!ouvert || jeu.hidden || panneau.hidden || !liste.childElementCount)return
    const y=volet.scrollTop
    const debut=Math.min(volet.scrollHeight-volet.clientHeight,
      y+liste.getBoundingClientRect().top-volet.getBoundingClientRect().top-volet.clientTop)
    // Tolérer les arrondis au pixel près. Toute la liste en dessous reste libre.
    if(y<=1 || y>=debut-1)return
    volet.scrollTo({
      top:y<debut/2 ? 0 : debut,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
    })
  }

  if('onscrollend' in volet){
    volet.addEventListener('scrollend',accrocherAide)
  }else{
    // Repli tactile pour les navigateurs sans scrollend.
    let doigt=false, attente=false, minuterie
    function attendreFin(){
      clearTimeout(minuterie)
      if(!doigt && attente)minuterie=setTimeout(()=>{
        attente=false
        accrocherAide()
      },160)
    }
    volet.addEventListener('scroll',()=>{
      attente=true
      attendreFin()
    },{passive:true})
    function toucher(e){
      doigt=e.touches.length>0
      attendreFin()
    }
    for(const nom of ['touchstart','touchend','touchcancel']){
      volet.addEventListener(nom,toucher,{passive:true})
    }
  }

  function programmer(){
    if(cadre)return
    cadre=requestAnimationFrame(()=>{cadre=0;ajuster()})
  }
  liste.addEventListener('keydown',e=>{
    if(e.key==='Enter'||e.key===' '){
      focusDemi=e.target.closest('.halves button')?.id||null
    }
  })
  document.addEventListener('pointerdown',()=>{focusDemi=null},true)
  const rendu = new MutationObserver(()=>{
    if(!panneau.hidden && !jeu.hidden)portraits()
    ajuster()
  })
  rendu.observe(liste,{childList:true})
  rendu.observe(panneau,{attributes:true,attributeFilter:['hidden']})
  rendu.observe(jeu,{attributes:true,attributeFilter:['hidden']})
  new ResizeObserver(programmer).observe(volet)
  window.addEventListener('resize',programmer)
  document.addEventListener('carnet-vue',programmer)
  document.fonts?.ready.then(()=>{signature='';programmer()})
  if(!panneau.hidden && !jeu.hidden)portraits()
  ajuster()
},{once:true})

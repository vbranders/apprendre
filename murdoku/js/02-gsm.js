/* Trois positions en vue centrée. Le carnet garde son défilement propre. */
document.addEventListener(globalThis.CARNET_RESSOURCES ? 'carnet:pret' : 'DOMContentLoaded',()=>{
  const page=document.documentElement
  const jeu=document.getElementById('game')
  const guide=jeu.querySelector('.left .guide')
  const carnet=jeu.querySelector('aside')
  const onglets=carnet.querySelector('.tabs')
  const pied=carnet.querySelector('footer')
  const volet=document.getElementById('paperScroll')
  const verifier=document.getElementById('check')
  const telephone=matchMedia('(max-width:699px), (max-width:1024px) and (max-height:575px) and (orientation:landscape)')
  const paysage=matchMedia('(orientation:landscape)')
  const origine=document.createComment('Emplacement de la légende')
  guide.before(origine)
  const commandes=document.createElement('section')
  commandes.id='commandesJeu'
  commandes.setAttribute('aria-label','Carnet et outils de résolution')
  jeu.after(commandes)

  // L’application iOS installée peut dessiner le décor sous la barre d’état.
  page.toggleAttribute('data-app-ios',navigator.standalone===true)
  if(navigator.standalone===true){
    const menu=document.querySelector('body > header')
    // Changer seulement le fond derrière l’heure. Aucune modification
    // de hauteur pendant le défilement ni dans le carnet.
    new IntersectionObserver(entrees=>{
      const entree=entrees[entrees.length-1]
      page.toggleAttribute('data-menu-visible',entree.intersectionRatio>=.5)
    },{root:document.body,threshold:.5}).observe(menu)

    function mesurerBasIOS(){
      // Sur certains iPhone, WebKit retranche la barre d’état au bas
      // de la fenêtre. La hauteur du clavier ne doit pas servir de repère.
      const haut=parseFloat(getComputedStyle(page).getPropertyValue('--encoche-ios'))||0
      const manque=screen.height-page.clientHeight
      const horsVue=haut>0 && Math.abs(screen.width-page.clientWidth)<=2 &&
        Math.abs(manque-haut)<=2
      page.toggleAttribute('data-bas-hors-vue',horsVue)
    }
    new ResizeObserver(mesurerBasIOS).observe(document.body)
    window.addEventListener('pageshow',mesurerBasIOS)
    window.addEventListener('resize',mesurerBasIOS)
    mesurerBasIOS()
  }

  // Le choix de lecture appartient au joueur. Les notes ne le remplacent pas.
  data.lecture??=data.view==='clue'?'clue':'letter'
  for(const mode of ['letter','clue']){
    // draw() sauvegarde ensuite le choix avec le reste de la partie.
    document.getElementById(mode+'Tab').addEventListener('click',()=>{
      data.lecture=mode
    },true)
  }
  let affaire
  function reprendreLecture(){
    if(affaire===g)return
    affaire=g
    if(data.view===data.lecture)return
    data.view=data.lecture
    volet.scrollTop=0
    // Le récit précède le dessin du carnet pour une nouvelle enquête.
    // Mettre également à jour un dossier déjà ouvert (reprise, échange).
    if(!jeu.hidden)draw()
    else save()
  }
  new MutationObserver(reprendreLecture).observe(document.getElementById('storyTitle'),{childList:true})
  reprendreLecture()

  // L'original reste accessible dans les commandes, même avec un plan vide.
  // Le raccourci est superposé au carnet et déclenche la même vérification.
  const raccourci=verifier.cloneNode(true)
  raccourci.id='verifierCarnet'
  raccourci.type='button'
  raccourci.hidden=true
  raccourci.addEventListener('click',()=>verifier.click())
  carnet.append(raccourci)
  let enBas=false
  const centre=()=>page.classList.contains('vue-jeu')
  function validation(){
    const complet=Object.keys(p.board).length===g.map.n
    raccourci.hidden=!centre()||jeu.hidden||enBas||!complet
    raccourci.disabled=verifier.disabled
  }
  // Éviter d'afficher deux fois Vérifier quand on dévoile la dernière ligne.
  new IntersectionObserver(entrees=>{
    enBas=entrees[entrees.length-1].intersectionRatio>=.01
    validation()
  },{threshold:.01}).observe(verifier)
  const miseAJour=new MutationObserver(validation)
  miseAJour.observe(document.getElementById('grid'),{childList:true})
  miseAJour.observe(verifier,{attributes:true,attributeFilter:['disabled']})
  miseAJour.observe(jeu,{attributes:true,attributeFilter:['hidden']})

  function disposer(){
    const actif=centre()
    jeu.toggleAttribute('data-gsm',actif&&telephone.matches)
    if(actif){
      if(pied.parentElement!==commandes){
        pied.prepend(guide)
        commandes.append(onglets,pied)
      }
    }else if(pied.parentElement===commandes){
      origine.after(guide)
      volet.before(onglets)
      carnet.append(pied)
      enBas=false
    }
    validation()
  }
  // Si la navigation au clavier atteint une commande hors écran, dévoiler les deux rangées.
  commandes.addEventListener('focusin',e=>{
    if(e.target.matches(':focus-visible')&&commandes.getBoundingClientRect().bottom>innerHeight+1)
      commandes.scrollIntoView({block:'end',behavior:'instant'})
  })
  paysage.addEventListener('change',()=>{
    if(jeu.hidden||!centre()||document.activeElement===document.getElementById('notes'))return
    const bas=enBas
    requestAnimationFrame(()=>{
      if(jeu.hidden||!centre())return
      if(bas)commandes.scrollIntoView({block:'end',behavior:'instant'})
      else jeu.scrollIntoView({block:'start',behavior:'instant'})
    })
  })
  telephone.addEventListener('change',disposer)
  document.addEventListener('carnet-vue',disposer)
  disposer()
},{once:true})

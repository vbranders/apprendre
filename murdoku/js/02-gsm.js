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

  // Sur iPhone, la barre d'état peut n'accepter qu'une couleur.
  // Utiliser le bas de l'illustration déjà chargée, sans toucher au plan.
  if(navigator.standalone===true && CSS.supports('-webkit-background-clip','text')){
    const bord=document.createElement('div')
    bord.id='teinteIOS'
    bord.setAttribute('aria-hidden','true')
    document.body.append(bord)

    const photo=document.getElementById('front')
    function teinteDuLieu(){
      page.style.removeProperty('--bas-du-lieu')
      if(!photo.naturalWidth||!photo.naturalHeight)return
      try{
        // Échantillon du cadrage portrait centré, même au départ en paysage.
        const w=photo.naturalWidth,h=photo.naturalHeight
        const largeur=Math.min(w,h*Math.min(innerWidth,innerHeight)/Math.max(innerWidth,innerHeight))
        const toile=document.createElement('canvas')
        toile.width=16
        toile.height=2
        const c=toile.getContext('2d')
        c.drawImage(photo,(w-largeur)/2,h*.925,largeur,h*.05,0,0,16,2)
        const pixels=c.getImageData(0,0,16,2).data
        const somme=[0,0,0]
        for(let i=0;i<pixels.length;i+=4){
          for(let j=0;j<3;j++)somme[j]+=pixels[i+j]
        }
        const rgb=somme.map(v=>Math.round(v/32)).join(',')
        page.style.setProperty('--bas-du-lieu','rgb('+rgb+')')
      }catch{ /* Une image illisible laisse la teinte de secours du CSS. */ }
    }
    photo?.addEventListener('load',teinteDuLieu)
    photo?.addEventListener('error',()=>page.style.removeProperty('--bas-du-lieu'))
    if(photo?.complete)teinteDuLieu()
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

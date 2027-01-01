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
    if(!e.target.matches(':focus-visible'))return
    const limite=jeu.hasAttribute('data-gsm') ? document.body.getBoundingClientRect().bottom : innerHeight
    if(commandes.getBoundingClientRect().bottom>limite+1)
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
  // Couleur de la barre d’état : on recompose, sur un petit canvas, les fonds
  // et les voiles qui se trouvent tout en haut de l’écran pendant le jeu.
  if(navigator.standalone===true && document.getElementById('bandeEtat')){
    const images=new Map()
    const charger=url=>{
      if(!images.has(url)){
        const img=new Image()
        img.src=url
        images.set(url,img.decode().then(()=>img))
      }
      return images.get(url)
    }
    // Découpe une liste CSS sans couper dans les parenthèses.
    const liste=t=>t.split(/,(?![^()]*(?:\([^()]*\))*[^()]*\))/).map(x=>x.trim())
    const part=(v,total)=>v.endsWith('%')?parseFloat(v)/100*total:parseFloat(v)

    function degrade(ctx,css,b){
      const m=css.match(/^(linear|radial)-gradient\((.*)\)$/)
      if(!m)return
      const args=liste(m[2])
      let forme=''
      if(/^(to |at |circle|ellipse|closest|farthest|-?[\d.]+(deg|turn))/.test(args[0]))forme=args.shift()
      let g, longueur
      ctx.save()
      if(m[1]==='linear'){
        const angles={'to top':0,'to right':90,'to bottom':180,'to left':270}
        const a=(angles[forme]??(forme.endsWith('turn')?parseFloat(forme)*360:forme?parseFloat(forme):180))*Math.PI/180
        const x=Math.sin(a), y=-Math.cos(a)
        longueur=Math.abs(b.w*x)+Math.abs(b.h*y)
        const cx=b.x+b.w/2, cy=b.y+b.h/2, d=longueur/2
        g=ctx.createLinearGradient(cx-x*d,cy-y*d,cx+x*d,cy+y*d)
      }else{
        const [px='50%',py='50%']=forme.includes('at ')?forme.split('at ')[1].replace('center','50%').split(' '):[]
        const cx=b.x+part(px,b.w), cy=b.y+part(py,b.h)
        const rx=Math.max(cx-b.x,b.x+b.w-cx)*Math.SQRT2
        const ry=Math.max(cy-b.y,b.y+b.h-cy)*Math.SQRT2
        longueur=rx
        ctx.translate(cx,cy)
        ctx.scale(1,ry/rx)
        ctx.translate(-cx,-cy)
        g=ctx.createRadialGradient(cx,cy,0,cx,cy,rx)
        b={x:cx-rx*2,y:cy-rx*rx/ry*2,w:rx*4,h:rx*rx/ry*4}
      }
      const arrets=args.map(t=>{
        const p=t.match(/^(.*?)\s+(-?[\d.]+(?:%|px))$/)
        return p?[p[1],part(p[2],longueur)/longueur]:[t,null]
      })
      arrets.forEach((a,i)=>{
        const position=a[1]??i/Math.max(1,arrets.length-1)
        g.addColorStop(Math.min(1,Math.max(0,position)),a[0])
      })
      ctx.fillStyle=g
      ctx.fillRect(b.x,b.y,b.w,b.h)
      ctx.restore()
    }

    async function calculer(){
      const largeur=page.clientWidth
      const toile=document.createElement('canvas')
      toile.width=Math.ceil(largeur/4)
      toile.height=2
      const ctx=toile.getContext('2d',{willReadFrequently:true})
      ctx.scale(.25,.25)
      const couches=[]
      const main=jeu.parentElement
      for(const [el,pseudo] of [[page],[page,'::before'],[document.body],[document.body,'::before'],
        [main],[main,'::before'],[jeu],[jeu,'::before'],[jeu,'::after'],[main,'::after'],
        [document.body,'::after'],[page,'::after']]){
        const st=getComputedStyle(el,pseudo)
        if(pseudo && (st.content==='none'||st.display==='none'))continue
        const r=el.getBoundingClientRect()
        // Les éléments sont pris tels qu’en jeu : leur haut au bord de la vue.
        const b=pseudo
          ? {x:parseFloat(st.left)||0,y:parseFloat(st.top)||0,w:parseFloat(st.width)||largeur,h:parseFloat(st.height)||page.clientHeight}
          : {x:r.left,y:0,w:r.width,h:r.height}
        if(b.y>8||b.y+b.h<0)continue
        couches.push({st,b,z:el===page&&!pseudo?-Infinity:parseInt(st.zIndex)||0})
      }
      couches.sort((a,b)=>a.z===b.z?0:a.z-b.z)
      for(const {st,b} of couches){
        ctx.globalAlpha=parseFloat(st.opacity)
        ctx.globalCompositeOperation=st.mixBlendMode==='normal'?'source-over':st.mixBlendMode
        ctx.fillStyle='transparent'
        ctx.fillStyle=st.backgroundColor
        ctx.fillRect(b.x,b.y,b.w,b.h)
        const fonds=liste(st.backgroundImage)
        const tailles=liste(st.backgroundSize), positions=liste(st.backgroundPosition)
        for(let i=fonds.length-1;i>=0;i--){
          const url=fonds[i].match(/^url\("?(.*?)"?\)$/)?.[1]
          if(!url){ degrade(ctx,fonds[i],b); continue }
          const img=await charger(url)
          if(tailles[i%tailles.length]==='cover'){
            const e=Math.max(b.w/img.width,b.h/img.height)
            const [px,py='50%']=positions[i%positions.length].split(' ')
            ctx.drawImage(img,b.x+part(px,b.w-img.width*e),b.y+part(py,b.h-img.height*e),img.width*e,img.height*e)
          }else{
            ctx.fillStyle=ctx.createPattern(img,'repeat')
            ctx.fillRect(b.x,b.y,b.w,b.h)
          }
        }
      }
      const d=ctx.getImageData(0,0,toile.width,toile.height).data
      const somme=[0,0,0]
      for(let i=0;i<d.length;i+=4)for(let c=0;c<3;c++)somme[c]+=d[i+c]
      return 'rgb('+somme.map(v=>Math.round(v*4/d.length)).join(',')+')'
    }

    let demande=0
    async function teinter(){
      const tour=++demande
      let couleur=''
      if(page.classList.contains('vue-jeu') && !jeu.hidden){
        try{ couleur=await calculer() }
        catch(erreur){ console.warn('Teinte de la barre d’état',erreur) }
      }
      if(tour!==demande)return
      // Garder le même élément : la bande ne doit jamais quitter la page.
      // Vide, le style rend la main à la valeur du CSS.
      document.getElementById('bandeEtat').style.backgroundColor=couleur
    }
    const planifier=()=>requestAnimationFrame(teinter)
    new MutationObserver(planifier).observe(jeu,{attributes:true,attributeFilter:['hidden','data-gsm']})
    new MutationObserver(planifier).observe(page,{attributes:true,attributeFilter:['class']})
    // L'image du lieu change avec l'enquête (--fond-lieu, posée par 08-jeu.js).
    let lieu=document.body.style.getPropertyValue('--fond-lieu')
    new MutationObserver(()=>{
      const suivant=document.body.style.getPropertyValue('--fond-lieu')
      if(suivant===lieu)return
      lieu=suivant
      planifier()
    }).observe(document.body,{attributes:true,attributeFilter:['style']})
    window.addEventListener('resize',planifier)
    window.addEventListener('pageshow',planifier)
    planifier()
  }
  disposer()
},{once:true})

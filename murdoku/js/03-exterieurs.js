
/* Le Carnet des mystères · Les extérieurs
   Le moteur a déjà choisi les cases, les contraintes et la distribution.
   Seul le lieu et son dessin interviennent ici. */
const PleinAir=(()=>{
  'use strict'
  const lieux={
    1:{type:'balcon',nom:'le balcon',chance:.45,remplace:3},
    3:{type:'jardin',nom:'le jardin',chance:.55,remplace:2},
    4:{type:'cour',nom:'la cour',chance:.40,remplace:2}
  }
  const autorise=new Set(['','chair','plant','table','rug','teaChest'])
  const cache=new WeakMap()
  // Un tirage séparé, sans avancer le générateur de l'enquête.
  function alea(g,salt){
    let h=(Number(g.seed)^Math.imul(g.place+17,0x85ebca6b)^Math.imul(salt+1,0x9e3779b1))>>>0
    h=Math.imul(h^(h>>>16),0x7feb352d)
    h=Math.imul(h^(h>>>15),0x846ca68b)
    return ((h^(h>>>16))>>>0)/4294967296
  }
  function voisin(x,d,n){
    const c=x%n
    return [x<n?-1:x-n,c===n-1?-1:x+1,x>=n*(n-1)?-1:x+n,c===0?-1:x-1][d]
  }
  function forme(map,m){
    const {n,rooms}=map, cases=[],rive=[],facade=[]
    let xmin=n,ymin=n,xmax=0,ymax=0
    for(let x=0;x<rooms.length;x++){
      if(rooms[x]!==m) continue
      cases.push(x)
      const u=x%n,v=Math.floor(x/n)
      xmin=Math.min(xmin,u); ymin=Math.min(ymin,v)
      xmax=Math.max(xmax,u); ymax=Math.max(ymax,v)
      for(let d=0;d<4;d++){
        const y=voisin(x,d,n)
        if(y<0) rive.push({x,d})
        else if(rooms[y]!==m) facade.push({x,d,y})
      }
    }
    return {cases,rive,facade,w:xmax-xmin+1,h:ymax-ymin+1}
  }
  function choisir(g){
    const l=lieux[g.place]
    if(!l || alea(g,113)>=l.chance) return null
    const {tiles,rooms}=g.map
    let best=-Infinity,choix=null
    for(const m of new Set(rooms)){
      const {cases,rive,facade,w,h}=forme(g.map,m)
      if(!facade.length || (l.type!=='cour' && !rive.length))continue
      if(cases.some(x=>!autorise.has(tiles[x]) ||
        (tiles[x]==='table'&&!g.map.table?.includes(x))))continue
      const ratio=Math.max(w,h)/Math.min(w,h)
      const compact=cases.length/(w*h)
      let s=compact+alea(g,m+220)*.36
      if(l.type==='balcon')s+=ratio*.75+rive.length*.06
      else s+=1/ratio
      if(l.type==='cour')s+=rive.length===0?2:facade.length*.07
      if(s>best){best=s;choix={m,type:l.type}}
    }
    return choix
  }
  const choixParPlan=new WeakMap()
  function exterieur(g){
    if(!choixParPlan.has(g))choixParPlan.set(g,choisir(g))
    return choixParPlan.get(g)
  }
  function noms(g,places){
    const old=places[g.place],a=exterieur(g)
    if(!a)return old
    const list=old.slice(), lieu=lieux[g.place]
    // Remplacer de préférence la terrasse ou le patio et conserver la chapelle.
    const dest=a.m+1,src=lieu.remplace+1
    list[src]=list[dest]
    list[dest]=lieu.nom
    return list
  }
  const situer=nom=>(['le balcon','la scène','la terrasse'].includes(nom)?'sur ':'dans ')
  function texte(g,s){
    if(!exterieur(g))return s
    // Ne jamais choisir le vocabulaire en fonction de la position de la personne.
    return s.replaceAll('commode à thé','desserte à thé')
      .replaceAll('en brosser le velours','en retirer une miette')
      .replaceAll('en examiner les coutures','y chercher ses lunettes')
      .replaceAll('en redresser la frange','en lisser un pli')
      .replaceAll('pour y planter un tuteur','pour en retirer une feuille sèche')
      .replaceAll('assassinée sous les verrières','assassinée avant la remise du prix')
      .replaceAll('assassiné sous les verrières','assassiné avant la remise du prix')
      .replaceAll('les chevaux de la cour sud','les chevaux des écuries au sud')
      .replaceAll('le jet d’eau du jardin sud','le jet d’eau des bassins au sud')
      .replaceAll('lors de la réception sous les verrières','au cours de la réception')
  }
  function recits(api){
    return {...api,
      story(g,...args){
        const r=api.story(g,...args)
        if(!exterieur(g))return r
        return {...r,paras:r.paras.map(p=>texte(g,p))}
      }
    }
  }
  function legende(g){
    if(!exterieur(g))return ''
    const l=lieux[g.place]
    return '<p><b>'+l.nom[0].toUpperCase()+l.nom.slice(1)+'</b> compte comme une pièce. Une fenêtre ne permet pas de compter deux cases comme voisines. Pour les indices, seules les plantes en pot comptent. Les fleurs au sol, les bordures et les lanternes sont décoratives.</p>'
  }
  const chaises=['osier','rayures','fer']
  const plantes={jardin:['hortensia','geranium','laurier','citron'],cour:['laurier','geranium','hortensia'],balcon:['citron','geranium','laurier']}
  const tapis=['jonc','tresse']
  function preparer(g){
    if(cache.has(g))return cache.get(g)
    const {m,type}=exterieur(g)
    const {n,tiles}=g.map
    const {cases,rive,facade}=forme(g.map,m)
    const motifs=[],bords=[],fenetres=[],lampes=[],vitrages=[]
    const verts=plantes[type]
    let plante=Math.floor(alea(g,420)*verts.length)
    const tapisId=alea(g,421)>.5?0:1
    const chaise={balcon:1,jardin:0,cour:2}[type]
    for(const x of cases){
      bords[x]=[]
      const t=tiles[x]
      if(t==='chair')motifs[x]=chaises[alea(g,430+x)<.72?chaise:(chaise+1)%3]
      if(t==='plant')motifs[x]=verts[plante++%verts.length]
      if(t==='teaChest')motifs[x]='service'
      if(t==='rug')motifs[x]=tapis[tapisId]
      if(t==='table')motifs[x]='table'
    }
    for(const part of rive)bords[part.x].push(part.d)
    // Les luminaires sont sur la façade. Ils ne dépendent jamais des portraits.
    const centre=(a,p=.105)=>[a.x%n+.5+[0,1,0,-1][a.d]*(.5-p),
      Math.floor(a.x/n)+.5+[-1,0,1,0][a.d]*(.5-p)]
    const dist=(a,b)=>{const u=centre(a),v=centre(b);return Math.hypot(u[0]-v[0],u[1]-v[1])}
    const libre=(a)=>!tiles[a.x]?1:tiles[a.x]==='rug' ? .45 : .06
    function choisirBord(liste,score){
      let best=-Infinity,res
      for(const a of liste){
        const s=score(a)+alea(g,800+a.x*4+a.d)*.42
        if(s>best){res=a;best=s}
      }
      return res
    }
    const lampe=choisirBord(facade,a=>libre(a)+(tiles[a.y]?1:0)+
      (a.d===0?0:.32)+cases.reduce((s,x)=>s+1/(1+Math.hypot(x%n-a.x%n,Math.floor(x/n)-Math.floor(a.x/n))),0)*.24)
    if(lampe)lampes.push(lampe)
    const disponibles=facade.filter(a=>a!==lampe && a.x!==lampe?.x)
    const vitre=choisirBord(disponibles,a=>(tiles[a.y]?0:3)+libre(a)*.5+(lampe?Math.min(2,dist(a,lampe))*.44:0))
    if(vitre)vitrages.push(vitre)
    if(cases.length>=10&&lampe){
      const autre=choisirBord(disponibles.filter(a=>a.x!==vitre?.x&&dist(a,lampe)>2.6),
        a=>libre(a)+dist(a,lampe)*.55)
      if(autre)lampes.push(autre)
    }
    if(vitre&&facade.length>=7){
      const f=choisirBord(disponibles.filter(a=>a.y!==vitre.y&&!tiles[a.y]&&dist(a,vitre)>2.3&&
        lampes.every(b=>b.x!==a.x)),a=>libre(a)+dist(a,vitre)*.2)
      if(f)vitrages.push(f)
    }
    for(const a of vitrages)fenetres[a.y]=(a.d+2)%4
    const sources=lampes.map(a=>[...centre(a),Math.min(2.6,Math.max(1.7,Math.sqrt(cases.length)*.73))])
    const plan={cases,facade,bords,fenetres,motifs,lampes,vitrages,sources}
    cache.set(g,plan)
    return plan
  }
  function bord(type,d,k,coinA,coinB){
    const col=type==='balcon'?'balustre':type==='cour'?'muret':'pierre'
    const decor=type==='jardin'&&k%3!==0?'haie':type==='cour'&&k%3===0?'lierre':type==='balcon'&&k%4===0?'fleurs':''
    const pilier=(coinA?'<i class="pa-pilier"></i>':'')+(coinB?'<i class="pa-pilier pa-fin"></i>':'')
    return '<span class="pa-axe" style="--pa-a:'+d*90+'deg;--pa-decal:'+(k%93)+'%"><span class="pa-rive pa-'+col+'">'+pilier+
      (decor?'<i class="pa-'+decor+'"></i>':'')+'</span></span>'
  }
  function detail(type,k){
    if(k%3===0)return ''
    const verts=type==='jardin'
    const motif=verts?
      '<path fill="#d5aa45" d="M17 25Q15 16 24 12Q26 20 17 25M27 27Q25 23 32 22Q31 26 27 27"/><path d="M16 28L21 18M25 29l4-4" stroke="#52532b" fill="none"/>':
      type==='balcon'?'<g fill="#b14e48"><ellipse cx="22" cy="21" rx="1.7" ry="3"/><ellipse cx="28" cy="28" rx="2.4" ry="1.45"/><ellipse cx="16" cy="24" rx="1.3" ry="2"/></g>':
      '<path d="M12 30l9-10-1-6 7-5m-6 11 5 1 4-2" stroke="#302716" stroke-width=".92" fill="none"/><g fill="#50572d"><circle cx="18" cy="25" r="1.6"/><circle cx="21" cy="22" r="1.3"/><circle cx="23" cy="20" r="1.1"/></g>'
    return '<svg class="pa-usure" viewBox="0 0 100 100" aria-hidden="true" style="transform:rotate('+90*(k%4)+'deg)">'+motif+'</svg>'
  }
  function bandeau(cls,d){
    return '<span class="pa-axe" style="--pa-a:'+d*90+'deg"><span class="'+cls+'"></span></span>'
  }
  function lumieres(p,x,n){
    const col=x%n,row=Math.floor(x/n)
    return p.sources.map(([u,v,r])=>{
      const tx=((u-col)*100).toFixed(2),ty=((v-row)*100).toFixed(2),z=(100*r).toFixed(1)+'%'
      return 'radial-gradient(ellipse '+z+' '+z+' at '+tx+'% '+ty+'%,var(--pa-feu),var(--pa-reflet) 33%,transparent 100%)'
    }).join(',')||'linear-gradient(transparent,transparent)'
  }
  function icone(id){
    return '<span class="pa-image pa-img-'+id+'" aria-hidden="true"></span>'
  }
  function dehors(g,x,ancien){
    const {m,type}=exterieur(g),{rooms,n,tiles}=g.map,p=preparer(g)
    if(rooms[x]!==m){
      const angle=p.fenetres[x]
      if(angle===undefined)return ancien
      // Le vitrage passe sous les meubles et remplace le cadre du mur.
      const vitre='<span class="edge window pa-vitre" style="--turn:'+angle*90+'deg"></span>'
      const art=ancien.art.replace(/<span class="edge (?:painting|window)"[^>]*><\/span>/g,'')
      return {...ancien,art:art.replace(/(<span class="planks [^"]*"><\/span>)/,'$1'+vitre)}
    }
    const k=Math.floor(alea(g,x+632)*10000),t=tiles[x],id=p.motifs[x]
    const bords=p.bords[x],murs=p.facade.filter(a=>a.x===x)
    const ombre=murs.map(a=>'linear-gradient('+[180,270,0,90][a.d]+'deg,#21160791,#43250926 11%,transparent 26%)')
    const style=ancien.style+';--shade:'+(ombre.join(',')||'none')+';--pa-halos:'+lumieres(p,x,n)+';'
    let art='<span class="planks pa-sol pa-'+type+'"></span>'
    if(t==='rug'||t==='table'){
      // Le moteur dessine la bande en une seule fois depuis la première case.
      const strip=ancien.art.indexOf('<span class="strip"')
      if(strip!==-1)art+=ancien.art.slice(strip).replace('class="banquet"','class="banquet pa-table"')
        .replace(/class="runner textile[01]"/,'class="runner pa-img-'+id+'"')
    }else if(id){
      const direction=(murs[0]?.d??bords[0]??0)
      const angle=t==='plant'?k%360:direction*90+(t==='chair'?k%9-4:0)
      art+='<span class="object pa-mobilier" style="--turn:'+angle+'deg">'+icone(id)+'</span>'
    }else art+=detail(type,k)
    for(const d of bords){
      const a=d%2===0?x%n:Math.floor(x/n)
      const inverse=d>=2
      const g1=a===0||rooms[x-(d%2===0?1:n)]!==m
      const g2=a===n-1||rooms[x+(d%2===0?1:n)]!==m
      art+=bord(type,d,k+7*d,inverse?g2:g1,inverse?g1:g2)
    }
    for(const a of p.vitrages)if(a.x===x)art+=bandeau('pa-seuil',a.d)
    for(const a of p.lampes)if(a.x===x)art+=bandeau('pa-lanterne pa-'+type+'-lampe',a.d)
    return {style,art}
  }
  function plan(api){
    return {...api,
      cell(g,x,keys){
        const ancien=api.cell(g,x,keys)
        return exterieur(g)?dehors(g,x,ancien):ancien
      },
      sample(g,kind){
        const base=api.sample(g,kind)
        if(!exterieur(g))return base
        const {motifs,cases}=preparer(g),{tiles,rooms}=g.map
        const variants=[...new Set(cases.filter(x=>tiles[x]===kind).map(x=>motifs[x]).filter(Boolean))]
        if(!variants.length)return base
        if(kind==='table')return base.replace('class="banquet"','class="banquet pa-table"')
        const interieur=tiles.some((t,x)=>t===kind&&rooms[x]!==exterieur(g).m)
        return '<span class="pa-exemples">'+(interieur?base:'')+variants.map(icone).join('')+'</span>'
      }
    }
  }
  return {noms,situer,recits,texte,legende,plan}
})()

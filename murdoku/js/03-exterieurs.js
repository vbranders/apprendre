
/* Le Carnet des mystères · Les extérieurs
   Le moteur a déjà choisi les cases, les contraintes et la distribution.
   Seul le lieu et son dessin interviennent ici. */
const PleinAir=(()=>{
  'use strict'
  // Ces anciens taux servent uniquement à restituer les plans déjà sauvegardés.
  // Les nouveaux tirages dépendent de frequences dans 04-moteur.js.
  const lieux={
    1:{type:'balcon',nom:'le balcon',chance:.45,remplace:3},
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
    // Les nouveaux plans connaissent déjà leur extérieur, y compris son absence.
    if('exterieur' in g.map)return g.map.exterieur
    // Compatibilité avec les anciens dossiers de l'hôtel et du château.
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
    if(g.map.noms)return [places[g.place][0],...g.map.noms]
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
    return '<span class="pa-axe'+(d===0?' pa-sud':'')+'" style="--pa-a:'+d*90+'deg"><span class="'+cls+'"></span></span>'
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
  function ciel(g,grid){
    const choix=exterieur(g)
    CielOuvert.installer(g,grid,choix?preparer(g):null,choix)
  }
  return {ciel,noms,situer,recits,texte,legende,plan}
})()

/* Le Carnet des mystères · Le ciel à travers les arbres.
   Les calques sont dessinés une seule fois par plan. Le CSS se charge du fondu.
   Une case vaut 100 unités, même quand la fenêtre change de taille. */
const CielOuvert=(()=>{
  'use strict'
  const cache=new WeakMap()
  const bord=13
  const heures={
    day:     {ombre:'#c2d9cf',soleil:'#ffffbc',arbre:.40,rayon:.14,lampe:0},
    dawn:    {ombre:'#8499d7',soleil:'#ff8786',arbre:.27,rayon:.54,lampe:.04},
    evening: {ombre:'#915978',soleil:'#ff8419',arbre:.38,rayon:.59,lampe:.43},
    night:   {ombre:'#374f8b',soleil:'#65b8ff',arbre:.25,rayon:.36,lampe:1}
  }
  function contour(plan,n){
    // Le filet en or suit les côtés du bâtiment. Les ouvertures peuvent être disjointes.
    const points=[]
    for(let d=0;d<4;d++){
      const point=(k,r)=>{
        const u=(k*100/n)+'%',v=((n-k)*100/n)+'%'
        const a=r?'-26px':'0%',b=r?'calc(100% + 26px)':'100%'
        return [u+' '+a,b+' '+u,v+' '+b,a+' '+v][d]
      }
      const ouvert=k=>plan.bords[[k,k*n+n-1,n*n-1-k,(n-k-1)*n][d]]?.includes(d)
      for(let k=0;k<n;k++){
        if(k===0&&!ouvert(k)){
          const a='-26px',b='calc(100% + 26px)'
          points.push([a+' '+a,b+' '+a,b+' '+b,a+' '+b][d])
        }
        points.push(point(k,!ouvert(k)),point(k+1,!ouvert(k)))
      }
    }
    return 'polygon('+points.join(',')+')'
  }
  function dedans(p,n){
    // Le voile de l'aube à l'intérieur ne se cumule pas avec celui du ciel.
    const a=['0% 0%','100% 0%','100% 100%','0% 100%','0% 0%']
    for(const x of p.cases){
      const u=x%n,v=Math.floor(x/n)
      for(const [i,j] of [[0,0],[1,0],[1,1],[0,1],[0,0]])a.push((u+i)*100/n+'% '+(v+j)*100/n+'%')
      a.push('0% 0%')
    }
    return 'polygon(evenodd,'+a.join(',')+')'
  }
  function site(g,p,type){
    const {n}=g.map
    const cases=p.cases.map(x=>[100*(x%n),100*Math.floor(x/n)])
    const xs=cases.map(a=>a[0]),ys=cases.map(a=>a[1])
    const x=Math.min(...xs),y=Math.min(...ys)
    const w=100+Math.max(...xs)-x,h=100+Math.max(...ys)-y
    const rives=p.bords.flatMap((ds,x)=>ds.map(d=>({d,x})))
    return {n,x,y,w,h,cases,rives,type,p,g}
  }
  function toile(s,classe){
    const c=document.createElement('canvas'),{x,y,w,h,n}=s
    c.className='pa-toile '+classe
    c.setAttribute('aria-hidden','true')
    const definition=Math.min(1.44,720/(Math.max(w,h)+2*bord))
    c.width=Math.round((w+2*bord)*definition)
    c.height=Math.round((h+2*bord)*definition)
    c.style.cssText='left:'+(x-bord)/n+'%;top:'+(y-bord)/n+'%;width:'+(w+2*bord)/n+'%;height:'+(h+2*bord)/n+'%'
    const ctx=c.getContext('2d')
    ctx.scale(c.width/(w+2*bord),c.height/(h+2*bord))
    ctx.translate(bord-x,bord-y)
    return ctx
  }
  function orienter(c,s,{x,d}){
    c.translate(100*(x%s.n)+50,100*Math.floor(x/s.n)+50)
    c.rotate(d*Math.PI/2)
    c.translate(-50,-50)
  }
  function decoupe(c,s){
    c.beginPath()
    for(const [x,y] of s.cases)c.rect(x,y,100,100)
    for(const a of s.rives){
      const x=a.x%s.n*100,y=Math.floor(a.x/s.n)*100
      const largeur=s.type==='balcon'?6:8
      if(a.d===0)c.rect(x,y-largeur,100,largeur+1)
      if(a.d===1)c.rect(x+99,y,largeur+1,100)
      if(a.d===2)c.rect(x,y+99,100,largeur+1)
      if(a.d===3)c.rect(x-largeur,y,largeur+1,100)
    }
    c.clip()
  }
  function ellipse(c,x,y,rx,ry,r,couleur){
    c.fillStyle=couleur
    c.beginPath();c.ellipse(x,y,rx,ry,r,0,Math.PI*2);c.fill()
  }
  function halo(c,x,y,rx,ry,teintes){
    c.save();c.translate(x,y);c.scale(1,ry/rx)
    const gr=c.createRadialGradient(0,0,0,0,0,rx)
    for(const [t,col] of teintes)gr.addColorStop(t,col)
    c.fillStyle=gr;c.beginPath();c.arc(0,0,rx,0,2*Math.PI);c.fill()
    c.restore()
  }
  function feuille(c,x,y,r,angle,ton){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r)
    c.fillStyle=ton
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.3,-.48,.46,-.65,1,0)
    c.bezierCurveTo(.36,.54,-.22,.47,0,0);c.fill()
    c.restore()
  }
  function feuillage(s){
    const c=toile(s,'pa-feuillage')
    const jardin=s.type==='jardin', balcon=s.type==='balcon'
    const tons=['#203827','#42532b','#53662e','#677935','#809347','#9ca957','#b7b551']
    // Le lierre vient du dehors. Ses feuilles sont bien plus petites que les plantes en pot.
    function touffe(x,y,rayon,r,fleurs){
      ellipse(c,x,y+1,rayon*.99,rayon*.66,0,'#1b281dc7')
      for(let i=0;i<38;i++){
        const a=r()*Math.PI*2,l=Math.sqrt(r())*rayon
        const u=x+Math.cos(a)*l,v=y+Math.sin(a)*l*.67
        const taille=2+r()*3.8,angle=a+r()*1.8-1
        const k=Math.max(0,Math.min(6,Math.floor(r()*4.6+(y-v)*.25+1)))
        feuille(c,u+.35,v+1,taille,angle,'#14231fc4')
        feuille(c,u,v,taille,angle,tons[k])
        if(i>22)feuille(c,u,v,taille*.64,angle,'#dbe68d46')
      }
      if(fleurs)for(let k=0;k<3;k++){
        const u=x+(r()-.5)*8,v=y+(r()-.5)*6
        for(let i=0;i<5;i++){
          const a=i*Math.PI*.4
          ellipse(c,u+1.15*Math.cos(a),v+1.15*Math.sin(a),1.25,1,a,balcon?'#db7860':'#fff5ce')
        }
        ellipse(c,u,v,.89,.89,0,'#c88a25')
      }
    }
    for(const a of s.rives){
      const r=Enquete.rng(s.g.seed+a.x*1031+a.d*157+471)
      c.save();orienter(c,s,a)
      const x=23+r()*53
      const nb=jardin?9:balcon?3:5
      const etendue=jardin?85:balcon?23:46
      const debut=Math.max(7,Math.min(93-etendue,x-etendue/2))
      for(let j=0;j<nb;j++){
        const u=debut+etendue*j/(nb-1)
        touffe(u,2+Math.sin(j*.96)*4+r()*2,5+r()*4+(jardin?2:0),r,j===1||j===6)
      }
      // Vrille sans pot, couchée sur la première rangée de pierres.
      if(!balcon){
        c.beginPath();c.moveTo(x,4);c.quadraticCurveTo(x+4,18,x+23,21)
        c.strokeStyle='#555432';c.lineWidth=.85;c.stroke()
        for(let k=1;k<11;k++){
          const t=k/11
          feuille(c,x+t*(8+15*t),4+t*(28-11*t),7-3*t,k%2?-1.03:1.55,tons[1+Math.floor(r()*5)])
        }
      }
      c.restore()
    }
    // Une vigne le long du mur distingue aussi les cours sans bord libre.
    const recoins=s.p.facade.filter(a=>!s.g.map.tiles[a.x]||!s.rives.length)
    const visites=new Set()
    for(const a of recoins){
      if(visites.size>=2||visites.has(a.x))continue
      const r=Enquete.rng(s.g.seed+561+a.x*631)
      const voisin=s.p.facade.find(b=>b.x===a.x&&b.d!==a.d)
      const sens=voisin?(voisin.d===(a.d+1)%4?-1:1):(r()>.5?1:-1)
      c.save();orienter(c,s,a)
      if(sens<0){c.translate(100,0);c.scale(-1,1)}
      for(let j=0;j<4;j++)touffe(8+j*6,7+r()*2,6-j*.45,r,j===2)
      if(voisin)for(let j=1;j<5;j++)touffe(7+r()*2,8+j*5.7,6-j*.32,r,j===3)
      c.restore()
      visites.add(a.x)
    }
    return c.canvas
  }
  // Ramures projetées. Une silhouette continue pour toute la pièce, jamais un motif par case.
  function ramure(c,s,heure){
    const {w,h,x,y}=s,r=Enquete.rng(s.g.seed+3487)
    const inverse=heure==='evening'
    c.save()
    c.translate(x+(inverse?w:0),y+h)
    c.scale(inverse?-1:1,-1)
    c.fillStyle=c.strokeStyle='#142343'
    c.lineCap='round'
    const taille=Math.min(w,h,325)
    function branche(u,v,angle,longueur,epaisseur){
      const du=longueur*Math.cos(angle),dv=longueur*Math.sin(angle)
      const a=u+du,b=v+dv
      c.lineWidth=epaisseur
      c.beginPath();c.moveTo(u,v);c.quadraticCurveTo(u+du*.62+3,v+dv*.36,a,b);c.stroke()
      if(epaisseur>1.45){
        branche(a,b,angle-.48+r()*.24,longueur*(.62+r()*.21),epaisseur*.65)
        branche(a,b,angle+.23+r()*.43,longueur*(.66+r()*.16),epaisseur*.62)
      }else{
        for(let j=0;j<12;j++){
          const d=r()*Math.PI*2,l=r()*14
          feuille(c,a+Math.cos(d)*l,b+Math.sin(d)*l,4+r()*8,d,'#142343')
        }
      }
    }
    branche(-9,taille*.01,.8,taille*.22,5.1)
    branche(-6,taille*.51,1.15,taille*.15,3.8)
    branche(w*.92,h+4,4.14,taille*.16,3.6)
    branche(taille*.47,-15,.52,taille*.18,4.2)
    c.restore()
  }
  function lumiere(s,heure){
    // Aux Serres, la carte de lumière locale remplace entièrement la lune directionnelle.
    if(heure==='night'&&s.p.reverberes)return []
    const profil=heures[heure],{x,y,w,h,p}=s
    const ombre=toile(s,'pa-ombre pa-'+heure),clair=toile(s,'pa-clair pa-'+heure)
    const reserves=toile(s,'')
    const nuit=heure==='night',soir=heure==='evening',matin=heure==='dawn'
    const rect=[x-bord,y-bord,w+2*bord,h+2*bord]
    for(const c of [ombre,clair])decoupe(c,s)
    ombre.fillStyle=profil.ombre;ombre.fillRect(...rect)
    // Deux passages du soleil, de sens opposé. Une lumière plus rasante le soir.
    const axe=p.soleil?p.soleil(s.n,heure):soir?[x+w,y+h*.94,x,y+h*.06]:[x,y+h*.2,x+w,y+h*.83]
    const bande=nuit?[[0,.02],[.2,.09],[.32,.57],[.56,.32],[.75,.09],[1,.04]]:
      soir?[[0,.33],[.14,.86],[.33,.84],[.45,.64],[.49,.15],[.67,.09],[1,.03]]:
      matin&&p.arbres?[[0,.8],[.4,.51],[.72,.23],[1,.08]]:
      matin?[[0,.26],[.18,.71],[.38,.69],[.51,.34],[.74,0],[1,.04]]:
      [[0,.5],[.55,.97],[1,.57]]
    function pente(c,couleur,force,mode){
      const gr=c.createLinearGradient(...axe)
      for(const [t,z] of bande)gr.addColorStop(t,couleur+Math.round(255*force*z).toString(16).padStart(2,'0'))
      c.save();c.globalCompositeOperation=mode;c.fillStyle=gr;c.fillRect(...rect);c.restore()
    }
    pente(ombre,'#000000',nuit ? .31 : soir ? .84 : .74,'destination-out')
    if(matin&&p.arbres){
      pente(clair,'#ffb19a',.47,'source-over')
      const r=Enquete.rng(s.g.seed^45988)
      for(const [u,v] of s.cases){
        if(s.g.map.tiles[v/100*s.n+u/100]||p.genre(v/100*s.n+u/100)==='kiosque')continue
        if(r()<.34)halo(clair,u+50,v+60,108,49,[[0,'#c7e5ff29'],[1,'#bad9ff00']])
        for(let i=0;i<8;i++)ellipse(clair,u+r()*100,v+r()*100,r()+.25,.56,-.52,'#fffada8a')
      }
    }else pente(clair,profil.soleil,profil.rayon,'source-over')
    if(matin)halo(clair,x+w*(p.soleil ? .73 : .27),y+h*.17,w*.6,h*.64,[[0,'#ffe6a941'],[1,'#ffe8af00']])
    // Un reflet froid reste dans les coins à l'aube et sous la lune.
    if(matin)halo(clair,x+w*(p.soleil ? .16 : .84),y+h*.94,w*.87,h*.74,[[0,'#90c8ff6d'],[1,'#789cef00']])
    if(nuit){
      halo(clair,x+w*.17,y+h*.89,w*.65,h*.5,[[0,'#72bdfc2e'],[1,'#213d7e00']])
      halo(clair,x+w*.97,y+h*.48,w*.52,h*.5,[[0,'#92c4ff24'],[1,'#6392cc00']])
    }
    if(soir)halo(clair,p.soleil?x+w:x,y+h*.81,w*.63,h*.7,[[0,'#a595d42d'],[1,'#736fc900']])
    // Ombre portée de la façade. Elle tombe uniquement du côté de la cour.
    for(const a of p.facade){
      ombre.save();orienter(ombre,s,a)
      const taille=p.projeter?16:[soir?44:22,soir?40:19,matin?32:17,matin?43:25][a.d]
      const gr=ombre.createLinearGradient(0,0,0,taille)
      gr.addColorStop(0,'#12162c7e');gr.addColorStop(.71,'#13193836');gr.addColorStop(1,'#191a3200')
      ombre.fillStyle=gr;ombre.fillRect(0,0,100,taille)
      ombre.restore()
    }
    const arbre=reserves
    if(p.projeter)p.projeter(arbre,p,heure)
    else ramure(arbre,s,heure)
    if(p.arbres){
      // La canopée qui produit l'ombre reçoit elle-même la lumière.
      arbre.save();arbre.globalCompositeOperation='destination-out'
      for(const i of p.arbres)halo(arbre,(i%s.n+.5)*100,(Math.floor(i/s.n)+.5)*100,47,47,[[0,'#000'],[.7,'#000'],[1,'#0000']])
      for(const a of p.bois||[])if(a.image)halo(arbre,a.u,a.v,a.rayon,a.rayon,[[0,'#000'],[.7,'#000'],[1,'#0000']])
      arbre.restore()
    }
    for(const c of [ombre,clair]){
      c.save()
      c.filter='blur('+(matin?2:soir?1.3:1.55)+'px)'
      if(c===clair)c.globalCompositeOperation='destination-out'
      c.globalAlpha=c===clair ? .78 : profil.arbre
      c.drawImage(arbre.canvas,...rect);c.restore()
    }
    arbre.clearRect(...rect)
    // Une fenêtre allumée projette deux raies et l'ombre du montant.
    if(profil.lampe>0){
      for(const a of p.vitrages){
        clair.save();p.visible?.(clair,p,a,4);orienter(clair,s,a)
        clair.globalAlpha=profil.lampe
        halo(clair,50,5,64,96,[[0,'#ffb247ac'],[.47,'#ffa34144'],[1,'#ffc17700']])
        const gr=clair.createLinearGradient(0,4,0,84)
        gr.addColorStop(0,'#ffdd8dda');gr.addColorStop(.72,'#ffb55273');gr.addColorStop(1,'#ffbd6500')
        clair.fillStyle=gr;clair.filter='blur(1.35px)'
        for(const [u,v] of [[24,48],[52,76]]){
          const dx=k=>(k-50)*.5+13
          clair.beginPath();clair.moveTo(u,3);clair.lineTo(v,3)
          clair.lineTo(v+dx(v),84);clair.lineTo(u+dx(u),84);clair.closePath();clair.fill()
        }
        clair.restore()
      }
      for(const a of p.lampes){
        const v=a.d===0?23:12
        for(const c of [reserves,clair]){
          c.save();p.visible?.(c,p,a,v);orienter(c,s,a);c.globalAlpha=profil.lampe
          if(c===reserves){
            halo(c,50,v,92,115,[[0,'#000000ee'],[.52,'#00000052'],[1,'#00000000']])
          }else{
            halo(c,50,v,95,120,[[0,'#fff2abed'],[.21,'#ffb73c94'],[.53,'#fc762339'],[1,'#ff8e1e00']])
          }
          c.restore()
        }
      }
    }
    if((matin&&!p.arbres)||soir){
      // Liseré de lumière rasante et trouées dans la frondaison.
      const rayon=clair.createLinearGradient(...axe)
      for(const [t,col] of (matin?
        [[0,'#ffe89800'],[.14,'#ffc79412'],[.19,'#ffecb78f'],[.25,'#ffc5724d'],[.41,'#ffab7500']]:
        [[.22,'#ff950000'],[.31,'#ffb43838'],[.40,'#ffab3756'],[.45,'#ff960000']])){
        rayon.addColorStop(t,col)
      }
      clair.fillStyle=rayon;clair.fillRect(...rect)
    }
    // Réserver les détails du mobilier sans faire apparaître de pastille autour.
    const retirer=(c,masque,force)=>{
      c.save();c.globalCompositeOperation='destination-out'
      c.globalAlpha=force
      c.drawImage(masque.canvas,...rect);c.restore()
    }
    if(profil.lampe)retirer(ombre,reserves,1)
    reserves.clearRect(...rect)
    for(const [u,v] of s.cases){
      if(!s.g.map.tiles[v/100*s.n+u/100])continue
      halo(reserves,u+50,v+50,64,64,[[0,'#000'],[.4,'#000'],[1,'#00000000']])
    }
    retirer(ombre,reserves,nuit ? .29 : soir ? .19 : .08)
    retirer(clair,reserves,nuit ? .29 : .45)
    return [ombre.canvas,clair.canvas]
  }
  function installer(g,grid,p,choix){
    const cadre=grid.parentElement
    cadre.classList.remove('pa-ouvert')
    grid.classList.remove('pa-ciel','pa-rives')
    if(!choix)return
    let decor=cache.get(g)
    if(!decor){
      const s=site(g,p,choix.type)
      // Garder le dessin CSS si la mémoire graphique du navigateur est épuisée.
      try{
        decor={zone:[s.x-bord,s.y-bord,s.w+2*bord,s.h+2*bord],cadre:s.rives.length?contour(p,s.n):null,masque:dedans(p,s.n),
          calques:[feuillage(s),...Object.keys(heures).flatMap(h=>lumiere(s,h))]}
      }catch(erreur){
        console.warn('Le dessin du ciel est indisponible.',erreur)
        return
      }
      cache.set(g,decor)
    }
    if(decor.cadre){
      cadre.style.setProperty('--pa-cadre',decor.cadre)
      cadre.classList.add('pa-ouvert')
    }
    grid.style.setProperty('--pa-interieur',decor.masque)
    grid.classList.add('pa-ciel','pa-rives')
    const index=[...new Set(g.map.rooms)].indexOf(choix.m)
    grid.querySelectorAll('.label')[index]?.classList.add('pa-etiquette')
    grid.append(...decor.calques)
    return {image:decor.calques[0],zone:decor.zone}
  }
  return {installer}
})()

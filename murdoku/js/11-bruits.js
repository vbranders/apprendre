
;(() => {
const VOLUME = 1.40   // Volume relatif au disque
const CHANCE = 0.10   // Une chance sur cinq par placement pertinent
const DELAI = 20      // Secondes entre deux gestes
// Cinq gestes, synthétisés à la demande sans piste sonore supplémentaire.
function jouerDetail(ctx,type,volume,position) {
  const t=ctx.currentTime+.018
  const sortie=ctx.createGain()
  sortie.gain.value=volume
  sortie.connect(gainGeneral)
  const hasard=(a,b)=>a+Math.random()*(b-a)
  const variation=hasard(.95,1.05)
  const fin=()=>{sortie.gain.setTargetAtTime(0,ctx.currentTime,.009)}
  setTimeout(()=>sortie.disconnect(),2300)

  function son(noeud,depart,duree,force,attaque=.002) {
    const gain=ctx.createGain(), a=t+depart
    gain.gain.setValueAtTime(0,a)
    gain.gain.linearRampToValueAtTime(force,a+attaque)
    gain.gain.exponentialRampToValueAtTime(force*.38,a+attaque+(duree-attaque)*.29)
    gain.gain.exponentialRampToValueAtTime(.00001,a+duree)
    noeud.connect(gain).connect(sortie)
    noeud.start(a)
    noeud.stop(a+duree+.005)
  }
  function corde(f,depart,duree,force,vers=f,attaque=.002) {
    const osc=ctx.createOscillator()
    osc.frequency.setValueAtTime(f,t+depart)
    if(vers!==f)osc.frequency.exponentialRampToValueAtTime(vers,t+depart+duree*.72)
    son(osc,depart,duree,force,attaque)
  }
  function frottement(depart,duree,hz,vers,force,attaque=.002,q=1){
    const src=ctx.createBufferSource(), filtre=ctx.createBiquadFilter()
    src.buffer=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*duree),ctx.sampleRate)
    const b=src.buffer.getChannelData(0)
    for(let i=0;i<b.length;i++)b[i]=hasard(-1,1)
    filtre.type='bandpass'
    filtre.Q.value=q
    filtre.frequency.setValueAtTime(hz,t+depart)
    filtre.frequency.exponentialRampToValueAtTime(vers,t+depart+duree)
    const env=ctx.createGain(), a=t+depart
    env.gain.setValueAtTime(0,a)
    env.gain.linearRampToValueAtTime(force,a+attaque)
    env.gain.exponentialRampToValueAtTime(.00001,a+duree)
    src.connect(filtre).connect(env).connect(sortie)
    src.start(a)
  }

  if(type==='piano'){
    // Deux touches accordées à la mesure courante de la valse.
    const accords=[[72,76],[72,76],[69,72],[67,70],[70,74],[69,72],[70,74],[67,72],[69,72],[69,73],[69,72],[69,72],[70,74],[71,74],[70,74],[67,72],[70,74],[70,75],[72,76],[69,74],[70,74],[67,70],[72,76],[69,74],[70,74],[67,72],[69,72],[69,74],[70,74],[67,70],[69,72],[67,72]]
    const note=(delai,indice,force)=>{
      const midi=accords[Math.floor((position+delai)/1.875)%32][indice]
      const f=440*2**((midi-69)/12)
      for(const [ratio,amp,d] of [[.9991,.65,1.14],[1.001,.35,1.05],[2.001,.32,.74],[3.003,.14,.56],[4.006,.06,.33],[6.02,.04,.16]]){
        corde(f*ratio,delai,d,amp*force,f*ratio,.005)
      }
      frottement(delai,.044,1150,480,.12)
    }
    note(0,0,.135)
    note(hasard(.28,.35),1,.10)
  } else if(type==='clock'){
    // Réveil à clé · le boîtier conserve sa signature d'une dent à l'autre.
    function remontage(){
      const fs=32000, n=Math.round(2.24*fs)
      const brut=new Float32Array(n), caisse=new Float32Array(n)
      const acier=new Float32Array(n), rendu=new Float32Array(n)
      const pas=s=>Math.round(s*fs)
      const taille=hasard(.986,1.014)
      // Le cliquet racle la pente de la dent avant de retomber.
      function racle(a,b,v){
        const duree=pas(b-a), debut=pas(a)
        let lent=0, rapide=0, grain=0
        for(let i=0;i<duree;i++){
          const x=i/duree, j=debut+i, bruit=hasard(-1,1)
          lent+=.065*(bruit-lent)
          rapide+=.48*(bruit-rapide)
          grain*=.87
          if(Math.random()<.033)grain+=hasard(-1,1)
          const force=v*Math.sin(Math.PI*x)**.55*(.36+.8*x)
          brut[j]+=force*(.15*lent+.058*(rapide-lent)+.035*grain)
          caisse[j]+=force*(.018*bruit+.009*grain)
          acier[j]+=force*(.006*bruit+.003*grain)
        }
      }
      function impact(s,force,metal){
        const j=pas(s)
        caisse[j]+=force
        acier[j]+=force*metal
        // Une attaque rugueuse et très brève, suivie du jeu de l'axe.
        for(let k=0;k<440;k++){
          const z=hasard(-1,1)*force*Math.exp(-k/55)
          brut[j+k]+=z*.32
          acier[j+k]+=z*.12
        }
        acier[j+pas(hasard(.002,.0045))]-=force*metal*.36
        caisse[j+pas(hasard(.006,.011))]+=force*.28
      }
      function tour(debut,crans,arret,v){
        impact(debut,.24*v,.48)
        let dernier=debut
        for(const temps of crans){
          const s=temps+hasard(-.009,.009)
          racle(dernier+.006,s,v*hasard(.7,1.06))
          impact(s,v*hasard(.71,1),hasard(.69,1.07))
          dernier=s
        }
        // La clé revient de quelques degrés et le rochet se bloque.
        racle(dernier+.01,arret-.012,.46*v)
        impact(arret,1.12*v,.58)
        impact(arret+.028,.27*v,1.1)
      }
      tour(.035,[.18,.315,.419,.51,.622,.767],.85,.89)
      tour(hasard(1.05,1.10),[1.23,1.365,1.47,1.593,1.75],1.874,1)

      // Résonances non harmoniques du boîtier, de la clé et du ressort.
      function modeMetal(excitation,hz,tau,gain){
        const w=2*Math.PI*hz*taille/fs, r=Math.exp(-1/(fs*tau))
        const a=2*r*Math.cos(w), b=r*r, c=gain*Math.sin(w)
        let x=0,y=0
        for(let i=0;i<n;i++){
          const z=a*x-b*y+c*excitation[i]
          rendu[i]+=z
          y=x; x=z
        }
      }
      for(const m of [[246,.013,.067],[503,.019,.071],[828,.012,.044],
        [1157,.027,.049],[1739,.016,.034]])modeMetal(caisse,...m)
      for(const m of [[1378,.049,.036],[1421,.033,.019],[2252,.041,.046],
        [3073,.025,.049],[3967,.017,.036],[5219,.013,.03],
        [6688,.009,.019]])modeMetal(acier,...m)
      for(let i=0;i<n;i++){
        const son=rendu[i]+brut[i]+(i>541 ? .085*rendu[i-541]:0)
        rendu[i]=.38*Math.tanh(son*1.72)*Math.min(1,(n-i)/1300)
      }
      return rendu
    }
    const pcm=remontage()
    const cle=ctx.createBufferSource()
    cle.buffer=ctx.createBuffer(1,pcm.length,32000)
    cle.buffer.getChannelData(0).set(pcm)
    cle.connect(sortie)
    cle.start(t)
  } else if(type==='chair'){
    // Le bois travaille sous le poids, puis se stabilise.
    frottement(0,.29,410,180,.46,.026)
    corde(134,0,.24,.105,89,.009)
    let s=.054
    for(let j=0;j<14;j++){
      const f=variation*(224+88*Math.sin(j*.315))
      corde(f,s,.055,.039,f*.88)
      corde(f*2.08,s,.028,.021,f*1.93)
      frottement(s,.044,1170,440,.17)
      s+=.011+j*.0024
    }
    corde(157,s,.17,.061,109)
  } else if(type==='books'){
    // Le papier se soulève, se retourne et retombe.
    for(const d of [0,hasard(.21,.32)]){
      frottement(d,.38,1200,4100,.18,.12,.8)
      frottement(d+.11,.29,3500,680,.15,.043)
      for(let i=0;i<7;i++)frottement(d+hasard(.04,.21),.029,hasard(1700,5400),1400,.078)
      frottement(d+.245,.11,540,225,.35,.006)
    }
  } else if(type==='teaChest'){
    // Deux contacts de la tasse avec la soucoupe.
    for(const [s,v] of [[0,1],[hasard(.117,.16),.44]]){
      const f=variation*(s?1233:1268)
      for(const [r,a,d] of [[1,.066,.58],[1.013,.018,.5],[2.18,.025,.32],[3.71,.011,.13]]){
        corde(f*r,s,d,a*v)
      }
      frottement(s,.047,2700,900,.16*v)
      corde(360,s,.07,.032*v,275)
    }
  }
  return fin
}

const jeu=document.getElementById('game')
const grille=document.getElementById('grid')

if(!jeu || !grille)return

let ctx
let couper
let dernier=-Infinity

// Permet d'interrompre un bruitage en cours
arreterBruit=()=>{
  couper?.()
  couper=null
}

let partie=p
let affaire=g

const positions=()=>new Map(
  Object.entries(p.board).map(
    ([x,b])=>[b.id,Number(x)]
  )
)

let avant=positions()

const historique=new Map()

// Les bruits existent indépendamment du tourne-disque
function audible(){
  return (
    data.bruits &&
    data.volume>0 &&
    !jeu.hidden &&
    !document.hidden &&
    !suspenseEnCours
  )
}

// Préparation du son au premier geste
function preparer(){

  if(!audible())return

  try{

    ctx=ouvrirAudio()

    if(ctx && ctx.state!=='running'){
      ctx.resume().catch(()=>{})
    }

  }catch{}
}

for(const type of ['pointerdown','keydown','click']){
  window.addEventListener(
    type,
    preparer,
    {capture:true,passive:true}
  )
}

// Recherche des interactions possibles
function effets(x){

  if(x==null)return []

  if(g.map.tiles[x]==='chair'){
    return ['chair']
  }

  return [
    'piano',
    'clock',
    'books',
    'teaChest'
  ].filter(t=>E.beside(g.map,x,t))
}

function maj(){

  const suivant=positions()
  const memo=avant

  avant=suivant

  const autrePartie=
    partie!==p || affaire!==g

  partie=p
  affaire=g

  if(!audible() || autrePartie){
    arreterBruit()
    return
  }

  const instant=performance.now()/1000

  if(
    ctx?.state!=='running' ||
    instant-dernier<DELAI
  )return

  for(const [id,x] of suivant){

    const ancien=memo.get(id)

    if(ancien===x)continue

    const precedents=effets(ancien)

    const choix=effets(x).filter(t=>
      !precedents.includes(t) &&
      instant-(historique.get(t)??-Infinity)>=60
    )

    if(!choix.length || Math.random()>=CHANCE){
      return
    }

    const type=choix[
      Math.floor(Math.random()*choix.length)
    ]

    dernier=instant
    historique.set(type,instant)

    // Si la valse joue, le piano suit ses accords.
    // Sinon, il joue deux notes autonomes.
    const mesure=
      data.music && !sound.paused
        ? sound.currentTime
        : 0

    couper=jouerDetail(
      ctx,
      type,
      VOLUME,
      mesure
    )

    return
  }
}

// Surveillance des déplacements des portraits
const suivi=new MutationObserver(maj)

suivi.observe(grille,{
  childList:true,
  subtree:true
})

suivi.observe(jeu,{
  attributes:true,
  attributeFilter:['hidden']
})

// Silence lorsque le joueur quitte l'onglet
document.addEventListener(
  'visibilitychange',
  ()=>{
    if(document.hidden)arreterBruit()
  }
)

})()

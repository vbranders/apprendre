/* Le même fichier s'exécute dans la page et dans le Worker. La page conserve
   l'historique et la distribution. Le Worker ne reçoit que le plan à préparer. */
const Preparation=(()=>{
 const limite=480
 function resultat(p){
  if(!p)return null
  const {tries,...affaire}=p
  return affaire
 }
 if(typeof document==='undefined'){
  const v=self.location.search
  importScripts('personnages.js'+v,'objets.js'+v,'04-moteur.js'+v)
  self.onmessage=({data:{level,seed,programme,alibi}})=>{
   const essais=Enquete.recherche(level,seed,programme,limite,alibi)
   self.postMessage(resultat(Enquete.terminer(essais)))
  }
  return
 }
 const adresse=document.currentScript?.src
 let attente
 function arreter(){
  if(!attente)return
  attente.annuler()
  attente=null
 }
 function preparer(jeu,data){
  const taille=data.taille??(6+data.level)
  const alibi=data.level===2&&!!data.alibi
  if(attente?.jeu===jeu&&attente.level===data.level&&attente.taille===taille&&attente.alibi===alibi)return attente
  arreter()
  const restantes=data.seen.length>=50?[]:data.seen
  const ids=Enquete.seq(50).filter(i=>!restantes.includes(i))
  const autres=ids.filter(i=>Math.floor(i/10)!==jeu.place)
  const choix=autres.length?autres:ids
  const id=choix[Math.floor(Math.random()*choix.length)],lieu=Math.floor(id/10)
  const cycles=Math.max(0,Math.floor(((data.total||data.n)-data.seen.length)/50))
  const visites=cycles*10+data.seen.filter(i=>Math.floor(i/10)===lieu).length-Number(lieu===0)
  const seed=crypto.getRandomValues(new Uint32Array(1))[0],level=data.level
  const programme=Enquete.domaine(level,seed,id,Math.max(0,visites),taille)
  let worker,timer,delai,fini=false,resoudre
  const pret=new Promise(ok=>{resoudre=ok})
  function terminer(p){
   if(fini)return
   fini=true
   clearTimeout(timer);clearTimeout(delai)
   worker?.terminate()
   // Un échec pendant la partie en cours ne condamne pas la demande suivante.
   if(!p&&attente===demande)attente=null
   resoudre(p)
  }
  const demande={jeu,level,taille,alibi,seed,programme,id,restantes,pret,annuler:()=>terminer(null)}
  attente=demande
  // En ouverture directe du HTML ou si les Workers sont indisponibles,
  // rendre la main entre deux lots. La limite ne dépend pas du succès.
  function local(){
   if(fini||timer!=null)return
   worker?.terminate()
   const essais=Enquete.recherche(level,seed,programme,limite,alibi)
   function lot(){
    const debut=performance.now()
    try{
     do{
      const etape=essais.next()
      if(etape.done)return terminer(resultat(etape.value))
     }while(performance.now()-debut<7)
     timer=setTimeout(lot,4)
    }catch(err){console.error(err);terminer(null)}
   }
   timer=setTimeout(lot,10)
  }
  delai=setTimeout(()=>terminer(null),15000)
  try{
   if(!adresse||location.protocol==='file:'||!window.Worker)local()
   else{
    worker=new Worker(adresse)
    worker.onmessage=e=>terminer(e.data)
    worker.onerror=e=>{e.preventDefault();local()}
    worker.onmessageerror=local
    worker.postMessage({level,seed,programme,alibi})
   }
  }catch{local()}
  return demande
 }
 return {preparer,arreter}
})()

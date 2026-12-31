/* Le Carnet des mystères · Le menu ne conserve qu'une seule boîte de dialogue.
   Les préférences sont enregistrées dès leur modification. */
const Reglages=(()=>{
 const chemins={
  historique:'M3 11a9 9 0 1 1 2.4 7M3 4v7h7M12 7v5l3 2',
  jeu:'M4 3h16a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1M9 3v18M15 3v18M3 9h18M3 15h18M5 5l2 2m0-2L5 7m12 10 2 2m0-2-2 2',
  ambiance:'M5 13l3-10h8l3 10H5M12 13v8M8 21h8M16 13v4m0 0v.5M2 5l2 2M22 5l-2 2',
  reprendre:'M3 5a2 2 0 0 1 2-2h10l5 5v4M15 3v6h5M3 5v14a2 2 0 0 0 2 2h5M7 8h4M7 12h4M14 13l7 4-7 4z',
  refaire:'M3 4v7h7M3 11a9 9 0 1 1 2 7',
  suite:'M9 5l7 7-7 7',retour:'M10 5l-7 7 7 7M4 12h17',
  installer:'M12 3v12M7 10l5 5 5-5M4 15v5h16v-5'
 }
 const svg=k=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+chemins[k]+'"/></svg>'
 const ligne=(id,titre,detail,icone=id)=>'<button type="button" class="rubrique" id="opt-'+id+'">'+svg(icone)+
    '<span>'+titre+(detail?'<small>'+detail+'</small>':'')+'</span>'+svg('suite')+'</button>'
 function ouvrir(titre,contenu,retour){
  const bas=retour?'<button id="retourOptions">'+svg('retour')+'Options</button>':''
  dialog(titre,contenu+bas,[],'reglages'+(retour?' sousMenu':''))
  if(retour)$('retourOptions').onclick=()=>accueil(retour)
  $('modalName').tabIndex=-1
  $('modalName').focus({preventScroll:true})
 }
 // Pourcentage de l'interface. À 80 %, le jeu retrouve son éclairage d'origine.
 const reperes=[[0,'Journée'],[50,'Ambiance douce'],[80,'Éclairage d’origine'],[100,'Ambiance renforcée']]
 let finDosage
 function appliquerForce(direct=false){
  const root=document.documentElement
  if(direct){
   root.classList.add('dosage-en-cours')
   clearTimeout(finDosage)
   finDosage=setTimeout(()=>root.classList.remove('dosage-en-cours'),220)
  }
  root.style.setProperty('--niveau-ambiance',String(data.forceAmbiance/80))
  root.classList.toggle('torche-faible',data.forceAmbiance<32)
 }
 function initialiserAmbiance(){
  // L'absence du nouveau réglage identifie l'ancienne sauvegarde.
  // Une valeur enregistrée de 0 % est bien un choix à préserver.
  if(!Number.isFinite(data.forceAmbiance)){
   data.forceAmbiance=data.ambiance==='day'?50:80
   data.ambiance='auto'
   save()
  }
  appliquerForce()
 }
 function resumer(){
  initialiserAmbiance()
  const choix=(data.alibi?'Alibi':E.levels[data.level])+' · '+data.taille
  $('nextLevel').textContent=choix
  $('difficulty').setAttribute('aria-label','Prochaine enquête, '+choix+' personnages. Modifier la difficulté ou le nombre de personnages.')
  $('difficulty').title=choix+' personnages'
 }
 function expliquerAlibi(){
  ouvrir('Le faux alibi',
   '<p>Un seul témoin ment sur sa place. Tous ses indices décrivent une autre case. Écartez sa déposition en entier et placez tout le monde, y compris ce témoin.</p>'+
   '<p>Les autres disent vrai, même quand ils parlent de cette personne. Le témoin qui ment peut être innocent.</p>'+
   '<p class="precision">Variante expérimentale. Un témoignage contredit volontairement les autres. L’unicité et la cohérence de l’enquête ne sont pas garanties.</p>'+
   '<button class="green" id="choisirAlibi">Choisir le faux alibi</button><button id="quitterAlibi">Retour</button>')
  $('choisirAlibi').onclick=()=>{
   data.level=2
   data.alibi=true
   resumer();save();anticiper();prochaine()
   $('finChoix').focus()
  }
  $('quitterAlibi').onclick=()=>{prochaine();$('alibi').focus()}
 }
 function prochaine(){
  const descriptions=['Croiser les indices et éliminer les cases impossibles.',
   'Repérer les paires et raisonner sur la pièce de la victime.',
   'Combiner les positions possibles de plusieurs personnes.']
  const choix=(cle,options,desc)=>options.map(([i,t])=>
    '<label><input type="radio" name="'+cle+'" value="'+i+'"'+(data[cle]===i&&!(cle==='level'&&data.alibi)?' checked':'')+'><span>'+t+
    (desc?'<small>'+desc[i]+'</small>':'')+'</span></label>').join('')
  ouvrir('Prochaine enquête',
   '<fieldset class="niveaux"><legend>Difficulté</legend>'+
   choix('level',[[0,E.levels[0]],[1,E.levels[1]]],descriptions)+
   '<div class="dernierNiveau">'+choix('level',[[2,E.levels[2]]],descriptions)+
   '<button type="button" id="alibi" aria-label="Alibi, le faux alibi" aria-pressed="'+!!data.alibi+'">Alibi</button></div></fieldset>'+
   '<fieldset class="effectifs"><legend>Personnages, victime comprise</legend><div>'+
   choix('taille',[6,7,8].map(n=>[n,n+' <small>'+n+' × '+n+'</small>']))+'</div></fieldset>'+
   '<p class="precision">Votre enquête en cours reste ouverte.</p><button class="green" id="finChoix">Terminé</button>')
  for(const champ of $('body').querySelectorAll('input[type=radio]')){
   champ.onchange=()=>{
    if(!champ.checked)return
    if(champ.name==='level'){
     data.alibi=false
     pressed($('alibi'),false)
    }
    data[champ.name]=+champ.value
    resumer();save();anticiper()
   }
  }
  $('alibi').onclick=expliquerAlibi
  $('finChoix').onclick=()=>$('modal').close()
 }
 function accueil(focus){
  const installer=installationCarnet.visible()
  ouvrir('Options',ligne('historique','Mes enquêtes','Reprendre ou recommencer')+
   ligne('jeu','Jeu','Croix, indices, texte et récit')+
   ligne('ambiance','Ambiance',Album.disponible?'Lumière, famille et sons':'Lumière et sons')+
   (installer?'<button id="installerCarnet">'+svg('installer')+'Installer le jeu</button>':'')+
   '<p class="precision" id="etatInstallation" role="status"></p><small class="versionJeu"></small>')
  $('etatInstallation').textContent=installationCarnet.sousTitre()
  $('body').querySelector('.versionJeu').textContent='Le Carnet des mystères · v'+globalThis.CARNET_BUILD.split('.').slice(0,3).join('.')
  if(installer)$('installerCarnet').onclick=()=>{$('modal').close();installationCarnet.installer()}
  $('opt-historique').onclick=historique
  $('opt-jeu').onclick=jeu
  $('opt-ambiance').onclick=ambiance
  if(focus)$('opt-'+focus).focus()
 }
 function historique(){
  const autre=data.previous
  ouvrir('Mes enquêtes',
   '<p class="precision">'+savedNumber()+' · '+g.map.n+' personnages</p>'+
   ligne('continuer','Continuer cette enquête',E.places[g.place][0],'reprendre')+
   (autre?ligne('reprendre','Reprendre l’enquête n° '+autre.n,E.places[autre.g.place][0]+' · '+nomNiveau(autre.g)):'')+
   ligne('refaire','Recommencer cette enquête','Seules vos notes écrites seront conservées.')+
   '<p class="precision">Votre partie est enregistrée dans ce navigateur.</p>','historique')
  $('opt-continuer').onclick=()=>{$('modal').close();if(data.intro)$('enter').click()}
  if(autre)$('opt-reprendre').onclick=()=>{$('modal').close();swap()}
  $('opt-refaire').onclick=()=>{
   ouvrir('Recommencer ?',
    '<p>Les portraits, les croix et les dessins seront retirés. Vos notes écrites seront conservées.</p>'+
    '<button id="confirmerReprise" class="green">Recommencer</button><button id="annulerReprise">Annuler</button>','historique')
   $('annulerReprise').onclick=historique
   $('confirmerReprise').onclick=()=>{
    $('modal').close()
    remember();p=data.play={...blank(),notes:p.notes}
    selected=null;usePlacement('draft')
    if(data.intro){planPret=null;$('enter').click()}else draw()
   }
  }
 }
 const caseOption=(id,titre,note='')=>'<label class="preference"><input type="checkbox" id="'+id+'"><span>'+titre+
  (note?'<small>'+note+'</small>':'')+'</span></label>'
 function lier(...cles){
  for(const k of cles){
   const el=$(k)
   el.checked=!!data[k]
   el.onchange=()=>{
    data[k]=el.checked
    if(k==='bruits'&&!data.bruits)arreterBruit()
    if(k==='tanTan'&&!data.tanTan)couperAccords?.()
    if(k==='fast'&&data.fast)complete()
    if(k==='autoCross')p.skips=[]
    if(k==='big')document.documentElement.classList.toggle('big',!!data.big)
    if(['autoCross','auto','big'].includes(k))actualiserPlan()
    save()
   }
  }
 }
 function jeu(){
  ouvrir('Jeu',
   caseOption('autoCross','Croix automatiques','Sur la ligne et la colonne du portrait placé.')+
   caseOption('auto','Barrer les indices à la pose du portrait')+
   caseOption('big','Agrandir le texte')+caseOption('fast','Afficher le récit sans animation'),'jeu')
  lier('autoCross','auto','big','fast')
 }
 function lierIntensite(){
  const curseur=$('forceAmbiance'),boutons=$('reperesAmbiance').querySelectorAll('button')
  let glisse=false,modifie=false
  function afficher(v){
   curseur.value=String(v)
   $('valeurAmbiance').textContent=v+' %'
   curseur.setAttribute('aria-valuetext',v+' %')
   for(const b of boutons)b.setAttribute('aria-pressed',String(+b.value===v))
  }
  function modifier(v){
   afficher(v)
   if(data.forceAmbiance===v)return
   data.forceAmbiance=v
   modifie=true
   appliquerForce(true)
  }
  function terminer(){
   glisse=false
   if(modifie){modifie=false;save()}
  }
  afficher(data.forceAmbiance)
  // Légère accroche au doigt ou à la souris. Au clavier, garder le pas de 1 %.
  curseur.onpointerdown=()=>{glisse=true}
  curseur.onkeydown=()=>{glisse=false}
  curseur.onpointerup=curseur.onpointercancel=curseur.onblur=terminer
  curseur.oninput=()=>{
   const v=+curseur.value
   const aimant=glisse && reperes.find(([r])=>Math.abs(v-r)<=2)
   modifier(aimant?aimant[0]:v)
  }
  curseur.onchange=terminer
  for(const b of boutons)b.onclick=()=>{modifier(+b.value);terminer()}
 }
 function ambiance(){
  initialiserAmbiance()
  ouvrir('Ambiance',`
    <div class="choixHeure">
    <label for="choixLumiere">Lumière du plan et du récit</label>
    <select id="choixLumiere">
      <option value="auto">Selon le récit</option>
      <option value="dawn">Petit matin</option>
      <option value="day">Journée</option>
      <option value="evening">Soirée</option>
      <option value="night">Nuit</option>
    </select>
    </div>
    <div class="dosageAmbiance">
      <span><label for="forceAmbiance">Intensité de l’ambiance</label><output id="valeurAmbiance" for="forceAmbiance"></output></span>
      <input id="forceAmbiance" type="range" min="0" max="100" step="1" aria-describedby="aideAmbiance">
      <div id="reperesAmbiance" role="group" aria-label="Intensités prédéfinies">
        ${reperes.map(([v,t])=>'<button type="button" value="'+v+'" style="left:'+v+'%" aria-label="'+v+' %, '+t+'" title="'+t+'">'+v+'</button>').join('')}
      </div>
      <small id="aideAmbiance"></small>
    </div>
    <div>
      ${Album.disponible?caseOption('famille','Famille','Uniquement vos proches dès la prochaine enquête.'):''}
      ${caseOption('bruits','Bruits du manoir')}
      ${caseOption('tanTan','Tan Tan TAAAAN')}
    </div>
    <div class="disqueOptions">
      <div><strong>Tourne-disque</strong><button id="power"></button></div>
      <label for="vol">Volume <output id="volume" for="vol"></output></label>
      <input id="vol" type="range" min="0" max="100" step="1">
      <div id="audioStatus" role="status"></div>
    </div>`,'ambiance')
  const select=$('choixLumiere')
  select.value=data.ambiance||'auto'
  if(select.selectedIndex<0)select.value='auto'
  lierIntensite()
  function expliquer(){
   $('aideAmbiance').textContent=lumiereChoisie()==='day'
    ? 'En journée, la lumière reste naturelle. Choisissez « Nuit » pour essayer le réglage.'
    : '0 % correspond à la journée et 80 % à l’éclairage d’origine.'
  }
  expliquer()
  select.onchange=()=>{
   data.ambiance=select.value
   document.documentElement.classList.remove('dosage-en-cours')
   document.documentElement.dataset.light=lumiereChoisie()
   expliquer()
   save()
  }
  if(Album.disponible)lier('famille')
  lier('bruits','tanTan')
  relierTourneDisque()
 }
 return {accueil,prochaine,resumer}
})()

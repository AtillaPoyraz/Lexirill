import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const read = path=>readFileSync(path,'utf8');
const model = vm.runInNewContext(read('web/catalog.js')+';\n'+read('web/core.js')+';\n({fresh,prepare,queue,grade,meaning,plan,pick,duration,slot,norm,bank:window.catalog})',{window:{}, structuredClone, Date});
const {fresh,prepare,queue,grade,meaning,plan,pick,duration,slot,norm,bank}=model;
assert.equal(bank.length,1000);
assert.equal(new Set(bank.map(w=>norm(w.term))).size,1000);
assert.equal(new Set(bank.map(w=>w.id)).size,1000);
assert.equal(bank.filter(w=>w.collection==='everyday').length,600);
assert.equal(bank.filter(w=>w.collection==='academic').length,400);
assert(bank.every(w=>w.englishMeaning.trim()&&w.example.trim()));
const d=prepare(fresh(),bank),w=d.words[0],p=d.preferences;
assert.equal(prepare(d,bank).words.length,1000);
assert.equal(p.meaningLanguage,'english');
w.inMyLibrary=true;
assert.equal(queue(d)[0],w);
p.prioritizeDue=true;
assert.equal(pick(plan(d),0).id,w.id);
assert.notEqual(pick(plan(d),1).id,w.id);
p.deckMode='personal';
p.target='ja';p.meaningLanguage='translated';
assert.equal(meaning(w,p),w.englishMeaning);
w.translations={ja:'例'};
assert.equal(pick(plan(d),7).definition,'例');
w.termTranslations={ja:"単語"};
assert.equal(pick(plan(d),7).directTranslation,"単語");
assert.equal(prepare(d,bank).words[0].termTranslations.ja,"単語");
p.meaningLanguage='both';
assert.equal(meaning(w,p),w.englishMeaning+' · 例');
for (const v of [105,110,115,130,1,3,6,12,24]){
 p.rotationInterval=v;
 const now=Date.UTC(2026,0,15);
 assert.equal(slot(p,now+60000*duration(p))-slot(p,now),1);
}
const when=new Date('2026-12-22T09:00:00Z');
grade(d,w,'again',when);
assert.equal(queue(d,+when+599999).length,0);
assert.equal(queue(d,+when+600000).length,1);
for(const n of [1,3,6,12,24,48,60,60]){grade(d,w,'good',when);assert.equal(w.intervalDays,n)}
grade(d,w,'hard',when);
assert.equal(w.intervalDays,1);
const old=process.argv[2]?JSON.parse(read(process.argv[2])):bank.filter(w=>w.turkishMeaning);
const legacy=fresh();
legacy.words=old.map(x=>({...x,id:x.id.toUpperCase(),nextReview:when.toISOString(),reviewCount:0,intervalDays:0}));
legacy.preferences={meaningLanguage:'turkish',rotationInterval:105};
const custom=legacy.words[0];
Object.assign(custom,{favorite:true,englishMeaning:'My own definition',inMyLibrary:true});
grade(legacy,custom,'good',when);
const migrated=prepare(legacy,bank);
assert.equal(migrated.words.length,1000);
assert.equal(migrated.preferences.meaningLanguage,'translated');
assert.equal(migrated.words[0].englishMeaning,custom.englishMeaning);
assert.equal(migrated.words[0].favorite,true);
assert.equal(migrated.words[0].id,migrated.reviewEvents[0].wordID);
assert.equal(migrated.words[0].reviewCount,1);
assert.throws(()=>prepare({},bank));
assert.throws(()=>prepare({...legacy,words:[custom,custom]},bank));
assert.throws(()=>prepare({...legacy,preferences:{dailyGoal:0}},bank));
console.log('Passed 1000 cards, legacy import of '+old.length+' entries, history, rotation, language fallback, scheduling and invalid backups.');
const revised=bank.filter(w=>w.editorialRevision===1);
assert.equal(revised.length,56);
for(const b of revised){
 const legacy=fresh();
 legacy.words=[{...b,...b.previousEditorialFields,editorialRevision:undefined,termTranslations:undefined,nextReview:new Date(0).toISOString(),reviewCount:3,intervalDays:6,favorite:true}];
 const updated=prepare(legacy,bank).words[0];
 assert.equal(updated.englishMeaning,b.englishMeaning);
 assert.equal(updated.reviewCount,3);assert.equal(updated.favorite,true);
 assert.equal(updated.termTranslations.tr,b.termTranslations.tr);
 legacy.words[0].englishMeaning='Personal definition';
 assert.equal(prepare(legacy,bank).words[0].englishMeaning,'Personal definition');
}
console.log('Passed 56 editorial migrations and custom-definition preservation.');
const climate=bank.find(w=>w.term==='climate');
const oldClimate={...climate,englishMeaning:climate.turkishEditorial.previousEnglish,turkishMeaning:'Bazı yerlerdeki hava durumu uzun bir süre boyunca ortalamalandı.',translations:{tr:'Bazı yerlerdeki hava durumu uzun bir süre boyunca ortalamalandı.'},engines:{tr:'Apple'},termTranslations:{tr:'Iklim'},termEngines:{tr:'Apple'},nextReview:new Date(0).toISOString(),reviewCount:4,intervalDays:6,favorite:true};
const climateBackup={...fresh(),words:[oldClimate]};
const fixed=prepare(climateBackup,bank).words[0];
assert.equal(fixed.translations.tr,climate.turkishEditorial.definition);
assert.equal(fixed.termTranslations.tr,'İklim');assert.equal(fixed.reviewCount,4);assert.equal(fixed.favorite,true);
const manual=prepare({...climateBackup,words:[{...oldClimate,translations:{tr:'Kendi tanımım'},engines:{tr:''}}]},bank).words[0];assert.equal(manual.translations.tr,'Kendi tanımım');
assert.equal(prepare({...fresh(),words:[fixed]},bank).words[0].translations.tr,fixed.translations.tr);
console.log('Passed Turkish cached translation migration and manual translation preservation.');

const shuffled=prepare(fresh(),bank);
const projected=plan(shuffled);
assert.equal(projected.pools.length,1);
assert.equal(new Set(Array.from({length:1000},(_,i)=>pick(projected,i).id)).size,1000);
assert.equal(JSON.stringify(projected),JSON.stringify(plan(prepare(shuffled,bank))));
console.log('Passed stable non-repeating slot order for 1000 cards.');

const modes=prepare(fresh(),bank);
const human=modes.words.find(w=>w.term.toLowerCase()==='climate');
human.termTranslations={tr:'İklim',de:'Klima'};
for(const target of ['tr','de']) for(const mode of ['english','translated','both']) {
 modes.preferences.target=target; modes.preferences.meaningLanguage=mode;
 const card=plan(modes).pools.flat().find(w=>w.id===human.id);
 assert.equal(card.directTranslation,mode==='english'?'':human.termTranslations[target]);
}
console.log('Passed direct translation visibility in all three modes for Turkish and German.');

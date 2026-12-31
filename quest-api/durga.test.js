const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const client=require('../quest/durga-engine.js'),D=require('../quest/durga-data.js'),server=require('./durga-engine.js');
const {merge}=require('./signs-progress.js');
const tasks=D.trials.flatMap(t=>t.tasks);
const all=()=>({attempt:1,j:9,i:3,version:1,phase:'results',complete:D.trials.map((_,j)=>j),answers:Object.fromEntries(tasks.map(t=>[t.id,t.fields.map(client.key)]))});
test('100 tasks and all 84 sign / graha combinations, same scoring on server',()=>{
 assert.equal(fs.readFileSync(__dirname+'/durga-engine.js','utf8'),require('./build-durga.cjs'));
 assert.deepEqual(tasks.map(t=>t.id),Array.from({length:100},(_,i)=>i+1));
 for(const g of D.grahas){
 const labels=tasks.slice(29,71).filter(t=>t.prompt.startsWith(g+' ')).flatMap(t=>t.fields.filter(f=>f.type==='scene').map(f=>f.c[0]));
 assert.deepEqual(labels,D.signs);
 }
 const d=all();assert.equal(server.normalize(d).award.total,100);
 for(const t of tasks)for(const [k,f] of t.fields.entries()){
 assert.ok(client.valid(f,d.answers[t.id][k]));
 d.answers[t.id][k]=f.type==='num'?'999':[f.o.findIndex(x=>!f.c.includes(x))];
 assert.deepEqual(client.result(d),server.result(d));
 assert.ok(server.result(d).total<100);
 d.answers[t.id][k]=client.key(f);
 }
});
test('thresholds and partial credit',()=>{
 const d=all();
 for(const t of tasks.slice(0,5))delete d.answers[t.id];
 assert.equal(server.result(d).total,95);assert.equal(server.result(d).pass,false);
 d.answers[5]=tasks[4].fields.map(client.key);
 assert.equal(server.result(d).pass,true);
 delete d.answers[30][0];assert.equal(server.result(d).total,95.5);
 for(const t of D.trials){for(const q of t.tasks.slice(0,Math.floor(t.tasks.length*.35)))delete d.answers[q.id]}
 assert.equal(server.result(d).weak.length,0);assert.equal(server.result(d).pass,false);
});
test('prerequisites, resume, stale uploads and award validation',()=>{
 const s={stage:'map',bhriguFinished:true,varunaFinished:true,ganeshaLessonStep:12};
 assert.equal(merge({}, {...s,durga:all()},0).durga,undefined);
 for(const k of 'aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' '))s[k+'Restored']=true;
 const d=all();delete d.answers[100][1];d.award={total:100};
 const partial=merge({}, {...s,durga:d},0);
 assert.ok(!partial.durga.award);assert.equal(partial.durga.complete.length,9);
 const full=merge(partial,{...s,durga:{...all(),version:2}},partial.revision);
 assert.equal(full.durga.award.total,100);
 assert.deepEqual(merge(full,{...s,durga:d},0).durga,full.durga);
 assert.deepEqual(merge(full,{...s,durga:{...d,version:5}},full.revision).durga,full.durga);
});

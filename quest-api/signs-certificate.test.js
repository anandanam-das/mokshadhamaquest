'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { PDFDocument } = require('pdf-lib');
const { merge } = require('./signs-progress');
const exam = require('../quest/durga-engine');
const { trials } = require('../quest/durga-data');

test('second certificate: eligibility, identity, verification, PDF and confirmed mailbox', async t => {
  const user = { first_name:'Тест', last_name:'Ученик', email:'test@example.invalid', email_verified:false };
  const old = {id:'11111111-2222-3333-4444-555555555555',completed_at:'2026-01-01',issued_at:'2026-01-01',first_name:'Тест'};
  const sent = [];
  let rejected = false;
  function stub(name, value) {
    const path = require.resolve(name);
    const prev = require.cache[path];
    require.cache[path] = {loaded:true,exports:value};
    t.after(()=>{ if(prev)require.cache[path]=prev;else delete require.cache[path] });
  }
  stub('resend',{Resend: class {
    emails={send:async msg=>{sent.push(msg);return {error:rejected?{message:'rejected'}:null}}};
  }});
  stub('./auth',{requireAdmin:(_req,res)=>res.sendStatus(403),requireAuth:(req,_res,next)=>{req.telegramId='123';next()}});
  stub('./db',{pool:{query:async(sql,[id])=>{
    if(sql.includes('FROM certificates'))return {rows:[old]};
    if(sql.includes('#>>'))return {rows:user.signs_progress?.durga?.award?.certificateId===id?[user]:[]};
    assert.equal(id,'123');
    return {rows:[Object.fromEntries(Object.entries(user).filter(([key])=>sql.includes(key)))]};
  }}});
  const server=require('./index').listen(0,'127.0.0.1');
  await require('node:events').once(server,'listening');
  t.after(()=>server.close());
  const request=(path,method='GET')=>fetch('http://127.0.0.1:'+server.address().port+'/api/certificate'+path,{method});
  const issue=()=>request('?block=signs','POST');
  const mail=()=>request('/email?block=signs','POST');
  assert.equal((await issue()).status,409);
  const s={stage:'map',bhriguFinished:true,varunaFinished:true,ganeshaLessonStep:12};
  for(const k of 'aries taurus gemini cancer leo virgo libra scorpio sagittarius capricorn aquarius pisces'.split(' '))s[k+'Restored']=true;
  s.durga={attempt:1,j:9,i:3,version:1,phase:'results',complete:trials.map((_,i)=>i),award:{certificateId:'forged'},
    answers:Object.fromEntries(trials.flatMap(t=>t.tasks.map(q=>[q.id,q.fields.map(exam.key)])))};
  user.signs_progress=merge({},s,0);
  const cert=await (await issue()).json();
  assert.match(cert.id,/^signs-[0-9a-f-]{36}$/);
  assert.equal(cert.block,'signs');
  assert.deepEqual(await (await issue()).json(),cert);
  assert.deepEqual(await (await request('/'+cert.id)).json(),cert);
  assert.equal((await request('/signs-invalid')).status,404);
  assert.equal((await mail()).status,409);
  assert.equal(sent.length,0);
  user.email_verified=true;
  assert.equal((await mail()).status,200);
  assert.equal(sent[0].to,user.email);
  const attachment=await PDFDocument.load(Buffer.from(sent[0].attachments[0].content,'base64'));
  assert.match(attachment.getTitle(),/Раси-таттва/);
  for(const id of [cert.id,old.id]){
    const pdf=await PDFDocument.load(await (await request('/'+id+'/pdf')).arrayBuffer());
    assert.equal(pdf.getPageCount(),1);
    assert.match(pdf.getTitle(),id===old.id?/Граха-таттва/:/Раси-таттва/);
    const page=pdf.getPage(0);
    assert.ok(page.node.Annots().lookup(0).get(require('pdf-lib').PDFName.of('A')).toString().includes(id));
  }
  rejected=true;
  assert.equal((await mail()).status,500);
});

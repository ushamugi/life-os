import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const script=html.split('<script>')[1].split('</script>')[0];

function runtime(script,raw,{failRead=false,failWrite=false,approve=true}={}){
 const alerts=[],writes=[],downloads=[],els={};
 const fake=()=>({innerHTML:'',textContent:'',dataset:{},addEventListener(){},querySelectorAll(){return []},querySelector(){return null},insertAdjacentHTML(){},classList:{toggle(){}},showModal(){},close(){},click(){}});
 const doc={documentElement:fake(),getElementById(k){return els[k]??=fake()},createElement(){return {...fake(),click(){downloads.push(this.href)}}}};
 const storage={getItem(){if(failRead)throw Error('read failed');return raw},setItem(k,v){if(failWrite)throw Error('quota');writes.push([k,v]);raw=v}};
 const blobs=[];
 const fakeURL={createObjectURL(blob){blobs.push(blob);return 'blob:test'},revokeObjectURL(){}};
 class FakeBlob{constructor(parts){this.parts=parts}async text(){return this.parts.join('')}}
 const exposed=new Function('document','localStorage','navigator','location','alert','confirm','URL','Blob','setTimeout',script+ '\nreturn {snapshot:()=>JSON.parse(JSON.stringify(state)),blocked:()=>recoveryBlocked,original:()=>recoveryRaw,save,backup,restore:async text=>{let target={files:[{text:async()=>text}],value:"selected"};await $("import").onchange({target});return target.value}};')(doc,storage,{}, {protocol:'http:'},m=>alerts.push(m),()=>approve,fakeURL,typeof Blob==='undefined'?FakeBlob:Blob,()=>{});
 return {...exposed,alerts,writes,blobs,downloads,current:()=>raw};
}
const valid=()=>({version:1,active:['tasks'],widgets:['tasks'],data:{tasks:[{id:'t-1',name:'Original',done:false}]},budget:40000,theme:'light'});
const tests=[
 ['valid stored data loads',async s=>{let r=runtime(s,JSON.stringify(valid()));return !r.blocked()&&r.snapshot().data.tasks[0].name==='Original'&&r.writes.length===0}],
 ['invalid JSON protected from overwrite',async s=>{let raw='{broken';let r=runtime(s,raw);r.save();return r.blocked()&&r.original()===raw&&r.current()===raw&&r.writes.length===0}],
 ['invalid schema protected from overwrite',async s=>{let raw=JSON.stringify({...valid(),budget:-1});let r=runtime(s,raw);r.save();return r.blocked()&&r.current()===raw&&r.writes.length===0}],
 ['recovery exports exact original text',async s=>{let raw=' {broken \n';let r=runtime(s,raw);r.backup();return r.blobs.length===1&&await r.blobs[0].text()===raw&&r.downloads.length===1}],
 ['normal backup includes existing records',async s=>{let r=runtime(s,JSON.stringify(valid()));r.backup();return JSON.parse(await r.blobs[0].text()).data.tasks[0].name==='Original'}],
 ['invalid restore leaves current data intact',async s=>{let raw=JSON.stringify(valid());let r=runtime(s,raw);let input=await r.restore('{"version":1}');return input===''&&r.current()===raw&&r.writes.length===0&&r.snapshot().data.tasks[0].name==='Original'&&r.alerts.length===1}],
 ['cancelled restore leaves current data intact',async s=>{let raw=JSON.stringify(valid());let r=runtime(s,raw,{approve:false});await r.restore(JSON.stringify({...valid(),budget:2000}));return r.current()===raw&&r.writes.length===0&&r.snapshot().budget===40000}],
 ['confirmed valid restore exits recovery',async s=>{let r=runtime(s,'{broken');let input=await r.restore(JSON.stringify(valid()));return input===''&&!r.blocked()&&r.writes.length===1&&JSON.parse(r.current()).data.tasks[0].name==='Original'}],
 ['read failure blocks writes',async s=>{let r=runtime(s,null,{failRead:true});r.save();return r.blocked()&&r.writes.length===0&&r.alerts.length>0}],
 ['write failure does not alter stored text',async s=>{let raw=JSON.stringify(valid());let r=runtime(s,raw,{failWrite:true});r.save();return r.current()===raw&&r.writes.length===0&&r.alerts.length===1}],
 ['fresh start does not write until save',async s=>{let r=runtime(s,null);return !r.blocked()&&r.writes.length===0&&r.snapshot().data.tasks.length===0}]
];

for(const [name,fn] of tests)test(name,async()=>assert.equal(await fn(script),true));

import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Cubies are indexed clockwise around U and D, with the four equatorial edges last.
const cf = [[8,9,20],[6,18,38],[0,36,47],[2,45,11],[29,26,15],[27,44,24],[33,53,42],[35,17,51]];
const ef = [[5,10],[7,19],[3,37],[1,46],[32,16],[28,25],[30,43],[34,52],[23,12],[21,41],[50,39],[48,14]];
const cc = ['URF','UFL','ULB','UBR','DFR','DLF','DBL','DRB'];
const ec = ['UR','UF','UL','UB','DR','DF','DL','DB','FR','FL','BL','BR'];
const cperm = [[3,0,1,2,4,5,6,7],[4,1,2,0,7,5,6,3],[1,5,2,3,0,4,6,7],[0,1,2,3,5,6,7,4],[0,2,6,3,4,1,5,7],[0,1,3,7,4,5,2,6]];
const cori = [[0,0,0,0,0,0,0,0],[2,0,0,1,1,0,0,2],[1,2,0,0,2,1,0,0],[0,0,0,0,0,0,0,0],[0,1,2,0,0,2,1,0],[0,0,1,2,0,0,2,1]];
const eperm = [[3,0,1,2,4,5,6,7,8,9,10,11],[8,1,2,3,11,5,6,7,4,9,10,0],[0,9,2,3,4,8,6,7,1,5,10,11],[0,1,2,3,5,6,7,4,8,9,10,11],[0,1,10,3,4,5,9,7,8,2,6,11],[0,1,2,11,4,5,6,10,8,9,3,7]];
const eori = [[0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0],[0,1,0,0,0,1,0,0,1,1,0,0],[0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,0,0,0,0,0,0,0,0,0],[0,0,0,1,0,0,0,1,0,0,1,1]];
const faces = 'URFDLB';
const C = Array.from({length:13},()=>Array(13).fill(0));
for(let n=0;n<=12;n++){C[n][0]=1;for(let k=1;k<=n;k++)C[n][k]=(C[n-1]?.[k-1]||0)+(C[n-1]?.[k]||0);}
const fact=[1,1,2,6,24,120,720,5040,40320];
function rank(p){let x=0;for(let i=0;i<p.length;i++){let c=0;for(let j=i+1;j<p.length;j++)if(p[j]<p[i])c++;x+=c*fact[p.length-1-i];}return x;}
function unrank(x,n){let a=Array.from({length:n},(_,i)=>i),p=[];for(let i=n-1;i>=0;i--){let q=Math.floor(x/fact[i]);x%=fact[i];p.push(a.splice(q,1)[0]);}return p;}
function sliceRank(a){let x=0,k=4;for(let i=11;i>=0;i--)if(a[i]){x+=C[i][k];k--;}return x;}
function sliceUnrank(x){let a=Array(12).fill(0),k=4;for(let i=11;i>=0&&k;i--)if(C[i][k]<=x){a[i]=1;x-=C[i][k--];}return a;}
function parse(s){s=s.trim();if(s.length!==54)return null;let cp=[],co=[],ep=[],eo=[];for(let i=0;i<8;i++){let f=cf[i],o=f.findIndex(j=>s[j]==='U'||s[j]==='D');if(o<0)return null;let a=s[f[(o+1)%3]],b=s[f[(o+2)%3]],id=cc.findIndex(t=>t[1]===a&&t[2]===b);if(id<0)return null;cp.push(id);co.push(o);}for(let i=0;i<12;i++){let a=s[ef[i][0]],b=s[ef[i][1]],id=ec.findIndex(t=>t[0]===a&&t[1]===b),o=0;if(id<0){id=ec.findIndex(t=>t[0]===b&&t[1]===a);o=1;}if(id<0)return null;ep.push(id);eo.push(o);}if(new Set(cp).size!==8||new Set(ep).size!==12||co.reduce((a,b)=>a+b,0)%3||eo.reduce((a,b)=>a+b,0)%2)return null;return {cp,co,ep,eo};}
function makeTable(size,decode,encode,perm,orient,base){let tab=new Uint16Array(size*18);for(let x=0;x<size;x++){let a=decode(x);for(let f=0;f<6;f++){let b=a;for(let t=0;t<3;t++){let d=Array(a.length);for(let i=0;i<a.length;i++)d[i]=orient?(b[perm[f][i]]+orient[f][i])%base:b[perm[f][i]];b=d;tab[x*18+f*3+t]=encode(b);}}}return tab;}
const twist=makeTable(2187,x=>{let a=Array(8).fill(0),sum=0;for(let i=6;i>=0;i--){a[i]=x%3;sum+=a[i];x=Math.floor(x/3);}a[7]=(3-sum%3)%3;return a;},a=>a.slice(0,7).reduce((x,y)=>x*3+y,0),cperm,cori,3);
const flip=makeTable(2048,x=>{let a=Array(12).fill(0),sum=0;for(let i=10;i>=0;i--){a[i]=x%2;sum+=a[i];x>>=1;}a[11]=sum%2;return a;},a=>a.slice(0,11).reduce((x,y)=>x*2+y,0),eperm,eori,2);
const slice=makeTable(495,sliceUnrank,sliceRank,eperm,null,0);
const p2moves=[0,1,2,4,7,9,10,11,13,16];
function permTable(n,perms){let size=fact[n],t=new Uint16Array(size*18);for(let x=0;x<size;x++){let a=unrank(x,n);for(let m of p2moves){let f=Math.floor(m/3),b=a;for(let j=0;j<=m%3;j++)b=perms[f].map(i=>b[i]);t[x*18+m]=rank(b);}}return t;}
const ct=permTable(8,cperm);
function subgroupTable(offset,n){let table=new Uint16Array(fact[n]*18);for(let x=0;x<fact[n];x++){let initial=Array.from({length:12},(_,i)=>i);let p=unrank(x,n);for(let i=0;i<n;i++)initial[offset+i]=offset+p[i];for(let m of p2moves){let b=initial;for(let j=0;j<=m%3;j++)b=eperm[Math.floor(m/3)].map(i=>b[i]);table[x*18+m]=rank(b.slice(offset,offset+n).map(v=>v-offset));}}return table;}
const et=subgroupTable(0,8),st=subgroupTable(8,4);
function pruning(aN,bN,at,bt,moves,rootA,rootB){let size=aN*bN,d=new Uint8Array(size);d.fill(255);let q=new Int32Array(size),head=0,tail=0,root=rootA*bN+rootB;d[root]=0;q[tail++]=root;while(head<tail){let x=q[head++],a=Math.floor(x/bN),b=x%bN,v=d[x]+1;for(let m of moves){let y=at[a*18+m]*bN+bt[b*18+m];if(d[y]===255){d[y]=v;q[tail++]=y;}}}return d;}
const all=Array.from({length:18},(_,i)=>i),goalSlice=sliceRank([0,0,0,0,0,0,0,0,1,1,1,1]);
const pt=pruning(2187,495,twist,slice,all,0,goalSlice),pf=pruning(2048,495,flip,slice,all,0,goalSlice);
const pc=pruning(40320,24,ct,st,p2moves,0,0),pe=pruning(40320,24,et,st,p2moves,0,0);
function solve(c,limit){let tw=c.co.slice(0,7).reduce((x,y)=>x*3+y,0),fl=c.eo.slice(0,11).reduce((x,y)=>x*2+y,0),sl=sliceRank(c.ep.map(x=>+(x>=8))),nodes=0,best=null,path=[],cp=c.cp.slice(),ep=c.ep.slice();
function move(f,t){for(let z=0;z<=t;z++){cp=cperm[f].map(i=>cp[i]);ep=eperm[f].map(i=>ep[i]);}}
function phase2(cr,er,sr,depth,last){if(++nodes>limit)return false;let h=Math.max(pc[cr*24+sr],pe[er*24+sr]);if(h>depth)return false;if(depth===0){if(cr===0&&er===0&&sr===0){best=path.slice();return true;}return false;}for(let m of p2moves){let f=Math.floor(m/3);if(f===last||(last>=0&&f%3===last%3&&f<last))continue;path.push(m);if(phase2(ct[cr*18+m],et[er*18+m],st[sr*18+m],depth-1,f))return true;path.pop();if(nodes>limit)return false;}return false;}
function phase1(a,b,s,depth,last){if(++nodes>limit)return;let h=Math.max(pt[a*495+s],pf[b*495+s]);if(h>depth)return;if(depth===0){if(a||b||s!==goalSlice)return;cp=c.cp.slice();ep=c.ep.slice();for(let m of path)move(Math.floor(m/3),m%3);let cr=rank(cp),er=rank(ep.slice(0,8)),sr=rank(ep.slice(8).map(x=>x-8));let max=Math.min(12,best?best.length-path.length-1:22-path.length);for(let d=Math.max(pc[cr*24+sr],pe[er*24+sr]);d<=max;d++){let length=path.length,found=phase2(cr,er,sr,d,last);path.length=length;if(found)break;if(nodes>limit)break;}return;}for(let m=0;m<18;m++){let f=Math.floor(m/3);if(f===last||(last>=0&&f%3===last%3&&f<last))continue;path.push(m);phase1(twist[a*18+m],flip[b*18+m],slice[s*18+m],depth-1,f);path.pop();if(nodes>limit)return;}}
for(let d=Math.max(pt[tw*495+sl],pf[fl*495+sl]);d<=12&&nodes<=limit;d++)phase1(tw,fl,sl,d,-1);return best;}
const input=process.env.MAKEFUN_INPUT_DIR||'/input',output=process.env.MAKEFUN_OUTPUT_DIR||'/output';
const geom=[];for(let f=0;f<6;f++)for(let r=0;r<3;r++)for(let col=0;col<3;col++){let x=col-1,y=1-r;geom.push(f===0?[x,1,r-1,0,1,0]:f===1?[1,y,1-col,1,0,0]:f===2?[x,y,1,0,0,1]:f===3?[x,-1,1-r,0,-1,0]:f===4?[-1,y,col-1,-1,0,0]:[1-col,y,-1,0,0,-1]);}
const rotation=geom.map(v=>geom.findIndex(w=>w.join(',')===[v[1],v[2],v[0],v[4],v[5],v[3]].join(',')));
const colors='RFULBD'; // old U,R,F,D,L,B become R,F,U,L,B,D
function rotate(s){let a=Array(54);for(let i=0;i<54;i++)a[rotation[i]]=colors[faces.indexOf(s[i])];return a.join('');}
const faceMap='RFULBD';
const jobs=[];for(let i=1;i<=10;i++){let id='i'+String(i).padStart(3,'0'),variants=[];try{let s=readFileSync(join(input,id,'cube.txt'),'utf8').trim();for(let axis=0;axis<3;axis++){variants.push(parse(s));s=rotate(s);}}catch{}jobs.push({id,variants,best:null});}
function searchJob(job,axis,budget){let c=job.variants[axis];if(!c)return;let result=solve(c,budget);if(!result)return;let mapped=result.map(m=>{let f=faces[Math.floor(m/3)];for(let j=0;j<axis;j++)f=faces[faceMap.indexOf(f)];return f+['','2',"'"][m%3];});if(!job.best||mapped.length<job.best.length)job.best=mapped;}
for(let job of jobs)for(let axis=0;axis<3;axis++)searchJob(job,axis,1000000);
jobs.sort((a,b)=>(b.best?.length??99)-(a.best?.length??99)||a.id.localeCompare(b.id));
for(let job of jobs)for(let axis=0;axis<3;axis++)searchJob(job,axis,9000000);
for(let job of jobs){mkdirSync(join(output,job.id),{recursive:true});writeFileSync(join(output,job.id,'solution.txt'),(job.best?.join(' ')||'')+'\n');}

import * as fs from 'node:fs';
const{MAKEFUN_INPUT_DIR:IN='/input',MAKEFUN_OUTPUT_DIR:OUT='/output'}=process.env;
const[DIV,VAL,REF,NAM,NA,NUM,CIRC]=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'].map((c)=>({e:c}));
const E=(v)=>v?.e!==undefined;
const N=(x)=>Number.isFinite(x)?x:NUM,fl=Math.floor;
const NT=/^\s*([+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?)\s*(%?)\s*$/;
const nm=(v)=>typeof v==='number'?v:v===null?0:E(v)?v:typeof v==='boolean'?(v?1:0):((m)=>m===null?VAL:m[5]==='%'?+m[1]/100:+m[1])(NT.exec(v));
const tx=(v)=>typeof v==='string'?v:v===null?'':E(v)?v:typeof v==='boolean'?(v?'TRUE':'FALSE'):''+Number(v.toPrecision(15));
const tb=(v)=>typeof v==='boolean'?v:E(v)?v:v===null?false:typeof v==='number'?v!==0:((u)=>u==='TRUE'?true:u==='FALSE'?false:VAL)(v.toUpperCase());
const K=(v)=>typeof v==='number'?0:typeof v==='string'?1:2;
const fill=(v,o)=>v===null?[0,'',false][K(o)]:v;
function C(a,b){
a=fill(a,b);b=fill(b,a);
const x=K(a),y=K(b);
if(x!==y)return x<y?-1:1;
if(x===1){const p=a.toLowerCase(),q=b.toLowerCase();return p<q?-1:p>q?1:0;}
return a<b?-1:a>b?1:0;
}
const TR=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function parse(s){
const ts=[];TR.lastIndex=0;let m;
while(TR.lastIndex<s.length&&(m=TR.exec(s))!==null)ts.push(m);
let i=0;
const op=(v)=>ts[i]?.[5]===v;
const cr=(s)=>[s.charCodeAt()-64,+s.slice(1)];
function expr(min){
let a=un();
while(op('%')){i++;a=['p',a];}
for(;;){
const t=ts[i],p=t&&PR[t[5]];
if(p===undefined||p<min)return a;
i++;a=['b',t[5],a,expr(p+1)];
}
}
function un(){
return op('-')||op('+')?['u',ts[i++][5],un()]:prim();
}
function prim(){
const t=ts[i++];
if(t[1])return['l',+t[1]];
if(t[2])return['l',t[2].slice(1,-1).replaceAll('""','"')];
if(t[3]){
const[p,q]=t[3].replaceAll('$','').split(':');
if(!q)return['r',...cr(p)];
const a=cr(p),b=cr(q);
return['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];
}
if(t[4]){
const w=t[4].toUpperCase();
if(op('(')){
i++;const g=[];
if(!op(')'))do{g.push(expr(0));}while(op(',')&&++i);
return i++,['f',w,g];
}
return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w',w];
}
const e=expr(0);return i++,e;
}
return expr(0);
}
function book(text){
const M=new Map(),fm=[];
for(const l of text.split('\n')){
if(l==='')continue;
const t=l.indexOf('\t'),s=l.slice(t+1);
const L={c:l.charCodeAt()-64,r:+l.slice(1,t),a:null,h:l.slice(0,t)};
if(s[0]==='='){L.a=parse(s.slice(1));fm.push(L);}
else L.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
M.set(L.r*32+L.c,L);
}
const rc=(n)=>n[0]==='g'?n.slice(1):n[0]==='r'?[n[1],n[2],n[1],n[2]]:null;
function nd(n,o){
if(n[0]==='r'){const x=M.get(n[2]*32+n[1]);if(x&&x.a!==null)o.push(x);}
else if(n[0]==='g'){for(const g of fm)if(g.c>=n[1]&&g.c<=n[3]&&g.r>=n[2]&&g.r<=n[4])o.push(g);}
else if(n[0]==='b'){nd(n[2],o);nd(n[3],o);}
else if(n[0]==='u'||n[0]==='p')nd(n[n.length-1],o);
else if(n[0]==='f')for(const a of n[2])nd(a,o);
return o;
}
const S=new Set();
for(const f of fm){
const n=new Set(),p=nd(f.a,[]);
while(p.length){
const x=p.pop();
if(x===f){S.add(f);break;}
if(!n.has(x)){n.add(x);p.push(...nd(x.a,[]));}
}
}
function V(c,r){
const x=M.get(r*32+c);
if(!x)return null;
if(x.a===null)return x.v;
if(S.has(x))return CIRC;
if(x.v===undefined){const v=ev(x.a);x.v=v===null?0:v;}
return x.v;
}
function cs(q){
const o=[];
for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(V(c,r));
return o;
}
function nums(a){
const o=[];
for(const g of a){
const q=rc(g);
if(q!==null)for(const v of cs(q)){if(E(v))return v;if(typeof v==='number')o.push(v);}
else{const v=nm(ev(g));if(E(v))return v;o.push(v);}
}
return o;
}
function look(v,l,t){
let f=-1;
for(let k=0;k<l.length;k++){
const x=l[k];
if(x===null||E(x)||K(x)!==K(v))continue;
const o=C(x,v);
if(t===0){if(o===0)return k;}
else if(t===1?o<=0:o>=0)f=k;
else break;
}
return f;
}
function ev(n){
switch(n[0]){
case'l':return n[1];
case'r':return V(n[1],n[2]);
case'g':return VAL;
case'w':return NAM;
case'u':if(n[1]==='+')return ev(n[2]);
case'p':{
const x=nm(ev(n[n.length-1]));
return E(x)?x:n[0]==='p'?x/100:x===0?0:-x;
}
case'f':{
const d=Object.hasOwn(F,n[1])?F[n[1]]:0;
return!d?NAM:n[2].length<d[0]||n[2].length>d[1]?VAL:d[2](n[2]);
}
default:return bin(n[1],ev(n[2]),ev(n[3]));
}
}
function bin(op,a,b){
if(op==='&'){const s=tx(a);if(E(s))return s;const t=tx(b);return E(t)?t:s+t;}
if(PR[op]===1){
if(E(a))return a;
if(E(b))return b;
const o=C(a,b);
return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;
}
const x=nm(a);
if(E(x))return x;
const y=nm(b);
if(E(y))return y;
if(op==='/')return y===0?DIV:N(x/y);
if(op==='^'){
if(x===0)return y===0?NUM:y<0?DIV:0;
const p=Math.pow(x,y);
return Number.isNaN(p)?NUM:N(p);
}
return N(op==='+'?x+y:op==='-'?x-y:x*y);
}
const wn=(n)=>{const x=nm(ev(n));return E(x)?x:x-x%1;};
const lk=(a)=>{const v=ev(a[0]);if(E(v))return v;if(v===null)return NA;const q=rc(a[1]);return q===null?VAL:[v,q];};
const A=(m)=>(a)=>{
const xs=nums(a);
if(E(xs))return xs;
let s=0,y=xs.length===0?0:xs[0];
for(const x of xs){s+=x;if(m===2?x<y:m===3&&x>y)y=x;}
return m===0?N(s):m===1?xs.length===0?DIV:N(s/xs.length):y;
};
const side=(l)=>(a)=>{
const t=tx(ev(a[0]));if(E(t))return t;
const n=a.length===2?wn(a[1]):1;if(E(n))return n;
return n<0?VAL:l?t.slice(0,n):n===0?'':t.slice(-n);
};
const dpart=(k)=>(a)=>{
let n=nm(ev(a[0]));if(E(n))return n;
n-=n%1;if(n<61||n>2958465)return NUM;
const t=new Date((n-25569)*864e5);
return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];
};
const F={
SUM:[0,,A(0)],AVERAGE:[0,,A(1)],MIN:[0,,A(2)],MAX:[0,,A(3)],
COUNT:[0,,(a)=>{let n=0;for(const g of a){const q=rc(g);if(q!==null){for(const v of cs(q))if(typeof v==='number')n++;}else{const v=ev(g);if(typeof v!=='object'&&!E(nm(v)))n++;}}return n;}],
IF:[2,3,(a)=>{const c=tb(ev(a[0]));return E(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;}],
VLOOKUP:[3,4,(a)=>{
const r=lk(a);if(E(r))return r;
const[v,q]=r,c=wn(a[2]);if(E(c))return c;
const p=a.length===4?tb(ev(a[3])):true;if(E(p))return p;
if(c<1)return VAL;if(c>q[2]-q[0]+1)return REF;
const k=look(v,cs([q[0],q[1],q[0],q[3]]),p?1:0);
return k<0?NA:V(q[0]+c-1,q[1]+k);
}],
INDEX:[2,3,(a)=>{
const q=rc(a[0]);if(q===null)return VAL;
let r=wn(a[1]);if(E(r))return r;
let c=1;
if(a.length===3){c=wn(a[2]);if(E(c))return c;}
else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}
return r<1||c<1?VAL:r>q[3]-q[1]+1||c>q[2]-q[0]+1?REF:V(q[0]+c-1,q[1]+r-1);
}],
MATCH:[2,3,(a)=>{
const r=lk(a);if(E(r))return r;
const[v,q]=r;let t=1;
if(a.length===3){t=wn(a[2]);if(E(t))return t;t=Math.sign(t);}
if(q[1]!==q[3]&&q[0]!==q[2])return NA;
const k=look(v,cs(q),t);
return k<0?NA:k+1;
}],
CONCAT:[0,,(a)=>{let s='';for(const g of a){const q=rc(g);for(const v of q!==null?cs(q):[ev(g)]){const t=tx(v);if(E(t))return t;s+=t;}}return s;}],
LEFT:[1,2,side(true)],RIGHT:[1,2,side(false)],
LEN:[1,1,(a)=>{const t=tx(ev(a[0]));return E(t)?t:t.length;}],
DATE:[3,3,(a)=>{
const p=a.map(wn);
for(const x of p)if(E(x))return x;
if(p[0]<1900||p[0]>9999)return NUM;
const q=p[0]*12+p[1]-3,y=fl(q/12),e=fl(y/400),o=y-e*400,s=e*146097+o*365+(o>>2)-(o/100|0)+((153*(q-y*12)+2)/5|0)+p[2]-693900;
return s<61||s>2958465?NUM:s;
}],
YEAR:[1,1,dpart(0)],MONTH:[1,1,dpart(1)],DAY:[1,1,dpart(2)],
};
return fm.map((f)=>{const v=V(f.c,f.r);return `${f.h}\t${E(v)?v.e:typeof v==='boolean'?(v?'TRUE':'FALSE'):typeof v==='string'?JSON.stringify(v):String(v)}\n`;}).join('');
}
for(const id of fs.readdirSync(IN)){
fs.mkdirSync(OUT+'/'+id,{recursive:true});fs.writeFileSync(OUT+'/'+id+'/values.txt',book(fs.readFileSync(IN+'/'+id+'/workbook.txt','utf8')));
}

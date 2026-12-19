const fs=require('fs');const D='.ua/intermediate/';
const g=JSON.parse(fs.readFileSync(D+'assembled-graph.json'));
const scan=JSON.parse(fs.readFileSync(D+'scan-result.json'));
const layers=JSON.parse(fs.readFileSync(D+'layers.normalized.json'));
let tour=JSON.parse(fs.readFileSync(D+'tour.normalized.json'));if(!Array.isArray(tour))tour=tour.tour;
const commit=process.argv[2];
const kg={version:'1.0.0',project:{name:scan.name,languages:scan.languages,frameworks:scan.frameworks,description:scan.description,analyzedAt:new Date().toISOString(),gitCommitHash:commit},nodes:g.nodes,edges:g.edges,layers,tour};
fs.writeFileSync(D+'assembled-graph.json',JSON.stringify(kg,null,2));
// lessons
const FL=new Set(['file','config','document','service','pipeline','table','schema','resource','endpoint']);
const fileNodes=new Map(g.nodes.filter(n=>FL.has(n.type)&&n.filePath).map(n=>[n.filePath,n]));
const orders=new Set(tour.map(s=>s.order));const detailed=new Set(JSON.parse(fs.readFileSync('.ua/tmp/lesson-batches.json')).flat().map(x=>x.filePath));
const files={};const warn=[];let ok=true;
const srcs=fs.readdirSync(D).filter(f=>/^code-lessons\.detailed\.\d+\.json$/.test(f)).sort();
if(srcs.length!==JSON.parse(fs.readFileSync('.ua/tmp/lesson-batches.json')).length)warn.push('partial lessons: only '+srcs.join(','));
for(const f of srcs){let d=JSON.parse(fs.readFileSync(D+f));d=d.files||d;for(const[k,v]of Object.entries(d)){if(files[k]){warn.push('dup lesson '+k);continue}files[k]=v}}
for(const k of Object.keys(files))if(!fileNodes.has(k)){delete files[k];warn.push('dropped unknown lesson '+k)}
for(const[p,n]of fileNodes)if(!files[p])files[p]={overview:n.summary,sections:[]};
let det=0,ov=0;
for(const[p,v]of Object.entries(files)){v.sections=(v.sections||[]).filter(s=>Array.isArray(s.lineRange)&&s.lineRange.length===2&&Number.isInteger(s.lineRange[0])&&Number.isInteger(s.lineRange[1])&&s.lineRange[0]>=1&&s.lineRange[0]<=s.lineRange[1]).slice(0,10);
 if(v.tourOrder!=null&&!orders.has(v.tourOrder))delete v.tourOrder;if(!v.overview)v.overview=fileNodes.get(p).summary;v.sections.length?det++:ov++;}
if(ok)fs.writeFileSync(D+'code-lessons.normalized.json',JSON.stringify({version:1,generatedAt:new Date().toISOString(),files},null,2));
console.log(JSON.stringify({lessonsOk:ok,detailed:det,overviewOnly:ov,warn}));

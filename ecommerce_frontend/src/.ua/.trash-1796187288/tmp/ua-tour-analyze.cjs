const fs=require('fs');
try{
const [inp,out]=process.argv.slice(2);
const g=JSON.parse(fs.readFileSync(inp,'utf8'));
const nodes=g.nodes||[],edges=g.edges||[],layers=g.layers||[];
const byId={};nodes.forEach(n=>byId[n.id]=n);
const fin={},fout={};nodes.forEach(n=>{fin[n.id]=new Set();fout[n.id]=new Set();});
edges.forEach(e=>{if(e.source===e.target)return;if(fin[e.target])fin[e.target].add(e.source);if(fout[e.source])fout[e.source].add(e.target);});
const rank=(m,k)=>nodes.map(n=>({id:n.id,[k]:m[n.id].size,name:n.name})).sort((a,b)=>b[k]-a[k]).slice(0,20);
const fanInRanking=rank(fin,'fanIn'),fanOutRanking=rank(fout,'fanOut');
const outs=nodes.map(n=>fout[n.id].size).sort((a,b)=>b-a),ins=nodes.map(n=>fin[n.id].size).sort((a,b)=>a-b);
const top10=outs[Math.max(0,Math.floor(nodes.length*0.1)-1)]||0,bot25=ins[Math.floor(nodes.length*0.25)]||0;
const EP=new Set(['index.ts','index.js','main.ts','main.js','main.tsx','index.tsx','app.ts','app.js','server.ts','server.js','main.py','app.py']);
const cand=nodes.map(n=>{let s=0;const fp=(n.filePath||n.name||'');const base=fp.split('/').pop();const depth=fp.split('/').length-1;
if(n.type==='document'){if(/^readme\.md$/i.test(fp))s+=5;else if(depth===0&&/\.md$/i.test(fp))s+=2;}
else if(n.type==='file'){if(EP.has(base)||EP.has(base.toLowerCase()))s+=3;if(depth<=1)s+=1;if(fout[n.id].size>=top10&&top10>0)s+=1;if(fin[n.id].size<=bot25)s+=1;}
return {id:n.id,score:s,name:n.name,summary:n.summary,type:n.type};}).sort((a,b)=>b.score-a.score);
const entryPointCandidates=cand.slice(0,5);
const start=(cand.find(c=>c.type==='file')||{}).id;
const order=[],depthMap={};if(start){const q=[start];depthMap[start]=0;while(q.length){const c=q.shift();order.push(c);edges.filter(e=>e.source===c&&(e.type==='imports'||e.type==='calls')).forEach(e=>{if(depthMap[e.target]===undefined&&byId[e.target]){depthMap[e.target]=depthMap[c]+1;q.push(e.target);}});}}
const byDepth={};order.forEach(id=>{(byDepth[depthMap[id]]=byDepth[depthMap[id]]||[]).push(id);});
const cat={documentation:['document'],infrastructure:['service','pipeline','resource'],data:['table','schema','endpoint'],config:['config']};
const nonCodeFiles={};for(const k in cat)nonCodeFiles[k]=nodes.filter(n=>cat[k].includes(n.type)).map(n=>({id:n.id,name:n.name,type:n.type,summary:n.summary}));
const rel=new Set(edges.filter(e=>e.type==='imports'||e.type==='calls').map(e=>e.source+'|'+e.target+'|'+e.type));
const clusters=[];const seen=new Set();
edges.forEach(e=>{if((e.type==='imports'||e.type==='calls')&&rel.has(e.target+'|'+e.source+'|'+e.type)){const k=[e.source,e.target].sort().join('|');if(seen.has(k))return;seen.add(k);const c=new Set([e.source,e.target]);
nodes.forEach(n=>{if(c.size>=5||c.has(n.id))return;let cnt=0;c.forEach(m=>{if(fout[n.id].has(m)||fin[n.id].has(m))cnt++;});if(cnt>=2)c.add(n.id);});
const arr=[...c];let ec=edges.filter(x=>c.has(x.source)&&c.has(x.target)).length;clusters.push({nodes:arr,edgeCount:ec});}});
clusters.sort((a,b)=>b.edgeCount-a.edgeCount);
const nodeSummaryIndex={};nodes.forEach(n=>nodeSummaryIndex[n.id]={name:n.name,type:n.type,summary:n.summary});
fs.writeFileSync(out,JSON.stringify({scriptCompleted:true,entryPointCandidates,fanInRanking,fanOutRanking,bfsTraversal:{startNode:start,order,depthMap,byDepth},nonCodeFiles,clusters:clusters.slice(0,10),layers:{count:layers.length,list:layers},nodeSummaryIndex,totalNodes:nodes.length,totalEdges:edges.length},null,1));
}catch(e){console.error(e);process.exit(1);}

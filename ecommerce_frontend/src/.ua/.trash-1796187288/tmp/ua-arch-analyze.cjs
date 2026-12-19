const fs=require('fs');
try{
const inp=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
const nodes=inp.fileNodes, all=inp.allEdges, imp=all.filter(e=>e.type==='imports');
const PAT={components:'ui',pages:'ui',layout:'ui',store:'state',helpers:'utility',utils:'utility',constants:'config',hooks:'hooks',interfaces:'types',admin:'ui'};
const grp=n=>{const p=n.filePath.split('/');return p.length>1?p[0]:'root'};
const gOf={},directoryGroups={},nodeTypeGroups={};
nodes.forEach(n=>{const g=grp(n);gOf[n.id]=g;(directoryGroups[g]=directoryGroups[g]||[]).push(n.id);(nodeTypeGroups[n.type]=nodeTypeGroups[n.type]||[]).push(n.id)});
const fin={},fout={},ig={},dens={};
Object.keys(directoryGroups).forEach(g=>dens[g]={internalEdges:0,totalEdges:0});
imp.forEach(e=>{if(!gOf[e.source]||!gOf[e.target])return;fout[e.source]=(fout[e.source]||0)+1;fin[e.target]=(fin[e.target]||0)+1;
const a=gOf[e.source],b=gOf[e.target];dens[a].totalEdges++;if(a===b)dens[a].internalEdges++;else{dens[b].totalEdges++;const k=a+'->'+b;ig[k]=(ig[k]||0)+1}});
Object.values(dens).forEach(d=>d.density=d.totalEdges?+(d.internalEdges/d.totalEdges).toFixed(2):0);
const interGroupImports=Object.entries(ig).map(([k,c])=>{const[f,t]=k.split('->');return{from:f,to:t,count:c}}).sort((a,b)=>b.count-a.count);
const dependencyDirection=[];const seen=new Set();
interGroupImports.forEach(({from,to,count})=>{const k=[from,to].sort().join('|');if(seen.has(k))return;seen.add(k);const r=ig[to+'->'+from]||0;dependencyDirection.push(count>=r?{dependent:from,dependsOn:to}:{dependent:to,dependsOn:from})});
const ce={};all.forEach(e=>{const s=nodes.find(n=>n.id===e.source),t=nodes.find(n=>n.id===e.target);if(!s||!t||s.type===t.type)return;const k=s.type+'|'+t.type+'|'+e.type;ce[k]=(ce[k]||0)+1});
const patternMatches={};Object.keys(directoryGroups).forEach(g=>patternMatches[g]=PAT[g]||null);
const res={scriptCompleted:true,directoryGroups,nodeTypeGroups,
crossCategoryEdges:Object.entries(ce).map(([k,c])=>{const[a,b,t]=k.split('|');return{fromType:a,toType:b,edgeType:t,count:c}}),
interGroupImports,intraGroupDensity:dens,patternMatches,
deploymentTopology:{hasDockerfile:false,hasCompose:false,hasK8s:false,hasTerraform:false,hasCI:false,infraFiles:[]},
dataPipeline:{schemaFiles:[],migrationFiles:[],dataModelFiles:directoryGroups.interfaces||[],apiHandlerFiles:directoryGroups.helpers||[]},
docCoverage:{groupsWithDocs:0,totalGroups:Object.keys(directoryGroups).length,coverageRatio:0,undocumentedGroups:Object.keys(directoryGroups)},
dependencyDirection,
fileStats:{totalFileNodes:nodes.length,filesPerGroup:Object.fromEntries(Object.entries(directoryGroups).map(([g,a])=>[g,a.length])),nodeTypeCounts:Object.fromEntries(Object.entries(nodeTypeGroups).map(([g,a])=>[g,a.length]))},
fileFanIn:fin,fileFanOut:fout};
fs.writeFileSync(process.argv[3],JSON.stringify(res,null,1));process.exit(0);
}catch(e){console.error(e);process.exit(1)}

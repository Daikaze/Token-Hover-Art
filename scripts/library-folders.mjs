
export const ALL="all", UNFILED="";
export function normalizeLibrary(raw,paths){
 const allowed=new Set(paths), ids=new Set(), names=new Set(), folders=[];
 for(const entry of Array.isArray(raw?.folders)?raw.folders:[]){
   const id=typeof entry?.id==="string"?entry.id:"",name=typeof entry?.name==="string"?entry.name.trim().slice(0,80):"";
   if(!id||id===ALL||!name||ids.has(id)||names.has(name.toLowerCase()))continue;
   ids.add(id);names.add(name.toLowerCase());folders.push({id,name});
   if(folders.length===100)break;
 }
 const assigned=new Map();
 for(const entry of Array.isArray(raw?.assignments)?raw.assignments:[])if(allowed.has(entry?.path)&&ids.has(entry?.folder))assigned.set(entry.path,entry.folder);
 return {folders,assignments:Array.from(assigned,([path,folder])=>({path,folder}))};
}
export function editLibrary(raw,paths,action){
 const state=normalizeLibrary(raw,paths);
 const name=String(action.name??"").trim().slice(0,80);
 if(action.type==="create"||action.type==="rename"){
   if(!name)throw Error("Enter a folder name.");
   if(state.folders.some(f=>f.id!==action.id&&f.name.toLowerCase()===name.toLowerCase()))throw Error("A folder with that name already exists.");
   if(action.type==="create"){
     if(state.folders.length>=100)throw Error("Maximum 100 folders.");
     if(!action.id||action.id===ALL||state.folders.some(f=>f.id===action.id))throw Error("Invalid folder ID.");
     state.folders.push({id:action.id,name});
   }else{
     const folder=state.folders.find(f=>f.id===action.id);if(!folder)throw Error("Folder no longer exists.");
     folder.name=name;
   }
 }else if(action.type==="delete"){
   state.folders=state.folders.filter(f=>f.id!==action.id);
   state.assignments=state.assignments.filter(a=>a.folder!==action.id);
 }else if(action.type==="move"){
   if(!paths.includes(action.path))throw Error("Image no longer exists in the gallery.");
   if(action.id!==UNFILED&&!state.folders.some(f=>f.id===action.id))throw Error("Folder no longer exists.");
   state.assignments=state.assignments.filter(a=>a.path!==action.path);
   if(action.id!==UNFILED)state.assignments.push({path:action.path,folder:action.id});
 }else throw Error("Unknown folder action.");
 return state;
}
export function folderOf(state,path){return state.assignments.find(a=>a.path===path)?.folder??UNFILED;}
export function validFilter(state,id){return id===ALL||id===UNFILED||state.folders.some(f=>f.id===id)?id:ALL;}
export function inFolder(state,path,id){return id===ALL||folderOf(state,path)===id;}
export function folderOptions(state,paths,selected,includeAll=true){
 const rows=[...(includeAll?[{id:ALL,name:"All images"}]:[]),{id:UNFILED,name:"Unfiled"},...state.folders];
 const counts=new Map();for(const path of new Set(paths)){const id=folderOf(state,path);counts.set(id,(counts.get(id)||0)+1);}
 return rows.map(f=>({...f,count:f.id===ALL?new Set(paths).size:counts.get(f.id)||0,selected:f.id===selected}));
}

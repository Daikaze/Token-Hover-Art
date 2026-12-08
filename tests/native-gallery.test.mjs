import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

globalThis.CONST = {
  IMAGE_FILE_EXTENSIONS: {png: true, webp: true},
  VIDEO_FILE_EXTENSIONS: {webm: true}
};
class FakeApplicationV2 {
  constructor(options) { this.options=options; this.rendered=false; this.renderCount=0; }
  async _prepareContext() { return {core: true}; }
  _canRender() {}
  _onRender() {}
  _onClose() { this.rendered=false; }
  async render() { this.rendered=true; this.renderCount++; return this; }
  bringToFront() { this.broughtForward=true; }
}
globalThis.foundry = {
  applications: {api: {
    ApplicationV2: FakeApplicationV2,
    HandlebarsApplicationMixin: Base => Base
  }},
  helpers: {media: {VideoHelper: {hasVideoExtension: path => /[.]webm$/i.test(path)}}},
  utils: {getProperty: (obj,path) => path.split(".").reduce((v,key)=>v?.[key],obj)}
};
globalThis.game = {
  user: {isGM:true,can:()=>false},
  i18n: {localize: value=>value},
  settings: {get:(_namespace,key)=>key==="defaultFilter"?"*.png":false}
};
const {HoverArtGallery} = await import("../scripts/native-gallery.mjs");
const actor = {
  id:"npc1",name:"Goblin",isToken:false,isOwner:true,pack:null,
  prototypeToken:{flags:{}},
  getFlag(_mod,key) {
    if (key==="images") return ["art/goblin.png","art/goblin-alt.webp"];
    if (key==="folders") return [];
    return null;
  }
};

test("native V14 editor uses core frame, resizing and minimization", ()=>{
  const o=HoverArtGallery.DEFAULT_OPTIONS;
  assert.equal(o.window.frame,true);
  assert.equal(o.window.resizable,true);
  assert.equal(o.window.minimizable,true);
  assert.ok(o.position.height>0 && o.position.width>0);
  assert.equal(o.classes[0],"token-hover-art");
  assert.equal(o.actions["browse"] instanceof Function,true);
  assert.equal(o.actions["remove-folder"] instanceof Function,true);
});
test("gallery opens once per Actor and returns the same native ApplicationV2 window", async()=>{
  const app=HoverArtGallery.open(actor);
  assert.ok(app instanceof HoverArtGallery);
  assert.equal(app.options.id,"token-hover-art-gallery-npc1");
  assert.equal(HoverArtGallery.open(actor),app);
  assert.equal(app.rendered,true);
  assert.equal(app.broughtForward,true);
  const data=await app._prepareContext({});
  assert.equal(data.core,true);
  assert.equal(data.editable,true);
  assert.equal(data.manualImages.length,2);
  assert.equal(data.manualImages[1].isLast,true);
  HoverArtGallery.refreshIfOpen(actor);
  assert.ok(app.renderCount>=2);
  app._onClose({});
  const reopened=HoverArtGallery.open(actor);
  assert.notEqual(reopened,app);
});
test("gallery rights block users without GM or gallery-owner access", ()=>{
  game.user.isGM=false;
  assert.equal(HoverArtGallery.open(actor),null);
  assert.throws(()=>new HoverArtGallery(actor),/permission denied/);
  game.user.isGM=true;
});
test("manifest + CSS isolate native application, preserving token HUD and individual size code", ()=>{
  const manifest=JSON.parse(readFileSync(new URL("../module.json",import.meta.url),"utf8"));
  assert.match(manifest.version,/^\d+\.\d+\.\d+$/);
  assert.equal(manifest.download,`https://github.com/Daikaze/Token-Hover-Art/releases/download/v${manifest.version}/module.zip`);
  const main=readFileSync(new URL("../scripts/main.mjs",import.meta.url),"utf8");
  const hud=readFileSync(new URL("../scripts/token-hud.mjs",import.meta.url),"utf8");
  assert.ok(main.includes('from "./native-gallery.mjs"'));
  assert.ok(hud.includes('from "./native-gallery.mjs"'));
  assert.ok(main.includes('Hooks.on("updateActor"'));
  const css=readFileSync(new URL("../styles/token-hover-art.css",import.meta.url),"utf8");
  assert.ok(css.includes(".application.token-hover-art .window-content"));
  assert.ok(css.includes("@container tha-gallery-window"));
  const appV2=readFileSync(new URL("../scripts/native-gallery.mjs",import.meta.url),"utf8");
  assert.ok(!appV2.includes("getDocumentSheetClass()"));
  const display=readFileSync(new URL("../scripts/display-layout.mjs",import.meta.url),"utf8");
  assert.ok(display.includes("getCharacterKey(token)"));
});

test("folder filtering retains original image indexes and owner permission",async()=>{
 const flags={images:["a.png","b.webp"],folders:[],libraryFoldersV1:{folders:[{id:"combat",name:"Combat"}],assignments:[{path:"b.webp",folder:"combat"}]}};
 const owner={...actor,id:"owner1",getFlag:(_m,k)=>flags[k]??null,async setFlag(_m,k,v){flags[k]=v;}};
 const {changeLibraryFolder}=await import("../scripts/hover-art-data.mjs");
 const app=new HoverArtGallery(owner);app._libraryFilter="combat";
 let data=await app._prepareContext({});assert.equal(data.manualImages.length,1);assert.equal(data.manualImages[0].index,1);
 await changeLibraryFolder(owner,{type:"move",path:"b.webp",id:""});data=await app._prepareContext({});assert.equal(data.manualImages.length,0);
 game.user.isGM=false;try{await assert.rejects(changeLibraryFolder(owner,{type:"delete",id:"combat"}),/permission denied/);}finally{game.user.isGM=true;}
});

test("real non-GM owner can open gallery and organize art without browse/upload permissions",async()=>{
 const original=game.settings.get;game.user.isGM=false;game.settings.get=(_m,k)=>k==="ownersManageGallery"?true:k==="defaultFilter"?"*.png":false;
 const flags={images:["a.png"],folders:[]};
 const owned={...actor,id:"player1",isOwner:false,testUserPermission:(user,level)=>user===game.user&&level==="OWNER",getFlag:(_m,k)=>flags[k]??null,async setFlag(_m,k,v){flags[k]=v;}};
 const {canManageGallery,changeLibraryFolder,getBaseActor}=await import("../scripts/hover-art-data.mjs");
 try{
  assert.equal(canManageGallery(owned),true);
  const app=HoverArtGallery.open(owned);assert.ok(app);
  const ctx=await app._prepareContext({});assert.equal(ctx.editable,true);assert.equal(ctx.canBrowse,false);assert.equal(ctx.canScan,false);
  await changeLibraryFolder(owned,{type:"create",id:"combat",name:"Combat"});
  await changeLibraryFolder(owned,{type:"move",id:"combat",path:"a.png"});
  assert.equal(flags.libraryFoldersV1.assignments[0].folder,"combat");
  const other={...owned,id:"other",testUserPermission:()=>false};
  assert.equal(canManageGallery(other),false);await assert.rejects(changeLibraryFolder(other,{type:"create",id:"x",name:"X"}),/permission denied/);
  game.actors=new Map([[owned.id,owned]]);const synthetic={isToken:true,token:{actorId:owned.id}};assert.equal(getBaseActor(synthetic),owned);assert.equal(canManageGallery(synthetic),true);
 }finally{game.settings.get=original;game.user.isGM=true;delete game.actors;}
});
test("owner setting migration enables once and respects later GM opt-out",async()=>{
 const {enableOwnerAccessOnUpgrade}=await import("../scripts/settings.mjs");
 const original=game.settings;const values={ownersManageGallery:false,ownerAccessRevision:0};
 game.settings={get:(_m,k)=>values[k],set:async(_m,k,v)=>{values[k]=v;}};
 try{assert.equal(await enableOwnerAccessOnUpgrade(),true);assert.equal(values.ownersManageGallery,true);values.ownersManageGallery=false;assert.equal(await enableOwnerAccessOnUpgrade(),false);assert.equal(values.ownersManageGallery,false);}finally{game.settings=original;}
});

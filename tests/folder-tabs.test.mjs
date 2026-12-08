import test from "node:test";import assert from "node:assert/strict";import {readFileSync} from "node:fs";import {bindFolderTabs} from "../scripts/folder-tabs.mjs";
test("folder tab clicks select including empty Unfiled ID and do not duplicate on rebinding",()=>{
 const calls=[];let stopped=0;const buttons=["all","","combat"].map(id=>({dataset:{libraryTab:id},getAttribute:()=>null}));
 const root={querySelector:()=>({querySelectorAll:()=>buttons})};const click=b=>b.onclick({preventDefault(){},stopPropagation(){stopped++;}});
 bindFolderTabs(root,id=>calls.push(id));bindFolderTabs(root,id=>calls.push(id));buttons.forEach(click);assert.deepEqual(calls,["all","","combat"]);assert.equal(stopped,3);
 buttons[2].disabled=true;click(buttons[2]);assert.equal(calls.length,3);
});
test("both templates use clickable folder tabs and HUD has explicit contrast",()=>{
 const read=p=>readFileSync(new URL("../"+p,import.meta.url),"utf8");
 for(const p of ["templates/hud-palette.hbs","templates/gallery-sheet.hbs"]){const s=read(p);assert.match(s,/button type="button" class="tha-folder-tab/);assert.match(s,/data-library-tab="{{id}}"/);assert.doesNotMatch(s,/name="(?:thaHudFolder|libraryFilter)"/);}
 const css=read("styles/token-hover-art.css");assert.match(css,/color: #f4f0e8;\s*background: #17171b;/);
 const hud=read("scripts/token-hud.mjs");assert.match(hud,/grid\.replaceWith\(nextGrid\)/);
});

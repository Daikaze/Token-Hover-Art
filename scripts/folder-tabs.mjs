// Explicit button listeners avoid Foundry's reserved tab action and keep native keyboard clicks.
export function bindFolderTabs(root,onSelect){
 const nav=root?.querySelector(".tha-folder-tabs");
 if(!nav)return;
 const buttons=Array.from(nav.querySelectorAll("button[data-library-tab]"));
 for(const button of buttons)button.onclick=event=>{
   event.preventDefault();event.stopPropagation();
   if(button.disabled)return;
   onSelect(button.dataset.libraryTab);
 };
 const active=buttons.find(b=>b.getAttribute("aria-pressed")==="true");
 if(active&&Number.isFinite(active.offsetLeft)&&Number.isFinite(nav.clientWidth)){
   const left=active.offsetLeft-nav.offsetLeft;
   if(left<nav.scrollLeft)nav.scrollLeft=Math.max(0,left-4);
   else if(left+active.offsetWidth>nav.scrollLeft+nav.clientWidth)nav.scrollLeft=Math.max(0,left+active.offsetWidth-nav.clientWidth+4);
 }
}

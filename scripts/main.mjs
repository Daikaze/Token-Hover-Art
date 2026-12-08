import { TEMPLATES } from "./constants.mjs";
import { registerSettings, enableOwnerAccessOnUpgrade } from "./settings.mjs";
import { addColorFields } from "./color-fields.mjs";
import { getBaseActor, canManageGallery, hasModuleFlagChange } from "./hover-art-data.mjs";
import { HoverArtGallery } from "./native-gallery.mjs";
import { loadPaletteTemplate, onRenderTokenHUD, refreshTokenHUD, closeHoverArtPalette, refreshGalleryHUD } from "./token-hud.mjs";
import {
  activateMoveKey, onHoverToken, refreshTokenDisplay, onDeleteToken, preloadSceneArt, refreshDisplay, hideDisplay
} from "./hover-display.mjs";
import { preloadTemplates } from "./compat.mjs";

Hooks.once("init", () => {
  registerSettings(refreshDisplay);
  preloadTemplates([TEMPLATES.GALLERY_SHEET]);
  loadPaletteTemplate();
  activateMoveKey();
});

Hooks.on("renderSettingsConfig", addColorFields);
Hooks.once("ready",()=>{
  void enableOwnerAccessOnUpgrade().catch(error=>console.error("token-hover-art | Owner access migration failed",error));
});

/* -------------------------------------------- */
/*  Actor sheet button                          */
/* -------------------------------------------- */

/**
 * @param {Actor} sheetActor  The Actor of an actor sheet.
 * @returns {Actor|null}      The base Actor, if the current user may manage its gallery.
 */
function getGalleryActor(sheetActor) {
  return canManageGallery(sheetActor) ? getBaseActor(sheetActor) : null;
}

/**
 * Add a "Hover Art" button to the header of Application V1 actor sheets (all sheets in v11 and v12, and the V1
 * sheets that some systems still use in v13). Only users who may manage the gallery see it (see
 * canManageGallery). For an unlinked token, it opens the gallery of the base Actor.
 */
Hooks.on("getActorSheetHeaderButtons", (sheet, buttons) => {
  const actor = getGalleryActor(sheet.actor??sheet.document);
  if ( !actor ) return;
  buttons.unshift({
    label: "TOKEN_HOVER_ART.Gallery.Button",
    class: "token-hover-art",
    icon: "fas fa-images",
    onclick: () => HoverArtGallery.open(actor)
  });
});

/**
 * The same button for ApplicationV2 actor sheets. Core fires this hook from v13; v12 ApplicationV2 has no
 * header controls hook, so the hook does nothing there.
 */
Hooks.on("getHeaderControlsActorSheetV2", (sheet, controls) => {
  const actor = getGalleryActor(sheet.actor??sheet.document);
  if ( !actor ) return;
  if (controls.some(control => control.action === "tokenHoverArtGallery")) return;
  controls.push({
    action: "tokenHoverArtGallery",
    icon: "fas fa-images",
    label: "TOKEN_HOVER_ART.Gallery.Button",
    onClick: () => HoverArtGallery.open(actor)
  });
});

// Some third-party V2 sheets do not expose the header-controls hook to players.
// Add a visible native button directly to the sheet frame as an independent entry point.
export function addOwnerGalleryButton(sheet,html){
  const actor=getGalleryActor(sheet.actor??sheet.document);
  if(!actor)return;
  const root=html?.querySelector?html:html?.[0]??sheet.element;
  const header=root?.querySelector?.(".window-header");
  if(!header||header.querySelector(".tha-owner-gallery-button"))return;
  const b=document.createElement("button");
  b.type="button";b.className="header-control icon fa-solid fa-images tha-owner-gallery-button";
  b.title=game.i18n.localize("TOKEN_HOVER_ART.Gallery.Title");b.setAttribute("aria-label",b.title);
  b.addEventListener("click",event=>{event.preventDefault();event.stopPropagation();if(canManageGallery(actor))HoverArtGallery.open(actor);});
  const close=header.querySelector('[data-action="close"]');
  if(close?.parentElement===header)header.insertBefore(b,close);else header.append(b);
}
Hooks.on("renderActorSheetV2",addOwnerGalleryButton);
Hooks.on("renderActorSheet",addOwnerGalleryButton);

/* -------------------------------------------- */
/*  Token HUD and hover display                 */
/* -------------------------------------------- */

/** A change of the token's art or secret state, by any user, updates the HUD palette and the hover display. */
/** Refresh only this module's open gallery when its Actor flags are changed. */
Hooks.on("updateActor", (actor, change) => {
  if (hasModuleFlagChange(change)
      || foundry.utils.hasProperty(change, "prototypeToken.flags.token-hover-art")) {
    HoverArtGallery.refreshIfOpen(actor);
    refreshGalleryHUD(actor);
  }
});

Hooks.on("updateToken", (tokenDoc, change) => {
  if ( !hasModuleFlagChange(change) ) return;
  refreshTokenHUD(tokenDoc);
  refreshTokenDisplay(tokenDoc);
});

Hooks.on("renderTokenHUD", onRenderTokenHUD);
Hooks.on("hoverToken", onHoverToken);
Hooks.on("deleteToken", onDeleteToken);
Hooks.on("canvasReady", preloadSceneArt);
Hooks.on("canvasTearDown", () => { hideDisplay(); closeHoverArtPalette(); });

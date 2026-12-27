import { safe } from "./safe";
import { definePlugin, routerHook } from "@decky/api";
import {
  afterPatch,
  createReactTreePatcher,
  findInReactTree,
} from "@decky/ui";
import { cloneElement, createElement, useEffect, useState } from "react";
import { Panel, RowActions } from "./Panel";
import { watchHeader } from "./header";
import { watchMouse } from "./focus";
import { AddonPage, watchAddonGames } from "./AddonPage";
import { Addon, openAddons, ownerOf, useAddons } from "./addons";
import { Home } from "./home/Home";
import { SettingsPanel } from "./SettingsPanel";
import { setupTheme } from "./theme";
import { watchGames } from "./data";
import { watchRetroPages } from "./retro";
import { watchUpdates } from "./update";
import { installSounds } from "./sounds";
import { Guard } from "./Guard";
import { UninstallButton, pageShortcuts } from "./gameActions";
import { markUnloaded } from "./lifecycle";

const ROUTE = "/library/app/:appid";
const HOME = "/library/home";

// Steam store games only: shortcuts (Tender/RomM and other non-Steam apps) keep their own page untouched.
function isSteamGame(overview: any): boolean {
  return overview?.app_type === 1 && safe(() => !overview.BIsModOrShortcut?.(), false);
}

// Each loaded copy of the plugin marks its own wrappers. After unload (uninstall, update) the old
// wrappers may still sit on mounted elements, so they turn into pass-throughs.
const MARK = Symbol("vistazo");
let active = true;
// Set while the open home, drawn through this copy's wrapper, shows a newer copy's screen.
let homeTaken = false;
const isOurs = (x: any) => !!x && x[MARK] === true;
const ours = <T,>(x: T): T => {
  (x as any)[MARK] = true;
  return x;
};

type After = (props: any, out: any) => any;
const wrapCache = new Map<string, WeakMap<object, any>>();

// Steam renders the app page through nested function / memo components. To change their output we
// swap the element's type for a wrapper that calls the original and post-processes the result.
// Wrappers are cached per original type so React keeps the same identity and never remounts.
function wrapType(el: any, tag: string, after: After) {
  const orig = el?.type;
  if (!orig || isOurs(orig)) return;
  let cache = wrapCache.get(tag);
  if (!cache) wrapCache.set(tag, (cache = new WeakMap()));
  let w = cache.get(orig);
  if (!w) {
    const run = (props: any, out: any) => {
      if (!active && !(tag === "home" && homeTaken)) return out;
      try {
        return after(props, out);
      } catch (e) {
        console.error(`[Vistazo] ${tag}`, e);
        return out;
      }
    };
    const wrapFn = (fn: Function) =>
      ours(function (this: any, props: any, ref: any) {
        return run(props, fn.call(this, props, ref));
      });
    if (typeof orig === "function" && orig.prototype?.isReactComponent) {
      const Base = orig as any;
      // Steam's class components are MobX observers: on first render MobX installs its reactive render
      // as an own property via Object.defineProperty, after which the prototype render is bypassed.
      // Other plugins may wrap the same class the same way, so we chain instead of replacing:
      // intercept that defineProperty for this instance and wrap whatever render ends up installed.
      const wrapOwn = (self: any, fn: Function) =>
        ours(function (...r: any[]) {
          return run(self.props, fn.apply(self, r));
        });
      const needsWrap = (d: PropertyDescriptor | undefined) =>
        !!d && typeof d.value === "function" && !isOurs(d.value);
      const adoptOwnRender = (self: any) => {
        const d = Object.getOwnPropertyDescriptor(self, "render");
        if (needsWrap(d)) {
          Object.defineProperty(self, "render", {
            ...d,
            value: wrapOwn(self, d!.value),
          });
        }
      };
      w = class extends Base {
        constructor(...args: any[]) {
          super(...args);
          adoptOwnRender(this);
        }
        render(...rargs: any[]) {
          const self = this as any;
          const define = Object.defineProperty;
          Object.defineProperty = function (
            o: any,
            k: PropertyKey,
            d: PropertyDescriptor,
          ) {
            if (o === self && k === "render" && needsWrap(d))
              d = { ...d, value: wrapOwn(self, d.value) };
            return define.call(Object, o, k, d);
          } as typeof Object.defineProperty;
          let out;
          try {
            out = super.render(...rargs);
          } finally {
            Object.defineProperty = define;
          }
          adoptOwnRender(self);
          return run(self.props, out);
        }
      };
      ours(w);
    } else if (typeof orig === "function") {
      w = wrapFn(orig);
    } else if (typeof orig === "object" && typeof orig.type === "function") {
      w = { ...orig, type: wrapFn(orig.type), [MARK]: true }; // React.memo
    } else if (typeof orig === "object" && typeof orig.render === "function") {
      w = { ...orig, render: wrapFn(orig.render), [MARK]: true }; // forwardRef
    } else {
      return;
    }
    cache.set(orig, w);
  }
  el.type = w;
}

// One console line per broken hook, not one per render, so a Steam update that moves things is visible.
const reported = new Set<string>();
function missed(what: string) {
  if (reported.has(what)) return;
  reported.add(what);
  console.warn(`[Vistazo] ${what}: Steam's page changed shape; leaving it as is`);
}

function findAll(node: any, pred: (x: any) => boolean, acc: any[] = []): any[] {
  if (!node || typeof node !== "object") return acc;
  if (Array.isArray(node)) {
    for (const n of node) findAll(n, pred, acc);
    return acc;
  }
  if (pred(node)) {
    acc.push(node);
    return acc;
  }
  return findAll(node.props?.children, pred, acc);
}

// Body under the hero renders a list: [play bar, cloud status, …, tabs]. The tabs entry is a focus
// wrapper around the tab-strip host. Put the panel right before it.
const isTabsHost = (x: any) =>
  x?.props?.fnOnCancelFromTabHeader !== undefined && x?.props?.setSections;
const isBody = (x: any) =>
  x?.props?.onGameInfoToggle !== undefined &&
  x?.props?.setSections &&
  x?.props?.overview;

// A game that is an add-on's own entry in Steam (a RomM game, say) gets the same first screen,
// with what the add-on hands over. Any non-Steam entry may be one: what is put on its page looks
// it up and stays out of the way when it is not.
const isOwnGame = (overview: any) => !!overview && safe(() => !!overview.BIsShortcut?.(), false);
// The add-on whose page this entry gets.
const shownOwner = (appid: number): Addon | null => ownerOf(appid);

// Steam's play row: [play button, last session and play time, controller and settings buttons].
// What add-ons offer to do with the game goes right after the play button, inside the row.
const isPlayStats = (x: any) => x?.props?.statusPanelType !== undefined && x?.props?.overview;
function afterPlayBar(props: any, out: any) {
  if (!isSteamGame(props?.overview)) return out;
  const row = findInReactTree(
    out,
    (x: any) => Array.isArray(x?.props?.children) && x.props.children.some(isPlayStats),
  );
  if (!row) {
    // The row is drawn a component or two deeper (same props); follow them.
    for (const inner of findAll(out, isBody)) wrapType(inner, "play-bar", afterPlayBar);
    return out;
  }
  const kids: any[] = row.props.children;
  if (!kids.some((c: any) => c?.key === "vistazo-acts"))
    kids.splice(kids.findIndex(isPlayStats), 0, createElement(RowSwitch, { key: "vistazo-acts", appid: props.overview.appid }));
  // The one that uninstalls it goes last, in the same group as Steam's own small buttons, so left and
  // right go through the three of them in order; at the end of the row should there be no such group.
  const group = kids[kids.length - 1];
  const buttons: any[] = !isPlayStats(group) && Array.isArray(group?.props?.children) ? [...group.props.children] : kids;
  if (!buttons.some((c: any) => c?.key === "vistazo-bin"))
    buttons.push(createElement(BinSwitch, { key: "vistazo-bin", appid: props.overview.appid }));
  if (buttons !== kids) kids[kids.length - 1] = cloneElement(group, undefined, ...buttons);
  return out;
}

function afterBody(props: any, out: any) {
  const overview = props?.overview;
  const own = isOwnGame(overview);
  if (!own && !isSteamGame(overview)) return out;
  const list = findInReactTree(
    out,
    (x: any) =>
      Array.isArray(x?.props?.children) &&
      x.props.children.some((c: any) => c && findInReactTree(c, isTabsHost)),
  );
  if (!list) {
    // Steam nests the body one component deeper (same props); follow it.
    for (const inner of findAll(out, isBody))
      wrapType(inner, "body-inner", afterBody);
    return out;
  }
  const children: any[] = list.props.children;
  if (!own) for (const c of children) if (isBody(c)) wrapType(c, "play-bar", afterPlayBar);
  const idx = children.findIndex(
    (c: any) => c && findInReactTree(c, isTabsHost),
  );
  // Keep the original tabs in the same boundary as the replacement. If the panel
  // cannot render, the player can still navigate Steam's own page.
  if (idx >= 0 && children[idx]?.key !== "vistazo-tabs") {
    children[idx] = createElement(TabsSwitch, {
      key: "vistazo-tabs", own, appid: overview.appid, sticky: !!props.bStickyHeader,
    }, children[idx]);
  }
  // X and Y for the whole page. An element inside that uses one of them itself keeps it.
  if (!own && idx >= 0) list.props = { ...list.props, ...pageShortcuts(overview.appid) };
  return out;
}

function afterDetails(props: any, out: any) {
  if (!isSteamGame(props?.overview) && !isOwnGame(props?.overview)) return out;
  for (const body of findAll(out, isBody)) wrapType(body, "body", afterBody);
  return out;
}

function patchAppPage() {
  return routerHook.addPatch(ROUTE, (tree: any) => {
    const routeProps = findInReactTree(tree, (x: any) => x?.renderFunc);
    if (!routeProps) {
      missed("route");
      return tree;
    }
    const handler = createReactTreePatcher(
      [
        (t: any) =>
          findInReactTree(t, (x: any) => x?.props?.children?.props?.overview)
            ?.props?.children,
      ],
      (_: any, ret: any) => {
        try {
          const details = findInReactTree(
            ret,
            (x: any) =>
              x?.props?.onGameInfoButtonToggle !== undefined &&
              x?.props?.overview,
          );
          if (details) wrapType(details, "details", afterDetails);
          else missed("details");
        } catch (e) {
          console.error("[Vistazo] patch", e);
        }
        return ret;
      },
      "Vistazo",
    );
    afterPatch(routeProps, "renderFunc", handler);
    return tree;
  });
}

// Home: our "Escenario" replaces Steam's home (recent games, What's New, Friends and Recommended tabs).
// Steam's home is a memo component whose output is a page frame (header, footer padding) around the
// recent-games shelf and the tabs. We keep the frame, so Steam's top bar stays, and put ours inside.
const isHomeFrame = (x: any) =>
  x?.props?.headerVisibility !== undefined && x?.props?.children;

// If our screen fails to draw (a Steam update moved something it reads), Steam's own shows instead.
// An update loads a new copy of Vistazo while the home may be open, and Steam keeps the old copy's
// screen up until the player leaves it. So each copy announces its home, and the open one hands over.
// No screen in the announcement: that copy is going away, and Steam's own home may come back.
const HOME_READY = "vistazo-home-ready";
const announceHome = (detail: unknown) => window.dispatchEvent(new CustomEvent(HOME_READY, { detail }));
function HomeSwitch({ steam }: { steam: any }) {
  const [shown, setShown] = useState({ screen: Home as any, round: 0 });
  useEffect(() => {
    const take = (e: any) => {
      homeTaken = !!e.detail;
      if (homeTaken) setShown((was) => ({ screen: e.detail, round: was.round + 1 }));
    };
    window.addEventListener(HOME_READY, take);
    return () => {
      window.removeEventListener(HOME_READY, take);
      homeTaken = false;
    };
  }, []);
  return createElement(
    Guard,
    { name: "home", key: shown.round, fallback: steam },
    // The update is usually started from the quick access menu: the focus stays there.
    createElement(shown.screen, { handedOver: shown.round > 0 }),
  );
}
function TabsSwitch({ own, appid, sticky, children }: {
  own: boolean; appid: number; sticky: boolean; children?: any;
}) {
  useAddons();
  const addon = own ? shownOwner(appid) : null;
  if (own && !addon) return children;
  if (sticky) return null;
  return createElement(Guard, {
    name: addon ? "add-on page" : "page", key: JSON.stringify([appid, addon?.id]), fallback: children,
  }, addon ? createElement(AddonPage, { appid, addon }) : createElement(Panel, { appid }));
}
function RowSwitch({ appid }: { appid: number }) {
  return createElement(Guard, { name: "play row", key: appid }, createElement(RowActions, { appid }));
}
function BinSwitch({ appid }: { appid: number }) {
  return createElement(Guard, { name: "uninstall", key: appid }, createElement(UninstallButton, { appid }));
}
function afterHome(_: any, out: any) {
  const frame = findInReactTree(out, isHomeFrame);
  if (!frame) missed("home");
  else
    frame.props = {
      ...frame.props,
      children: createElement(HomeSwitch, { steam: frame.props.children }),
    };
  return out;
}

function patchHome() {
  return routerHook.addPatch(HOME, (props: any) => {
    try {
      const el = props.children?.type?.({}); // Decky's wrapper returns the original home element
      if (el?.type) {
        wrapType(el, "home", afterHome);
        props.children = el;
      }
    } catch (e) {
      console.error("[Vistazo] home", e);
    }
    return props;
  });
}

// An open eye: "vistazo" means a glance. Drawn with the current colour so Decky's list styles it.
function GlanceIcon() {
  return (
    <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true">
      <path
        d="M2 12c2.6-4.4 6-6.6 10-6.6s7.4 2.2 10 6.6c-2.6 4.4-6 6.6-10 6.6S4.6 16.4 2 12z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="12" r="3.2" fill="currentColor" />
    </svg>
  );
}

// Decky keeps the plugin page that was open in the quick access menu when Vistazo reloads (an
// update or a reinstall): it goes on showing the old copy, which no longer sees the add-ons, until
// the player goes back and in again. The old copy hands the page over to the new one once Decky
// lists it, and gives up after a while if no new copy comes.
declare const DeckyPluginLoader: any;
function handOverPage(content: unknown) {
  let tries = 0;
  const step = () => {
    const state = safe(() => DeckyPluginLoader.deckyState, null);
    const now = safe(() => state?.publicState(), null);
    if (!now || now.activePlugin?.content !== content) return; // not open, or already handed over
    const next = now.plugins?.find((p: any) => p.name === "Vistazo" && p.content !== content);
    if (next) return void safe(() => state.setActivePlugin("Vistazo"), undefined);
    if (++tries < 60) setTimeout(step, 1000);
  };
  setTimeout(step, 1000);
}

export default definePlugin(() => {
  const patch = patchAppPage();
  const homePatch = patchHome();
  const removeSounds = installSounds(() => true);
  setupTheme();
  const stopWatching = watchGames();
  const stopUpdates = watchUpdates();
  const stopRetro = watchRetroPages();
  const closeAddons = openAddons();
  const stopOwn = watchAddonGames((appid) => !!ownerOf(appid));
  const stopHeader = watchHeader();
  const stopMouse = watchMouse();
  const content = <SettingsPanel />;
  announceHome(Home);
  return {
    name: "Vistazo",
    titleView: <div>Vistazo</div>,
    content,
    icon: <GlanceIcon />,
    onDismount() {
      active = false;
      announceHome(null);
      markUnloaded();
      removeSounds();
      stopWatching();
      stopUpdates();
      stopRetro();
      stopOwn();
      stopHeader();
      stopMouse();
      closeAddons();
      routerHook.removePatch(ROUTE, patch);
      routerHook.removePatch(HOME, homePatch);
      handOverPage(content);
    },
  };
});

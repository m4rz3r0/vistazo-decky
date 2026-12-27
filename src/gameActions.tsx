import { ConfirmModal, Focusable, Navigation, showModal } from "@decky/ui";
import { useEffect, useState } from "react";
import { formatSize, runningAppIds } from "./data";
import { t } from "./i18n";
import { isUnloaded } from "./lifecycle";
import { safe } from "./safe";

// What a player does with a Steam game besides playing it: open its store page or its Workshop, and
// uninstall it. Shared by the game's page (buttons and keys) and the home (the cover's menu).
declare const SteamClient: any;
declare const appStore: any;
declare const appDetailsStore: any;

const overviewOf = (appid: number): any => safe(() => appStore.GetAppOverviewByAppID(appid), null);

export const openStore = (appid: number) =>
  Navigation.NavigateToSteamWeb(`https://store.steampowered.com/app/${appid}`);
export const openWorkshop = (appid: number) =>
  Navigation.NavigateToSteamWeb(`https://steamcommunity.com/app/${appid}/workshop/`);

// Steam says it for sure once it has read the game's details, which it does on its page; before
// that (on the home) the store's own category for it is all there is.
const WORKSHOP_CATEGORY = 30;
export function hasWorkshop(appid: number): boolean {
  const known = safe(() => appDetailsStore.GetAppDetails(appid)?.bWorkshopVisible, undefined);
  if (typeof known === "boolean") return known;
  return safe(() => !!overviewOf(appid).store_category.includes(WORKSHOP_CATEGORY), false);
}

// On this machine, not on another one Steam could stream it from.
const isInstalled = (appid: number) =>
  safe(() => !!overviewOf(appid).local_per_client_data?.installed, false);
// Nor one that is running, or that family settings block: Steam does not offer it there either.
export const canUninstall = (appid: number) =>
  isInstalled(appid) && !runningAppIds().has(appid) && !safe(() => !!overviewOf(appid).BIsAppBlocked?.(), false);

// Told when a game asked to be uninstalled from here is really gone.
const watchers = new Set<() => void>();
export function onUninstalled(fn: () => void): () => void {
  watchers.add(fn);
  return () => {
    watchers.delete(fn);
  };
}
function waitUntilGone(appid: number, tries = 120) {
  if (isUnloaded() || tries <= 0) return;
  if (isInstalled(appid)) return void setTimeout(() => waitUntilGone(appid, tries - 1), 500);
  watchers.forEach((fn) => fn());
}

// Asks first, as Steam does; the button already selected is the one that leaves things as they are.
export function askUninstall(appid: number) {
  if (!canUninstall(appid)) return;
  const o = overviewOf(appid);
  const size = formatSize(Number(o?.size_on_disk ?? 0) || 0);
  showModal(
    <ConfirmModal
      strTitle={t.uninstallTitle(String(o?.display_name ?? ""))}
      strDescription={t.uninstallBody(size)}
      strOKButtonText={t.uninstall}
      bDestructiveWarning
      {...({ focusButton: "secondary" } as any)}
      onOK={() => {
        // The same call Steam makes from its own dialog: this machine ("0"), already confirmed.
        safe(() => SteamClient.Installs.OpenUninstallWizard([appid], "0", true), undefined);
        waitUntilGone(appid);
      }}
    />,
  );
}

// Whether the game can be uninstalled now; read again now and then, for a download that ends or a
// game that closes while its page is open.
export function useCanUninstall(appid: number): boolean {
  const [can, setCan] = useState(() => canUninstall(appid));
  useEffect(() => {
    const read = () => setCan(canUninstall(appid));
    read();
    const timer = setInterval(read, 2000);
    const stop = onUninstalled(read);
    return () => {
      clearInterval(timer);
      stop();
    };
  }, [appid]);
  return can;
}

// At the end of Steam's play row, beside its controller and settings buttons and looking like them.
export function UninstallButton({ appid }: { appid: number }) {
  if (!useCanUninstall(appid)) return null;
  return (
    <Focusable
      className="vz-act vz-act-icon vz-act-bin"
      noFocusRing
      onActivate={() => askUninstall(appid)}
      onOKActionDescription={t.uninstall}
      {...({ title: t.uninstall } as any)}
    >
      <svg viewBox="0 0 24 24" role="img" aria-label={t.uninstall}>
        <path
          d="M5 7h14M10 7V4.8h4V7M7 7l.8 12.2h8.4L17 7M10.4 10.6v5M13.6 10.6v5"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </Focusable>
  );
}

// X and Y anywhere on a Steam game's page, with their hints at the foot of the screen. Steam turns
// F3 and F4 into the same two buttons and shows those keys while the keyboard is in use.
export function pageShortcuts(appid: number): Record<string, unknown> {
  return {
    onSecondaryButton: () => openStore(appid),
    onSecondaryActionDescription: t.store,
    ...(hasWorkshop(appid) && {
      onOptionsButton: () => openWorkshop(appid),
      onOptionsActionDescription: t.workshop,
    }),
  };
}

const typing = (el: Element | null) => !!el?.closest?.("input, textarea, [contenteditable]");
// A plain key press meant for the page itself: not a shortcut of something else, nor text.
export const plainKey = (e: KeyboardEvent) =>
  !e.repeat && !e.ctrlKey && !e.altKey && !e.shiftKey && !e.metaKey && !typing(e.target as Element | null);

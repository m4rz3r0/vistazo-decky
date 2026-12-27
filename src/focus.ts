import { safe } from "./safe";
// Moving the focus on the Deck means moving Steam's gamepad selection, not just the browser focus.
// While Steam's window isn't focused as far as the browser knows (it happens after a client restart),
// element.focus() moves only the browser focus: the selection stays put and the two drift apart.
// Steam's own navigation tree is the source of truth, so ask it first.
declare const FocusNavController: any;
declare const SteamUIStore: any;

const APPLICATION = 2; // EFocusSource.APPLICATION

function findNode(node: any, el: Element, depth = 0): any {
  if (!node || depth > 64) return null;
  if (node.m_element === el) return node;
  for (const child of node.m_rgChildren ?? []) {
    const hit = findNode(child, el, depth + 1);
    if (hit) return hit;
  }
  return null;
}

function nodeOf(el: Element): any {
  try {
    const ctx = FocusNavController?.m_ActiveContext ?? FocusNavController?.m_LastActiveContext;
    for (const tree of ctx?.m_rgGamepadNavigationTrees ?? []) {
      const node = findNode(tree.m_Root, el);
      if (node) return node;
    }
  } catch {
    /* not reachable: the caller decides */
  }
  return null;
}

// Selects `el` in Steam's navigation tree; false when it is not in it.
function takeFocus(el: Element): boolean {
  try {
    const node = nodeOf(el);
    node?.BTakeFocus(APPLICATION);
    return !!node;
  } catch {
    return false;
  }
}

export function navFocus(el: Element | null | undefined): void {
  if (!el || takeFocus(el)) return;
  (el as HTMLElement).focus?.({ preventScroll: true });
}

// The mouse on a desktop. Steam shows what is selected only for a gamepad or the keyboard; with the
// mouse it leaves the last selection lit, wherever it was, and what is under the pointer gets a grey
// shade here and there, or nothing. So in every window of Big Picture what is under the pointer is
// marked the way Steam marks a selection, and the same looks apply; the selection Steam left behind
// is dimmed meanwhile and comes back with the first key or button.
// On Vistazo's own screens (`followMouse`) the pointer also moves the selection itself, so the
// gamepad and the keyboard go on from there. Not elsewhere: in Steam's settings, say, selecting a
// section opens it, and its lists scroll to what is selected. Clicking needs nothing: Steam already
// turns a click on a selectable into its A action.
const SELECTED = "gpfocus";
const WITHIN = "gpfocuswithin";
// For the theme: the mouse is in use, and the marked element is one whose ring Steam draws apart.
const POINTER = "data-vz-pointer";
const RING = "data-vz-ring";
const MOUSE = 3;
let mouseFocusAt = 0;
// Whether the selection last moved because of the pointer: such a move must not scroll the row, or
// the cover would slide out from under the pointer.
export const focusedByMouse = () => performance.now() - mouseFocusAt < 150;

const ownScreens = new Set<HTMLElement>();
// A click on nothing in particular (the art, a gap) keeps what was selected: by itself the browser
// moves the focus to the window, and the keyboard goes dead until an arrow brings it back.
// `area`: where such clicks count, when it is more than `root` (a whole page).
export function followMouse(root: HTMLElement, area: HTMLElement = root): () => void {
  const onDown = (e: MouseEvent) => {
    if (e.button !== 0) return; // the mouse's "back" button is Steam's
    const hit = (e.target as Element | null)?.closest?.("[tabindex], input, textarea, a, button");
    if (!hit || !area.contains(hit)) e.preventDefault();
  };
  ownScreens.add(root);
  area.addEventListener("mousedown", onDown);
  return () => {
    ownScreens.delete(root);
    area.removeEventListener("mousedown", onDown);
  };
}

// What the pointer is on: the innermost thing that can be selected. A list or a panel that holds
// others is not one, nor is something turned off.
const SELECTABLE = "[tabindex], button, input, textarea, select"; // Steam's plain buttons carry no tabindex
function selectableAt(target: EventTarget | null): HTMLElement | null {
  const hit = (target as Element | null)?.closest?.<HTMLElement>(SELECTABLE);
  if (!hit || hit.querySelector(SELECTABLE)) return null;
  return hit.matches(".disabled, .Disabled, :disabled, [aria-disabled='true']") ? null : hit;
}

function watchPointer(doc: Document): () => void {
  const win = doc.defaultView;
  let marked: HTMLElement | null = null;
  let within: Element[] = [];
  // What Steam had marked, dimmed while the mouse is in use: its selection and what holds it.
  const left = new Map<Element, string>();
  let x = -1;
  let y = -1;
  const unmark = () => {
    marked?.classList.remove(SELECTED, WITHIN);
    marked?.removeAttribute(RING);
    for (const el of within) el.classList.remove(WITHIN);
    marked = null;
    within = [];
  };
  // Steam's marks come back where they still say the truth: it may have moved on in the meantime.
  // After a click on nothing the browser's focus is on the window around the selection.
  const giveBack = () => {
    if (!marked && !left.size) return;
    const at = doc.activeElement;
    if (marked && marked === at) {
      // The pointer moved the selection itself (`followMouse`): the marks are Steam's from here on.
      marked.removeAttribute(RING);
      marked = null;
      within = [];
    }
    unmark();
    for (const [el, name] of left)
      if (el === at || at?.contains(el) || (name === WITHIN && el.contains(at)))
        el.classList.add(name, WITHIN); // the selection has both
    left.clear();
    doc.documentElement.removeAttribute(POINTER);
  };
  const mark = (hit: HTMLElement) => {
    unmark();
    for (const name of [WITHIN, SELECTED])
      for (const el of doc.querySelectorAll("." + name)) {
        el.classList.remove(name);
        // The selection holds itself too: its own mark is the one to remember.
        left.set(el, name);
      }
    hit.classList.add(SELECTED, WITHIN); // Steam puts both on what it selects
    marked = hit;
    hit.toggleAttribute(RING, !!safe(() => nodeOf(hit)?.BWantsFocusRing(), false));
    doc.documentElement.setAttribute(POINTER, "");
    for (let el = hit.parentElement; el; el = el.parentElement) {
      if (!el.matches(".Panel, .Focusable, [tabindex]")) continue;
      el.classList.add(WITHIN);
      within.push(el);
    }
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return; // a finger selects by touching, as always
    const moved = e.screenX !== x || e.screenY !== y;
    x = e.screenX;
    y = e.screenY;
    const hit = selectableAt(e.target);
    if (!hit) {
      // Off everything: nothing is marked, except on Vistazo's screens, where the last one stays.
      if (marked && ![...ownScreens].some((root) => root.contains(marked))) unmark();
      return;
    }
    // Something that was redrawn under the pointer has lost its mark.
    if (hit === marked && hit.classList.contains(SELECTED)) return;
    if ([...ownScreens].some((root) => root.contains(hit))) {
      // Only real moves: a row scrolling under a still pointer must not take the selection.
      if (!moved) return;
      mouseFocusAt = performance.now();
      if (!takeFocus(hit)) return;
    }
    mark(hit);
  };
  const onLeave = (e: PointerEvent) => {
    // Out of the window for real: Steam's browser also says so now and then with the pointer inside.
    const { clientX: cx, clientY: cy } = e;
    const inside = cx > 0 && cy > 0 && cx < (win?.innerWidth ?? 0) - 1 && cy < (win?.innerHeight ?? 0) - 1;
    if (e.pointerType === "mouse" && !e.relatedTarget && !inside) giveBack();
  };
  doc.addEventListener("pointermove", onMove, { passive: true });
  doc.addEventListener("pointerout", onLeave, { passive: true });
  // On the window: Steam's own listener there stops the keys it knows before they reach the document.
  win?.addEventListener("keydown", giveBack, true);
  // A gamepad's buttons: Steam's input source, below, says nothing when it goes on being the gamepad
  // after a nudge of the mouse.
  doc.addEventListener("vgp_onbuttondown", giveBack, true);
  let sub: any;
  try {
    sub = FocusNavController.m_navigationSource.Subscribe((v: any) => v?.eActivationSourceType !== MOUSE && giveBack());
  } catch {
    /* no source to follow: the keyboard still gives it back */
  }
  return () => {
    doc.removeEventListener("pointermove", onMove);
    doc.removeEventListener("pointerout", onLeave);
    win?.removeEventListener("keydown", giveBack, true);
    doc.removeEventListener("vgp_onbuttondown", giveBack, true);
    sub?.Unsubscribe?.();
    giveBack();
  };
}

// Big Picture's window and the two menus that open over it, each a document of its own.
function steamDocuments(): Set<Document> {
  const docs = new Set<Document>();
  try {
    const main = SteamUIStore.WindowStore.GamepadUIMainWindowInstance?.BrowserWindow?.document;
    if (main?.body) docs.add(main);
    for (const context of FocusNavController.m_rgAllContexts ?? [])
      for (const tree of context.m_rgGamepadNavigationTrees ?? []) {
        const doc = tree.m_Root?.m_element?.ownerDocument;
        if (doc?.defaultView && /^(QuickAccess|MainMenu)/.test(doc.title)) docs.add(doc);
      }
  } catch {
    /* Steam is not ready yet: looked at again in a moment */
  }
  return docs;
}

// Steam makes its windows again after leaving desktop mode, so they are looked for now and then.
export function watchMouse(): () => void {
  const watched = new Map<Document, () => void>();
  const look = () => {
    const now = steamDocuments();
    for (const [doc, stop] of watched)
      if (!now.has(doc) && (!doc.defaultView || doc.defaultView.closed)) {
        stop();
        watched.delete(doc);
      }
    for (const doc of now) if (!watched.has(doc)) watched.set(doc, watchPointer(doc));
  };
  look();
  const again = window.setInterval(look, 3000);
  return () => {
    window.clearInterval(again);
    for (const stop of watched.values()) stop();
    watched.clear();
  };
}

// Right after Steam starts nothing shows as selected until the first press: after a client restart
// no navigation context is active (the footer keeps Steam's defaults), and after the Deck boots the
// last input counts as touch, which hides the focus. On that press Steam wakes a context and switches
// the input source to the gamepad; do both the same way. Returns whether a context is active.
export function wakeNavigation(): boolean {
  try {
    if (!FocusNavController.NavigationSourceSupportsFocus?.Value)
      FocusNavController.UpdateSourceToGamepad(true);
    if (FocusNavController.m_ActiveContext) return true;
    return !!FocusNavController.FindAnActiveContext();
  } catch {
    return false;
  }
}

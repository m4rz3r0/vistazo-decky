import { findClassModule } from "@decky/ui";
import { safe } from "./safe";

// Recent clients inline the header classes instead of exporting a CSS module.
// The search container and avatar markup still identify the bar in that case.
const styles = safe(() => findClassModule((m) => m.Header && m.CurrentUserAvatar), undefined);
const selector = (key: string, fallback: string) => {
  const name = styles && styles[key];
  return name ? "." + CSS.escape(name) : fallback;
};
export const topBar = selector("Header", ".FlexGrowUniversalSearch");
export const topAvatar = selector("CurrentUserAvatar", topBar);
export const topButton = selector("HeaderItem", topBar + " > .Focusable:not(:has(input))");
export const topSearch = topBar + ' input[type="search"]';

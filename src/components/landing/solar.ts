import "server-only";
import { icons } from "@iconify-json/solar";
import { getIconData } from "@iconify/utils";

/** One Solar icon's SVG data, read on the server so only the icons used reach the browser. */
export function solar(name: string) {
  const data = getIconData(icons, name);
  if (!data) throw new Error(`Unknown Solar icon: ${name}`);
  return data;
}

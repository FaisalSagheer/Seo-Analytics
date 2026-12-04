import type { ElementType } from "react";

/** An *asterisk* opens an italic run and the word ending in one closes it, so a run can span several words. */
function parseWords(text: string) {
  const out: { clean: string; em: boolean }[] = [];
  let open = false;
  for (const w of text.split(" ")) {
    if (w.startsWith("*")) open = true;
    out.push({ clean: w.replace(/\*/g, ""), em: open });
    if (/\*[.,!?]?$/.test(w)) open = false;
  }
  return out;
}

/**
 * A heading whose words animate in one by one. Screen readers get the whole sentence once from the
 * hidden copy; the split words are decorative. Without JavaScript the words simply show.
 * Wrap a word in *asterisks* to set it in italic.
 */
export function SplitWords({ text, as: Tag = "h2", className, group }: { text: string; as?: ElementType; className?: string; group: string }) {
  const words = parseWords(text);
  return (
    <Tag className={className} data-split={group}>
      <span className="sr-only">{text.replace(/\*/g, "")}</span>
      <span aria-hidden="true">
        {words.map(({ clean, em }, i) => {
          return (
            <span key={i}>
              <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
                <span data-word className={em ? "inline-block text-[var(--l-blue)] italic" : "inline-block"}>
                  {clean}
                </span>
              </span>
              {i < words.length - 1 ? " " : null}
            </span>
          );
        })}
      </span>
    </Tag>
  );
}

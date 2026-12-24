import type { ChatMessageItem } from "./types";

type CurvedThread = {
  from: "me" | "them";
  items: ChatMessageItem[];
};

export function curvedThread(messages: ChatMessageItem[]): CurvedThread[] {
  const out: CurvedThread[] = [];
  for (const m of messages) {
    const from = m.from ?? "them";
    const last = out[out.length - 1];
    if (last && last.from === from) last.items.push(m);
    else out.push({ from, items: [m] });
  }
  return out;
}

type AuthorGroup = {
  author: { name: string; avatar?: string };
  items: ChatMessageItem[];
};

export function groupByAuthor(messages: ChatMessageItem[]): AuthorGroup[] {
  const out: AuthorGroup[] = [];
  for (const m of messages) {
    const last = out[out.length - 1];
    // A day divider starts a new group, so it has a row to sit above.
    if (last && !m.divider && last.author.name === (m.author ?? "Unknown")) {
      last.items.push(m);
    } else {
      out.push({
        author: {
          name: m.author ?? "Unknown",
          avatar: m.avatar,
        },
        items: [m],
      });
    }
  }
  return out;
}

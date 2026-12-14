export type SearchItem = {
  title: string;
  href: string;
  type: string;
  keywords?: string;
};
function normalize(s: string) {
  return s
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}
export function searchItems(items: SearchItem[], query: string) {
  const key = normalize(query);
  if (!key) return [];
  const words = key.split(" ");
  return items
    .flatMap((item) => {
      const title = normalize(item.title);
      const text =
        title + " " + normalize(item.type + " " + (item.keywords ?? ""));
      if (!words.every((w) => text.includes(w))) return [];
      return [
        {
          item,
          rank:
            title === key
              ? 0
              : title.startsWith(key)
                ? 1
                : title.includes(key)
                  ? 2
                  : 3,
        },
      ];
    })
    .sort((a, b) => a.rank - b.rank)
    .map((r) => r.item);
}

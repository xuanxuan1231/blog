/**
 * Encyclopedia sources for `[[...]]` wiki links.
 *
 * Adding a new encyclopedia:
 *   1. Add an entry below. The object key is used as a prefix automatically.
 *   2. `aliases` are extra prefixes accepted for that source (case-insensitive).
 *   3. `{title}` in `url` is replaced with the URL-encoded entry title.
 *
 * Example usage in Markdown:
 *   [[JavaScript]]                  -> default encyclopedia
 *   [[w:JavaScript]]                -> Chinese Wikipedia
 *   [[baike:JavaScript|JS]]         -> Baidu Baike, custom label
 *   [[qiuwen:JavaScript]]           -> Qiuwen Baike
 *   [[moegirl:JavaScript]]          -> Moegirlpedia
 *   [[mywiki:Some Entry]]           -> custom encyclopedia below
 */
export const defaultWiki = "wiki";

export const wikis = {
  wiki: {
    name: "维基百科",
    url: "https://zh.wikipedia.org/wiki/{title}",
    aliases: ["w", "wiki", "wikipedia", "zhwiki", "维基百科", "维基"],
  },
  enwiki: {
    name: "英文维基百科",
    url: "https://en.wikipedia.org/wiki/{title}",
    aliases: ["en", "enwiki", "enwikipedia", "英文维基百科"],
  },
  baike: {
    name: "百度百科",
    url: "https://baike.baidu.com/item/{title}",
    aliases: ["baike", "baidu", "baidubaike", "百度百科", "百度"],
  },
  qiuwen: {
    name: "求闻百科",
    url: "https://www.qiuwenbaike.cn/wiki/{title}",
    aliases: ["qiuwen", "qiuwenbaike", "qw", "求闻百科", "求问百科", "求闻"],
  },
  moegirl: {
    name: "萌娘百科",
    url: "https://zh.moegirl.org.cn/{title}",
    aliases: ["moegirl", "moegirlpedia", "mgp", "萌娘百科", "萌百"],
  },
  wiktionary: {
    name: "维基词典",
    url: "https://zh.wiktionary.org/wiki/{title}",
    aliases: ["wikt", "wiktionary", "维基词典"],
  },
  wikidata: {
    name: "维基数据",
    url: "https://www.wikidata.org/wiki/{title}",
    aliases: ["wd", "wikidata", "维基数据"],
  },
  commons: {
    name: "维基共享资源",
    url: "https://commons.wikimedia.org/wiki/{title}",
    aliases: ["commons", "维基共享资源"],
  },
  britannica: {
    name: "大英百科全书",
    url: "https://www.britannica.com/search?query={title}",
    aliases: ["britannica", "大英百科", "大英百科全书"],
  },
};

// Map every id / alias to its encyclopedia key.
const prefixToWiki = new Map();
for (const [id, entry] of Object.entries(wikis)) {
  const prefixes = [id, ...(entry.aliases ?? [])];
  for (const prefix of prefixes) {
    prefixToWiki.set(prefix.toLowerCase(), id);
  }
}

function encodeTitle(title) {
  // Keep `/` for wiki subpages while still escaping spaces, `#`, `?`, etc.
  return title
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
}

/**
 * Parse a wiki-link target such as `w:JavaScript#History` or `baike:JavaScript`.
 * Unknown prefixes are treated as part of the title of the default wiki.
 *
 * @param {string} rawTarget
 * @returns {{ wikiId: string, encyclopedia: { name: string, url: string, aliases?: string[] }, title: string, fragment: string, url: string } | null}
 */
export function resolveWikiTarget(rawTarget) {
  const raw = rawTarget.trim();
  if (!raw) return null;

  let wikiId = defaultWiki;
  let title = raw;

  const colonIndex = raw.search(/[:：]/);
  if (colonIndex > 0) {
    const prefix = raw.slice(0, colonIndex).trim().toLowerCase();
    const matched = prefixToWiki.get(prefix);
    if (matched) {
      wikiId = matched;
      title = raw.slice(colonIndex + 1).trim();
    }
  }

  let fragment = "";
  const hashIndex = title.indexOf("#");
  if (hashIndex !== -1) {
    fragment = title.slice(hashIndex + 1);
    title = title.slice(0, hashIndex).trim();
  }

  if (!title) return null;

  const encyclopedia = wikis[wikiId] ?? wikis[defaultWiki];
  let url = encyclopedia.url.replaceAll("{title}", encodeTitle(title));
  if (fragment) url += `#${encodeURIComponent(fragment)}`;

  return { wikiId, encyclopedia, title, fragment, url };
}

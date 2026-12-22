import { resolveWikiTarget } from "../config/wiki-links.mjs";

/**
 * Turn `wikiLink` nodes produced by `remark-wiki-link` into regular Markdown
 * links pointing at the configured encyclopedia.
 *
 * Supports:
 *   [[条目]]
 *   [[w:条目]] / [[维基百科:条目]] / [[baike:条目]] / [[qiuwen:条目]]
 *   [[w:条目|显示文字]]
 *   [[w:条目#章节]]
 *
 * @returns {(tree: import("mdast").Root) => void}
 */
export default function remarkWikiLinks() {
  return (tree) => {
    transformChildren(tree);
  };
}

function transformChildren(parent) {
  if (!parent || !Array.isArray(parent.children)) return;

  for (let i = 0; i < parent.children.length; i++) {
    const node = parent.children[i];

    if (node.type === "wikiLink") {
      parent.children[i] = toLinkNode(node);
      continue;
    }

    if (node.type === "code" || node.type === "inlineCode") {
      continue;
    }

    // Avoid generating nested <a> elements.
    if (node.type === "link" || node.type === "linkReference") {
      flattenWikiLinks(node);
      continue;
    }

    transformChildren(node);
  }
}

function flattenWikiLinks(parent) {
  if (!parent || !Array.isArray(parent.children)) return;

  for (let i = 0; i < parent.children.length; i++) {
    const node = parent.children[i];
    if (node.type === "wikiLink") {
      parent.children[i] = {
        type: "text",
        value: `[[${node.value}]]`,
      };
      continue;
    }
    flattenWikiLinks(node);
  }
}

function toLinkNode(node) {
  const rawValue = typeof node.value === "string" ? node.value : "";
  const rawAlias =
    typeof node.data?.alias === "string" ? node.data.alias.trim() : "";

  // When an aliased link appears in a GFM table, authors write `[[w:Foo\|Bar]]`.
  // The wiki parser sees the escaped pipe as part of the target, leaving a
  // trailing backslash; strip it before resolving.
  const hasAlias = rawAlias !== "" && rawAlias !== rawValue;
  const target =
    hasAlias && rawValue.endsWith("\\") ? rawValue.slice(0, -1) : rawValue;

  const resolved = resolveWikiTarget(target);
  if (!resolved) {
    return { type: "text", value: `[[${rawValue}]]` };
  }

  const display = hasAlias ? rawAlias : resolved.title;

  return {
    type: "link",
    url: resolved.url,
    title: `${resolved.encyclopedia.name}：${resolved.title}`,
    children: [{ type: "text", value: display }],
    ...(node.position ? { position: node.position } : {}),
  };
}

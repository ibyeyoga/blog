import { unified } from 'unified';
import remarkParse from 'remark-parse';
import { toString } from 'mdast-util-to-string';

const parser = unified().use(remarkParse);

// 基于 Markdown AST 提取纯文本摘要：自动忽略语法标记与 HTML 节点（含 Milkdown 的空行占位 <br />）
export function excerpt(content = '', max = 120) {
    const md = String(content ?? '');
    if (!md.trim()) return '';
    const text = toString(parser.parse(md), { includeHtml: false })
        .replace(/^\s*\[![A-Z]+\]\s*/i, '')
        .replace(/\s+/g, ' ')
        .trim();
    return text.length > max ? `${text.slice(0, max)}…` : text;
}

// 把 Milkdown 用于保留空段落的 <br /> 占位转成真实的 <br> 元素，
// 避免 react-markdown 把它当普通 HTML 文本转义成字面 "<br />"
export function rehypeMilkdownEmptyLines() {
    return (tree) => {
        const walk = (node) => {
            if (Array.isArray(node.children)) {
                node.children = node.children.map((child) => {
                    if (child.type === 'raw' && /^\s*<br\s*\/?>\s*$/i.test(child.value)) {
                        return { type: 'element', tagName: 'br', properties: {}, children: [] };
                    }
                    walk(child);
                    return child;
                });
            }
        };
        walk(tree);
    };
}

import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

const root = join(__dirname, "..", "..");
const EM_DASH = /\u2014|&mdash;|&#8212;|&#x2014;|\\u2014/i;

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return path === join(root, "public", "voice") ? [] : walk(path);
    }
    return [path];
  });
}

function findInSource(name: string, text: string): string[] {
  const file = ts.createSourceFile(name, text, ts.ScriptTarget.Latest, true,
    name.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found: string[] = [];
  function visit(node: ts.Node) {
    if (
      ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) ||
      ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node) ||
      ts.isJsxText(node)
    ) {
      if (EM_DASH.test(node.text)) {
        const line = file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
        found.push(name + ":" + line + " " + node.text.trim());
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(file);
  return found;
}

describe("user-visible text without em dashes", () => {
  it("uses other punctuation in content, components and public app pages", () => {
    const found: string[] = [];
    const sources = walk(join(root, "src")).filter((p) => /\.tsx?$/.test(p) && !/\.test\.tsx?$/.test(p));
    expect(sources.length).toBeGreaterThan(0);
    for (const path of sources) {
      const name = relative(root, path);
      const text = readFileSync(path, "utf8");
      if (/\.tsx?$/.test(path)) found.push(...findInSource(name, text));
    }
    for (const path of walk(join(root, "src")).filter((p) => p.endsWith(".json"))) {
      const text = readFileSync(path, "utf8");
      if (EM_DASH.test(text)) found.push(relative(root, path));
    }
    for (const path of walk(join(root, "public")).filter((p) => /\.(html|webmanifest|json|txt)$/.test(p))) {
      const text = readFileSync(path, "utf8").replace(/<!--[\s\S]*?-->/g, "");
      if (EM_DASH.test(text)) found.push(relative(root, path));
    }
    expect(found).toEqual([]);
  });

  it("detects visible dashes and allows comments and the speech punctuation parser", () => {
    const dash = String.fromCharCode(0x2014);
    expect(findInSource("a.tsx", 'const a = "Hello ' + dash + ' there";')).toHaveLength(1);
    expect(findInSource("a.tsx", '<p>Hello ' + dash + ' there</p>')).toHaveLength(1);
    expect(findInSource("a.ts", '// Hello ' + dash + ' there\nconst a = "Hello, there";')).toEqual([]);
    expect(findInSource("a.ts", 'const marks = /[,' + dash + ']/;')).toEqual([]);
  });
});

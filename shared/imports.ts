/**
 * Following a TypeScript file's imports, as the tsx that runs this repository's scripts finds them. Kept apart from the
 * Builder's modules, so a tool that only follows imports (scripts/kit-picture-themes.ts) loads none of them.
 */
import { readFileSync, realpathSync } from 'node:fs';
import { dirname, join } from 'node:path';
import ts from 'typescript';

/**
 * Every module a source file names: its imports and re-exports (type-only ones too), `import x = require(…)`, `import(…)`
 * types, and `import(…)` and `require(…)` calls. null for a call whose path is worked out as it runs (a function of the
 * file's own named require included), and for any mention of `createRequire`, which makes a loader this can't follow.
 */
export function moduleSpecifiers(file: string): (string | null)[] {
  const source = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, false, /x$/.test(file) ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const out: (string | null)[] = [];
  const literal = (n: ts.Node | undefined) => (n && ts.isStringLiteralLike(n) ? n.text : null);
  const visit = (n: ts.Node): void => {
    if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier) out.push(literal(n.moduleSpecifier));
    else if (ts.isImportEqualsDeclaration(n) && ts.isExternalModuleReference(n.moduleReference)) out.push(literal(n.moduleReference.expression));
    else if (ts.isImportTypeNode(n) && ts.isLiteralTypeNode(n.argument)) out.push(literal(n.argument.literal));
    else if (ts.isCallExpression(n) && n.expression.kind === ts.SyntaxKind.ImportKeyword) out.push(literal(n.arguments[0]));
    else if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'require') out.push(literal(n.arguments[0]));
    else if ((ts.isIdentifier(n) || ts.isStringLiteralLike(n)) && n.text === 'createRequire') out.push(null);
    ts.forEachChild(n, visit);
  };
  visit(source);
  return out;
}

/** The file a relative import names, as the Builder's tsx finds it: as written, with a TypeScript extension, or a folder's index. */
export function resolveRelative(from: string, specifier: string): string | undefined {
  const base = join(dirname(from), specifier.replace(/[?#].*$/, ''));
  const candidates = [base, ...['.ts', '.tsx', '.mts'].map((x) => base + x), base.replace(/\.js$/, '.ts'), base.replace(/\.jsx$/, '.tsx'), base.replace(/\.mjs$/, '.mts'), join(base, 'index.ts'), join(base, 'index.tsx')];
  const found = candidates.find((f) => ts.sys.fileExists(f));
  return found && realpathSync(found);
}

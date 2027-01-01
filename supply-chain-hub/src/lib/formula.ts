/**
 * KPI formulas are content, not code: they are stored as text and run by this
 * small parser. Never replace it with eval; admins can edit formulas.
 *
 * Grammar: comparison > sum > product > power > unary > atom
 */
export type Env = Record<string, number>;
type Node = (env: Env) => number;

const FUNCTIONS: Record<string, (...args: number[]) => number> = {
  min: Math.min, max: Math.max, abs: Math.abs, sqrt: Math.sqrt,
};
const TOKEN = /\s*(?:(\d+(?:\.\d+)?)|([A-Za-z_]\w*)|(<=|>=|==|[-+*/^(),<>]))/y;

export class FormulaError extends Error {}

export function compile(source: string): { run: Node; names: Set<string> } {
  const tokens: string[] = [];
  TOKEN.lastIndex = 0;
  const text = source.trim();
  while (TOKEN.lastIndex < text.length) {
    const at = TOKEN.lastIndex;
    const match = TOKEN.exec(text);
    if (!match) throw new FormulaError(`Unexpected character at ${at} in "${source}"`);
    tokens.push((match[1] ?? match[2] ?? match[3])!);
  }

  let i = 0;
  const names = new Set<string>();
  const take = (...options: string[]) => (options.includes(tokens[i] ?? "") ? tokens[i++] : undefined);
  const expect = (t: string) => {
    if (!take(t)) throw new FormulaError(`Expected "${t}" in "${source}"`);
  };

  function binary(next: () => Node, ops: Record<string, (a: number, b: number) => number>): () => Node {
    return () => {
      let left = next();
      for (let op = take(...Object.keys(ops)); op; op = take(...Object.keys(ops))) {
        const a = left, b = next(), f = ops[op]!;
        left = (env) => f(a(env), b(env));
      }
      return left;
    };
  }

  const atom = (): Node => {
    if (take("(")) {
      const inner = comparison();
      expect(")");
      return inner;
    }
    const token = tokens[i++];
    if (token === undefined) throw new FormulaError(`"${source}" ends too early`);
    if (/^\d/.test(token)) return () => Number(token);
    if (!/^[A-Za-z_]/.test(token)) throw new FormulaError(`Unexpected "${token}" in "${source}"`);
    if (take("(")) {
      const f = Object.hasOwn(FUNCTIONS, token) ? FUNCTIONS[token] : undefined;
      if (!f) throw new FormulaError(`Unknown function "${token}"`);
      const args = [comparison()];
      while (take(",")) args.push(comparison());
      expect(")");
      return (env) => f(...args.map((a) => a(env)));
    }
    names.add(token);
    return (env) => {
      if (!Object.hasOwn(env, token)) throw new FormulaError(`Missing value "${token}"`);
      return env[token]!;
    };
  };
  const unary = (): Node => {
    if (!take("-")) return power();
    const value = unary();
    return (env) => -value(env);
  };
  const power = (): Node => {
    const base = atom();
    if (!take("^")) return base;
    const exponent = unary();
    return (env) => base(env) ** exponent(env);
  };
  const product = binary(unary, { "*": (a, b) => a * b, "/": (a, b) => a / b });
  const sum = binary(product, { "+": (a, b) => a + b, "-": (a, b) => a - b });
  const comparison = binary(sum, {
    "<=": (a, b) => +(a <= b), ">=": (a, b) => +(a >= b), "==": (a, b) => +(a === b),
    "<": (a, b) => +(a < b), ">": (a, b) => +(a > b),
  });

  const run = comparison();
  if (i < tokens.length) throw new FormulaError(`Unexpected "${tokens[i]}" in "${source}"`);
  return { run, names };
}

/** The result, or null when it is undefined (division by zero, missing value). */
export function evaluate(source: string, env: Env): number | null {
  const value = compile(source).run(env);
  return Number.isFinite(value) ? value : null;
}

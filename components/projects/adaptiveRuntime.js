// Adaptive language detection and instant in-browser runtime with Wandbox fallback.

const WANDBOX_URL = 'https://wandbox.org/api/compile.json';
const WANDBOX_COMPILERS = {
  python: 'cpython-3.12.16',
  cpp: 'gcc-13.2.0',
  c: 'gcc-13.2.0-c',
  bash: 'bash'
};

export const MODE_META = {
  bash: { title: 'sukrut07 — bash', prompt: 'sukrut:~$', label: 'Bash', shiftLabel: 'Shift to Bash' },
  python: { title: 'sukrut07 — python', prompt: 'py>>>', label: 'Python', shiftLabel: 'Shift to Python' },
  cpp: { title: 'sukrut07 — cpp', prompt: 'cpp>', label: 'CPP', shiftLabel: 'Shift to CPP terminal' }
};

class UnsupportedLocal extends Error {}

export function detectCodeLanguage(raw, currentMode = 'bash') {
  const text = raw.trim();
  if (!text || text.startsWith('/')) return null;

  // Explicit C / C++ signals
  const cppSignals = [
    /#\s*include\s*[<"][^>"]+[>"]/i,
    /\busing\s+namespace\s+std\b/,
    /\bstd::\w+/,
    /\b(cout|cerr|cin)\s*(<<|>>)/,
    /\bint\s+main\s*\(/,
    /\bprintf\s*\(/,
    /\bscanf\s*\(/,
    /\bputs\s*\(/,
    /\b(int|long|double|float|char|bool|auto|void|unsigned|short|size_t)\s+[a-zA-Z_]\w*\s*(=|;|\[)/,
    /\bfor\s*\(\s*(int|auto|size_t)\b/,
    /\b(endl|nullptr)\b/
  ];
  if (cppSignals.some(re => re.test(text))) {
    return currentMode === 'cpp' ? null : 'cpp';
  }

  // Explicit Python signals
  const pythonSignals = [
    /(^|[\s;(])print\s*\(/,
    /^\s*(def|class|import|from)\s+[a-zA-Z_]\w*/m,
    /^\s*(for\s+\w+\s+in\s+|while\s+.+:|if\s+.+:|elif\s+.+:|else\s*:)/m,
    /\b(range|len|enumerate|zip|sorted|reversed|input|isinstance)\s*\(/,
    /\blambda\s+[^:]+:/,
    /(^|[^=!<>])f(['"])(?:\\.|(?!\2).)*\{[^}]+\}(?:\\.|(?!\2).)*\2/,
    /^\s*[a-zA-Z_]\w*\s+=\s+.+$/m,
    /\b(True|False|None)\b/
  ];
  if (pythonSignals.some(re => re.test(text))) {
    return currentMode === 'python' ? null : 'python';
  }

  // If currently inside Python or CPP mode and user types a clear Bash shell command
  if (currentMode !== 'bash') {
    const bashSignals = /^(ls|pwd|uname|date|whoami|cat|echo|head|tail|wc|env|clear)\b(\s|$)/;
    if (bashSignals.test(text)) return 'bash';
  }

  return null;
}

export function looksLikePureC(code) {
  return /#\s*include\s*<stdio\.h>|int\s+main\s*\(\s*void\s*\)|\bprintf\s*\(/.test(code) &&
    !/std::|iostream|vector|string\s+\w+|cout|cin|using\s+namespace/.test(code);
}

// ── Safe Tokenizer & Expression Evaluator (shared foundation) ────────────────
function splitArgs(src, sep = ',') {
  const out = [];
  let cur = '';
  let depth = 0;
  let quote = null;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < src.length) cur += src[++i];
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
    } else if (ch === '(' || ch === '[' || ch === '{') {
      depth++;
      cur += ch;
    } else if (ch === ')' || ch === ']' || ch === '}') {
      depth--;
      cur += ch;
    } else if (depth === 0 && ch === sep) {
      out.push(cur);
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim() !== '') out.push(cur);
  return out;
}

function unquote(tok) {
  const q = tok[0];
  let out = '';
  for (let i = 1; i < tok.length - 1; i++) {
    if (tok[i] === '\\' && i + 1 < tok.length - 1) {
      const next = tok[++i];
      if (next === 'n') out += '\n';
      else if (next === 't') out += '\t';
      else if (next === 'r') out += '\r';
      else if (next === '\\') out += '\\';
      else if (next === q) out += q;
      else out += next;
    } else {
      out += tok[i];
    }
  }
  return out;
}

// ── Instant Python Interpreter ───────────────────────────────────────────────
function tokenizePy(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i++; continue; }
    // f-string or regular string
    if ((ch === 'f' || ch === 'F') && (expr[i + 1] === '"' || expr[i + 1] === "'")) {
      const q = expr[i + 1];
      let j = i + 2;
      while (j < expr.length && expr[j] !== q) {
        if (expr[j] === '\\') j++;
        j++;
      }
      if (j >= expr.length) throw new UnsupportedLocal('Unterminated string');
      tokens.push({ t: 'fstr', v: unquote(expr.slice(i + 1, j + 1)) });
      i = j + 1;
      continue;
    }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < expr.length && expr[j] !== ch) {
        if (expr[j] === '\\') j++;
        j++;
      }
      if (j >= expr.length) throw new UnsupportedLocal('Unterminated string');
      tokens.push({ t: 'str', v: unquote(expr.slice(i, j + 1)) });
      i = j + 1;
      continue;
    }
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(expr[i + 1] || ''))) {
      let j = i;
      while (j < expr.length && /[\d.]/.test(expr[j])) j++;
      const raw = expr.slice(i, j);
      tokens.push({ t: 'num', v: Number(raw), isFloat: raw.includes('.') });
      i = j;
      continue;
    }
    const two = expr.slice(i, i + 2);
    if (['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/='].includes(two)) {
      tokens.push({ t: 'op', v: two });
      i += 2;
      continue;
    }
    if ('+-*/%<>()[]{},:.'.includes(ch)) {
      tokens.push({ t: ch, v: ch });
      i++;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[a-zA-Z0-9_]/.test(expr[j])) j++;
      const word = expr.slice(i, j);
      if (word === 'True') tokens.push({ t: 'bool', v: true });
      else if (word === 'False') tokens.push({ t: 'bool', v: false });
      else if (word === 'None') tokens.push({ t: 'none', v: null });
      else if (['and', 'or', 'not', 'in', 'is'].includes(word)) tokens.push({ t: 'kw', v: word });
      else tokens.push({ t: 'id', v: word });
      i = j;
      continue;
    }
    throw new UnsupportedLocal('Unsupported character ' + ch);
  }
  return tokens;
}

function pyRepr(v, top = false) {
  if (v === null || v === undefined) return 'None';
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (typeof v === 'string') return top ? v : `'${v.replaceAll("'", "\\'")}'`;
  if (Array.isArray(v)) return '[' + v.map(x => pyRepr(x, false)).join(', ') + ']';
  if (typeof v === 'object') {
    return '{' + Object.entries(v).map(([k, val]) => `${pyRepr(k, false)}: ${pyRepr(val, false)}`).join(', ') + '}';
  }
  return String(v);
}

function pyTruthy(v) {
  if (v === null || v === undefined || v === false || v === 0 || v === '') return false;
  if (Array.isArray(v)) return v.length > 0;
  if (typeof v === 'object') return Object.keys(v).length > 0;
  return Boolean(v);
}

export class PythonSession {
  constructor() {
    this.vars = {};
    this.funcs = {};
  }

  run(code) {
    const out = [];
    const lines = code.replace(/\r\n?/g, '\n').split('\n');
    const cleanLines = [];
    for (const raw of lines) {
      const stripped = stripPyComment(raw);
      if (stripped.trim() !== '') cleanLines.push(stripped);
    }
    if (!cleanLines.length) return '';
    const lastVal = this.execBlock(cleanLines, 0, cleanLines.length, this.vars, out, false);
    if (out.length === 0 && cleanLines.length === 1 && !isAssignmentOrControl(cleanLines[0].trim()) && lastVal !== undefined && lastVal !== null) {
      return pyRepr(lastVal, false);
    }
    return out.join('');
  }

  execBlock(lines, start, end, scope, out, inLoop) {
    let i = start;
    let lastVal = undefined;
    while (i < end) {
      const line = lines[i];
      const indent = line.search(/\S/);
      const trimmed = line.trim();
      if (!trimmed) { i++; continue; }

      if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) {
        if (/^import\s+math(\s+as\s+\w+)?$/.test(trimmed)) {
          const alias = trimmed.includes(' as ') ? trimmed.split(/\s+as\s+/)[1].trim() : 'math';
          scope[alias] = Math;
          i++;
          continue;
        }
        throw new UnsupportedLocal('Unsupported import');
      }

      if (trimmed === 'pass') { i++; continue; }
      if (trimmed === 'break') { if (inLoop) return { __ctrl: 'break' }; throw new UnsupportedLocal('break'); }
      if (trimmed === 'continue') { if (inLoop) return { __ctrl: 'continue' }; throw new UnsupportedLocal('continue'); }
      if (trimmed.startsWith('return') && (trimmed === 'return' || /\s/.test(trimmed[6]))) {
        const expr = trimmed.slice(6).trim();
        return { __ctrl: 'return', val: expr ? this.evalExpr(expr, scope, out) : null };
      }

      if (trimmed.startsWith('def ')) {
        const m = trimmed.match(/^def\s+([a-zA-Z_]\w*)\s*\(([^)]*)\)\s*:\s*$/);
        if (!m) throw new UnsupportedLocal('Complex def');
        const bodyEnd = findBlockEnd(lines, i + 1, end, indent);
        const params = m[2].trim() ? m[2].split(',').map(p => p.trim()) : [];
        if (params.some(p => p.includes('=') || p.includes('*'))) throw new UnsupportedLocal('Default/varargs');
        this.funcs[m[1]] = { params, body: lines.slice(i + 1, bodyEnd) };
        i = bodyEnd;
        continue;
      }

      if (trimmed.startsWith('for ')) {
        const m = trimmed.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+(.+):\s*$/);
        if (!m) throw new UnsupportedLocal('Complex for');
        const bodyEnd = findBlockEnd(lines, i + 1, end, indent);
        const iter = this.evalExpr(m[2], scope, out);
        if (!Array.isArray(iter) && typeof iter !== 'string') throw new UnsupportedLocal('Non-iterable');
        for (const item of iter) {
          scope[m[1]] = item;
          const res = this.execBlock(lines, i + 1, bodyEnd, scope, out, true);
          if (res?.__ctrl === 'break') break;
          if (res?.__ctrl === 'return') return res;
        }
        i = bodyEnd;
        continue;
      }

      if (trimmed.startsWith('while ')) {
        const m = trimmed.match(/^while\s+(.+):\s*$/);
        if (!m) throw new UnsupportedLocal('Complex while');
        const bodyEnd = findBlockEnd(lines, i + 1, end, indent);
        let guard = 0;
        while (pyTruthy(this.evalExpr(m[1], scope, out))) {
          if (++guard > 10000) throw new UnsupportedLocal('Loop limit');
          const res = this.execBlock(lines, i + 1, bodyEnd, scope, out, true);
          if (res?.__ctrl === 'break') break;
          if (res?.__ctrl === 'return') return res;
        }
        i = bodyEnd;
        continue;
      }

      if (trimmed.startsWith('if ')) {
        const branches = [];
        let cursor = i;
        while (cursor < end) {
          const curTrim = lines[cursor].trim();
          const curIndent = lines[cursor].search(/\S/);
          if (curIndent !== indent) break;
          if (cursor === i && curTrim.startsWith('if ')) {
            const bEnd = findBlockEnd(lines, cursor + 1, end, indent);
            branches.push({ cond: curTrim.slice(3, -1).trim(), start: cursor + 1, end: bEnd });
            cursor = bEnd;
          } else if (curTrim.startsWith('elif ')) {
            const bEnd = findBlockEnd(lines, cursor + 1, end, indent);
            branches.push({ cond: curTrim.slice(5, -1).trim(), start: cursor + 1, end: bEnd });
            cursor = bEnd;
          } else if (/^else\s*:\s*$/.test(curTrim)) {
            const bEnd = findBlockEnd(lines, cursor + 1, end, indent);
            branches.push({ cond: null, start: cursor + 1, end: bEnd });
            cursor = bEnd;
            break;
          } else break;
        }
        for (const br of branches) {
          if (br.cond === null || pyTruthy(this.evalExpr(br.cond, scope, out))) {
            const res = this.execBlock(lines, br.start, br.end, scope, out, inLoop);
            if (res?.__ctrl) return res;
            break;
          }
        }
        i = cursor;
        continue;
      }

      if (/^(elif|else|class|try|except|with)\b/.test(trimmed)) {
        throw new UnsupportedLocal('Unsupported keyword');
      }

      // Single-line statement (possibly semicolon-separated)
      for (const stmt of splitArgs(trimmed, ';')) {
        const s = stmt.trim();
        if (!s) continue;
        lastVal = this.execSimple(s, scope, out);
      }
      i++;
    }
    return lastVal;
  }

  execSimple(stmt, scope, out) {
    const aug = stmt.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=)\s*(.+)$/);
    if (aug) {
      const [, name, op, rhs] = aug;
      if (!(name in scope)) throw new UnsupportedLocal('Undefined ' + name);
      const val = this.evalExpr(rhs, scope, out);
      if (op === '+=') scope[name] = Array.isArray(scope[name]) && Array.isArray(val) ? [...scope[name], ...val] : scope[name] + val;
      else if (op === '-=') scope[name] -= val;
      else if (op === '*=') scope[name] *= val;
      else if (op === '/=') scope[name] /= val;
      return undefined;
    }

    const eqIdx = findTopLevelEq(stmt);
    if (eqIdx > 0) {
      const lhs = stmt.slice(0, eqIdx).trim();
      const rhs = stmt.slice(eqIdx + 1).trim();
      const val = this.evalExpr(rhs, scope, out);
      const targets = lhs.split(',').map(s => s.trim());
      if (targets.length === 1 && /^[a-zA-Z_]\w*$/.test(targets[0])) {
        scope[targets[0]] = val;
        return undefined;
      }
      if (targets.length > 1 && Array.isArray(val) && val.length === targets.length && targets.every(t => /^[a-zA-Z_]\w*$/.test(t))) {
        targets.forEach((t, idx) => { scope[t] = val[idx]; });
        return undefined;
      }
      throw new UnsupportedLocal('Complex assignment');
    }
    return this.evalExpr(stmt, scope, out);
  }

  evalExpr(expr, scope, out) {
    const tokens = tokenizePy(expr);
    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];

    const parseOr = () => {
      let left = parseAnd();
      while (peek()?.t === 'kw' && peek().v === 'or') {
        next();
        const right = parseAnd();
        left = pyTruthy(left) ? left : right;
      }
      return left;
    };
    const parseAnd = () => {
      let left = parseNot();
      while (peek()?.t === 'kw' && peek().v === 'and') {
        next();
        const right = parseNot();
        left = pyTruthy(left) ? right : left;
      }
      return left;
    };
    const parseNot = () => {
      if (peek()?.t === 'kw' && peek().v === 'not') {
        next();
        return !pyTruthy(parseNot());
      }
      return parseCmp();
    };
    const parseCmp = () => {
      let left = parseAdd();
      const cmpOps = ['==', '!=', '<', '<=', '>', '>='];
      while (peek() && (cmpOps.includes(peek().v) || (peek().t === 'kw' && (peek().v === 'in' || peek().v === 'is')))) {
        const tok = next();
        let right;
        if (tok.v === 'is' && peek()?.t === 'kw' && peek().v === 'not') {
          next();
          right = parseAdd();
          left = left !== right;
        } else if (tok.v === 'is') {
          right = parseAdd();
          left = left === right;
        } else if (tok.v === 'in') {
          right = parseAdd();
          left = Array.isArray(right) ? right.includes(left) : typeof right === 'string' ? right.includes(String(left)) : left in right;
        } else {
          right = parseAdd();
          if (tok.v === '==') left = left === right;
          else if (tok.v === '!=') left = left !== right;
          else if (tok.v === '<') left = left < right;
          else if (tok.v === '<=') left = left <= right;
          else if (tok.v === '>') left = left > right;
          else if (tok.v === '>=') left = left >= right;
        }
      }
      return left;
    };
    const parseAdd = () => {
      let left = parseMul();
      while (peek()?.v === '+' || peek()?.v === '-') {
        const op = next().v;
        const right = parseMul();
        if (op === '+') left = Array.isArray(left) && Array.isArray(right) ? [...left, ...right] : left + right;
        else left = left - right;
      }
      return left;
    };
    const parseMul = () => {
      let left = parseUnary();
      while (['*', '/', '//', '%'].includes(peek()?.v)) {
        const op = next().v;
        const right = parseUnary();
        if (op === '*') {
          if (typeof left === 'string' && typeof right === 'number') left = left.repeat(Math.max(0, right));
          else if (typeof left === 'number' && typeof right === 'string') left = right.repeat(Math.max(0, left));
          else left = left * right;
        } else if (op === '/') {
          if (right === 0) throw new Error('ZeroDivisionError: division by zero');
          left = left / right;
        } else if (op === '//') {
          if (right === 0) throw new Error('ZeroDivisionError: integer division or modulo by zero');
          left = Math.floor(left / right);
        } else {
          left = ((left % right) + right) % right;
        }
      }
      return left;
    };
    const parseUnary = () => {
      if (peek()?.v === '-') { next(); return -parseUnary(); }
      if (peek()?.v === '+') { next(); return +parseUnary(); }
      return parsePow();
    };
    const parsePow = () => {
      let left = parsePostfix();
      if (peek()?.v === '**') { next(); left = Math.pow(left, parseUnary()); }
      return left;
    };
    const parsePostfix = () => {
      let obj = parsePrimary();
      while (peek()) {
        if (peek().t === '(') {
          next();
          const args = [];
          const kwargs = {};
          while (peek() && peek().t !== ')') {
            if (peek().t === 'id' && tokens[pos + 1]?.v === '=') {
              const k = next().v; next();
              kwargs[k] = parseOr();
            } else {
              args.push(parseOr());
            }
            if (peek()?.t === ',') next();
          }
          if (!next()) throw new UnsupportedLocal('Unclosed call');
          obj = this.callValue(obj, args, kwargs, out);
        } else if (peek().t === '[') {
          next();
          if (peek()?.t === ':') {
            next();
            const stop = peek()?.t === ']' ? undefined : parseOr();
            next();
            obj = obj.slice(0, stop);
          } else {
            const first = parseOr();
            if (peek()?.t === ':') {
              next();
              const stop = peek()?.t === ']' ? undefined : parseOr();
              next();
              obj = obj.slice(first, stop);
            } else {
              next();
              const idx = typeof first === 'number' && first < 0 ? obj.length + first : first;
              obj = obj[idx];
            }
          }
        } else if (peek().t === '.') {
          next();
          const prop = next()?.v;
          if (peek()?.t === '(') {
            next();
            const args = [];
            while (peek() && peek().t !== ')') {
              args.push(parseOr());
              if (peek()?.t === ',') next();
            }
            next();
            obj = this.callMethod(obj, prop, args);
          } else {
            obj = obj[prop];
          }
        } else break;
      }
      return obj;
    };
    const parsePrimary = () => {
      const tok = next();
      if (!tok) throw new UnsupportedLocal('Unexpected end');
      if (tok.t === 'num' || tok.t === 'str' || tok.t === 'bool' || tok.t === 'none') return tok.v;
      if (tok.t === 'fstr') {
        return tok.v.replace(/\{([^}]+)\}/g, (_, inner) => pyRepr(this.evalExpr(inner, scope, out), true));
      }
      if (tok.t === '(') {
        const vals = [];
        if (peek()?.t !== ')') {
          vals.push(parseOr());
          while (peek()?.t === ',') {
            next();
            if (peek()?.t === ')') break;
            vals.push(parseOr());
          }
        }
        next();
        return vals.length === 1 ? vals[0] : vals;
      }
      if (tok.t === '[') {
        const arr = [];
        while (peek() && peek().t !== ']') {
          arr.push(parseOr());
          if (peek()?.t === ',') next();
        }
        next();
        return arr;
      }
      if (tok.t === '{') {
        const dict = {};
        while (peek() && peek().t !== '}') {
          const k = parseOr();
          if (next()?.t !== ':') throw new UnsupportedLocal('Set/dict');
          dict[k] = parseOr();
          if (peek()?.t === ',') next();
        }
        next();
        return dict;
      }
      if (tok.t === 'id') {
        if (tok.v in scope) return scope[tok.v];
        if (tok.v in this.funcs) return { __fn: this.funcs[tok.v] };
        const builtins = makePyBuiltins(out);
        if (tok.v in builtins) return builtins[tok.v];
        throw new Error(`NameError: name '${tok.v}' is not defined`);
      }
      throw new UnsupportedLocal('Unexpected token ' + tok.v);
    };

    const result = parseOr();
    if (pos < tokens.length) throw new UnsupportedLocal('Trailing tokens');
    return result;
  }

  callValue(fn, args, kwargs, out) {
    if (typeof fn === 'function') return fn(args, kwargs);
    if (fn?.__fn) {
      const local = { ...this.vars };
      fn.__fn.params.forEach((p, idx) => { local[p] = args[idx]; });
      const res = this.execBlock(fn.__fn.body, 0, fn.__fn.body.length, local, out, false);
      return res?.__ctrl === 'return' ? res.val : null;
    }
    throw new UnsupportedLocal('Not callable');
  }

  callMethod(obj, name, args) {
    if (typeof obj === 'string') {
      if (name === 'upper') return obj.toUpperCase();
      if (name === 'lower') return obj.toLowerCase();
      if (name === 'strip') return obj.trim();
      if (name === 'split') return args[0] === undefined ? obj.trim().split(/\s+/) : obj.split(args[0]);
      if (name === 'join') return args[0].join(obj);
      if (name === 'replace') return obj.replaceAll(args[0], args[1]);
    }
    if (Array.isArray(obj)) {
      if (name === 'append') { obj.push(args[0]); return null; }
      if (name === 'pop') return args[0] === undefined ? obj.pop() : obj.splice(args[0], 1)[0];
      if (name === 'sort') { obj.sort((a, b) => a - b); return null; }
      if (name === 'reverse') { obj.reverse(); return null; }
    }
    if (obj === Math && typeof Math[name] === 'function') return Math[name](...args);
    throw new UnsupportedLocal('Method ' + name);
  }
}

function makePyBuiltins(out) {
  return {
    print: (args, kw) => {
      const sep = kw.sep !== undefined ? String(kw.sep) : ' ';
      const end = kw.end !== undefined ? String(kw.end) : '\n';
      out.push(args.map(v => pyRepr(v, true)).join(sep) + end);
      return null;
    },
    range: (args) => {
      let start = 0, stop = 0, step = 1;
      if (args.length === 1) stop = args[0];
      else if (args.length === 2) [start, stop] = args;
      else if (args.length === 3) [start, stop, step] = args;
      const arr = [];
      for (let i = start; step > 0 ? i < stop : i > stop; i += step) {
        arr.push(i);
        if (arr.length > 5000) throw new UnsupportedLocal('Large range');
      }
      return arr;
    },
    len: ([v]) => (typeof v === 'string' || Array.isArray(v)) ? v.length : Object.keys(v).length,
    sum: ([arr]) => arr.reduce((a, b) => a + b, 0),
    min: (args) => Math.min(...(args.length === 1 && Array.isArray(args[0]) ? args[0] : args)),
    max: (args) => Math.max(...(args.length === 1 && Array.isArray(args[0]) ? args[0] : args)),
    abs: ([v]) => Math.abs(v),
    round: ([v, d = 0]) => Number(v.toFixed(d)),
    pow: ([a, b]) => Math.pow(a, b),
    int: ([v]) => parseInt(v, 10),
    float: ([v]) => parseFloat(v),
    str: ([v]) => pyRepr(v, true),
    bool: ([v]) => pyTruthy(v),
    list: ([v = []]) => [...v],
    sorted: ([arr]) => [...arr].sort((a, b) => a < b ? -1 : a > b ? 1 : 0),
    reversed: ([arr]) => [...arr].reverse(),
    enumerate: ([arr, start = 0]) => arr.map((v, i) => [start + i, v]),
    zip: (args) => Array.from({ length: Math.min(...args.map(a => a.length)) }, (_, i) => args.map(a => a[i])),
    type: ([v]) => `<class '${Array.isArray(v) ? 'list' : v === null ? 'NoneType' : typeof v === 'number' ? (Number.isInteger(v) ? 'int' : 'float') : typeof v === 'boolean' ? 'bool' : typeof v}'>`,
    chr: ([n]) => String.fromCharCode(n),
    ord: ([c]) => c.charCodeAt(0)
  };
}

function stripPyComment(line) {
  let q = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (q) {
      if (ch === '\\') i++;
      else if (ch === q) q = null;
    } else if (ch === '"' || ch === "'") q = ch;
    else if (ch === '#') return line.slice(0, i);
  }
  return line;
}

function findBlockEnd(lines, from, limit, parentIndent) {
  let i = from;
  while (i < limit) {
    if (lines[i].search(/\S/) <= parentIndent) break;
    i++;
  }
  return i;
}

function findTopLevelEq(s) {
  let depth = 0, q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") q = c;
    else if ('([{'.includes(c)) depth++;
    else if (')]}'.includes(c)) depth--;
    else if (depth === 0 && c === '=' && s[i + 1] !== '=' && !'<>!='.includes(s[i - 1] || '')) return i;
  }
  return -1;
}

function isAssignmentOrControl(s) {
  return findTopLevelEq(s) > 0 || /^(\+=|-=|\*=|\/=)/.test(s) || /^(def|for|while|if|import|from|pass|return)\b/.test(s);
}

// ── Instant C / C++ Statement & Program Evaluator ────────────────────────────
function formatPrintf(fmt, args) {
  let idx = 0;
  return fmt.replace(/%([-+0 #]*)(\d*)(?:\.(\d+))?([diuoxXfFeEgGcs%])/g, (_, _flags, _w, prec, spec) => {
    if (spec === '%') return '%';
    const val = args[idx++];
    if (spec === 's') return String(val ?? '');
    if (spec === 'c') return typeof val === 'number' ? String.fromCharCode(val) : String(val ?? '')[0] || '';
    if ('fFeEgG'.includes(spec)) return Number(val).toFixed(prec ? Number(prec) : 6);
    if (spec === 'x') return (Number(val) >>> 0).toString(16);
    if (spec === 'X') return (Number(val) >>> 0).toString(16).toUpperCase();
    if (spec === 'o') return (Number(val) >>> 0).toString(8);
    return String(Math.trunc(Number(val)));
  });
}

function tokenizeCpp(expr) {
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (ch === '"' || ch === "'") {
      let j = i + 1;
      while (j < expr.length && expr[j] !== ch) {
        if (expr[j] === '\\') j++;
        j++;
      }
      if (j >= expr.length) throw new UnsupportedLocal('Unterminated literal');
      const v = unquote(expr.slice(i, j + 1));
      tokens.push({ t: ch === '"' ? 'str' : 'char', v: ch === '"' ? v : v.charCodeAt(0) });
      i = j + 1;
      continue;
    }
    if (/\d/.test(ch) || (ch === '.' && /\d/.test(expr[i + 1] || ''))) {
      let j = i;
      while (j < expr.length && /[0-9a-fA-FxX.]/.test(expr[j])) j++;
      if (expr[j] === 'f' || expr[j] === 'L' || expr[j] === 'u' || expr[j] === 'U') j++;
      const raw = expr.slice(i, j).replace(/[fLuU]+$/, '');
      tokens.push({ t: 'num', v: Number(raw), isFloat: raw.includes('.') });
      i = j;
      continue;
    }
    const two = expr.slice(i, i + 2);
    if (['<<', '>>', '==', '!=', '<=', '>=', '&&', '||', '++', '--', '+=', '-=', '*=', '/=', '::'].includes(two)) {
      tokens.push({ t: 'op', v: two });
      i += 2;
      continue;
    }
    if ('+-*/%<>()[]{},?:!&|^~.'.includes(ch)) {
      tokens.push({ t: ch, v: ch });
      i++;
      continue;
    }
    if (/[a-zA-Z_]/.test(ch)) {
      let j = i;
      while (j < expr.length && /[a-zA-Z0-9_]/.test(expr[j])) j++;
      const word = expr.slice(i, j);
      if (word === 'true') tokens.push({ t: 'bool', v: true });
      else if (word === 'false') tokens.push({ t: 'bool', v: false });
      else tokens.push({ t: 'id', v: word });
      i = j;
      continue;
    }
    throw new UnsupportedLocal('Token ' + ch);
  }
  return tokens;
}

export class CppSession {
  constructor() {
    this.vars = {};
    this.types = {};
  }

  run(code) {
    let src = code.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '').trim();
    src = src.replace(/^\s*#\s*include\s*[<"][^>"]+[>"]/gm, '').replace(/^\s*using\s+namespace\s+std\s*;/gm, '').trim();
    if (!src) return '';

    const mainMatch = src.match(/^([\s\S]*?)\bint\s+main\s*\([^)]*\)\s*\{([\s\S]*)\}\s*$/);
    if (mainMatch) {
      if (mainMatch[1].trim()) throw new UnsupportedLocal('Helper declarations');
      src = mainMatch[2].trim();
    } else if (/\b(class|struct|template)\b/.test(src)) {
      throw new UnsupportedLocal('Type declarations');
    }

    const out = [];
    const ast = parseCppStatements(src);
    this.execAst(ast, this.vars, this.types, out, false);
    return out.join('');
  }

  execAst(stmts, vars, types, out, inLoop) {
    for (const st of stmts) {
      if (st.kind === 'empty') continue;
      if (st.kind === 'break') { if (inLoop) return 'break'; throw new UnsupportedLocal('break'); }
      if (st.kind === 'continue') { if (inLoop) return 'continue'; throw new UnsupportedLocal('continue'); }
      if (st.kind === 'return') {
        const status = st.expr ? Math.trunc(this.evalExpr(st.expr, vars)) : 0;
        if (status !== 0) throw new Error([...out, '\nExit code ' + status].join('').trimStart());
        return 'return';
      }
      if (st.kind === 'block') {
        const res = this.execAst(st.body, vars, types, out, inLoop);
        if (res) return res;
      } else if (st.kind === 'if') {
        if (this.evalExpr(st.cond, vars)) {
          const res = this.execAst([st.then], vars, types, out, inLoop);
          if (res) return res;
        } else if (st.else) {
          const res = this.execAst([st.else], vars, types, out, inLoop);
          if (res) return res;
        }
      } else if (st.kind === 'while') {
        let guard = 0;
        while (this.evalExpr(st.cond, vars)) {
          if (++guard > 10000) throw new UnsupportedLocal('Loop limit');
          const res = this.execAst([st.body], vars, types, out, true);
          if (res === 'break') break;
          if (res === 'return') return res;
        }
      } else if (st.kind === 'for') {
        if (st.init) this.execSimple(st.init, vars, types, out);
        let guard = 0;
        while (!st.cond || this.evalExpr(st.cond, vars)) {
          if (++guard > 10000) throw new UnsupportedLocal('Loop limit');
          const res = this.execAst([st.body], vars, types, out, true);
          if (res === 'break') break;
          if (res === 'return') return res;
          if (st.step) this.execSimple(st.step, vars, types, out);
        }
      } else if (st.kind === 'expr') {
        this.execSimple(st.code, vars, types, out);
      }
    }
    return null;
  }

  execSimple(stmt, vars, types, out) {
    const s = stmt.trim();
    if (!s) return;

    // cout << ...
    if (/^(std\s*::\s*)?(cout|cerr)\s*<</.test(s)) {
      const rest = s.replace(/^(std\s*::\s*)?(cout|cerr)\s*<</, '');
      const parts = splitTopLevelShift(rest);
      for (const part of parts) {
        const p = part.trim();
        if (p === 'endl' || p === 'std::endl') out.push('\n');
        else {
          const v = this.evalExpr(p, vars);
          out.push(typeof v === 'boolean' ? (v ? '1' : '0') : String(v));
        }
      }
      return;
    }

    // printf(...)
    const pf = s.match(/^printf\s*\(([\s\S]+)\)$/);
    if (pf) {
      const args = splitArgs(pf[1]).map(a => this.evalExpr(a, vars));
      out.push(formatPrintf(String(args[0]), args.slice(1)));
      return;
    }

    // puts(...)
    const pt = s.match(/^puts\s*\(([\s\S]+)\)$/);
    if (pt) {
      out.push(String(this.evalExpr(pt[1], vars)) + '\n');
      return;
    }

    // Variable declaration: int x = 5, y = 10; or std::string s = "hi";
    const decl = s.match(/^(?:const\s+)?(?:std\s*::\s*)?(int|long\s+long|long|short|size_t|unsigned|double|float|bool|char|string|auto)\s+(.+)$/);
    if (decl) {
      const baseType = decl[1].replace(/\s+/g, ' ');
      for (const item of splitArgs(decl[2])) {
        const m = item.trim().match(/^([a-zA-Z_]\w*)(?:\s*=\s*([\s\S]+))?$/);
        if (/=\s*$/.test(item)) throw new Error("C++ syntax error: expected expression after '='");
        if (!m) throw new UnsupportedLocal('Complex declaration');
        const name = m[1];
        types[name] = baseType;
        if (m[2] !== undefined) {
          let val = this.evalExpr(m[2], vars);
          if (['int', 'long', 'long long', 'short', 'size_t', 'unsigned'].includes(baseType) && typeof val === 'number') val = Math.trunc(val);
          vars[name] = val;
        } else {
          vars[name] = baseType === 'string' ? '' : 0;
        }
      }
      return;
    }

    // i++ / ++i / i-- / --i
    const inc = s.match(/^(\+\+|--)?\s*([a-zA-Z_]\w*)\s*(\+\+|--)?$/);
    if (inc && (inc[1] || inc[3])) {
      const name = inc[2];
      if (!(name in vars)) throw new UnsupportedLocal('Undefined ' + name);
      const op = inc[1] || inc[3];
      vars[name] += op === '++' ? 1 : -1;
      return;
    }

    // Assignment or compound assignment
    const aug = s.match(/^([a-zA-Z_]\w*)\s*(\+=|-=|\*=|\/=|%=)\s*([\s\S]+)$/);
    if (aug) {
      const [, name, op, rhs] = aug;
      if (!(name in vars)) throw new UnsupportedLocal('Undefined ' + name);
      const val = this.evalExpr(rhs, vars);
      if (op === '+=') vars[name] += val;
      else if (op === '-=') vars[name] -= val;
      else if (op === '*=') vars[name] *= val;
      else if (op === '/=') vars[name] = ['int', 'long', 'long long', 'short'].includes(types[name]) ? Math.trunc(vars[name] / val) : vars[name] / val;
      else if (op === '%=') vars[name] %= val;
      return;
    }

    const eqIdx = findTopLevelEq(s);
    if (eqIdx > 0) {
      const lhs = s.slice(0, eqIdx).trim();
      const rhs = s.slice(eqIdx + 1).trim();
      if (!/^[a-zA-Z_]\w*$/.test(lhs) || !(lhs in vars)) throw new UnsupportedLocal('Assign ' + lhs);
      vars[lhs] = this.evalExpr(rhs, vars);
      return;
    }

    this.evalExpr(s, vars);
  }

  evalExpr(expr, vars) {
    const tokens = tokenizeCpp(expr);
    let pos = 0;
    const peek = () => tokens[pos];
    const next = () => tokens[pos++];

    const parseTernary = () => {
      const c = parseOr();
      if (peek()?.t === '?') {
        next();
        const t = parseTernary();
        if (next()?.t !== ':') throw new UnsupportedLocal('Ternary');
        const f = parseTernary();
        return c ? t : f;
      }
      return c;
    };
    const parseOr = () => {
      let l = parseAnd();
      while (peek()?.v === '||') { next(); const r = parseAnd(); l = Boolean(l) || Boolean(r); }
      return l;
    };
    const parseAnd = () => {
      let l = parseEq();
      while (peek()?.v === '&&') { next(); const r = parseEq(); l = Boolean(l) && Boolean(r); }
      return l;
    };
    const parseEq = () => {
      let l = parseRel();
      while (peek()?.v === '==' || peek()?.v === '!=') {
        const op = next().v;
        const r = parseRel();
        l = op === '==' ? l === r : l !== r;
      }
      return l;
    };
    const parseRel = () => {
      let l = parseAdd();
      while (['<', '<=', '>', '>='].includes(peek()?.v)) {
        const op = next().v;
        const r = parseAdd();
        if (op === '<') l = l < r;
        else if (op === '<=') l = l <= r;
        else if (op === '>') l = l > r;
        else l = l >= r;
      }
      return l;
    };
    const parseAdd = () => {
      let l = parseMul();
      while (peek()?.v === '+' || peek()?.v === '-') {
        const op = next().v;
        const r = parseMul();
        l = op === '+' ? l + r : l - r;
      }
      return l;
    };
    const parseMul = () => {
      let l = parseUnary();
      while (['*', '/', '%'].includes(peek()?.v)) {
        const op = next().v;
        const r = parseUnary();
        if (op !== '*' && r === 0) {
          if (/[.]/.test(expr) || !Number.isInteger(l)) throw new UnsupportedLocal('Floating-point division');
          throw new Error('C++ error: division by zero');
        }
        if (op === '*') l = l * r;
        else if (op === '/') l = (typeof l === 'number' && typeof r === 'number' && Number.isInteger(l) && Number.isInteger(r)) ? Math.trunc(l / r) : l / r;
        else l = l % r;
      }
      return l;
    };
    const parseUnary = () => {
      if (peek()?.v === '-') { next(); return -parseUnary(); }
      if (peek()?.v === '+') { next(); return +parseUnary(); }
      if (peek()?.v === '!') { next(); return !parseUnary(); }
      return parsePrimary();
    };
    const parsePrimary = () => {
      const tok = next();
      if (!tok) throw new UnsupportedLocal('Unexpected end');
      if (tok.t === 'num' || tok.t === 'str' || tok.t === 'bool' || tok.t === 'char') return tok.v;
      if (tok.t === '(') { const v = parseTernary(); next(); return v; }
      if (tok.t === 'id') {
        let name = tok.v;
        if (name === 'std' && peek()?.v === '::') { next(); name = next().v; }
        if (peek()?.t === '(') {
          next();
          const args = [];
          while (peek() && peek().t !== ')') {
            args.push(parseTernary());
            if (peek()?.t === ',') next();
          }
          next();
          if (name === 'abs') return Math.abs(args[0]);
          if (name === 'sqrt') return Math.sqrt(args[0]);
          if (name === 'pow') return Math.pow(args[0], args[1]);
          if (name === 'min') return Math.min(...args);
          if (name === 'max') return Math.max(...args);
          if (name === 'floor') return Math.floor(args[0]);
          if (name === 'ceil') return Math.ceil(args[0]);
          throw new UnsupportedLocal('Call ' + name);
        }
        if (Object.hasOwn(vars, name)) return vars[name];
        if (expr.trim() === name && !['cout','cin','cerr','clog','endl','nullptr','NULL','EXIT_SUCCESS','EXIT_FAILURE'].includes(name)) {
          throw new Error(`C++ error: '${name}' was not declared in this scope`);
        }
        throw new UnsupportedLocal('Undefined ' + name);
      }
      throw new UnsupportedLocal('Token ' + tok.v);
    };

    const res = parseTernary();
    if (pos < tokens.length) throw new UnsupportedLocal('Trailing');
    return res;
  }
}

function splitTopLevelShift(s) {
  const parts = [];
  let cur = '', depth = 0, q = null;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { cur += c; if (c === '\\') cur += s[++i]; else if (c === q) q = null; continue; }
    if (c === '"' || c === "'") { q = c; cur += c; }
    else if ('([{'.includes(c)) { depth++; cur += c; }
    else if (')]}'.includes(c)) { depth--; cur += c; }
    else if (depth === 0 && c === '<' && s[i + 1] === '<') {
      parts.push(cur);
      cur = '';
      i++;
    } else cur += c;
  }
  if (cur.trim()) parts.push(cur);
  return parts;
}

function parseCppStatements(src) {
  let i = 0;
  const skipWs = () => { while (i < src.length && /\s/.test(src[i])) i++; };
  const readParen = () => {
    skipWs();
    if (src[i] !== '(') throw new UnsupportedLocal('Expected (');
    i++;
    let depth = 1, start = i, q = null;
    while (i < src.length && depth > 0) {
      const c = src[i++];
      if (q) { if (c === '\\') i++; else if (c === q) q = null; }
      else if (c === '"' || c === "'") q = c;
      else if (c === '(') depth++;
      else if (c === ')') depth--;
    }
    if (depth) throw new Error("C++ syntax error: expected ')'");
    return src.slice(start, i - 1);
  };
  const readToSemi = () => {
    let start = i, depth = 0, q = null;
    while (i < src.length) {
      const c = src[i];
      if (q) { i++; if (c === '\\') i++; else if (c === q) q = null; continue; }
      if (c === '"' || c === "'") { q = c; i++; }
      else if ('([{'.includes(c)) { depth++; i++; }
      else if (')]}'.includes(c)) { depth--; i++; }
      else if (depth === 0 && c === ';') { i++; return src.slice(start, i - 1); }
      else i++;
    }
    if (q) throw new Error('C++ syntax error: unterminated string or character literal');
    if (depth) throw new Error('C++ syntax error: unmatched bracket');
    return src.slice(start);
  };
  const readOne = () => {
    skipWs();
    if (i >= src.length) return null;
    if (src[i] === '{') {
      i++;
      const body = [];
      while (i < src.length) {
        skipWs();
        if (src[i] === '}') { i++; break; }
        const st = readOne();
        if (st) body.push(st);
      }
      return { kind: 'block', body };
    }
    const rest = src.slice(i);
    if (/^if\b/.test(rest)) {
      i += 2;
      const cond = readParen();
      const thenBr = readOne();
      skipWs();
      let elseBr = null;
      if (/^else\b/.test(src.slice(i))) { i += 4; elseBr = readOne(); }
      return { kind: 'if', cond, then: thenBr, else: elseBr };
    }
    if (/^while\b/.test(rest)) {
      i += 5;
      const cond = readParen();
      const body = readOne();
      return { kind: 'while', cond, body };
    }
    if (/^for\b/.test(rest)) {
      i += 3;
      const head = readParen();
      const parts = splitArgs(head, ';');
      const body = readOne();
      return { kind: 'for', init: parts[0] || '', cond: parts[1] || '', step: parts[2] || '', body };
    }
    const line = readToSemi().trim();
    if (!line) return { kind: 'empty' };
    if (line === 'break') return { kind: 'break' };
    if (line === 'continue') return { kind: 'continue' };
    if (/^return\b/.test(line)) return { kind: 'return', expr: line.slice(6).trim() };
    return { kind: 'expr', code: line };
  };

  const out = [];
  while (i < src.length) {
    skipWs();
    if (i >= src.length) break;
    const st = readOne();
    if (st) out.push(st);
  }
  return out;
}

// ── Instant Bash Shell ───────────────────────────────────────────────────────
const VIRTUAL_FILES = {
  'README.md': 'Sukrut Dusane — AI/ML Engineer & Full-Stack Developer (MITAOE, Pune).\nType /help for portfolio commands or write Python/C++/Bash directly.',
  'about.md': 'B.Tech CSE (AI & ML), MIT Academy of Engineering (2025-2029) · CGPA 8.5/10.',
  'hobbies.txt': 'Cycling, Football, Swimming, Hot Wheels, Games & Animation.',
  'skills.json': '{"ai":["Python","PyTorch","OpenCV","ONNX"],"web":["React","FastAPI","Next.js","SQL"]}',
  'experience.md': 'Founding Engineer @ OBLIQ-in · Open Source Developer @ SWOC · Junior Animator @ Vertex GDNA.'
};

function tokenizeBashWords(raw) {
  const words = [];
  let cur = '', q = null;
  for (let i = 0; i < raw.length; i++) {
    const c = raw[i];
    if (q) {
      if (c === '\\' && q === '"' && i + 1 < raw.length) cur += raw[++i];
      else if (c === q) q = null;
      else cur += c;
    } else if (c === '"' || c === "'") q = c;
    else if (/\s/.test(c)) { if (cur) { words.push(cur); cur = ''; } }
    else if (c === '\\' && i + 1 < raw.length) cur += raw[++i];
    else cur += c;
  }
  if (cur) words.push(cur);
  return words;
}

export function runInstantBash(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/[|><`;]/.test(trimmed) || /\$\(/.test(trimmed) || /^\s*(for|while|if|case)\b/.test(trimmed)) {
    throw new UnsupportedLocal('Complex bash');
  }
  const env = { USER: 'sukrut07', HOME: '/home/sukrut', PWD: '/home/sukrut', SHELL: '/bin/bash' };
  const expanded = trimmed.replace(/\$([A-Z_]+|\{([A-Z_]+)\})/g, (_, a, b) => env[b || a] ?? '');
  const words = tokenizeBashWords(expanded);
  const cmd = words[0];
  const args = words.slice(1);

  if (cmd === 'echo') {
    if (args[0] === '-n') return args.slice(1).join(' ');
    return args.join(' ') + '\n';
  }
  if (cmd === 'printf') {
    return formatPrintf((args[0] || '').replaceAll('\\n', '\n').replaceAll('\\t', '\t'), args.slice(1));
  }
  if (cmd === 'pwd') return '/home/sukrut\n';
  if (cmd === 'whoami') return 'sukrut07\n';
  if (cmd === 'id') return 'uid=1000(sukrut07) gid=1000(staff)\n';
  if (cmd === 'uname') return args.includes('-a') ? 'Linux sukrut-portfolio 6.8.0 #1 SMP x86_64 GNU/Linux\n' : 'Linux\n';
  if (cmd === 'date') return new Date().toString() + '\n';
  if (cmd === 'ls') {
    const names = Object.keys(VIRTUAL_FILES);
    if (args.some(a => a.includes('l'))) {
      return names.map(n => `-rw-r--r--  1 sukrut07  staff  ${String(VIRTUAL_FILES[n].length).padStart(4)}  ${n}`).join('\n') + '\n';
    }
    return names.join('   ') + '\n';
  }
  if (cmd === 'cat') {
    const file = args[0];
    if (!file) return 'cat: missing file operand\n';
    if (file in VIRTUAL_FILES) return VIRTUAL_FILES[file] + '\n';
    return `cat: ${file}: No such file or directory\n`;
  }
  if (cmd === 'env') {
    return Object.entries(env).map(([k, v]) => `${k}=${v}`).join('\n') + '\n';
  }
  if (cmd === 'expr') {
    const out = evalSimpleArith(args.join(' '));
    if (out !== null) return out + '\n';
  }
  throw new UnsupportedLocal('Delegate to wandbox');
}

function evalSimpleArith(s) {
  if (!/^[\d\s+\-*/%()]+$/.test(s)) return null;
  try {
    const out = new CppSession().evalExpr(s, {});
    return Number.isFinite(out) ? String(out) : null;
  } catch { return null; }
}

// ── Remote Fallback via Wandbox ──────────────────────────────────────────────
async function runWandbox(compiler, code, signal) {
  const response = await fetch(WANDBOX_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    referrerPolicy: 'no-referrer',
    body: JSON.stringify({ compiler, code, save: false }),
    signal
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const result = await response.json();
  const failed = result.status != null && String(result.status) !== '0';
  const isError = Boolean(failed || result.signal || result.error || /\berror:/i.test(result.compiler_message || result.compiler_error));
  const message = [
    result.compiler_message || result.compiler_error,
    result.program_message || result.program_error,
    result.signal,
    result.error,
    failed && `Exit code ${result.status}`
  ].filter(Boolean).join('\n');
  const output = message.length > 32000
    ? message.slice(0, 32000) + '\n… Output truncated' + (failed ? '\nExit code ' + result.status : '')
    : message.replace(/\n$/, '') || '(no output)';
  return { output, instant: false, isError };
}

function wrapCppIfNeeded(code) {
  if (/\bint\s+main\s*\(/.test(code)) {
    return /#\s*include/.test(code) ? code : `#include <bits/stdc++.h>\nusing namespace std;\n${code}`;
  }
  const hasSemi = /[;{}]/.test(code);
  const body = hasSemi ? code : `${code};`;
  return `#include <bits/stdc++.h>\nusing namespace std;\nint main() {\n${body}\nreturn 0;\n}`;
}

export async function executeAdaptiveCode(mode, code, sessions, signal) {
  try {
    if (mode === 'python') {
      const output = sessions.python.run(code);
      return { output: output === '' ? '(no output)' : output.replace(/\n$/, ''), instant: true };
    }
    if (mode === 'cpp') {
      const output = sessions.cpp.run(code);
      return { output: output === '' ? '(no output)' : output.replace(/\n$/, ''), instant: true };
    }
    if (mode === 'bash') {
      const output = runInstantBash(code);
      return { output: output === '' ? '(no output)' : output.replace(/\n$/, ''), instant: true };
    }
  } catch (err) {
    if (!(err instanceof UnsupportedLocal)) {
      return { output: err.message, instant: true, isError: true };
    }
  }

  // Fallback to Wandbox for full programs / complex shell scripts
  let compiler = WANDBOX_COMPILERS[mode];
  let source = code;
  if (mode === 'cpp') {
    if (looksLikePureC(code)) {
      compiler = WANDBOX_COMPILERS.c;
      if (!/\bint\s+main\s*\(/.test(code)) {
        source = `#include <stdio.h>\nint main(void) {\n${code}${/[;{}]/.test(code) ? '' : ';'}\nreturn 0;\n}`;
      }
    } else {
      source = wrapCppIfNeeded(code);
    }
  }
  return runWandbox(compiler, source, signal);
}

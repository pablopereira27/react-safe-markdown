type DirectiveFrame = {
  openIndex: number;
  indent: string;
  rawName: string;
  name: string;
  rest: string;
  maxChildDepth: number;
};

const FENCE_RE = /^\s*(`{3,}|~{3,})/;
const OPEN_DIRECTIVE_RE = /^(\s*)(:{3,})([a-z][a-z0-9-]*)(.*)$/i;
const CLOSE_DIRECTIVE_RE = /^(\s*)(:{3,})(?:\/([a-z][a-z0-9-]*))?\s*$/i;

/**
 * Normalizes nested container directives in O(n) using a stack so authors can write
 * arbitrary nesting depths with plain `:::` or optional named closings (`:::/details`)
 * without manually counting colons (`::::`, `:::::`).
 *
 * Lines inside fenced code blocks (``` or ~~~) are never touched.
 */
export function normalizeNestedDirectives(markdown: string): string {
  const lineEnding = markdown.includes("\r\n") ? "\r\n" : "\n";
  const lines = markdown.split(/\r?\n/);
  const stack: DirectiveFrame[] = [];

  let activeFenceChar: "`" | "~" | null = null;
  let activeFenceLength = 0;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";

    const fenceMatch = FENCE_RE.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1] ?? "";
      const char = marker[0] as "`" | "~";
      if (!activeFenceChar) {
        activeFenceChar = char;
        activeFenceLength = marker.length;
        continue;
      }
      if (char === activeFenceChar && marker.length >= activeFenceLength) {
        const trailing = line.slice(fenceMatch[0].length).trim();
        if (trailing === "") {
          activeFenceChar = null;
          activeFenceLength = 0;
          continue;
        }
      }
    }

    if (activeFenceChar) continue;

    const closeMatch = CLOSE_DIRECTIVE_RE.exec(line);
    if (closeMatch) {
      if (stack.length === 0) continue;

      const closeIndent = closeMatch[1] ?? "";
      const closeName = closeMatch[3]?.toLowerCase();

      let targetIndex = stack.length - 1;
      if (closeName) {
        let matchedIndex = -1;
        for (let j = stack.length - 1; j >= 0; j -= 1) {
          if (stack[j]?.name === closeName) {
            matchedIndex = j;
            break;
          }
        }
        if (matchedIndex === -1) continue;
        targetIndex = matchedIndex;
      }

      // Discard any unclosed inner frames above the explicitly named target
      let nestedDepth = 0;
      while (stack.length - 1 > targetIndex) {
        const unclosed = stack.pop();
        if (unclosed) {
          nestedDepth = Math.max(nestedDepth, unclosed.maxChildDepth + 1);
        }
      }

      const frame = stack.pop();
      if (!frame) continue;

      const depth = Math.max(frame.maxChildDepth, nestedDepth);
      const colons = ":".repeat(3 + depth);

      lines[frame.openIndex] = `${frame.indent}${colons}${frame.rawName}${frame.rest}`;
      lines[i] = `${closeIndent}${colons}`;

      const parent = stack[stack.length - 1];
      if (parent) {
        parent.maxChildDepth = Math.max(parent.maxChildDepth, depth + 1);
      }
      continue;
    }

    const openMatch = OPEN_DIRECTIVE_RE.exec(line);
    if (openMatch) {
      const rawName = openMatch[3] ?? "";
      stack.push({
        openIndex: i,
        indent: openMatch[1] ?? "",
        rawName,
        name: rawName.toLowerCase(),
        rest: openMatch[4] ?? "",
        maxChildDepth: 0,
      });
    }
  }

  return lines.join(lineEnding);
}

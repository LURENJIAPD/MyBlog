/* ============================================================
   A small, dependency-free Markdown renderer.
   Supports headings, paragraphs, lists, task lists, blockquotes,
   fenced code, tables, links, images, inline code, bold/italic.
   ============================================================ */

(function (global) {
  "use strict";

  const escapeMap = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => escapeMap[char]);

  const sanitizeUrl = (value) => {
    const url = String(value).trim();
    if (/^(javascript|data|vbscript):/i.test(url)) return "#";
    return url;
  };

  const slugify = (value) => {
    const slug = String(value)
      .replace(/<[^>]*>/g, "")
      .replace(/[`*_~]/g, "")
      .trim()
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "");
    return slug || "section";
  };

  const isExternal = (url) => /^https?:\/\//i.test(url);

  function inline(raw) {
    const codeSpans = [];
    let text = String(raw).replace(/`([^`\n]+)`/g, (match, code) => {
      codeSpans.push(`<code>${escapeHtml(code)}</code>`);
      return `\u0000${codeSpans.length - 1}\u0000`;
    });

    text = escapeHtml(text);

    text = text.replace(
      /!\[([^\]]*)\]\(([^)\s]+)\)/g,
      (match, alt, src) =>
        `<img src="${sanitizeUrl(src)}" alt="${alt}" loading="lazy" referrerpolicy="no-referrer">`
    );

    text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, href) => {
      const url = sanitizeUrl(href);
      const external = isExternal(url);
      const attrs = external ? ' target="_blank" rel="noopener noreferrer"' : "";
      return `<a href="${url}"${attrs}>${label}</a>`;
    });

    text = text.replace(/\*\*([^*\n]+)\*\*/g, "<strong>$1</strong>");
    text = text.replace(/~~([^~\n]+)~~/g, "<del>$1</del>");
    text = text.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");

    text = text.replace(/\u0000(\d+)\u0000/g, (match, index) => codeSpans[Number(index)] || "");

    return text;
  }

  const tokenRules = (language) => {
    const lang = String(language || "").toLowerCase();

    if (lang === "python" || lang === "py") {
      return [
        ["comment", /#[^\n]*/y],
        ["string", /"""[\s\S]*?"""|'''[\s\S]*?'''/y],
        ["string", /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y],
        ["number", /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)\b/y],
        ["keyword", /\b(?:and|as|assert|async|await|break|class|continue|def|del|elif|else|except|False|finally|for|from|global|if|import|in|is|lambda|None|nonlocal|not|or|pass|raise|return|True|try|while|with|yield)\b/y],
        ["builtin", /\b(?:print|len|range|enumerate|zip|list|dict|set|str|int|float|open|super|self)\b/y],
        ["decorator", /@[\w.]+/y],
        ["function", /\b[A-Za-z_]\w*(?=\s*\()/y],
        ["operator", /[=+\-*/%<>!&|^~:]+/y],
        ["punctuation", /[()[\]{}.,;]/y],
      ];
    }

    if (lang === "javascript" || lang === "js" || lang === "ts") {
      return [
        ["comment", /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
        ["string", /`(?:\\.|[^`\\])*`/y],
        ["string", /"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/y],
        ["number", /\b(?:0[xX][0-9a-fA-F]+|\d+(?:\.\d+)?)\b/y],
        ["keyword", /\b(?:async|await|break|case|catch|class|const|continue|default|delete|do|else|export|extends|finally|for|from|function|if|import|in|instanceof|let|new|of|return|static|super|switch|this|throw|try|typeof|var|while|yield)\b/y],
        ["literal", /\b(?:true|false|null|undefined|NaN)\b/y],
        ["function", /\b[A-Za-z_$]\w*(?=\s*\()/y],
        ["property", /\.[A-Za-z_$]\w*/y],
        ["operator", /[=+\-*/%<>!&|^~?:]+/y],
        ["punctuation", /[()[\]{}.,;]/y],
      ];
    }

    if (lang === "bash" || lang === "sh" || lang === "shell" || lang === "zsh") {
      return [
        ["comment", /#[^\n]*/y],
        ["string", /"(?:\\.|[^"\\])*"|'[^']*'/y],
        ["variable", /\$(?:[A-Za-z_]\w*|\{[^}]+\})/y],
        ["number", /\b\d+\b/y],
        ["keyword", /\b(?:if|then|else|elif|fi|for|while|do|done|case|esac|function|in|return|local|export|source)\b/y],
        ["command", /\b(?:git|npm|node|python|python3|pip|apt|sudo|cd|ls|cat|echo|grep|sed|awk|curl|wget|mkdir|rm|mv|cp|chmod|chown|systemctl|dd|lsblk|tail|man)\b/y],
        ["operator", /[|&;=<>]+/y],
        ["punctuation", /[()[\]{}.,]/y],
      ];
    }

    if (lang === "css") {
      return [
        ["comment", /\/\*[\s\S]*?\*\//y],
        ["string", /"(?:\\.|[^"\\])*"|'[^']*'/y],
        ["at-rule", /@[\w-]+/y],
        ["number", /#[0-9a-fA-F]{3,8}\b|\b\d+(?:\.\d+)?(?:px|rem|em|vh|vw|s|ms|%)?\b/y],
        ["property", /\b[-a-zA-Z]+(?=\s*:)/y],
        ["function", /\b[a-zA-Z-]+(?=\()/y],
        ["selector", /::?[\w-]+|[.#][\w-]+/y],
        ["operator", /[>+~*=]/y],
        ["punctuation", /[{}();:,]/y],
      ];
    }

    if (lang === "json") {
      return [
        ["property", /"(?:\\.|[^"\\])*"(?=\s*:)/y],
        ["string", /"(?:\\.|[^"\\])*"/y],
        ["literal", /\b(?:true|false|null)\b/y],
        ["number", /-?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/y],
        ["punctuation", /[{}[\],:]/y],
      ];
    }

    if (lang === "html" || lang === "xml") {
      return [
        ["comment", /<!--[\s\S]*?-->/y],
        ["tag", /<\/?[A-Za-z][\w-]*/y],
        ["attr", /\b[A-Za-z-]+(?==)/y],
        ["string", /"[^"]*"|'[^']*'/y],
        ["punctuation", /[<>/=]/y],
      ];
    }

    return null;
  };

  function highlight(code, language) {
    const rules = tokenRules(language);
    if (!rules) return escapeHtml(code);

    let html = "";
    let i = 0;

    while (i < code.length) {
      let matched = false;

      for (const [type, regex] of rules) {
        regex.lastIndex = i;
        const match = regex.exec(code);
        if (match && match.index === i && match[0]) {
          html += `<span class="tok-${type}">${escapeHtml(match[0])}</span>`;
          i += match[0].length;
          matched = true;
          break;
        }
      }

      if (!matched) {
        html += escapeHtml(code[i]);
        i += 1;
      }
    }

    return html;
  }

  function codeBlock(code, language) {
    const label = language ? escapeHtml(language) : "code";
    const body = highlight(code.replace(/\n$/, ""), language);
    return (
      `<div class="code-block">` +
      `<div class="code-head"><span>${label}</span>` +
      `<button class="code-copy" type="button" data-copy-code>复制</button></div>` +
      `<pre><code>${body}</code></pre>` +
      `</div>`
    );
  }

  function splitRow(line) {
    let row = line.trim();
    if (row.startsWith("|")) row = row.slice(1);
    if (row.endsWith("|")) row = row.slice(0, -1);
    return row.split("|").map((cell) => cell.trim());
  }

  function render(markdown) {
    const headings = new Map();
    const codeBlocks = [];

    let source = String(markdown).replace(/\r\n?/g, "\n");
    source = source.replace(/^---\n[\s\S]*?\n---\n?/, "");

    source = source.replace(/```([^\n`]*)\n([\s\S]*?)```/g, (match, info, code) => {
      const lang = String(info || "").trim().split(/\s+/)[0];
      codeBlocks.push(codeBlock(code, lang));
      return `\n@@CODE${codeBlocks.length - 1}@@\n`;
    });

    const lines = source.split("\n");
    const output = [];
    let paragraph = [];

    const flushParagraph = () => {
      if (!paragraph.length) return;
      output.push(`<p>${inline(paragraph.join(" "))}</p>`);
      paragraph = [];
    };

    const headingId = (text) => {
      const base = slugify(text);
      const count = (headings.get(base) || 0) + 1;
      headings.set(base, count);
      return count === 1 ? base : `${base}-${count}`;
    };

    const startsBlock = (line) =>
      /^\s*$/.test(line) ||
      /^@@CODE\d+@@$/.test(line.trim()) ||
      /^#{1,6}\s+/.test(line) ||
      /^\s*(---+|\*\*\*+|___+)\s*$/.test(line) ||
      /^\s*>\s?/.test(line) ||
      /^\s*([-*+]|\d+\.)\s+/.test(line);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i];
      const trimmed = line.trim();

      if (!trimmed) {
        flushParagraph();
        continue;
      }

      const placeholder = trimmed.match(/^@@CODE(\d+)@@$/);
      if (placeholder) {
        flushParagraph();
        output.push(codeBlocks[Number(placeholder[1])] || "");
        continue;
      }

      const heading = line.match(/^(#{1,6})\s+(.+?)\s*#*\s*$/);
      if (heading) {
        flushParagraph();
        const level = Math.min(heading[1].length, 6);
        const text = heading[2];
        output.push(`<h${level} id="${headingId(text)}">${inline(text)}</h${level}>`);
        continue;
      }

      if (/^\s*(---+|\*\*\*+|___+)\s*$/.test(line)) {
        flushParagraph();
        output.push("<hr>");
        continue;
      }

      if (
        line.includes("|") &&
        lines[i + 1] &&
        lines[i + 1].includes("|") &&
        /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])
      ) {
        flushParagraph();

        const headers = splitRow(line);
        const alignRow = splitRow(lines[i + 1]);
        const aligns = alignRow.map((cell) => {
          const left = cell.startsWith(":");
          const right = cell.endsWith(":");
          if (left && right) return "center";
          if (right) return "right";
          if (left) return "left";
          return "";
        });

        const rows = [];
        let rowIndex = i + 2;
        while (rowIndex < lines.length && lines[rowIndex].includes("|") && lines[rowIndex].trim()) {
          rows.push(splitRow(lines[rowIndex]));
          rowIndex += 1;
        }

        const th = headers
          .map((cell, index) => `<th${aligns[index] ? ` style="text-align:${aligns[index]}"` : ""}>${inline(cell)}</th>`)
          .join("");
        const tb = rows
          .map(
            (row) =>
              `<tr>${headers
                .map((_, index) => {
                  const cell = row[index] || "";
                  return `<td${aligns[index] ? ` style="text-align:${aligns[index]}"` : ""}>${inline(cell)}</td>`;
                })
                .join("")}</tr>`
          )
          .join("");

        output.push(
          `<div class="table-wrap"><table><thead><tr>${th}</tr></thead><tbody>${tb}</tbody></table></div>`
        );
        i = rowIndex - 1;
        continue;
      }

      if (/^\s*>\s?/.test(line)) {
        flushParagraph();
        const quote = [];
        let quoteIndex = i;
        while (quoteIndex < lines.length && /^\s*>\s?/.test(lines[quoteIndex])) {
          quote.push(lines[quoteIndex].replace(/^\s*>\s?/, ""));
          quoteIndex += 1;
        }
        output.push(`<blockquote><p>${inline(quote.join(" "))}</p></blockquote>`);
        i = quoteIndex - 1;
        continue;
      }

      const listMatch = line.match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
      if (listMatch) {
        flushParagraph();
        const ordered = /^\d+\.$/.test(listMatch[2]);
        const items = [];
        let listIndex = i;

        while (listIndex < lines.length) {
          const current = lines[listIndex].match(/^(\s*)([-*+]|\d+\.)\s+(.*)$/);
          if (!current || /^\d+\.$/.test(current[2]) !== ordered) break;

          let item = current[3];
          const task = item.match(/^\[([ xX])\]\s+(.*)$/);
          if (task) {
            const checked = task[1].toLowerCase() === "x";
            item = `<span class="task${checked ? "" : " task--todo"}" aria-hidden="true">${checked ? "✓" : ""}</span>${inline(task[2])}`;
          } else {
            item = inline(item);
          }

          items.push(`<li>${item}</li>`);
          listIndex += 1;
        }

        const tag = ordered ? "ol" : "ul";
        output.push(`<${tag}>${items.join("")}</${tag}>`);
        i = listIndex - 1;
        continue;
      }

      paragraph.push(line);
      if (i + 1 < lines.length && startsBlock(lines[i + 1])) {
        flushParagraph();
      }
    }

    flushParagraph();
    return output.join("\n");
  }

  global.Markdown = { render };
})(window);

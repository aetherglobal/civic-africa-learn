import React from "react";
import ReactMarkdown from "react-markdown";

function parseRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function splitBlocks(md) {
  const lines = (md || "").split("\n");
  const blocks = [];
  let buf = [];
  const flush = () => {
    if (buf.length) {
      blocks.push({ type: "md", text: buf.join("\n") });
      buf = [];
    }
  };
  for (let i = 0; i < lines.length; i++) {
    const isTableStart =
      lines[i].trim().startsWith("|") && lines[i + 1] && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1]);
    if (isTableStart) {
      flush();
      const head = parseRow(lines[i]);
      const rows = [];
      i += 2;
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        rows.push(parseRow(lines[i]));
        i++;
      }
      i--;
      blocks.push({ type: "table", head, rows });
    } else buf.push(lines[i]);
  }
  flush();
  return blocks;
}

const Inline = ({ text }) => (
  <ReactMarkdown components={{ p: ({ children }) => <>{children}</> }}>{text}</ReactMarkdown>
);

export default function RichContent({ markdown }) {
  return (
    <div className="prose-lesson">
      {splitBlocks(markdown).map((b, i) =>
        b.type === "md" ? (
          <ReactMarkdown key={i}>{b.text}</ReactMarkdown>
        ) : (
          <table key={i}>
            <thead>
              <tr>
                {b.head.map((h, j) => (
                  <th key={j}>
                    <Inline text={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {b.rows.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, ci) => (
                    <td key={ci}>
                      <Inline text={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        ),
      )}
    </div>
  );
}

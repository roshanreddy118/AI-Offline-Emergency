"use client";

import type { Article } from "@/lib/types";
import { IconArrowLeft } from "./icons";

export default function ArticleView({ article, onBack }: { article: Article; onBack: () => void }) {
  return (
    <div className="article">
      <button className="back" onClick={onBack}>
        <IconArrowLeft size={16} /> Back
      </button>
      <h1>{article.title}</h1>
      <p className="muted" style={{ marginTop: 2 }}>
        {article.summary}
      </p>
      {article.sections.map((s, i) => (
        <div key={i}>
          {s.heading && <h3>{s.heading}</h3>}
          {s.callout ? (
            <div className={`callout ${s.callout}`}>
              {s.body?.map((b, j) => (
                <p key={j} style={{ margin: "4px 0" }}>
                  {b}
                </p>
              ))}
              {renderSteps(s.steps, s.ordered)}
            </div>
          ) : (
            <>
              {s.body?.map((b, j) => <p key={j}>{b}</p>)}
              {renderSteps(s.steps, s.ordered)}
            </>
          )}
        </div>
      ))}
    </div>
  );
}

function renderSteps(steps: string[] | undefined, ordered: boolean | undefined) {
  if (!steps || steps.length === 0) return null;
  return ordered ? (
    <ol>
      {steps.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ol>
  ) : (
    <ul>
      {steps.map((t, i) => (
        <li key={i}>{t}</li>
      ))}
    </ul>
  );
}

import type { ReactNode } from "react";

export default function InfoBlock({
  title,
  text,
  score,
  chips,
  children,
}: {
  title: string;
  text?: string;
  score?: string;
  chips?: string[];
  children?: ReactNode;
}) {
  return (
    <article className="info-block">
      <h3>{title}</h3>
      {score && (
        <b className="big-score">
          {score}
          <small>/100</small>
        </b>
      )}
      {text && <p>{text}</p>}
      {chips && chips.length > 0 && (
        <div className="chips">
          {chips.map((c) => (
            <span key={c}>{c}</span>
          ))}
        </div>
      )}
      {children}
    </article>
  );
}

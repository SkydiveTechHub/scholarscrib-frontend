import { rowsText, sourcesOf, type AstraSource } from "@/lib/astra-chat/sources";

const TIME = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
});

/** "How I got this": what Astra read for a reply, closed until asked for. */
export function AnswerSources({
  tools,
}: {
  tools?: readonly { source?: AstraSource }[];
}) {
  const sources = sourcesOf(tools);
  if (sources.length === 0) return null;
  return (
    <details className="mt-1.5 px-1 text-xs text-muted">
      <summary className="w-fit cursor-pointer rounded py-1 font-semibold hover:text-foreground">
        How I got this
      </summary>
      <ul className="mt-1 space-y-2 border-l-2 border-border pl-3">
        {sources.map((source, index) => {
          const facts = [
            rowsText(source),
            source.readAt ? `Read ${TIME.format(new Date(source.readAt))}` : "",
          ].filter(Boolean);
          return (
            <li key={index} className="break-words">
              <p className="font-semibold text-foreground">{source.label}</p>
              {source.filters.map((filter, at) => (
                <p key={at}>
                  {filter.label}: {filter.value}
                </p>
              ))}
              {facts.length > 0 && <p>{facts.join(" · ")}</p>}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

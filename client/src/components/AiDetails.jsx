import { Loader2, Sparkles } from "lucide-react";
import { useLinkra } from "../hooks/useLinkra";

export default function AiDetails({ link }) {
  const { apiUrl, token, pending, enrich, saveAlias } = useLinkra();
  const busy = pending.includes(link._id);

  if (!token || !link.user) return null;

  if (!link.title) {
    return (
      <button className="btn btn-sm btn-ghost mt-3" onClick={() => enrich(link)} disabled={busy}>
        {busy ? <Loader2 size={15} className="animate-spin" /> : <Sparkles size={15} />}
        {busy ? "Reading the page…" : "Add AI details"}
      </button>
    );
  }

  return (
    <div className="mt-2 min-w-0 text-left" title="Written by AI, so it may contain mistakes">
      <p className="text-sm font-medium break-words">
        <Sparkles size={13} className="mr-1.5 inline text-accent" aria-label="AI generated" />
        {link.title}
      </p>
      <p className="mt-1 text-sm text-muted break-words">{link.summary}</p>

      {link.tags?.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {link.tags.map((tag) => (
            <li key={tag} className="rounded-md bg-surface-2 px-2 py-0.5 text-xs text-muted">{tag}</li>
          ))}
        </ul>
      )}

      {!link.alias && link.suggestedAliases?.length > 0 && (
        <div className="mt-3">
          <p className="text-xs text-subtle">Pick a readable link name (you can choose once):</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {link.suggestedAliases.map((alias) => (
              <button
                key={alias}
                className="max-w-full break-all rounded-lg border border-line px-2.5 py-1 text-left text-xs text-accent transition hover:bg-surface-2"
                onClick={() => saveAlias(link, alias)}
                aria-label={`Use ${apiUrl}/u/${alias}`}
              >
                /u/{alias}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

import { Diagram } from "@/components/ui/Diagram";
import { diagramSteps, diagramText, type AskDiagram as Drawing } from "@/lib/ask/visuals";

import { AskFigure } from "./AskFigure";

export function AskDiagram({ diagram }: { diagram: Drawing }) {
  if (diagram.layout === "timeline")
    return (
      <AskFigure {...diagram}>
        <ol className="ml-1 border-l-2 border-accent-line">
          {diagram.boxes.map((box) => (
            <li key={box.id} className="relative pb-4 pl-5 text-sm last:pb-0">
              <span
                aria-hidden
                className="absolute -left-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-accent"
              />
              {box.when ? <span className="block text-xs text-ink-muted">{box.when}</span> : null}
              <span className="text-ink">{box.label}</span>
            </li>
          ))}
        </ol>
      </AskFigure>
    );
  const steps = (
    <ul className="grid list-disc gap-1 pl-5 text-sm text-ink">
      {diagramSteps(diagram).map((step, i) => (
        <li key={i}>{step}</li>
      ))}
    </ul>
  );
  return (
    <AskFigure {...diagram}>
      <Diagram
        code={diagramText(diagram)}
        label={diagram.title}
        alt={`${diagram.title}. The same steps are listed below.`}
        fallback={steps}
      />
      <details className="mt-3 text-sm">
        <summary className="w-fit cursor-pointer py-1 text-ink-muted hover:text-ink">
          Show it in words
        </summary>
        <div className="mt-2">{steps}</div>
      </details>
    </AskFigure>
  );
}

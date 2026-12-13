import { Brush } from "./rap-rampage/brush";

export function ShowCopy({ text }: { text: string }) {
  return text
    .split(/(\*\*[^*]+\*\*)/g)
    .map((run, index) =>
      index % 2 ? <Brush key={index}>{run.slice(2, -2)}</Brush> : run,
    );
}

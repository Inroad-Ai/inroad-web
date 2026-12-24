import { Button } from "../ui/Button";

interface RunLineProps {
  text: string;
  detail: string;
  onStop: () => void;
}

/** One line that says what InRoad does right now, with a way to stop it. */
export function RunLine({ text, detail, onStop }: RunLineProps) {
  return (
    <div className="ldl" role="status">
      <span className="sn" />
      <b>{text}</b>
      <span className="mu">{detail}</span>
      <span className="gx" />
      <Button small icon="stop" onClick={onStop}>
        Stop
      </Button>
    </div>
  );
}

export function StepLine({ steps }: { steps: { when: string; what: string }[] }) {
  return (
    <ol className="hln">
      {steps.map((step) => (
        <li key={step.when}>
          <i />
          <small>{step.when}</small>
          <b>{step.what}</b>
        </li>
      ))}
    </ol>
  );
}

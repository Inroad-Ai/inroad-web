interface SignEndProps {
  thing: string;
  sign: { signOff: string; name: string; line: string };
}

export function SignEnd({ thing, sign }: SignEndProps) {
  return (
    <div className="sgn">
      <p className="mu">End of each {thing}</p>
      <p>
        {sign.signOff ? (
          <>
            {sign.signOff}
            <br />
          </>
        ) : null}
        <b>{sign.name}</b>
        <br />
        {sign.line}
      </p>
    </div>
  );
}

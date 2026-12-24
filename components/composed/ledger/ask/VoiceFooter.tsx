import { closeOverlay } from "@/lib/ledger/ui-store";

import { Button } from "../ui/Button";

import type { useVoice } from "./use-voice";

interface VoiceFooterProps {
  voice: ReturnType<typeof useVoice>;
  /** A sentence to try when there is no microphone. */
  example: string;
  onChat: () => void;
}

/** The buttons under the ball. They follow what is going on. */
export function VoiceFooter({ voice, example, onChat }: VoiceFooterProps) {
  const { answer, state, words } = voice;
  return (
    <footer>
      {answer ? (
        <AnswerButtons voice={voice} onChat={onChat} />
      ) : state === "off" ? (
        <Button look="primary" icon="play" onClick={() => voice.hear(example)}>
          Use this example
        </Button>
      ) : state === "listening" ? (
        <>
          <Button icon="pause" onClick={voice.pause}>
            Hold on
          </Button>
          <Button look="primary" icon="check" onClick={voice.stop}>
            That is all
          </Button>
        </>
      ) : (
        <>
          <Button look={words ? "plain" : "primary"} icon="mic" onClick={voice.resume}>
            Go on
          </Button>
          {words ? (
            <Button look="primary" icon="check" onClick={voice.stop}>
              That is all
            </Button>
          ) : null}
        </>
      )}
      <Button icon="x" onClick={closeOverlay}>
        Close
      </Button>
    </footer>
  );
}

function AnswerButtons({ voice, onChat }: Pick<VoiceFooterProps, "voice" | "onChat">) {
  const { answer, state, speaking } = voice;
  const next = answer?.button;
  return (
    <>
      {speaking ? (
        <Button icon="stop" onClick={voice.quiet}>
          Stop talking
        </Button>
      ) : state === "off" ? null : (
        <Button icon="mic" onClick={voice.listen}>
          Say more
        </Button>
      )}
      {next ? (
        <Button look="primary" icon={next.icon} onClick={() => voice.run(next.action)}>
          {next.label}
        </Button>
      ) : null}
      {answer?.inChat ? (
        <Button icon="chat" onClick={onChat}>
          See it in the chat
        </Button>
      ) : null}
    </>
  );
}

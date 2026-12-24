import { Button } from "../ui/Button";
import { Notice } from "../ui/Notice";

import { HomeBody } from "./HomeBody";

export function HomeFailed({ onRetry }: { onRetry: () => void }) {
  return (
    <>
      <Notice
        tone="am"
        icon="wifi"
        title="We could not get today’s news"
        actions={
          <Button look="primary" icon="ref" onClick={onRetry}>
            Get today’s news
          </Button>
        }
      >
        What you see is from yesterday at 18:20. Nothing is lost, and nothing was sent.
      </Notice>
      <div className="old">
        <HomeBody />
      </div>
    </>
  );
}

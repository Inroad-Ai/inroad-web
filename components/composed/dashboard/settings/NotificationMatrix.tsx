"use client";

import { Switch } from "@/components/ui/Switch";
import { useUserState } from "@/lib/workspace/store";

const CHANNELS = ["In app", "Email"] as const;

const CATEGORIES: { id: string; name: string; hint: string; defaults: boolean[] }[] = [
  { id: "replies", name: "Replies", hint: "When someone answers you", defaults: [true, true] },
  {
    id: "followups",
    name: "Follow-ups due",
    hint: "A message needs a nudge",
    defaults: [true, true],
  },
  {
    id: "roles",
    name: "New roles that fit",
    hint: "Hiring posts from companies you follow",
    defaults: [true, false],
  },
  {
    id: "news",
    name: "Company news",
    hint: "Funding and hiring news from companies you follow",
    defaults: [true, false],
  },
  { id: "coach", name: "Coach questions", hint: "Short check-ins", defaults: [true, false] },
];

const CALM: { id: string; title: string; text: string }[] = [
  {
    id: "digest",
    title: "Daily digest",
    text: "One email on weekdays, only if something needs you.",
  },
  { id: "quiet", title: "Quiet hours", text: "No alerts in the evening and on weekends." },
];

type Matrix = Record<string, boolean[]>;
type Calm = Record<string, boolean>;

const MATRIX_DEFAULT: Matrix = Object.fromEntries(CATEGORIES.map((c) => [c.id, c.defaults]));
const CALM_DEFAULT: Calm = { digest: true, quiet: true };

/** The notification choices, kept in this browser for now. The account-level
 * alert switch below is the one saved on the account. */
export function NotificationMatrix() {
  const [matrix, setMatrix] = useUserState<Matrix>("settings:notify-matrix", MATRIX_DEFAULT);
  const [calm, setCalm] = useUserState<Calm>("settings:notify-calm", CALM_DEFAULT);

  function flip(id: string, column: number, next: boolean) {
    setMatrix((current) => ({
      ...current,
      [id]: CHANNELS.map((_, c) => (c === column ? next : ((current[id] ?? [])[c] ?? false))),
    }));
  }

  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line text-left text-xs text-ink-faint">
              <th scope="col" className="py-2 pr-4 font-sans-semibold">
                Tell me about
              </th>
              {CHANNELS.map((channel) => (
                <th key={channel} scope="col" className="px-3 py-2 text-center font-sans-semibold">
                  {channel}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CATEGORIES.map(({ id, name, hint }) => (
              <tr key={id} className="border-b border-line">
                <td className="py-3 pr-4">
                  <div className="text-ink">{name}</div>
                  <div className="text-xs text-ink-faint">{hint}</div>
                </td>
                {CHANNELS.map((channel, column) => (
                  <td key={channel} className="px-3 py-3 text-center">
                    <Switch
                      checked={(matrix[id] ?? [])[column] ?? false}
                      label={`${name}, ${channel}`}
                      onChange={(next) => flip(id, column, next)}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-sans-semibold text-ink">Calm controls</h3>
        {CALM.map(({ id, title, text }) => (
          <div key={id} className="flex items-center gap-5 border-b border-line py-3">
            <div className="min-w-0 flex-1">
              <div className="text-ink">{title}</div>
              <div className="text-sm text-ink-muted">{text}</div>
            </div>
            <Switch
              checked={calm[id] ?? false}
              label={title}
              onChange={(next) => setCalm((current) => ({ ...current, [id]: next }))}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

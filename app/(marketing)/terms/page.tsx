import type { Metadata } from "next";

import { LegalPage, type LegalSection } from "@/components/composed/legal/LegalPage";
import { TextLink } from "@/components/ui/TextLink";
import { LEGAL } from "@/lib/legal";
import { publicPage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service - Introlee",
  description:
    "The rules for using Introlee, what you can expect from it, and what it expects of you.",
  ...publicPage("/terms"),
};

const mail = (
  <>
    <TextLink href={`mailto:${LEGAL.contactEmails[0]}`}>{LEGAL.contactEmails[0]}</TextLink> or{" "}
    <TextLink href={`mailto:${LEGAL.contactEmails[1]}`}>{LEGAL.contactEmails[1]}</TextLink>
  </>
);

const SECTIONS: readonly LegalSection[] = [
  {
    id: "agreement",
    title: "These terms",
    body: (
      <p>
        These terms are an agreement between you and the {LEGAL.operator}, which runs Introlee at{" "}
        <TextLink href={LEGAL.website}>{LEGAL.domain}</TextLink>. By creating an account or using
        Introlee you accept them. If you do not agree, do not use Introlee. How we handle
        information is covered by our <TextLink href="/privacy">Privacy Policy</TextLink>.
      </p>
    ),
  },
  {
    id: "account",
    title: "Your account",
    body: (
      <ul>
        <li>You must be at least 18 to use Introlee.</li>
        <li>Give accurate information and keep your password to yourself.</li>
        <li>You can sign in with an email address and password, or with Google.</li>
        <li>
          You are responsible for what happens under your account. Tell us at once if you think
          someone else has access to it.
        </li>
      </ul>
    ),
  },
  {
    id: "the-service",
    title: "What Introlee does",
    body: (
      <>
        <p>
          Introlee helps with four pipelines: Find a job, Find customers (including investors or
          partners for your product), Explore the market, and Meet people. For each one it finds
          companies and people from public sources, researches them, and helps you draft messages to
          them. It is free during early access, and features may change, be added or be removed as
          it develops.
        </p>
        <p>
          Introlee is a tool to help your search. It does not promise you a reply, an interview, a
          job, a customer, funding, an introduction or a sale.
        </p>
      </>
    ),
  },
  {
    id: "your-content",
    title: "Your content",
    body: (
      <p>
        Your profile, product and business details, notes, drafts and anything else you add stay
        yours. You let us store and process them only as needed to run Introlee for you, as
        described in the Privacy Policy. You confirm you have the right to give us anything you
        upload.
      </p>
    ),
  },
  {
    id: "other-people",
    title: "People who appear in Introlee",
    body: (
      <>
        <p>
          Introlee shows you information about other people, such as a name, job title, employer and
          work email address. It comes from public sources, or from a lookup service you connect. It
          is a lead for you to check, not a verified fact. Each email address is labelled with how
          it was found and how sure we are of it, and a guessed address is marked as guessed.
        </p>
        <p>You agree to:</p>
        <ul>
          <li>
            use that information only to write to a person about the pipeline you have in Introlee,
            and not to build lists, profile people, or pass it on or sell it;
          </li>
          <li>
            check an address before you rely on it, and accept the risk if you choose to write to
            one Introlee has marked as guessed or unchecked;
          </li>
          <li>
            stop contacting anyone who asks you to, and add them to your do-not-contact list, which
            Introlee checks before every send.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "outreach",
    title: "Messages you send",
    body: (
      <>
        <p>
          By default nothing is sent until you approve it. Introlee writes drafts, and you read,
          edit and send them. You can instead turn on automatic sending in settings. It is off until
          you choose it, it covers first messages that meet Introlee&apos;s conditions (including
          that you have approved at least five by hand), follow-ups need their own switch, every
          automatic decision is logged, and you can return to manual approval at any time.
        </p>
        <p>
          Either way, messages go from your own email account, and you are responsible for what you
          send and to whom. You must follow the laws that apply to your messages, including
          anti-spam and privacy laws in the places you write to, and respect anyone who asks you not
          to contact them again. Introlee limits how fast and how often you can send, and pauses
          sending when messages bounce. You must not try to get around those limits.
        </p>
        <p>You must not use Introlee to:</p>
        <ul>
          <li>send spam, bulk unsolicited messages, harassment or threats;</li>
          <li>impersonate anyone or misrepresent who you are or why you are writing;</li>
          <li>
            collect or sell people&apos;s contact details for purposes other than your own pipeline;
          </li>
          <li>
            contact people who have asked you not to, or write to them about something unrelated;
          </li>
          <li>
            overload, attack, probe or scrape the service, or get around its limits or security;
          </li>
          <li>break any law or anyone else&apos;s rights.</li>
        </ul>
      </>
    ),
  },
  {
    id: "helper-pool",
    title: "Offering help to others",
    body: (
      <p>
        You can describe what you can help others with and choose whether it is visible in the
        helper pool. If it is, other Introlee users who are looking for help may see it and ask you.
        What you write must be true and your own, and you can hide or change it at any time.
      </p>
    ),
  },
  {
    id: "accuracy",
    title: "Research and AI-written content",
    body: (
      <p>
        Research about companies, customers, competitors, investors and people comes from public
        sources and AI models, and drafts are written with AI. Both can be wrong, incomplete or out
        of date. Introlee shows where facts came from so you can check them; read and verify
        anything before you rely on it or send it.
      </p>
    ),
  },
  {
    id: "third-parties",
    title: "Services you connect",
    body: (
      <p>
        If you connect Gmail, Apollo, Hunter or Prospeo, or your own AI account, your use of them is
        also governed by their own terms. Requests to them run on your own account and count against
        your own limits with them. You can disconnect them at any time.
      </p>
    ),
  },
  {
    id: "termination",
    title: "Ending your use",
    body: (
      <p>
        You can stop using Introlee at any time and delete your account in Settings, or ask us to by
        writing to {mail}. We may suspend or close an account that breaks these terms or puts other
        people or the service at risk, and we will tell you why where we can.
      </p>
    ),
  },
  {
    id: "disclaimer",
    title: "No warranty",
    body: (
      <p>
        Introlee is provided as it is and as available, without warranties of any kind, to the
        extent the law allows. We do not guarantee that it will always be available, error-free or
        accurate.
      </p>
    ),
  },
  {
    id: "liability",
    title: "Limits on liability",
    body: (
      <p>
        To the extent the law allows, {LEGAL.operatorShort} is not liable for indirect or
        consequential losses, such as lost opportunities, lost income or lost data, arising from
        your use of Introlee. Our total liability for any claim is limited to the amount you paid us
        for Introlee in the twelve months before it. Nothing here limits liability that cannot be
        limited by law.
      </p>
    ),
  },
  {
    id: "law",
    title: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of {LEGAL.governingLaw}, and the courts of{" "}
        {LEGAL.governingLaw} have jurisdiction over any dispute about them.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: (
      <p>
        We may update these terms. We will change the date at the top, and tell you by email before
        a significant change applies. If you keep using Introlee after that, the new terms apply.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: <p>Questions about these terms go to {mail}.</p>,
  },
];

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Service"
      intro={
        <p>
          The short version: use Introlee for your own pipeline, whether that is a job, customers,
          learning an industry or meeting people. Send only messages you would be happy to sign,
          respect anyone who asks you to stop, and check what it tells you. The details are below.
        </p>
      }
      sections={SECTIONS}
    />
  );
}

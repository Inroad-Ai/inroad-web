import type { Metadata } from "next";

import { LegalPage, type LegalSection } from "@/components/composed/legal/LegalPage";
import { TextLink } from "@/components/ui/TextLink";
import { LEGAL } from "@/lib/legal";
import { publicPage } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy - Introlee",
  description: "What Introlee collects, why, who it is shared with, and how to have it deleted.",
  ...publicPage("/privacy"),
};

const mail = (
  <>
    <TextLink href={`mailto:${LEGAL.contactEmails[0]}`}>{LEGAL.contactEmails[0]}</TextLink> or{" "}
    <TextLink href={`mailto:${LEGAL.contactEmails[1]}`}>{LEGAL.contactEmails[1]}</TextLink>
  </>
);

const SECTIONS: readonly LegalSection[] = [
  {
    id: "who-we-are",
    title: "Who we are",
    body: (
      <p>
        Introlee, at <TextLink href={LEGAL.website}>{LEGAL.domain}</TextLink>, is a project of the{" "}
        {LEGAL.operator}. {LEGAL.operatorShort} is responsible for the personal information
        described here. Questions or requests about it go to {mail}.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    title: "What we collect from you",
    body: (
      <ul>
        <li>
          <strong>Your account:</strong> your name, email address and either a password or your
          Google sign-in. The password is stored only as a one-way hash, never in a form anyone can
          read.
        </li>
        <li>
          <strong>Your profile:</strong> what you enter during onboarding or on your profile, such
          as phone number, location, links (LinkedIn, GitHub, portfolio), work history, education,
          skills, the roles you are looking for and how you want to work.
        </li>
        <li>
          <strong>Your pipelines and your product:</strong> what you tell us you want, and for
          founders the product, its website and the customers, investors or partners you want to
          reach.
        </li>
        <li>
          <strong>Your resume:</strong> if you upload one, we read it once to fill in your profile.
          The file is not stored; only the profile fields you keep are.
        </li>
        <li>
          <strong>Your questions and files in Ask Introlee:</strong> your chats, and the text we
          read from files you attach. The files themselves are not stored. Both are deleted when you
          delete the chat or your account, or after 30 days without use.
        </li>
        <li>
          <strong>Your voice, if you press the microphone:</strong> you can talk instead of typing
          in Ask Introlee and when you describe your product. Your browser turns the sound into
          words, and some browsers, such as Chrome, send the sound to their maker (Google for
          Chrome) to do it. We never receive or store the sound, only the words.
        </li>
        <li>
          <strong>What you do in Introlee:</strong> the companies and people you research and save,
          notes, pipeline stages, ratings, match runs, outreach drafts, your edits to them, and a
          record of what was sent and whether it was answered or bounced.
        </li>
        <li>
          <strong>Usage events:</strong> a short record when you sign up, confirm your email, sign
          in, start or finish setup, update your profile, upload a resume, create a pipeline or
          change its status, or delete your account. Each holds the time, which action it was, and
          for some the kind of pipeline or sign-in. Most are linked to your account by a random ID.
          They never hold your name, email, resume or anything you typed, and we do not record your
          screen.
        </li>
        <li>
          <strong>Your lists and offers:</strong> your do-not-contact list, and if you write one,
          what you can help others with.
        </li>
        <li>
          <strong>Connected accounts:</strong> if you connect Gmail, Apollo, Hunter, Prospeo or your
          own AI account, the access you give us, stored encrypted.
        </li>
        <li>
          <strong>Your browser:</strong> two sign-in cookies that keep you logged in, and browser
          storage for the pipeline you picked, what you typed on the home page, an unfinished setup
          form and small choices such as notes you closed. We set no analytics cookies and use no
          advertising tools.
        </li>
        <li>
          <strong>Your rough location during setup:</strong> we may suggest a city or country from
          your internet connection or your device&apos;s time zone. You choose whether to use it.
        </li>
        <li>
          <strong>Page views:</strong> we count which pages are opened with Vercel Web Analytics. It
          sets no cookies. It gets the page address without anything after the question mark, the
          page you came from, your approximate location (city), and your type of device and browser.
        </li>
      </ul>
    ),
  },
  {
    id: "other-people",
    title: "Information about other people",
    body: (
      <>
        <p>
          To help you write to someone, Introlee keeps information about people who are not Introlee
          users: their name, job title, employer, the public page it came from, and a work email
          address if one is found.
        </p>
        <ul>
          <li>
            <strong>Where it comes from:</strong> a company&apos;s own public website, public job
            boards, news and open data such as public hiring threads, web search results, public
            GitHub profiles, or a lookup service you connect with your own account. We do not read
            LinkedIn profiles. An email address may be published on a company page or a GitHub
            profile, returned by a lookup service, or inferred from a company&apos;s address
            pattern, and each one is labelled with how it was found and how sure we are.
          </li>
          <li>
            <strong>What we do with it:</strong> show it to you with its source, and use public
            facts about the person to draft a message you review. People found for you are saved to
            your account and are not shared with other Introlee users.
          </li>
          <li>
            <strong>How long:</strong> public observations are kept for a limited time, currently
            about 90 days, and then refreshed or dropped. People you save stay in your account until
            you remove them or your account is deleted.
          </li>
          <li>
            <strong>If you are one of these people:</strong> write to {mail} and we will remove what
            we hold and stop collecting it. We keep only a one-way fingerprint so that you are not
            collected again. If you received a message sent with Introlee, you can also reply to the
            sender, who controls their own mailbox.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "how-we-use-it",
    title: "How we use it",
    body: (
      <>
        <ul>
          <li>To run your account: sign-in, email verification and password reset.</li>
          <li>
            To find companies, customers, investors, industries and people that fit your pipeline,
            and rank them for you.
          </li>
          <li>To research them and keep the results you save.</li>
          <li>
            To draft outreach for you, and to send it only as you have chosen: with your approval,
            or automatically if you turned that on.
          </li>
          <li>To learn from your ratings and edits, if you rate or edit.</li>
          <li>To see which parts of Introlee people use, so we can improve them.</li>
          <li>To keep the service secure and fix problems.</li>
        </ul>
        <p>We do not sell information and we do not use it for advertising.</p>
      </>
    ),
  },
  {
    id: "company-research",
    title: "Public research",
    body: (
      <>
        <p>
          When you research a company, Introlee reads that company&apos;s own public website, its
          public job board and its own news or press pages, and may use a web search provider and an
          AI model to pull out facts with the quote they came from. Facts about a company are not
          about you, so they are shared between everyone who researches the same company and are not
          linked to who asked.
        </p>
        <p>
          To find companies for you, Introlee sends our research service only what the search needs,
          such as the roles, industry or kind of company you are after, a few general skills, your
          city and whether you want remote work. To find customers, it also gets what you told us
          about your product. To find people to meet, it gets who you want to meet, why and where,
          and your work email&apos;s domain, so your own colleagues are left out. So that you are
          not shown the same results twice, it can get the names of companies and people already
          found for you. Your name, full email address, resume and profile text are never sent.
        </p>
        <p>
          Our crawler identifies itself as IntroleeSourcingBot and follows each site&apos;s
          robots.txt. A site owner who wants it to stop can say so in robots.txt or write to {mail}.
        </p>
      </>
    ),
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: (
      <>
        <p>
          We share information only with services that help us run Introlee, and only what each one
          needs:
        </p>
        <ul>
          <li>
            <strong>Companies whose AI we use</strong> (such as Google Gemini, Anthropic, OpenAI,
            xAI, Groq or ModelScope, or your own AI account if you connect one): your resume text
            when you upload one, your profile and public facts about the company and person when you
            ask for an outreach draft, what you tell us during onboarding and ask us to find, your
            questions in Ask Introlee with what is needed to answer them, including files and
            pictures you attach, and public web pages during research.
          </li>
          <li>
            <strong>Web search and page reading services</strong> (such as Olostep, Firecrawl,
            Tavily, TinyFish or Keenable): search queries and public page addresses for research and
            matching. A query can hold words from what you asked us to find, such as a role, a city
            or the kind of person you want to meet. We do not add your name, email or resume.
          </li>
          <li>
            <strong>Tavily, for your own name:</strong> your name and your company or city, only
            when you press the button that searches the web for your name. Tavily may keep the
            search, use it to improve its service and pass it to the search indexes it relies on.
            Your email address is not sent. You see each page found, and none is added to your
            profile until you say it is about you.
          </li>
          <li>
            <strong>Google:</strong> if you sign in with Google, it tells us your verified email and
            name. Our own Gmail account sends verification and password reset emails to you. If you
            connect Gmail, Introlee can create drafts and send the messages you approve from your
            account, and read message headers, not message bodies, to see replies and bounces. To
            check that your email domain is set up for sending, we look up the domain, not your
            address, with Google&apos;s public DNS service.
          </li>
          <li>
            <strong>Apollo, Hunter and Prospeo:</strong> only if you connect your own account, to
            look up work email addresses. They receive a person&apos;s name and company, and the
            requests run on your account with them.
          </li>
          <li>
            <strong>PostHog</strong>, an analytics service in the United States: the usage events
            described above. Your browser sends them, so PostHog also receives your internet address
            and browser type, as any website you visit does.
          </li>
          <li>
            <strong>Gravatar and GitHub:</strong> at sign-up, an optional lookup can pre-fill your
            profile from your verified email. You see what was found and confirm it before it is
            saved.
          </li>
          <li>
            <strong>Other Introlee users:</strong> only the helper offer you choose to make visible.
          </li>
          <li>
            <strong>The people who run Introlee:</strong> they can look at account and activity
            records to help you, keep the service secure and fix problems.
          </li>
          <li>
            <strong>Hosting:</strong> the providers that host our website, servers and database.
          </li>
        </ul>
        <p>We may also disclose information if the law requires it.</p>
      </>
    ),
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: (
      <p>
        We keep your information while your account exists. You can delete your account in Settings,
        or ask us to. We then delete your account, profile, pipelines, saved companies and people,
        notes, drafts, send records and connected account credentials within 30 days. Public company
        research is not personal to you and may be kept. Pages found by searching for your name are
        deleted after 30 days if you do not answer. For one you say is not you, we keep only a
        one-way fingerprint of its address, so it is not shown again. Verification links last 24
        hours, password reset links one hour, and sign-in sessions up to 7 days. Usage events
        already sent to PostHog are not deleted with your account. To have them removed, write to{" "}
        {mail} before you delete your account. Afterwards we can no longer tell which events were
        yours.
      </p>
    ),
  },
  {
    id: "security",
    title: "How we protect it",
    body: (
      <p>
        Traffic is encrypted in transit, passwords are hashed, and the access you give us to
        connected accounts is encrypted where we store it. Each account can see only its own data.
        No system is perfectly secure, so if you believe your account has been compromised, contact
        us at once.
      </p>
    ),
  },
  {
    id: "your-choices",
    title: "Your choices and rights",
    body: (
      <ul>
        <li>You can see and edit your profile, pipelines and drafts at any time in the app.</li>
        <li>
          Nothing is sent unless you approve it or turn on automatic sending, which you can switch
          back to manual at any time in settings.
        </li>
        <li>
          You can add addresses or whole domains to your do-not-contact list, and Introlee will not
          email them from any of your pipelines.
        </li>
        <li>
          You can disconnect Gmail, Apollo, Hunter or Prospeo at any time under Integrations, which
          deletes the stored credential, and revoke Gmail access from your Google account settings.
        </li>
        <li>You can clear what Introlee learned from your ratings and edits in settings.</li>
        <li>
          You can ask for a copy of your information, a correction, or deletion of your account by
          writing to {mail}. We will answer within 30 days.
        </li>
      </ul>
    ),
  },
  {
    id: "children",
    title: "Children",
    body: (
      <p>
        Introlee is not meant for anyone under 18. We do not knowingly collect information from
        children.
      </p>
    ),
  },
  {
    id: "international",
    title: "Where your information is processed",
    body: (
      <p>
        Our service providers may process information in countries other than yours, including
        Germany, where our servers are, Pakistan and the United States. We use them only for the
        purposes described above.
      </p>
    ),
  },
  {
    id: "changes",
    title: "Changes to this policy",
    body: (
      <p>
        If we change this policy, we will update the date at the top. If a change affects how we use
        information you have already given us, we will tell you by email before it applies.
      </p>
    ),
  },
  {
    id: "contact",
    title: "Contact",
    body: (
      <p>
        For anything about your privacy, write to {mail}. Introlee is operated by the{" "}
        {LEGAL.operator}.
      </p>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={
        <p>
          Introlee helps you find a job, customers, an industry to learn about or people to meet. It
          researches companies and people from public sources and helps you write to them. To do
          that it needs some information about you, and it keeps some about the people you might
          write to. This page explains what we collect, why, who sees it, and how to have it
          removed, in plain words.
        </p>
      }
      sections={SECTIONS}
    />
  );
}

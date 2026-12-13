import {
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { TERMS_VERSION } from "@/constants/terms";
import { MONTHLY_LIMIT } from "@/constants/usage";

const CONTACT_EMAIL = "support@voisenvst.com";

const Contact = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

export const TermsModal = () => (
  <DialogContent className="max-h-[calc(100dvh-2rem)] grid-rows-[auto_minmax(0,1fr)] sm:max-w-2xl">
    <DialogHeader>
      <DialogTitle className="text-xl font-semibold">
        Terms of Service
      </DialogTitle>
      <DialogDescription>Last updated: {TERMS_VERSION}</DialogDescription>
    </DialogHeader>

    <section
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- keyboard users need focus here to scroll the text
      tabIndex={0}
      aria-label="Terms of Service text"
      className="-mx-6 flex flex-col gap-3 overflow-y-auto px-6 leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/30 [&_a]:underline [&_a]:underline-offset-3 [&_h3]:mt-3 [&_h3]:text-base [&_h3]:font-semibold [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-1 [&_ul]:pl-5"
    >
      <p>
        These Terms of Service (“Terms”) govern your use of Separator, the web
        app that splits songs from YouTube links into stems (“Separator”). By
        creating an account or using Separator, you agree to these Terms. If you
        do not agree, do not use Separator.
      </p>

      <h3>1. Operator</h3>
      <p>
        Separator is operated by Jan Galajda, Czech Republic (“the operator”,
        “we”). Contact: <Contact />.
      </p>

      <h3>2. Eligibility</h3>
      <p>
        You must be at least 18 years old and legally able to enter into these
        Terms. We may suspend or delete an account that does not meet this
        requirement.
      </p>

      <h3>3. What Separator does</h3>
      <p>
        You submit a link to a YouTube video and pick stems. On your
        instruction, Separator:
      </p>
      <ul>
        <li>
          asks VidKraken, a third-party download service, to fetch the audio of
          that video;
        </li>
        <li>
          sends the audio and the video title to the VOISEN API, which separates
          it into the stems you picked and detects its tempo and key;
        </li>
        <li>lets you play and download the stems for a limited time.</li>
      </ul>
      <p>
        Separator is a technical tool that acts only on your instruction. We do
        not choose, review or monitor what you submit, and we do not check
        whether you hold the rights to it.
      </p>

      <h3>4. Your rights to the music are your responsibility</h3>
      <p>
        You may submit only recordings that you own, or for which you hold every
        right, license and permission needed to download, copy, process and
        separate them and to use the stems the way you intend. By submitting a
        link, you confirm that:
      </p>
      <ul>
        <li>
          you own the recording, or you have all rights, licenses and
          permissions needed to have it downloaded from YouTube and processed by
          Separator, VidKraken and the VOISEN API;
        </li>
        <li>
          the download, the processing and your use of the stems do not infringe
          copyright, related rights, performers’ rights, trademarks, privacy or
          any other right of a third party, and do not breach any contract,
          including YouTube’s Terms of Service;
        </li>
        <li>your submission complies with every law that applies to you.</li>
      </ul>
      <p>
        You alone are responsible for every link you submit and for everything
        you do with the stems. If you are not sure you hold the rights, do not
        submit the link. Separator gives you no rights to any recording or stem:
        being able to process a recording does not mean you are allowed to.
      </p>

      <h3>5. Stems</h3>
      <p>
        You may use the stems only as far as your rights to the source recording
        allow. We do not guarantee that stems are free of third-party rights or
        claims, free of artifacts, or fit for any purpose. Stems stay available
        for about 24 hours and are then deleted. Separator is not a storage or
        backup service, so download what you want to keep.
      </p>

      <h3>6. Your account and limits</h3>
      <p>
        Give a valid email address and keep your password secure. You are
        responsible for all activity under your account. One account is for one
        person: do not share it, sell it or let others use it. Separator is
        currently free of charge. Each account can start a limited number of
        separations a month, currently {MONTHLY_LIMIT}, and we may change this
        limit at any time.
      </p>

      <h3>7. Prohibited use</h3>
      <p>You must not, and must not help anyone else to:</p>
      <ul>
        <li>
          submit recordings you do not hold the rights to, or unlawful material;
        </li>
        <li>
          use Separator to copy, publish, distribute or monetize works without
          their rights holders’ permission;
        </li>
        <li>
          get around the monthly limit, for example with extra accounts, or get
          around sign-in, security or other technical restrictions;
        </li>
        <li>
          use bots, scripts or other automated access, or scrape, probe,
          overload or attack Separator, VidKraken, the VOISEN API or the
          infrastructure behind them;
        </li>
        <li>
          reverse engineer Separator, except where the law expressly allows it;
        </li>
        <li>
          resell Separator, offer it to others, or use it to build a competing
          service.
        </li>
      </ul>

      <h3>8. Third-party services</h3>
      <p>
        Separator relies on VidKraken (audio download), the VOISEN API (stem
        separation), Supabase (accounts and database) and Render (hosting).
        Their own terms and privacy policies govern what they do. Separator is
        not affiliated with, endorsed by or sponsored by YouTube or Google. We
        are not responsible for outages, errors, changes or conduct of these
        services.
      </p>

      <h3>9. Copyright complaints</h3>
      <p>
        If you believe something processed through Separator infringes your
        rights, write to <Contact /> with your contact details, the work
        concerned, the YouTube link, and a statement that you believe in good
        faith the use is not authorized and that you are the rights holder or
        act on their behalf. We may then delete the separations and stems
        concerned, block links, and suspend or close accounts, including closing
        the accounts of repeat infringers. Where the law requires or allows it,
        we may share the account details of the person who submitted the link
        with the rights holder or the authorities.
      </p>

      <h3>10. Indemnity</h3>
      <p>
        To the extent the law allows, you will indemnify and hold harmless the
        operator against all claims, damages, losses, liabilities, costs and
        expenses, including reasonable legal fees, that arise from the links you
        submit, your use of the stems, your infringement of anyone’s rights, or
        your breach of these Terms or of the law.
      </p>

      <h3>11. Availability and changes to the service</h3>
      <p>
        We do not guarantee any uptime, support or response time. We may change,
        limit, suspend or discontinue all or part of Separator at any time, with
        or without notice.
      </p>

      <h3>12. Suspension and termination</h3>
      <p>
        You may stop using Separator at any time and ask us to delete your
        account by writing to <Contact />. We may suspend or close your account
        and delete your separations, with or without notice, if you breach these
        Terms, if we receive a credible rights complaint about what you
        submitted, if your use creates legal, technical or security risk, or if
        we discontinue Separator. Sections 4, 5, 9, 10, 13, 14 and 15 stay in
        force after your account ends.
      </p>

      <h3>13. No warranty</h3>
      <p>
        To the maximum extent the law allows, Separator is provided “as is” and
        “as available”, without warranties of any kind, express or implied,
        including merchantability, fitness for a particular purpose,
        non-infringement and accuracy. Separation quality and the detected tempo
        and key depend on the source and may be wrong.
      </p>

      <h3>14. Limitation of liability</h3>
      <p>
        To the maximum extent the law allows, the operator is not liable for
        indirect, incidental, special, consequential or punitive damages, for
        lost profits, revenue, data or goodwill, or for third-party claims about
        material you submitted. The operator’s total liability for all claims is
        limited to the amount you paid for Separator in the 12 months before the
        event that gave rise to the claim. Nothing in these Terms limits
        liability that cannot be limited by law, such as liability for harm
        caused intentionally or through gross negligence, or your mandatory
        rights as a consumer.
      </p>

      <h3>15. Governing law and disputes</h3>
      <p>
        These Terms are governed by the laws of the Czech Republic, excluding
        their conflict-of-law rules. Disputes go to the competent courts of the
        Czech Republic. If you are a consumer, you keep the protection of the
        mandatory laws of the country where you live and any right to bring a
        claim there.
      </p>

      <h3>16. Changes to these Terms</h3>
      <p>
        We may update these Terms. The date at the top shows the current
        version. We will tell you about significant changes in the app or by
        email. If you keep using Separator after a change takes effect, you
        accept the updated Terms. If you do not, stop using Separator and ask us
        to delete your account.
      </p>

      <h3>17. Privacy</h3>
      <p>
        <strong>Controller.</strong> Jan Galajda, Czech Republic, is the
        controller of your personal data under the GDPR. Contact: <Contact />.
      </p>
      <p>
        <strong>What we process.</strong>
      </p>
      <ul>
        <li>
          Account data: your email address, your password (stored only as a hash
          by Supabase), sign-in records, when you created the account and which
          version of these Terms you agreed to.
        </li>
        <li>
          Separation data: the YouTube links you submit, video titles, the stems
          you picked, status and error messages, detected tempo and key,
          timestamps, and whether you hid a separation.
        </li>
        <li>
          Technical data: IP addresses, browser details and request logs kept by
          our providers. Separator keeps your sign-in session in your browser’s
          local storage so you stay signed in. It uses no advertising or
          analytics cookies.
        </li>
      </ul>
      <p>
        <strong>Why, and on what legal basis.</strong> We process this data to
        run your account and carry out the separations you ask for (performance
        of a contract, Art. 6(1)(b) GDPR); to apply the monthly limit, enforce
        these Terms, prevent abuse, keep Separator secure, handle rights
        complaints and establish, exercise or defend legal claims (legitimate
        interests, Art. 6(1)(f)); and to meet legal obligations (Art. 6(1)(c)).
        We do not sell your data, send marketing email or make automated
        decisions that have legal effects on you.
      </p>
      <p>
        <strong>Who receives it.</strong> Supabase (authentication, database and
        server functions), Render (hosting of the app and its services),
        VidKraken (receives the YouTube link to download the audio) and the
        VOISEN API (receives the audio and the video title, keeps the audio and
        stems for up to 24 hours, as described in its Privacy Policy at{" "}
        <a href="https://voisenvst.com/" target="_blank" rel="noreferrer">
          voisenvst.com
        </a>
        ). We also share data with authorities or rights holders where the law
        requires or allows it.
      </p>
      <p>
        <strong>How long we keep it.</strong> Account data and separation
        records are kept while your account exists, because the records count
        toward the monthly limit and are needed to handle rights complaints.
        Hiding a separation removes it from your list but keeps the record.
        After you ask us to delete your account, we delete this data, except
        what we must keep to meet legal obligations or for legal claims. Audio
        and stems are deleted within 24 hours. Provider logs follow the
        providers’ own retention periods.
      </p>
      <p>
        <strong>Transfers outside the EEA.</strong> Some providers may process
        data outside the European Economic Area. Where they do, the transfer
        relies on an adequacy decision or standard contractual clauses.
      </p>
      <p>
        <strong>Your rights.</strong> You can ask for access to, correction or
        deletion of your data, restriction of its processing or a portable copy,
        and you can object to processing based on legitimate interests. Write to{" "}
        <Contact />; we may need to verify your identity first. You can also
        complain to a supervisory authority, in the Czech Republic the Office
        for Personal Data Protection (
        <a href="https://uoou.gov.cz/" target="_blank" rel="noreferrer">
          uoou.gov.cz
        </a>
        ).
      </p>
      <p>
        <strong>Security.</strong> We use reasonable technical and
        organizational measures to protect your data, but no transmission or
        storage over the internet is completely secure.
      </p>

      <h3>18. General</h3>
      <p>
        If a provision of these Terms is found invalid, the rest stays in force.
        If we do not enforce a provision, we have not waived it. These Terms are
        the entire agreement between you and the operator about Separator.
      </p>
    </section>
  </DialogContent>
);

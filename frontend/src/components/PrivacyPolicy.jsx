export default function PrivacyPolicy() {
  return (
    <article className="botany-width">
      <header className="botany-page-intro">
        <h1>Privacy policy</h1>
        <p className="botany-lede">How Little Botanists handles information when you explore gardens, sign in, or take quizzes.</p>
      </header>
      <div className="botany-privacy-copy">
        <section aria-labelledby="garden-privacy-account">
          <h2 id="garden-privacy-account">Exploring and creating an account</h2>
          <p>You can explore the gardens and plant gallery without an account. Email signup collects your first name, optional last name, email address, mobile number, and a password. We store the password as a hash and use account details to sign you in and help you recover access.</p>
        </section>
        <section aria-labelledby="garden-privacy-google">
          <h2 id="garden-privacy-google">Sign in with Google</h2>
          <p>When you choose Google sign-in, Google sends us an identity token. We verify it and use your name, verified email address, and Google account identifier to create or link your Little Botanists account and sign you in again. We store the account identifier with your learner record in our database. Little Botanists accounts created through Google sign-in do not require a mobile number. When account or quiz emails are sent, the email delivery provider processes the recipient address.</p>
        </section>
        <section aria-labelledby="garden-privacy-progress">
          <h2 id="garden-privacy-progress">Quizzes and learning progress</h2>
          <p>We record quiz attempts, including your answers, garden names, scores, and dates so you can see your history and best scores. When quiz emails are enabled, we send your result to the email address on your account after saving your attempt.</p>
        </section>
        <section aria-labelledby="garden-privacy-browser">
          <h2 id="garden-privacy-browser">Browser storage and analytics</h2>
          <p>We use browser storage for your sign-in session and your garden narration preference. The site uses Google Tag Manager and Google Analytics to measure visits and interactions. Hosting providers process request information such as IP addresses to serve and protect the site.</p>
        </section>
        <section aria-labelledby="garden-privacy-providers">
          <h2 id="garden-privacy-providers">Service providers</h2>
          <p>Cloudflare Pages and GitHub Pages host versions of the site, Render runs the API, and Supabase hosts the database and garden assets. Resend or the configured email relay processes service emails. Google handles Google sign-in and website analytics.</p>
        </section>
        <section aria-labelledby="garden-privacy-contact">
          <h2 id="garden-privacy-contact">Privacy requests</h2>
          <p>Learners, parents, and guardians can email <a href="mailto:support@adityakr1108.tech">support@adityakr1108.tech</a> with privacy questions or to request access, correction, or deletion. Include the email address associated with the learner account.</p>
        </section>
      </div>
    </article>
  );
}

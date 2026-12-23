export default function NotFoundPage() {
  return (
    <main className="message-page">
      <p className="message-code">404</p>
      <h1>Not found</h1>
      <p className="message-text">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <a className="message-link" href="/">
        ← Back to todos
      </a>
    </main>
  );
}

import { errorPageFactory } from "_/pages";

export default errorPageFactory((props) => {
  const isValidation = props.kind === "validation";

  return (
    <main className="message-page">
      <p className="message-code">{isValidation ? "404" : "Oops"}</p>
      <h1>{isValidation ? "Page not found" : "Something went wrong"}</h1>
      <p className="message-text">
        {isValidation
          ? "That filter isn't part of the list."
          : props.error.message}
      </p>
      <a className="message-link" href="/">
        ← Back to todos
      </a>
    </main>
  );
});

import { errorPageFactory } from "_/pages";

export default errorPageFactory((props) => {
  const isValidation = () => props.kind === "validation";

  return (
    <main class="message-page">
      <p class="message-code">{isValidation() ? "404" : "Oops"}</p>
      <h1>{isValidation() ? "Page not found" : "Something went wrong"}</h1>
      <p class="message-text">
        {isValidation()
          ? "That filter isn't part of the list."
          : props.error.message}
      </p>
      <a class="message-link" href="/">
        ← Back to todos
      </a>
    </main>
  );
});

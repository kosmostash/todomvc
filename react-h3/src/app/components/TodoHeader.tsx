import { type SubmitEvent, useState } from "react";

type TodoHeaderProps = {
  onAdd: (title: string) => Promise<void>;
};

export default function TodoHeader({ onAdd }: TodoHeaderProps) {
  const [title, setTitle] = useState("");

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      return;
    }
    setTitle("");
    await onAdd(trimmed);
  };

  return (
    <header className="header">
      <h1>todos</h1>
      <form onSubmit={handleSubmit}>
        <input
          className="new-todo"
          placeholder="What needs to be done?"
          aria-label="New todo"
          autoComplete="off"
          autoFocus
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </form>
    </header>
  );
}

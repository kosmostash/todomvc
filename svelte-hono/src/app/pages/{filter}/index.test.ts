import { existsSync } from "node:fs";
import { resolve } from "node:path";

import { load } from "cheerio";
import { beforeEach, describe, expect, test } from "vitest";

import { prepareHarness as prepareApiHarness } from "_/test/api";
import { prepareHarness } from "_/test/pages";
import { getDatabasePath } from "@/db";

const { clients } = await prepareApiHarness("todos/{filter}");
const { base, page, route } = await prepareHarness("{filter}");
const todos = clients["todos/{filter}"];
const todo = clients["todo/[id]"];

const clearAll = async () => {
  await todos.PATCH([], { json: { completed: true } });
  await todos.DELETE(["completed"]);
};

const seedTodos = async () => {
  const { body: active } = await todos.POST([], {
    json: { title: "Active task" },
  });
  const { body: done } = await todos.POST([], {
    json: { title: "Done task" },
  });
  await todo.PATCH([done.id], { json: { completed: true } });
  return { active, done };
};

const fetchPage = async (url: string) => {
  const response = await fetch(url);
  const html = await response.text();
  return { status: response.status, html, $: load(html) };
};

beforeEach(async () => {
  await clearAll();
});

describe(route, () => {
  test("runs against the frontend-scoped database file", () => {
    expect(process.env.DATABASE_URL).toBe("file:data/test-frontend.db");

    const databasePath = getDatabasePath();
    expect(databasePath).toBe(resolve(process.cwd(), "data/test-frontend.db"));
    expect(existsSync(databasePath)).toBe(true);
  });

  test("server-renders the unfiltered index page from persisted todos", async () => {
    await seedTodos();

    const { status, $ } = await fetchPage(page.href());
    expect(status).toBe(200);
    expect($(".todoapp").length).toBe(1);
    expect($("h1").text()).toBe("todos");
    expect($(".new-todo").attr("placeholder")).toBe("What needs to be done?");

    const items = $('[data-testid="todo-item"]');
    expect(items.length).toBe(2);
    expect(items.find("label").text()).toContain("Active task");
    expect($('[data-testid="todo-item"].completed label').text()).toBe(
      "Done task",
    );
    expect($(".todo-count").text().trim()).toBe("1 item left");
    expect($(".filters a.selected").text()).toBe("All");
    expect($('.filters a[href="/"]').text()).toBe("All");
    expect($('.filters a[href="/active"]').text()).toBe("Active");
    expect($('.filters a[href="/completed"]').text()).toBe("Completed");
    expect($(".clear-completed").length).toBe(1);
    expect($(".site-footer").text()).toContain("Part of TodoMVC");
    expect($(".site-footer").text()).toContain("Built with KosmoJS");
    expect($('.site-footer a[href="https://todomvc.com/"]').length).toBe(1);
    expect($('.site-footer a[href="https://kosmojs.dev/"]').length).toBe(1);
  });

  test("serves filtered views as real URLs with server-filtered tasks", async () => {
    await seedTodos();

    const active = await fetchPage(page.href(["active"]));
    expect(active.status).toBe(200);
    expect(active.$('[data-testid="todo-item"]').length).toBe(1);
    expect(active.$('[data-testid="todo-item"] label').text()).toBe(
      "Active task",
    );
    expect(active.$(".filters a.selected").text()).toBe("Active");
    expect(active.$(".filters a.selected").attr("href")).toBe("/active");
    expect(active.$(".todo-count").text().trim()).toBe("1 item left");

    const done = await fetchPage(page.href(["completed"]));
    expect(done.status).toBe(200);
    expect(done.$('[data-testid="todo-item"]').length).toBe(1);
    expect(done.$('[data-testid="todo-item"] label').text()).toBe("Done task");
    expect(done.$('[data-testid="todo-item"]').hasClass("completed")).toBe(
      true,
    );
    expect(done.$(".filters a.selected").text()).toBe("Completed");
    expect(done.$(".filters a.selected").attr("href")).toBe("/completed");
    expect(done.$(".todo-count").text().trim()).toBe("1 item left");
    expect(done.$(".clear-completed").length).toBe(1);
  });

  test("renders an empty state and hides main/footer when there are no todos", async () => {
    const { status, $ } = await fetchPage(page.href());
    expect(status).toBe(200);
    expect($(".todoapp").length).toBe(1);
    expect($(".new-todo").length).toBe(1);
    expect($('[data-testid="todo-item"]').length).toBe(0);
    expect($(".main").length).toBe(0);
    expect($(".footer").length).toBe(0);
  });

  test("rejects unknown filter values with a 404 error page", async () => {
    const { status, $ } = await fetchPage(`${base}/bogus`);
    expect(status).toBe(404);
    expect($("h1").text()).toBe("Page not found");
    expect($(".message-page").length).toBe(1);
    expect($('a[href="/"]').text()).toContain("Back to todos");

    const all = await fetchPage(`${base}/all`);
    expect(all.status).toBe(404);
  });

  test("serves a styled 404 page with a link back to todos", async () => {
    const { status, $ } = await fetchPage(`${base}/missing/path`);
    expect(status).toBe(404);
    expect($(".message-page .message-code").text()).toBe("404");
    expect($(".message-page h1").text()).toBe("Not found");
    expect($('.message-page a[href="/"]').text()).toContain("Back to todos");
  });
});

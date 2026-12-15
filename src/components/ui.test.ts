import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import {
  Button,
  DataTable,
  Field,
  InlineError,
  LoadingLine,
  StatusPill,
  type Column,
} from "./ui";

interface Row {
  id: number;
  name: string;
}

describe("shared UI components", () => {
  it("supports the available button variants", () => {
    const variants = [
      "primary",
      "secondary",
      "outline",
      "quiet",
      "ghost",
      "danger",
    ] as const;

    for (const variant of variants) {
      const markup = renderToStaticMarkup(
        h(Button, { variant }, variant),
      );
      expect(markup).toContain(`button-${variant}`);
    }
  });

  it("renders a native disabled button with its selected variant and size", () => {
    const markup = renderToStaticMarkup(
      h(
        Button,
        {
          variant: "danger",
          size: "small",
          disabled: true,
          className: "custom-class",
        },
        "Delete",
      ),
    );

    expect(markup).toContain('class="button button-danger button-small custom-class"');
    expect(markup).toContain("disabled");
    expect(markup).toContain(">Delete</button>");
  });

  it("associates the label and error message with its control", () => {
    const markup = renderToStaticMarkup(
      h(Field, {
        label: "School name",
        error: "Name is required",
        children: h("input", { "aria-describedby": "help-text" }),
      }),
    );
    const controlId = markup.match(/<label class="field-label" for="([^"]+)"/)?.[1];

    expect(controlId).toBeDefined();
    expect(markup).toMatch(new RegExp(`<input[^>]*id="${controlId}"`));
    expect(markup).toContain(`aria-describedby="help-text ${controlId}-error"`);
    expect(markup).toContain('aria-invalid="true"');
    expect(markup).toContain(`id="${controlId}-error">Name is required</small>`);
  });

  it("renders table columns and rows using the existing generic contract", () => {
    const columns: Column<Row>[] = [
      { key: "name", label: "Name", render: (row) => row.name },
    ];
    const markup = renderToStaticMarkup(
      h(DataTable<Row>, { columns, rows: [{ id: 1, name: "Northstar" }] }),
    );

    expect(markup).toContain("<th>Name</th>");
    expect(markup).toContain("<td>Northstar</td>");
  });

  it("renders the table empty state as a status message", () => {
    const columns: Column<Row>[] = [
      { key: "name", label: "Name", render: (row) => row.name },
    ];
    const markup = renderToStaticMarkup(
      h(DataTable<Row>, { columns, rows: [], empty: "No schools found." }),
    );

    expect(markup).toContain('class="empty-state" role="status"');
    expect(markup).toContain("No schools found.");
  });

  it("preserves active and inactive status labels", () => {
    const active = renderToStaticMarkup(h(StatusPill, { active: true }));
    const inactive = renderToStaticMarkup(h(StatusPill, { active: false }));

    expect(active).toContain('class="status-pill is-active"');
    expect(active).toContain(">Active</span>");
    expect(inactive).toContain('class="status-pill is-inactive"');
    expect(inactive).toContain(">Inactive</span>");
    expect(active).toContain('aria-hidden="true"');
  });

  it("keeps loading and error feedback semantics", () => {
    const loading = renderToStaticMarkup(h(LoadingLine));
    const error = renderToStaticMarkup(
      h(InlineError, { message: "Request failed" }),
    );

    expect(loading).toContain('role="status" aria-label="Loading"');
    expect(error).toContain('role="alert"');
    expect(error).toContain("Request failed");
  });
});

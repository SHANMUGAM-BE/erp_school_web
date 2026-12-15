import {
  Children,
  cloneElement,
  isValidElement,
  useId,
  type AriaAttributes,
  type ButtonHTMLAttributes,
  type ReactNode,
} from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "quiet"
  | "ghost"
  | "danger";

export type ButtonSize = "small" | "medium" | "large";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

type FieldControlProps = AriaAttributes & { id?: string };

export function Button({
  variant = "primary",
  size = "medium",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      className={[
        "button",
        `button-${variant}`,
        `button-${size}`,
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      {...props}
    />
  );
}

export function PageHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="page-heading">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      {action}
    </div>
  );
}

export interface Column<T> {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  className?: string;
}
export function DataTable<T extends { id?: string | number }>({
  columns,
  rows,
  empty = "No records found.",
}: {
  columns: Column<T>[];
  rows: T[];
  empty?: string;
}) {
  if (!rows.length) {
    return (
      <div className="empty-state" role="status">
        {empty}
      </div>
    );
  }
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => (
              <th className={column.className} key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.id ?? index}>
              {columns.map((column) => (
                <td className={column.className} key={column.key}>
                  {column.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Field({
  label,
  error,
  children,
  id,
}: {
  label: string;
  error?: string;
  children: ReactNode;
  id?: string;
}) {
  const generatedId = useId();
  let existingControlId: string | undefined;
  Children.forEach(children, (child) => {
    if (!existingControlId && isValidElement<FieldControlProps>(child)) {
      existingControlId = child.props.id;
    }
  });
  const controlId = id ?? existingControlId ?? generatedId;
  const errorId = error ? `${controlId}-error` : undefined;
  const controls = Children.map(children, (child) => {
    if (!isValidElement<FieldControlProps>(child)) return child;
    return cloneElement(child, {
      id: id ?? child.props.id ?? controlId,
      "aria-describedby": [
        child.props["aria-describedby"],
        errorId,
      ]
        .filter(Boolean)
        .join(" ") || undefined,
      "aria-invalid": error ? true : child.props["aria-invalid"],
    });
  });

  return (
    <div className="field">
      <label className="field-label" htmlFor={controlId}>
        {label}
      </label>
      {controls}
      {error && (
        <small className="field-error" id={errorId}>
          {error}
        </small>
      )}
    </div>
  );
}

export function StatusPill({ active }: { active: boolean }) {
  return (
    <span className={`status-pill ${active ? "is-active" : "is-inactive"}`}>
      <i aria-hidden="true" />
      {active ? "Active" : "Inactive"}
    </span>
  );
}

export function LoadingLine() {
  return <div className="loading-line" role="status" aria-label="Loading" />;
}
export function InlineError({ message }: { message: string }) {
  return (
    <p className="inline-error" role="alert">
      {message}
    </p>
  );
}

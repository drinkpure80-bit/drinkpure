import { Link, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/AdminShell";
import { Button } from "@/components/ui/DrinkPureUI";
import { adminCommand, type AdminCommand } from "@domain/admin-command";
import type { AdminSearch } from "@/lib/admin-search";
import { mutateAdminWorkspace, type AdminWorkspace } from "@/lib/admin-workspace";
import { str } from "@/lib/admin-ui-format";

export function PageHeading({
  title,
  subtitle,
  action,
  back,
}: {
  title: string;
  subtitle?: string | undefined;
  action?: ReactNode;
  back?: ReactNode;
}) {
  return (
    <>
      {back && (
        <div className="admin-profile-back">
          <ArrowLeft size={16} aria-hidden="true" />
          {back}
        </div>
      )}
      <header className="admin-dashboard-heading">
        <div>
          {subtitle && <p className="admin-dashboard-date">{subtitle}</p>}
          <h1>{title}</h1>
        </div>
        {action}
      </header>
    </>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="admin-dashboard-panel admin-ops-panel">
      <div className="admin-ops-panel-heading">
        <h2>{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

export function Metrics({
  items,
}: {
  items: { label: string; value: ReactNode; hint?: string }[];
}) {
  return (
    <dl className="admin-dashboard-metrics">
      {items.map(({ label, value, hint }) => (
        <div className="admin-dashboard-panel admin-companies-metric" key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
          {hint && <small>{hint}</small>}
        </div>
      ))}
    </dl>
  );
}

export function Status({ state, children }: { state: string; children: ReactNode }) {
  return (
    <span className="admin-dashboard-status" data-status={state}>
      {children}
    </span>
  );
}

export function RecordTable({
  label,
  columns,
  rows,
  empty = "No matching records.",
}: {
  label: string;
  columns: string[];
  rows: { id: string; cells: ReactNode[] }[];
  empty?: string;
}) {
  if (!rows.length) return <p className="admin-dashboard-empty">{empty}</p>;
  return (
    <div className="admin-companies-scroll" tabIndex={0} role="region" aria-label={label}>
      <table className="admin-companies-table admin-ops-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th scope="col" key={column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ id, cells }) => (
            <tr key={id}>
              {cells.map((cell, i) =>
                i === 0 ? (
                  <th scope="row" key={columns[i]}>
                    {cell}
                  </th>
                ) : (
                  <td key={columns[i]}>{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Pager({
  length,
  page,
  update,
  size = 12,
}: {
  length: number;
  page: number;
  update: (page: number) => void;
  size?: number;
}) {
  return (
    <nav className="admin-ops-pager" aria-label="Results pages">
      <span>
        {length
          ? `${(page - 1) * size + 1}–${Math.min(page * size, length)} of ${length}`
          : "0 records"}
      </span>
      {length > size && (
        <div className="admin-companies-pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => update(page - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            disabled={page * size >= length}
            onClick={() => update(page + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </nav>
  );
}

type FilterField = {
  key: keyof AdminSearch;
  label: string;
  options?: [string, string][];
  type?: "date" | "month" | "search";
};
export function Filters({
  search,
  fields,
  update,
}: {
  search: AdminSearch;
  fields: FilterField[];
  update: (search: AdminSearch) => void;
}) {
  return (
    <form
      className="admin-ops-filters"
      key={fields.map(({ key }) => search[key] ?? "").join("|")}
      onSubmit={(event) => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        update({
          ...Object.fromEntries(fields.map(({ key }) => [key, str(values, key) || undefined])),
          page: undefined,
        });
      }}
    >
      {fields.map(({ key, label, options, type }) => (
        <Field key={key} label={label}>
          {options ? (
            <select name={key} defaultValue={search[key] ?? ""}>
              <option value="">All</option>
              {options.map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          ) : (
            <input name={key} type={type ?? "search"} defaultValue={search[key] ?? ""} />
          )}
        </Field>
      ))}
      <Button size="sm" type="submit">
        Apply filters
      </Button>
      {fields.some(({ key }) => search[key]) && (
        <Button
          size="sm"
          type="button"
          variant="outline"
          onClick={() =>
            update({
              ...Object.fromEntries(fields.map(({ key }) => [key, undefined])),
              page: undefined,
            })
          }
        >
          Clear
        </Button>
      )}
    </form>
  );
}

export function Field({
  label,
  children,
  wide = false,
}: {
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={wide ? "admin-ops-field admin-ops-wide" : "admin-ops-field"}>
      <span>{label}</span>
      {children}
    </label>
  );
}

export function MutationForm({
  fields,
  submit,
  command,
  onSaved,
  onChange,
  success = "Saved.",
  compact = false,
}: {
  fields?: ReactNode;
  submit: string;
  command: (values: FormData, submitter: HTMLElement | null) => AdminCommand;
  onChange?: (event: FormEvent<HTMLFormElement>) => void;
  onSaved?: ((record: string) => void | Promise<void>) | undefined;
  success?: string;
  compact?: boolean;
}) {
  const router = useRouter();
  const mutate = useServerFn(mutateAdminWorkspace);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const request = useRef<{ key: string; signature: string } | null>(null);
  const [message, setMessage] = useState<{ text: string; error: boolean }>();
  const notice = useId();

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const submitter = (event.nativeEvent as SubmitEvent).submitter;
    const result = adminCommand.safeParse(command(new FormData(form), submitter));
    if (!result.success) {
      setMessage({
        text: `Check ${String(result.error.issues[0]?.path.at(-1) ?? "the form")} and try again.`,
        error: true,
      });
      return;
    }
    busy.current = true;
    setPending(true);
    setMessage(undefined);
    const signature = JSON.stringify(result.data);
    if (request.current?.signature !== signature)
      request.current = { key: crypto.randomUUID(), signature };
    let saved = false;
    try {
      const response = await mutate({ data: { key: request.current.key, command: result.data } });
      if (!response.ok) {
        setMessage({ text: response.message, error: true });
        return;
      }
      saved = true;
      request.current = null;
      form.reset();
      setMessage({ text: success, error: false });
      await router.invalidate();
      await onSaved?.(response.record);
    } catch {
      setMessage({
        text: saved
          ? "Saved. Reload to see the updated record."
          : "The result could not be confirmed. Retry to check the same submission.",
        error: !saved,
      });
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <form
      className={compact ? "admin-ops-form is-compact" : "admin-ops-form"}
      onSubmit={save}
      onChange={onChange}
      aria-describedby={message ? notice : undefined}
    >
      <fieldset disabled={pending}>
        {fields}
        <div className="admin-ops-wide">
          <Button type="submit" size="sm">
            {pending ? "Saving…" : submit}
          </Button>
        </div>
      </fieldset>
      {message && (
        <p
          id={notice}
          role={message.error ? "alert" : "status"}
          className={message.error ? "admin-dashboard-error" : "admin-dashboard-panel-note"}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}

export function WorkspaceShell({
  workspace,
  children,
}: {
  workspace: AdminWorkspace;
  children: ReactNode;
}) {
  return (
    <AdminShell actor={workspace.actor}>
      {!workspace.canEdit && (
        <p className="admin-dashboard-panel-note admin-ops-readonly">You have read-only access.</p>
      )}
      {children}
    </AdminShell>
  );
}

export function RecordNotFound({
  label,
  back,
}: {
  label: string;
  back: "/admin/orders" | "/admin/deliveries" | "/admin/billing" | "/admin/companies";
}) {
  return (
    <AdminShell>
      <PageHeading title={`${label} not found`} back={<Link to={back}>Back to list</Link>} />
    </AdminShell>
  );
}

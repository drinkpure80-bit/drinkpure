import { Link } from "@tanstack/react-router";
import type { AdminWorkspace } from "@/lib/admin-workspace";
import {
  Field,
  MutationForm,
  PageHeading,
  Panel,
  RecordTable,
  WorkspaceShell,
} from "./AdminOperationsUI";
import { str } from "@/lib/admin-ui-format";

export function AdminCompanyContacts({
  workspace,
  companyId,
}: {
  workspace: AdminWorkspace;
  companyId: string;
}) {
  const company = workspace.data.companies.find((item) => item.id === companyId);
  if (!company) return null;
  const contacts = workspace.data.contacts.filter((item) => item.companyId === companyId);
  const canEdit = workspace.canEdit && !company.archived;

  function contactForm(contact?: (typeof contacts)[number]) {
    return (
      <MutationForm
        submit={contact ? "Save contact" : "Add contact"}
        fields={
          <>
            <Field label="Name">
              <input name="name" required maxLength={150} defaultValue={contact?.name} />
            </Field>
            <Field label="Role">
              <select name="role" defaultValue={contact?.role}>
                <option>Operations</option>
                <option>Billing</option>
              </select>
            </Field>
            <Field label="Email">
              <input
                name="email"
                type="email"
                required
                maxLength={254}
                defaultValue={contact?.email}
              />
            </Field>
            <Field label="Phone">
              <input name="phone" type="tel" maxLength={80} defaultValue={contact?.phone} />
            </Field>
            <Field label="Default for role">
              <select name="default">
                <option value="no">Keep current default</option>
                <option value="yes">Set as default</option>
              </select>
            </Field>
          </>
        }
        command={(form) => ({
          type: "contact",
          id: contact?.id,
          companyId,
          name: str(form, "name"),
          role: str(form, "role") === "Billing" ? "Billing" : "Operations",
          email: str(form, "email"),
          phone: str(form, "phone"),
          makeDefault: str(form, "default") === "yes",
        })}
      />
    );
  }

  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title="Company contacts"
        subtitle={company.name}
        back={
          <Link to="/admin/companies/$companyId" params={{ companyId }}>
            Company profile
          </Link>
        }
      />
      <Panel title="Contacts">
        <RecordTable
          label="Company contacts"
          columns={["Name", "Role", "Email", "Phone", "Status"]}
          rows={contacts.map((contact) => ({
            id: contact.id,
            cells: [
              contact.name,
              contact.role,
              contact.email,
              contact.phone || "—",
              contact.archived
                ? "Archived"
                : (
                      contact.role === "Operations"
                        ? company.primaryContactEmail === contact.email
                        : company.billingContact === contact.name
                    )
                  ? "Default"
                  : "Active",
            ],
          }))}
        />
      </Panel>
      {canEdit && (
        <>
          <Panel title="Add contact">{contactForm()}</Panel>
          {contacts.map((contact) => (
            <Panel key={contact.id} title={contact.name}>
              {!contact.archived && contactForm(contact)}
              <MutationForm
                compact
                submit={contact.archived ? "Restore contact" : "Archive contact"}
                command={() => ({
                  type: "archive-contact",
                  id: contact.id,
                  archived: !contact.archived,
                })}
              />
            </Panel>
          ))}
        </>
      )}
    </WorkspaceShell>
  );
}

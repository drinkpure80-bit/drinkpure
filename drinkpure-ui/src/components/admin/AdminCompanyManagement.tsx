import { Link, useNavigate } from "@tanstack/react-router";
import type { AdminWorkspace } from "@/lib/admin-workspace";
import {
  Field,
  MutationForm,
  PageHeading,
  Panel,
  RecordTable,
  Status,
  WorkspaceShell,
} from "./AdminOperationsUI";
import { str } from "@/lib/admin-ui-format";

export function AdminCompanyManagement({
  workspace,
  companyId,
  locations = false,
}: {
  workspace: AdminWorkspace;
  companyId?: string;
  locations?: boolean;
}) {
  const { data, canEdit } = workspace;
  const navigate = useNavigate();
  const company = data.companies.find((item) => item.id === companyId);
  const offices = data.locations.filter((item) => item.companyId === companyId);
  const mayEditOffices = canEdit && company && !company.archived;
  function locationForm(office?: (typeof offices)[number]) {
    if (!company || !mayEditOffices) return null;
    return (
      <MutationForm
        submit={office ? "Save office" : "Add office"}
        fields={
          <>
            <Field label="Office name">
              <input name="name" defaultValue={office?.name} maxLength={150} required />
            </Field>
            <Field label="Office contact">
              <input
                name="contact"
                defaultValue={office?.contact ?? company.primaryContact}
                maxLength={150}
                required
              />
            </Field>
            <Field label="Delivery address" wide>
              <textarea name="address" defaultValue={office?.address} maxLength={500} required />
            </Field>
            <Field label="Access instructions" wide>
              <textarea name="instructions" defaultValue={office?.instructions} maxLength={500} />
            </Field>
          </>
        }
        command={(form) => ({
          type: "location",
          id: office?.id,
          companyId: company.id,
          name: str(form, "name"),
          address: str(form, "address"),
          contact: str(form, "contact"),
          instructions: str(form, "instructions"),
        })}
      />
    );
  }
  return (
    <WorkspaceShell workspace={workspace}>
      <PageHeading
        title={
          locations
            ? "Delivery locations"
            : company
              ? "Company details and contacts"
              : "New company"
        }
        subtitle={company?.name}
        back={
          company ? (
            <Link to="/admin/companies/$companyId" params={{ companyId: company.id }}>
              Company profile
            </Link>
          ) : (
            <Link to="/admin/companies">Companies</Link>
          )
        }
      />
      {locations ? (
        <>
          <Panel title="Offices">
            <RecordTable
              label="Company locations"
              columns={["Office", "Address", "Contact", "Access instructions", "Status"]}
              rows={offices.map((office) => ({
                id: office.id,
                cells: [
                  office.name,
                  office.address,
                  office.contact,
                  office.instructions || "—",
                  <Status state={office.archived ? "failed" : "delivered"}>
                    {office.archived ? "Archived" : "Active"}
                  </Status>,
                ],
              }))}
            />
          </Panel>
          {mayEditOffices && (
            <>
              <Panel title="Add office">{locationForm()}</Panel>
              {offices.map((office) => (
                <Panel key={office.id} title={office.name}>
                  {!office.archived && locationForm(office)}
                  <MutationForm
                    compact
                    submit={office.archived ? "Restore office" : "Archive office"}
                    command={() => ({
                      type: "archive-location",
                      id: office.id,
                      archived: !office.archived,
                    })}
                  />
                </Panel>
              ))}
            </>
          )}
        </>
      ) : (
        <>
          <Panel
            title="Account information"
            action={
              company && (
                <Status state={company.archived ? "failed" : "delivered"}>
                  {company.archived ? "Archived" : "Active"}
                </Status>
              )
            }
          >
            {canEdit && (
              <MutationForm
                submit={company ? "Save company" : "Create company"}
                onSaved={
                  company
                    ? undefined
                    : (record) =>
                        navigate({
                          to: "/admin/companies/$companyId",
                          params: { companyId: record },
                        })
                }
                fields={
                  <>
                    <Field label="Company name">
                      <input name="name" defaultValue={company?.name} maxLength={150} required />
                    </Field>
                    <Field label="City">
                      <input name="city" defaultValue={company?.city} maxLength={150} required />
                    </Field>
                    <Field label="Primary contact">
                      <input
                        name="contact"
                        defaultValue={company?.primaryContact}
                        maxLength={150}
                        required
                      />
                    </Field>
                    <Field label="Primary email">
                      <input
                        name="email"
                        type="email"
                        defaultValue={company?.primaryContactEmail}
                        maxLength={254}
                        required
                      />
                    </Field>
                    <Field label="Primary phone">
                      <input name="phone" type="tel" defaultValue={company?.phone} maxLength={80} />
                    </Field>
                    <Field label="Billing contact">
                      <input
                        name="billingContact"
                        defaultValue={company?.billingContact}
                        maxLength={150}
                        required
                      />
                    </Field>
                    <Field label="Billing address" wide>
                      <textarea
                        name="billingAddress"
                        defaultValue={company?.billingAddress}
                        maxLength={500}
                        required
                      />
                    </Field>
                  </>
                }
                command={(form) => ({
                  type: "company",
                  id: company?.id,
                  name: str(form, "name"),
                  city: str(form, "city"),
                  primaryContact: str(form, "contact"),
                  primaryContactEmail: str(form, "email"),
                  billingContact: str(form, "billingContact"),
                  billingAddress: str(form, "billingAddress"),
                  phone: str(form, "phone"),
                })}
              />
            )}
          </Panel>
          {canEdit && company && (
            <Panel title="Account status">
              <p className="admin-dashboard-panel-note">
                Existing orders, deliveries, and bills remain available when the company is
                archived.
              </p>
              <MutationForm
                compact
                submit={company.archived ? "Restore company" : "Archive company"}
                command={() => ({
                  type: "archive-company",
                  id: company.id,
                  archived: !company.archived,
                })}
              />
            </Panel>
          )}
        </>
      )}
    </WorkspaceShell>
  );
}

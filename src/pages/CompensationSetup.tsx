import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Pencil, Trash2, CheckCircle2 } from "lucide-react";
import { Topbar } from "../components/Topbar";
import { SetupTabs } from "../components/SetupTabs";
import { Page, Button, Field, Input, Modal } from "../components/ui";
import { useGoNextStep } from "../data/onboarding";
import {
  AMOUNT_ERROR, currencyLabel, deleteCompType, money, nameError, parseAmount, saveCompType, setAllowOther,
  useCompensationSettings, type CompType,
} from "../data/compensation";

export default function CompensationSetup() {
  const goNext = useGoNextStep(8);
  const { currency, types, allowOther } = useCompensationSettings();
  const [editing, setEditing] = useState<CompType | "new" | null>(null);
  const [deleting, setDeleting] = useState<CompType | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const flash = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <>
      <Topbar title="Compensation" backTo="/onboarding" />
      <Page>
        <SetupTabs />
        <div className="max-w-3xl">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="text-[16px] font-semibold text-ink">Compensation types</h3>
            <button onClick={() => setEditing("new")} className="flex items-center gap-1.5 text-[13px] font-medium text-brand">
              <Plus className="h-4 w-4" /> Add Compensation
            </button>
          </div>
          <p className="mt-1 text-[13px] text-ink-secondary">
            Staff can log these on complaint and escalated tasks. Amounts are in {currencyLabel(currency)}.{" "}
            <Link to="/onboarding/property" className="font-medium text-brand hover:underline">Change currency</Link>
          </p>

          <div className="mt-3 overflow-x-auto rounded-xl border border-line bg-white">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-[#F4F4F5] text-[11px] uppercase tracking-wide text-ink-secondary">
                  <th className="py-3 pl-4 pr-3 font-medium">Name</th>
                  <th className="py-3 pl-4 pr-3 font-medium">Amount ({currency})</th>
                  <th className="py-3 pl-4 pr-4" aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {types.map((t) => (
                  <tr key={t.id} className="border-t border-line">
                    <td className="py-3 pl-4 pr-3 text-[13px] font-semibold text-ink">{t.name}</td>
                    <td className="whitespace-nowrap py-3 pl-4 pr-3 text-[13px] text-ink-secondary">{money(t.amount, currency)}</td>
                    <td className="whitespace-nowrap py-3 pl-4 pr-4 text-right">
                      <button onClick={() => setEditing(t)} aria-label={`Edit ${t.name}`} className="rounded-md p-1.5 text-ink-tertiary hover:bg-subtle hover:text-ink">
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button onClick={() => setDeleting(t)} aria-label={`Delete ${t.name}`} className="rounded-md p-1.5 text-ink-tertiary hover:bg-red-50 hover:text-red-600">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
                {!types.length && (
                  <tr><td colSpan={3} className="py-8 text-center text-[13px] text-ink-tertiary">No compensation types yet. Add the first one.</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <label className="mt-4 flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-line bg-white px-4 py-3.5">
            <span>
              <span className="block text-[13px] font-semibold text-ink">Allow “Other”</span>
              <span className="block text-[12px] text-ink-secondary">Staff type what they gave and its amount in {currency}.</span>
            </span>
            <input type="checkbox" className="h-4 w-4 shrink-0 accent-brand" checked={allowOther} onChange={(e) => setAllowOther(e.target.checked)} />
          </label>
        </div>

        <div className="mt-6 flex justify-end">
          <Button onClick={goNext}>Continue →</Button>
        </div>
      </Page>

      {editing && (
        <TypeModal
          initial={editing === "new" ? null : editing}
          currency={currency}
          onClose={() => setEditing(null)}
          onSave={(name, amount) => {
            saveCompType({ id: editing === "new" ? undefined : editing.id, name, amount });
            flash(editing === "new" ? `"${name}" added` : `"${name}" updated`);
            setEditing(null);
          }}
        />
      )}

      {deleting && (
        <Modal
          title="Delete compensation"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
              <Button tone="bg-red-600" onClick={() => { deleteCompType(deleting.id); flash(`"${deleting.name}" removed`); setDeleting(null); }}>Delete</Button>
            </>
          }
        >
          <p className="text-[13px] text-ink-secondary">Remove "{deleting.name}"? Compensation already logged on tasks stays as it is.</p>
        </Modal>
      )}

      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-6 z-[70] flex justify-center">
          <span className="flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-[13px] font-medium text-white shadow-lg">
            <CheckCircle2 className="h-4 w-4" /> {toast}
          </span>
        </div>
      )}
    </>
  );
}

function TypeModal({ initial, currency, onClose, onSave }: { initial: CompType | null; currency: string; onClose: () => void; onSave: (name: string, amount: number) => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [tried, setTried] = useState(false);
  const badName = nameError(name, initial?.id);
  const value = parseAmount(amount);
  const save = () => {
    setTried(true);
    if (!badName && value) onSave(name.trim(), value);
  };

  return (
    <Modal
      title={initial ? "Edit compensation" : "Add compensation"}
      onClose={onClose}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save}>{initial ? "Save" : "Add"}</Button>
        </>
      }
    >
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <div>
          <Field label="Name" required>
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Champagne" />
          </Field>
          {tried && badName && <p className="mt-1 text-[12px] text-red-600">{badName}</p>}
        </div>
        <div>
          <Field label={`Amount (${currency})`} required>
            <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="e.g. 50" />
          </Field>
          {(tried || amount) && !value && <p className="mt-1 text-[12px] text-red-600">{AMOUNT_ERROR}</p>}
        </div>
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}

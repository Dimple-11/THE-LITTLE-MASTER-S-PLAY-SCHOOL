'use client';

import { useActionState, useState } from 'react';
import { provisionStaff, updateStaff, type StaffActionState } from '@/admin/staff-actions';
import type { StaffDirectoryRecord } from '@/admin/staff-directory';

const inputClass = 'w-full rounded-xl border border-brand-orange/30 bg-brand-cream px-3 py-2 text-sm font-medium';
const buttonClass = 'rounded-xl bg-brand-orange px-4 py-2 text-sm font-bold text-brand-brown hover:bg-brand-yellow disabled:opacity-60';

function RoleOptions() {
  return (
    <>
      <option value="admissions">Admissions</option>
      <option value="editor">Editor</option>
      <option value="owner">Owner</option>
    </>
  );
}

function Feedback({ error, message }: { error?: string; message?: string }) {
  if (error) return <p role="alert" className="text-sm font-semibold text-brand-red">{error}</p>;
  if (message) return <p role="status" className="text-sm font-semibold text-brand-green">{message}</p>;
  return null;
}

const blankStaff = { auth_user_id: '', full_name: '', email: '', role: 'admissions' };

function ProvisionForm() {
  const [fields, setFields] = useState(blankStaff);
  const [state, action, pending] = useActionState(async (previous: StaffActionState, formData: FormData) => {
    const result = await provisionStaff(previous, formData);
    if (result.message) setFields(blankStaff);
    return result;
  }, {});

  return (
    <section className="rounded-3xl border-2 border-brand-yellow bg-white p-5 shadow-card sm:p-7">
      <h2 className="font-bubble text-xl font-bold">Grant staff access</h2>
      <p className="mt-1 text-sm text-stone-600">Copy the UUID and email from the same existing Supabase Auth user.</p>
      <form action={action} className="mt-4 space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm font-bold">
            Auth user UUID
            <input name="auth_user_id" required maxLength={36} spellCheck={false} className={inputClass} value={fields.auth_user_id} onChange={(event) => setFields({ ...fields, auth_user_id: event.target.value })} />
          </label>
          <label className="space-y-1 text-sm font-bold">
            Full name
            <input name="full_name" required maxLength={120} className={inputClass} value={fields.full_name} onChange={(event) => setFields({ ...fields, full_name: event.target.value })} />
          </label>
          <label className="space-y-1 text-sm font-bold">
            Staff email
            <input name="email" type="email" required maxLength={254} className={inputClass} value={fields.email} onChange={(event) => setFields({ ...fields, email: event.target.value })} />
          </label>
          <label className="space-y-1 text-sm font-bold">
            Role
            <select name="role" className={inputClass} value={fields.role} onChange={(event) => setFields({ ...fields, role: event.target.value })}>
              <RoleOptions />
            </select>
          </label>
        </div>
        <button disabled={pending} className={buttonClass}>{pending ? 'Granting…' : 'Grant access'}</button>
        <Feedback {...state} />
      </form>
    </section>
  );
}

function StaffRecord({ record }: { record: StaffDirectoryRecord }) {
  const [state, action, pending] = useActionState(updateStaff, {});

  return (
    <li className="space-y-3 rounded-2xl border border-brand-orange/20 p-4">
      <div>
        <p className="font-bold">{record.full_name}{record.self && <span className="ml-2 text-xs font-medium text-stone-600">(you)</span>}</p>
        <p className="break-all text-sm text-stone-600">{record.email}</p>
        {!record.linked && <p className="text-xs text-stone-600">No Auth account linked</p>}
      </div>
      <form action={action} className="space-y-3">
        <input type="hidden" name="id" value={record.id} />
        <input type="hidden" name="updated_at" value={record.updated_at} />
        <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
          <label className="space-y-1 text-sm font-bold">
            Role
            <select name="role" className={inputClass} defaultValue={record.role}>
              <RoleOptions />
            </select>
          </label>
          <label className="space-y-1 text-sm font-bold">
            Access
            <select name="status" className={inputClass} defaultValue={record.is_active ? 'active' : 'inactive'}>
              <option value="active" disabled={!record.linked}>Active</option>
              <option value="inactive" disabled={record.self}>Inactive</option>
            </select>
          </label>
          <button disabled={pending} className={buttonClass}>{pending ? 'Saving…' : 'Save changes'}</button>
        </div>
        <Feedback {...state} />
      </form>
    </li>
  );
}

export function StaffModule({ records, demo = false }: { records: StaffDirectoryRecord[]; demo?: boolean }) {
  return (
    <div className="space-y-6">
      <h1 className="font-bubble text-3xl font-bold text-brand-brown">Staff Access</h1>
      {demo ? (
        <p className="rounded-2xl bg-white p-5 text-sm shadow-card">Connect Supabase and sign in as a verified owner to manage staff access.</p>
      ) : (
        <>
          <ProvisionForm />
          <section className="rounded-3xl border-2 border-brand-yellow bg-white p-5 shadow-card sm:p-7">
            <h2 className="mb-4 font-bubble text-xl font-bold">Staff accounts</h2>
            {records.length ? (
              <ul className="space-y-3">
                {records.map((record) => <StaffRecord key={record.id} record={record} />)}
              </ul>
            ) : <p className="text-sm text-stone-600">No staff accounts found.</p>}
          </section>
        </>
      )}
    </div>
  );
}

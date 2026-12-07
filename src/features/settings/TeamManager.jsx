import { useState, useCallback } from 'react';
import { UserPlus } from 'lucide-react';
import Dialog from '../../ui/Dialog';
import { Field } from '../../ui/Field';
import Loading from '../../ui/Loading';
import Notice from '../../ui/Notice';
import Section from './Section';
import { useSmartLoader } from '../../hooks/useSmartLoader';
import { api } from '../../api/client';
import useStore from '../../store/useStore';
import useAuth from '../../store/useAuth';

const emptyUser = () => ({ name: '', email: '', role: 'staff', password: '' });

const FIELDS = [
  ['name', 'Full name', { type: 'text', autoComplete: 'off', 'data-autofocus': true }],
  ['email', 'Email', { type: 'email', autoComplete: 'off' }],
  ['password', 'Temporary password', { type: 'password', autoComplete: 'new-password' }, 'At least 10 characters. Share it privately; they can sign in with it straight away.'],
];

const TeamManager = () => {
  const me = useAuth((s) => s.user);
  const signUpOpen = useAuth((s) => !!s.features?.registration);
  const addToast = useStore((s) => s.addToast);
  const fetchUsers = useCallback(() => api.users(), []);
  const loader = useSmartLoader(fetchUsers, []);
  const { data, setData } = loader;
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState(emptyUser);
  const [formError, setFormError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(null);

  const update = async (user, patch) => {
    setBusy(user.id);
    try {
      const { user: saved } = await api.updateUser(user.id, patch);
      setData((d) => ({ items: d.items.map((u) => (u.id === saved.id ? saved : u)) }));
      addToast({ type: 'success', title: 'User updated', message: `${saved.name} is now ${saved.active ? saved.role : 'deactivated'}.` });
    } catch (err) {
      addToast({ type: 'error', title: 'User not updated', message: err.message });
    } finally {
      setBusy(null);
    }
  };

  const create = async (e) => {
    e.preventDefault();
    if (creating) return;
    setFormError(null);
    setCreating(true);
    try {
      const { user } = await api.createUser(form);
      setData((d) => ({ items: [...(d?.items || []), user] }));
      setAdding(false);
      setForm(emptyUser());
      addToast({ type: 'success', title: 'User created', message: `${user.name} can now sign in.` });
    } catch (err) {
      setFormError(err.message);
    } finally {
      setCreating(false);
    }
  };

  return (
    <Section
      id="settings-team"
      title="Team"
      description={signUpOpen ? 'People can sign up and join as staff, or you can add them here.' : 'Only admins can add people. Public sign-up is off.'}
      action={
        <button type="button" onClick={() => setAdding(true)} className="btn btn-secondary">
          <UserPlus size={16} aria-hidden="true" /> Add user
        </button>
      }
    >
      <Loading loader={loader} message="Loading the team…">
        {/* A list, not a table: it reflows on phones instead of scrolling sideways. */}
        <ul className="ledger">
          {data?.items.map((u) => {
            const self = u.id === me?.id;
            return (
              <li key={u.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4">
                <div className="min-w-0 flex-1 basis-56">
                  <p className="font-medium">
                    {u.name} {self && <span className="font-normal text-muted">(you)</span>} {!u.active && <span className="tag">Deactivated</span>}
                  </p>
                  <p className="truncate text-sm text-muted">{u.email}</p>
                  <p className="text-xs text-muted">{u.lastLoginAt ? `Last signed in ${new Date(u.lastLoginAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}` : 'Never signed in'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <select aria-label={`Role for ${u.name}`} value={u.role} disabled={self || busy === u.id} onChange={(e) => update(u, { role: e.target.value })} className="input w-28">
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                  {!self && (
                    <button type="button" disabled={busy === u.id} onClick={() => update(u, { active: !u.active })} className="btn btn-quiet" aria-label={`${u.active ? 'Deactivate' : 'Reactivate'} ${u.name}`}>
                      {u.active ? 'Deactivate' : 'Reactivate'}
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </Loading>

      <Dialog isOpen={adding} onClose={() => setAdding(false)} title="Add a team member" variant="sheet" width="28rem">
        <form onSubmit={create} className="space-y-6" noValidate aria-busy={creating}>
          {FIELDS.map(([key, label, props, hint]) => (
            <Field key={key} id={`user-${key}`} label={label} hint={hint}>
              {(field) => <input {...field} {...props} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} />}
            </Field>
          ))}
          <Field id="user-role" label="Role">
            {(field) => (
              <select {...field} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="staff">Staff: products, stock and orders</option>
                <option value="admin">Admin: everything, including users and settings</option>
              </select>
            )}
          </Field>
          {formError && <Notice tone="error">{formError}</Notice>}
          <div className="form-actions">
            <button type="button" onClick={() => setAdding(false)} className="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={creating} aria-busy={creating} className="btn btn-primary">
              {creating ? 'Creating…' : 'Create account'}
            </button>
          </div>
        </form>
      </Dialog>
    </Section>
  );
};

export default TeamManager;

import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { apiRequest } from '../../services/api.js';

const ORG_TYPES = [
  'Municipality',
  'Government Office',
  'School / College',
  'Hospital',
  'Public Enterprise',
  'Other',
];

const STATUS_STYLE = {
  active: 'text-emerald-600 dark:text-emerald-400',
  pending: 'text-amber-600 dark:text-amber-400',
  inactive: 'text-slate-500 dark:text-slate-400',
  rejected: 'text-red-600 dark:text-red-400',
};

const STATUS_LABEL = {
  active: 'Active',
  pending: 'Pending Approval',
  inactive: 'Inactive',
  rejected: 'Rejected',
};

export function OrganizationsPage() {
  const { user: currentUser } = useAuth();
  const [orgs, setOrgs] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [orgForm, setOrgForm] = useState({
    name: '',
    nameNe: '',
    type: 'Municipality',
    address: '',
    contactEmail: '',
    contactPhone: '',
  });
  const [userForm, setUserForm] = useState({
    name: '',
    email: '',
    password: '',
    organizationId: '',
    role: 'org_admin',
  });

  // Edit Organization modal state
  const [editingOrg, setEditingOrg] = useState(null);
  const [orgEditForm, setOrgEditForm] = useState({
    name: '',
    nameNe: '',
    type: 'Municipality',
    address: '',
    contactEmail: '',
    contactPhone: '',
    status: 'active',
    approvalNote: '',
  });

  // Reject Organization modal state
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectNote, setRejectNote] = useState('');

  // Delete Organization confirmation modal
  const [deleteOrgTarget, setDeleteOrgTarget] = useState(null);

  // Edit User modal state
  const [editingUser, setEditingUser] = useState(null);
  const [userEditForm, setUserEditForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'org_admin',
    organizationId: '',
    status: 'active',
  });

  // Delete User confirmation modal
  const [deleteUserTarget, setDeleteUserTarget] = useState(null);
  const [busyAction, setBusyAction] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [oRes, uRes] = await Promise.all([
        apiRequest('/api/organizations'),
        apiRequest('/api/organizations/users'),
      ]);
      setOrgs(oRes.organizations || []);
      setUsers(uRes.users || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/api/organizations', {
        method: 'POST',
        body: JSON.stringify(orgForm),
      });
      setOrgForm({
        name: '',
        nameNe: '',
        type: 'Municipality',
        address: '',
        contactEmail: '',
        contactPhone: '',
      });
      setNotice('Organization added successfully.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const openEditOrg = (org) => {
    setEditingOrg(org);
    setOrgEditForm({
      name: org.name || '',
      nameNe: org.nameNe || '',
      type: org.type || 'Municipality',
      address: org.address || '',
      contactEmail: org.contactEmail || '',
      contactPhone: org.contactPhone || '',
      status: org.status || 'active',
      approvalNote: org.approvalNote || '',
    });
  };

  const handleSaveOrgEdit = async (e) => {
    e.preventDefault();
    if (!editingOrg) return;
    setError('');
    setNotice('');
    setBusyAction(true);
    try {
      await apiRequest(`/api/organizations/${editingOrg._id}`, {
        method: 'PUT',
        body: JSON.stringify(orgEditForm),
      });
      setEditingOrg(null);
      setNotice('Organization details updated.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(false);
    }
  };

  const handleToggleOrgStatus = async (org) => {
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/organizations/${org._id}`, {
        method: 'PUT',
        body: JSON.stringify({
          status: org.status === 'active' ? 'inactive' : 'active',
        }),
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleApproveOrg = async (org) => {
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/organizations/${org._id}/approve`, {
        method: 'POST',
        body: JSON.stringify({ approvalNote: 'Approved by Super Admin' }),
      });
      setNotice(`Approved ${org.name}. Its administrator account is now active.`);
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setError('');
    setNotice('');
    setBusyAction(true);
    try {
      await apiRequest(`/api/organizations/${rejectTarget._id}/reject`, {
        method: 'POST',
        body: JSON.stringify({
          approvalNote: rejectNote.trim() || 'Registration declined by Super Admin',
        }),
      });
      setNotice(`Rejected registration request for ${rejectTarget.name}.`);
      setRejectTarget(null);
      setRejectNote('');
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDeleteOrg = async () => {
    if (!deleteOrgTarget) return;
    setError('');
    setNotice('');
    setBusyAction(true);
    try {
      await apiRequest(`/api/organizations/${deleteOrgTarget._id}`, {
        method: 'DELETE',
      });
      setNotice(`Deleted organization: ${deleteOrgTarget.name}.`);
      setDeleteOrgTarget(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(false);
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      await apiRequest('/api/organizations/users', {
        method: 'POST',
        body: JSON.stringify(userForm),
      });
      setUserForm({
        name: '',
        email: '',
        password: '',
        organizationId: '',
        role: 'org_admin',
      });
      setNotice('Administrator account created.');
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const openEditUser = (u) => {
    setEditingUser(u);
    setUserEditForm({
      name: u.name || '',
      email: u.email || '',
      password: '',
      role: u.role || 'org_admin',
      organizationId: u.organizationId ? String(u.organizationId) : '',
      status: u.status || 'active',
    });
  };

  const handleSaveUserEdit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setError('');
    setNotice('');
    setBusyAction(true);
    try {
      const payload = {
        name: userEditForm.name,
        email: userEditForm.email,
        role: userEditForm.role,
        organizationId: userEditForm.role === 'org_admin' ? userEditForm.organizationId : null,
        status: userEditForm.status,
      };
      if (userEditForm.password.trim()) {
        payload.password = userEditForm.password;
      }
      await apiRequest(`/api/organizations/users/${editingUser._id}`, {
        method: 'PUT',
        body: JSON.stringify(payload),
      });
      setEditingUser(null);
      setNotice('Administrator account updated.');
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(false);
    }
  };

  const handleToggleUser = async (u) => {
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/organizations/users/${u._id}/toggle`, {
        method: 'PATCH',
      });
      loadAll();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleConfirmDeleteUser = async () => {
    if (!deleteUserTarget) return;
    setError('');
    setNotice('');
    setBusyAction(true);
    try {
      await apiRequest(`/api/organizations/users/${deleteUserTarget._id}`, {
        method: 'DELETE',
      });
      setNotice(`Deleted user account: ${deleteUserTarget.email}.`);
      setDeleteUserTarget(null);
      await loadAll();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyAction(false);
    }
  };

  if (loading) {
    return <div className="text-sm text-slate-500 py-10">Loading organizations...</div>;
  }

  const pendingOrgs = orgs.filter((o) => o.status === 'pending');

  const getOrgName = (orgId) => {
    if (!orgId) return 'Platform-Wide';
    return orgs.find((o) => String(o._id) === String(orgId))?.name || 'Assigned Organization';
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
          Organizations &amp; Admin Accounts
        </h1>
        <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
          Approve frontend registration requests, create, edit, and remove organizations and administrator accounts.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-red-700 dark:text-red-300 text-xs">
          {error}
        </div>
      )}

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{notice}</span>
        </div>
      )}

      {/* Pending Registration Requests */}
      {pendingOrgs.length > 0 && (
        <div className="p-6 rounded-xl border border-amber-300 dark:border-amber-800/70 bg-amber-50/60 dark:bg-amber-950/20 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#0B1D3A] dark:text-[#F3D26A]">
              <Clock className="w-4 h-4" />
              <span>Pending Registration Requests ({pendingOrgs.length})</span>
            </div>
            <span className="text-xs text-slate-600 dark:text-slate-400">
              Approve to activate organization &amp; login access
            </span>
          </div>

          <div className="divide-y divide-amber-200/80 dark:divide-amber-900/50">
            {pendingOrgs.map((org) => {
              const applicant = users.find((u) => String(u.organizationId) === String(org._id));
              return (
                <div
                  key={org._id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1 text-xs">
                    <div className="font-semibold text-sm text-slate-900 dark:text-white">
                      {org.name}
                      {org.nameNe ? ` · ${org.nameNe}` : ''}
                    </div>
                    <div className="text-slate-600 dark:text-slate-300">
                      {org.type}
                      {org.address ? ` · ${org.address}` : ''}
                      {org.contactPhone ? ` · ${org.contactPhone}` : ''}
                    </div>
                    {applicant && (
                      <div className="text-slate-600 dark:text-slate-400">
                        Applicant Admin:{' '}
                        <span className="font-medium text-slate-900 dark:text-slate-200">
                          {applicant.name}
                        </span>{' '}
                        ({applicant.email})
                      </div>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApproveOrg(org)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setRejectTarget(org);
                        setRejectNote('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-300 dark:border-red-800 text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Create Forms */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <form
          onSubmit={handleCreateOrg}
          className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <Building2 className="w-4 h-4 text-[#C99A2E]" />
            Create New Organization
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Organization Name (English)"
              value={orgForm.name}
              onChange={(e) => setOrgForm({ ...orgForm, name: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="text"
              placeholder="संस्थाको नाम (Nepali optional)"
              value={orgForm.nameNe}
              onChange={(e) => setOrgForm({ ...orgForm, nameNe: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <select
              value={orgForm.type}
              onChange={(e) => setOrgForm({ ...orgForm, type: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
            >
              {ORG_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Office Address"
              value={orgForm.address}
              onChange={(e) => setOrgForm({ ...orgForm, address: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="email"
              placeholder="Official Contact Email"
              value={orgForm.contactEmail}
              onChange={(e) => setOrgForm({ ...orgForm, contactEmail: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="text"
              placeholder="Contact Phone"
              value={orgForm.contactPhone}
              onChange={(e) => setOrgForm({ ...orgForm, contactPhone: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Organization
          </button>
        </form>

        <form
          onSubmit={handleCreateUser}
          className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <UserPlus className="w-4 h-4 text-[#C99A2E]" />
            Create Administrator Account
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Administrator Name"
              value={userForm.name}
              onChange={(e) => setUserForm({ ...userForm, name: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={userForm.email}
              onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <input
              type="password"
              minLength={6}
              placeholder="Password (optional for Google Sign-In)"
              value={userForm.password}
              onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
            />
            <select
              value={userForm.role}
              onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
              className="px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
            >
              <option value="org_admin">Organization Admin</option>
              <option value="super_admin">Super Admin</option>
            </select>
            {userForm.role === 'org_admin' && (
              <select
                required
                value={userForm.organizationId}
                onChange={(e) => setUserForm({ ...userForm, organizationId: e.target.value })}
                className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827] text-xs"
              >
                <option value="">Select Organization...</option>
                {orgs.map((o) => (
                  <option key={o._id} value={o._id}>
                    {o.name}
                  </option>
                ))}
              </select>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold"
          >
            <UserPlus className="w-3.5 h-3.5" />
            Create Admin Account
          </button>
        </form>
      </div>

      {/* Organizations Table */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Registered Organizations ({orgs.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Organization</th>
                <th className="py-2.5 pr-4 font-medium">Type</th>
                <th className="py-2.5 pr-4 font-medium">Contact</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orgs.map((org) => (
                <tr key={org._id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{org.name}</div>
                    {org.nameNe && <div className="text-slate-500">{org.nameNe}</div>}
                    {org.approvalNote && (
                      <div className="text-[11px] text-slate-500 mt-0.5">{org.approvalNote}</div>
                    )}
                  </td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{org.type}</td>
                  <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">
                    <div>{org.contactEmail || '—'}</div>
                    <div className="text-[11px] text-slate-500">
                      {[org.contactPhone, org.address].filter(Boolean).join(' · ')}
                    </div>
                  </td>
                  <td className="py-3 pr-4 font-semibold">
                    <span className={STATUS_STYLE[org.status] || 'text-slate-500'}>
                      {STATUS_LABEL[org.status] || org.status}
                    </span>
                  </td>
                  <td className="py-3 text-right">
                    <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                      {org.status === 'pending' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => handleApproveOrg(org)}
                            className="px-2.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRejectTarget(org);
                              setRejectNote('');
                            }}
                            className="px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleToggleOrgStatus(org)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                        >
                          {org.status === 'active' ? 'Deactivate' : 'Activate'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditOrg(org)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                      >
                        <Pencil className="w-3 h-3" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteOrgTarget(org)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium"
                      >
                        <Trash2 className="w-3 h-3" />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Users Table */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white">
          Administrator Accounts ({users.length})
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                <th className="py-2.5 pr-4 font-medium">Name</th>
                <th className="py-2.5 pr-4 font-medium">Email</th>
                <th className="py-2.5 pr-4 font-medium">Role &amp; Organization</th>
                <th className="py-2.5 pr-4 font-medium">Status</th>
                <th className="py-2.5 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {users.map((u) => {
                const isSelf = currentUser && String(u._id) === String(currentUser._id);
                return (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">
                      {u.name}
                      {isSelf ? ' (You)' : ''}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{u.email}</td>
                    <td className="py-3 pr-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {u.role === 'super_admin' ? 'Super Admin' : 'Organization Admin'}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {u.role === 'super_admin' ? 'Platform-Wide' : getOrgName(u.organizationId)}
                      </div>
                    </td>
                    <td className="py-3 pr-4 font-semibold">
                      <span className={STATUS_STYLE[u.status] || 'text-slate-500'}>
                        {STATUS_LABEL[u.status] || u.status}
                      </span>
                    </td>
                    <td className="py-3 text-right">
                      <div className="inline-flex flex-wrap justify-end items-center gap-1.5">
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => handleToggleUser(u)}
                            className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                          >
                            {u.status === 'active' ? 'Deactivate' : 'Activate'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEditUser(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </button>
                        {!isSelf && (
                          <button
                            type="button"
                            onClick={() => setDeleteUserTarget(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Organization Modal */}
      {editingOrg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0B1D3A] dark:text-white">
                Edit Organization
              </h2>
              <button
                type="button"
                onClick={() => setEditingOrg(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveOrgEdit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Organization Name *</label>
                  <input
                    type="text"
                    required
                    value={orgEditForm.name}
                    onChange={(e) => setOrgEditForm({ ...orgEditForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Nepali Name</label>
                  <input
                    type="text"
                    value={orgEditForm.nameNe}
                    onChange={(e) => setOrgEditForm({ ...orgEditForm, nameNe: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Type</label>
                  <select
                    value={orgEditForm.type}
                    onChange={(e) => setOrgEditForm({ ...orgEditForm, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827]"
                  >
                    {ORG_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Status</label>
                  <select
                    value={orgEditForm.status}
                    onChange={(e) => setOrgEditForm({ ...orgEditForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827]"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="inactive">Inactive</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={orgEditForm.contactEmail}
                    onChange={(e) =>
                      setOrgEditForm({ ...orgEditForm, contactEmail: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={orgEditForm.contactPhone}
                    onChange={(e) =>
                      setOrgEditForm({ ...orgEditForm, contactPhone: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Office Address</label>
                <input
                  type="text"
                  value={orgEditForm.address}
                  onChange={(e) => setOrgEditForm({ ...orgEditForm, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Approval / Status Note</label>
                <input
                  type="text"
                  value={orgEditForm.approvalNote}
                  onChange={(e) => setOrgEditForm({ ...orgEditForm, approvalNote: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingOrg(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] font-semibold disabled:opacity-60"
                >
                  {busyAction ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Organization Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Reject Registration Request
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Decline onboarding for{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {rejectTarget.name}
              </span>
              . You may include a reason for record keeping.
            </p>
            <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
              <textarea
                rows={3}
                placeholder="Reason for rejection (optional)..."
                value={rejectNote}
                onChange={(e) => setRejectNote(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectTarget(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-60"
                >
                  {busyAction ? 'Rejecting...' : 'Confirm Rejection'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Organization Modal */}
      {deleteOrgTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Delete Organization?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              This will permanently delete{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {deleteOrgTarget.name}
              </span>
              , along with its associated events and organization administrator accounts.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteOrgTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleConfirmDeleteOrg}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60"
              >
                {busyAction ? 'Deleting...' : 'Delete Organization'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0B1D3A] dark:text-white">
                Edit Administrator Account
              </h2>
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveUserEdit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={userEditForm.name}
                    onChange={(e) => setUserEditForm({ ...userEditForm, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={userEditForm.email}
                    onChange={(e) => setUserEditForm({ ...userEditForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Role</label>
                  <select
                    value={userEditForm.role}
                    onChange={(e) => setUserEditForm({ ...userEditForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827]"
                  >
                    <option value="org_admin">Organization Admin</option>
                    <option value="super_admin">Super Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Status</label>
                  <select
                    value={userEditForm.status}
                    onChange={(e) => setUserEditForm({ ...userEditForm, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827]"
                  >
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="inactive">Inactive</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>

              {userEditForm.role === 'org_admin' && (
                <div>
                  <label className="block font-medium mb-1">Assigned Organization</label>
                  <select
                    required
                    value={userEditForm.organizationId}
                    onChange={(e) =>
                      setUserEditForm({ ...userEditForm, organizationId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827]"
                  >
                    <option value="">Select Organization...</option>
                    {orgs.map((o) => (
                      <option key={o._id} value={o._id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block font-medium mb-1">
                  Reset Password (leave blank to keep current)
                </label>
                <input
                  type="password"
                  minLength={6}
                  placeholder="Optional new password (min 6 characters)"
                  value={userEditForm.password}
                  onChange={(e) => setUserEditForm({ ...userEditForm, password: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={busyAction}
                  className="px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] font-semibold disabled:opacity-60"
                >
                  {busyAction ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete User Modal */}
      {deleteUserTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Delete Administrator Account?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              This will permanently remove{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {deleteUserTarget.name}
              </span>{' '}
              ({deleteUserTarget.email}).
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteUserTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busyAction}
                onClick={handleConfirmDeleteUser}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60"
              >
                {busyAction ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

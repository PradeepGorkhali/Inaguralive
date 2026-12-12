import { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  Mail,
  MessageSquare,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest } from '../../services/api.js';

const STATUS_LABELS = {
  new: 'New',
  in_progress: 'In Progress',
  resolved: 'Resolved',
};

const STATUS_TEXT_CLASS = {
  new: 'text-amber-600 dark:text-amber-400',
  in_progress: 'text-sky-600 dark:text-sky-400',
  resolved: 'text-emerald-600 dark:text-emerald-400',
};

export function ContactsPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingContact, setEditingContact] = useState(null);
  const [form, setForm] = useState({
    name: '',
    organization: '',
    email: '',
    phone: '',
    message: '',
    status: 'new',
    adminNotes: '',
  });
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadContacts = useCallback(async () => {
    try {
      const res = await apiRequest('/api/contacts');
      setContacts(res.contacts || []);
    } catch (err) {
      setError(err.message || 'Unable to load contact inquiries.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const openCreateModal = () => {
    setEditingContact(null);
    setForm({
      name: '',
      organization: '',
      email: '',
      phone: '',
      message: '',
      status: 'new',
      adminNotes: '',
    });
    setModalOpen(true);
  };

  const openEditModal = (contact) => {
    setEditingContact(contact);
    setForm({
      name: contact.name || '',
      organization: contact.organization || '',
      email: contact.email || '',
      phone: contact.phone || '',
      message: contact.message || '',
      status: contact.status || 'new',
      adminNotes: contact.adminNotes || '',
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSaving(true);
    try {
      if (editingContact) {
        await apiRequest(`/api/contacts/${editingContact._id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
        setNotice('Contact inquiry updated.');
      } else {
        await apiRequest('/api/contacts', {
          method: 'POST',
          body: JSON.stringify(form),
        });
        setNotice('Contact inquiry added.');
      }
      setModalOpen(false);
      await loadContacts();
    } catch (err) {
      setError(err.message || 'Failed to save contact inquiry.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickStatusChange = async (contact, nextStatus) => {
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/contacts/${contact._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: nextStatus }),
      });
      await loadContacts();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    setError('');
    setNotice('');
    try {
      await apiRequest(`/api/contacts/${deleteTarget._id}`, {
        method: 'DELETE',
      });
      setDeleteTarget(null);
      setNotice('Contact inquiry deleted.');
      await loadContacts();
    } catch (err) {
      setError(err.message || 'Failed to delete contact inquiry.');
    } finally {
      setDeleting(false);
    }
  };

  const filteredContacts = contacts.filter((item) => {
    const matchesStatus = statusFilter === 'all' || (item.status || 'new') === statusFilter;
    const q = search.trim().toLowerCase();
    if (!q) return matchesStatus;
    return (
      matchesStatus &&
      [item.name, item.organization, item.email, item.phone, item.message, item.adminNotes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  });

  const counts = {
    total: contacts.length,
    newCount: contacts.filter((c) => (c.status || 'new') === 'new').length,
    inProgress: contacts.filter((c) => c.status === 'in_progress').length,
    resolved: contacts.filter((c) => c.status === 'resolved').length,
  };

  if (loading) {
    return <div className="text-sm text-slate-500 py-10">Loading contact inquiries...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0B1D3A] dark:text-white">
            Contact Inquiries
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Review, update status, log follow-up notes, or manage inquiries submitted through the Contact page.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] text-xs font-semibold whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          Add Inquiry
        </button>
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

      {/* Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Total Inquiries</div>
          <div className="font-mono-tabular text-2xl font-bold text-[#0B1D3A] dark:text-white mt-1">
            {counts.total}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500 dark:text-slate-400">New</div>
          <div className="font-mono-tabular text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
            {counts.newCount}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500 dark:text-slate-400">In Progress</div>
          <div className="font-mono-tabular text-2xl font-bold text-sky-600 dark:text-sky-400 mt-1">
            {counts.inProgress}
          </div>
        </div>
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827]">
          <div className="text-xs text-slate-500 dark:text-slate-400">Resolved</div>
          <div className="font-mono-tabular text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
            {counts.resolved}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by sender, organization, email, or message..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent text-xs"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {['all', 'new', 'in_progress', 'resolved'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-[#0B1D3A] text-white border-[#0B1D3A] dark:bg-[#C99A2E] dark:text-[#090D16] dark:border-[#C99A2E]'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {st === 'all' ? 'All' : STATUS_LABELS[st]}
            </button>
          ))}
        </div>
      </div>

      {/* Inquiries Table */}
      <div className="p-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-4">
        {filteredContacts.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <MessageSquare className="w-8 h-8 text-slate-400 mx-auto" />
            <div className="text-sm font-medium text-slate-700 dark:text-slate-300">
              No contact inquiries match your filter.
            </div>
            <p className="text-xs text-slate-500">
              Messages submitted from the public Contact page appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500">
                  <th className="py-2.5 pr-4 font-medium">Sender & Institution</th>
                  <th className="py-2.5 pr-4 font-medium">Contact</th>
                  <th className="py-2.5 pr-4 font-medium">Inquiry Message</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 pr-4 font-medium">Received</th>
                  <th className="py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredContacts.map((item) => {
                  const statusKey = item.status || 'new';
                  return (
                    <tr key={item._id} className="align-top">
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </div>
                        {item.organization && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {item.organization}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 space-y-1 text-slate-600 dark:text-slate-300">
                        <div className="flex items-center gap-1.5">
                          <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{item.email}</span>
                        </div>
                        {item.phone && (
                          <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            <span>{item.phone}</span>
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4 max-w-md">
                        <p className="text-slate-700 dark:text-slate-200 whitespace-pre-wrap leading-relaxed">
                          {item.message}
                        </p>
                        {item.adminNotes && (
                          <div className="mt-1.5 text-[11px] text-[#8C650D] dark:text-[#F3D26A]">
                            Note: {item.adminNotes}
                          </div>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          aria-label={`Status for ${item.name}`}
                          value={statusKey}
                          onChange={(e) => handleQuickStatusChange(item, e.target.value)}
                          className={`px-2 py-1 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1320] text-xs font-semibold ${
                            STATUS_TEXT_CLASS[statusKey] || ''
                          }`}
                        >
                          <option value="new">New</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </td>
                      <td className="py-3 pr-4 text-slate-500 whitespace-nowrap">
                        {item.createdAt
                          ? new Date(item.createdAt).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 font-medium"
                          >
                            <Pencil className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-red-200 dark:border-red-900/60 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-[#0B1D3A] dark:text-white">
                {editingContact ? 'Edit Contact Inquiry' : 'Add Contact Inquiry'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Full Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Organization</label>
                  <input
                    type="text"
                    value={form.organization}
                    onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Phone</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block font-medium mb-1">Message *</label>
                <textarea
                  rows={3}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Inquiry Status</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#111827]"
                  >
                    <option value="new">New</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Admin Follow-up Note</label>
                  <input
                    type="text"
                    placeholder="e.g., Called and scheduled demo"
                    value={form.adminNotes}
                    onChange={(e) => setForm({ ...form, adminNotes: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-transparent"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-4 py-2 rounded-lg bg-[#0B1D3A] dark:bg-[#C99A2E] text-white dark:text-[#090D16] font-semibold disabled:opacity-60"
                >
                  {saving ? 'Saving...' : editingContact ? 'Save Changes' : 'Create Inquiry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Delete Contact Inquiry?
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              This will permanently remove the inquiry from{' '}
              <span className="font-semibold text-slate-900 dark:text-white">
                {deleteTarget.name}
              </span>{' '}
              ({deleteTarget.email}).
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold disabled:opacity-60"
              >
                {deleting ? 'Deleting...' : 'Delete Inquiry'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Calendar,
  Edit3,
  ExternalLink,
  FileText,
  Megaphone,
  Plus,
  Trash2,
} from 'lucide-react';
import { api } from '../lib/api';
import Modal from '../components/Modal';
import ScrollReveal from '../components/ScrollReveal';
import { ChalkUnderline } from '../components/ChalkMotifs';

const CATEGORY_META = {
  Announcement: {
    icon: Megaphone,
    badge: 'border border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#D4AF37]',
  },
  Homework: {
    icon: FileText,
    badge: 'border border-[#E8985E]/50 bg-[#E8985E]/15 text-[#E8985E]',
  },
  'Study Material': {
    icon: BookOpen,
    badge: 'border border-[#8FD19E]/50 bg-[#8FD19E]/15 text-[#8FD19E]',
  },
};

export default function NoticesPage({ showToast }) {
  const [batches, setBatches] = useState([]);
  const [notices, setNotices] = useState([]);
  const [batchFilter, setBatchFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingNotice, setEditingNotice] = useState(null);
  const [form, setForm] = useState({
    title: '',
    batch_id: '',
    category: 'Study Material',
    content: '',
    resource_url: '',
    due_date: '',
  });
  const [saving, setSaving] = useState(false);

  const loadNotices = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ batchId: batchFilter, category: categoryFilter });
      const [bRes, nRes] = await Promise.all([
        api.get('/batches'),
        api.get(`/notices?${params.toString()}`),
      ]);
      setBatches(bRes.batches || []);
      setNotices(nRes.notices || []);
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [batchFilter, categoryFilter, showToast]);

  useEffect(() => {
    loadNotices();
  }, [loadNotices]);

  const openModal = (notice = null) => {
    setEditingNotice(notice);
    if (notice) {
      setForm({
        title: notice.title,
        batch_id: notice.batch_id ? String(notice.batch_id) : '',
        category: notice.category,
        content: notice.content,
        resource_url: notice.resource_url || '',
        due_date: notice.due_date || '',
      });
    } else {
      setForm({
        title: '',
        batch_id: batchFilter !== 'all' ? batchFilter : '',
        category: 'Study Material',
        content: '',
        resource_url: '',
        due_date: '',
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        batch_id: form.batch_id ? Number(form.batch_id) : null,
      };
      if (editingNotice) {
        await api.put(`/notices/${editingNotice.id}`, payload);
        showToast?.('Notice updated!');
      } else {
        await api.post('/notices', payload);
        showToast?.('Notice published!');
      }
      setModalOpen(false);
      loadNotices();
    } catch (err) {
      showToast?.(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (notice) => {
    if (!window.confirm(`Delete "${notice.title}"?`)) return;
    try {
      await api.del(`/notices/${notice.id}`);
      showToast?.('Notice deleted.');
      loadNotices();
    } catch (err) {
      showToast?.(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-dashed border-[rgba(244,241,230,0.3)] pb-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-chalk text-3xl text-[#F4F1E6]">Study Materials &amp; Notices</h2>
          <ChalkUnderline className="mt-1 h-2 w-40" />
          <p className="mt-2 text-sm text-[#B8C4B9]">
            Pin batch announcements, homework assignments, and links to notes or PDFs.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openModal(null)}
          className="btn-brass inline-flex items-center gap-2 px-5 py-2.5 text-sm"
        >
          <Plus className="h-4 w-4" />
          Post Notice / Material
        </button>
      </div>

      {/* Filters */}
      <ScrollReveal>
        <div className="slate-card flex flex-wrap items-center gap-3 p-4">
          <select
            value={batchFilter}
            onChange={(e) => setBatchFilter(e.target.value)}
            className="chalk-input px-3 text-sm"
          >
            <option value="all">All Batches</option>
            {batches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap gap-1.5">
            {['all', 'Announcement', 'Homework', 'Study Material'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[44px] rounded-lg px-3.5 py-2 text-xs font-bold transition ${
                  categoryFilter === cat
                    ? 'bg-[#D4AF37] text-[#16261F]'
                    : 'border border-dashed border-[rgba(244,241,230,0.3)] bg-[#15251E] text-[#B8C4B9] hover:text-[#F4F1E6]'
                }`}
              >
                {cat === 'all' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>
      </ScrollReveal>

      {/* Notices Grid */}
      {loading ? (
        <p className="py-12 text-center text-sm text-[#B8C4B9]">Loading notices...</p>
      ) : notices.length === 0 ? (
        <div className="slate-card p-12 text-center text-sm text-[#B8C4B9]">
          No notices or study materials match your filter.
        </div>
      ) : (
        <ScrollReveal delay={60}>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {notices.map((n) => {
              const meta = CATEGORY_META[n.category] || CATEGORY_META.Announcement;
              const Icon = meta.icon;
              return (
                <article
                  key={n.id}
                  className="slate-card slate-card-interactive flex flex-col justify-between p-5"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${meta.badge}`}
                        >
                          <Icon className="h-3.5 w-3.5" />
                          {n.category}
                        </span>
                        <span className="rounded-md border border-dashed border-[rgba(244,241,230,0.28)] bg-[#15251E] px-2.5 py-1 text-xs font-medium text-[#B8C4B9]">
                          {n.batch_name}
                        </span>
                      </div>

                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => openModal(n)}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#B8C4B9] hover:text-[#D4AF37]"
                          title="Edit"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(n)}
                          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#B8C4B9] hover:text-[#E8985E]"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <h3 className="font-chalk mt-3 text-2xl text-[#F4F1E6]">{n.title}</h3>
                    <p className="mt-1.5 whitespace-pre-line text-sm text-[#B8C4B9]">
                      {n.content}
                    </p>
                  </div>

                  <div className="chalk-divider font-data mt-4 flex flex-wrap items-center justify-between gap-3 pt-3 text-xs">
                    <div className="flex items-center gap-3 text-[#B8C4B9]">
                      {n.due_date && (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#E8985E]">
                          <Calendar className="h-3.5 w-3.5" />
                          Due: {n.due_date}
                        </span>
                      )}
                      <span>Posted {String(n.created_at).slice(0, 10)}</span>
                    </div>

                    {n.resource_url && (
                      <a
                        href={n.resource_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-[36px] items-center gap-1 font-semibold text-[#D4AF37] hover:underline"
                      >
                        Open Resource <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </ScrollReveal>
      )}

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingNotice ? 'Edit Notice / Material' : 'Post Study Material or Notice'}
        subtitle="Share announcements, homework, or PDF links with a batch."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g., Chapter 5 Practice Worksheet PDF"
              className="chalk-input w-full px-3.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="chalk-input w-full px-3.5 text-sm"
              >
                <option value="Study Material">Study Material</option>
                <option value="Homework">Homework</option>
                <option value="Announcement">Announcement</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Target Batch
              </label>
              <select
                value={form.batch_id}
                onChange={(e) => setForm({ ...form, batch_id: e.target.value })}
                className="chalk-input w-full px-3.5 text-sm"
              >
                <option value="">All Batches</option>
                {batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
              Instructions / Details *
            </label>
            <textarea
              rows={4}
              required
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              placeholder="Write instructions, topics covered, or notice details..."
              className="chalk-input w-full p-3.5 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Notes / PDF URL (Optional)
              </label>
              <input
                type="url"
                value={form.resource_url}
                onChange={(e) => setForm({ ...form, resource_url: e.target.value })}
                placeholder="https://drive.google.com/..."
                className="chalk-input font-data w-full px-3.5 text-sm"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#B8C4B9]">
                Due / Event Date (Optional)
              </label>
              <input
                type="date"
                value={form.due_date}
                onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="chalk-input font-data w-full px-3.5 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-chalk-outline px-5 py-2.5 text-sm"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-brass px-6 py-2.5 text-sm disabled:opacity-60"
            >
              {saving ? 'Saving...' : editingNotice ? 'Update' : 'Publish'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../api';
import { compressImageFile } from '../imageUtils';

const empty = { name: '', tagline: '', description: '', servicesText: '', link: '', logo: '' };

export default function BusinessesPanel() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = () => api.getBusinesses().then(setItems).catch(() => {}).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const onLogo = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    setForm({ ...form, logo: await compressImageFile(f, 400) });
  };

  const startCreate = () => { setEditingId(null); setForm(empty); setShowForm(true); };
  const startEdit = (b) => {
    setEditingId(b.id);
    setForm({ name: b.name, tagline: b.tagline || '', description: b.description || '', servicesText: (b.services || []).join('\n'), link: b.link || '', logo: b.logo || '' });
    setShowForm(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      name: form.name, tagline: form.tagline, description: form.description,
      services: form.servicesText.split('\n').map((s) => s.trim()).filter(Boolean),
      link: form.link, logo: form.logo,
    };
    if (editingId) await api.updateBusiness(editingId, payload);
    else await api.createBusiness(payload);
    setShowForm(false); setEditingId(null); setForm(empty); load();
  };

  const remove = async (b) => {
    if (prompt(`Delete "${b.name}"? Type DELETE to confirm.`) !== 'DELETE') return;
    await api.deleteBusiness(b.id); load();
  };

  const makePrimary = async (id) => { await api.setPrimaryBusiness(id); load(); };

  const inp = 'w-full rounded-lg border border-bronze/20 bg-fawn/40 px-3 py-2 text-sm';

  return (
    <div>
      <p className="text-sm text-bronze/60 mb-4">
        Businesses listed here appear in the top bar of the public site. Add a link later when each business's website is ready — until then, visitors see an "About" card with "Website coming soon". Setting one as <strong>Primary</strong> changes the site's displayed name (navbar and footer) to that business.
      </p>
      <div className="flex gap-3 mb-6 flex-wrap">
        <button onClick={() => (showForm ? setShowForm(false) : startCreate())} className="btn-primary text-sm py-2 px-4">
          {showForm ? 'Close' : '+ Add Business'}
        </button>
        <button onClick={() => makePrimary('vitta')} className="btn-outline text-sm py-2 px-4">Use default site name</button>
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={submit} className="card space-y-3 mb-8">
          <input required placeholder="Business name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inp} />
          <input placeholder="Tagline (optional)" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} className={inp} />
          <textarea placeholder="About this business" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inp} />
          <textarea placeholder={'Services offered — one per line'} rows={4} value={form.servicesText} onChange={(e) => setForm({ ...form, servicesText: e.target.value })} className={inp} />
          <input placeholder="Website link (leave blank until ready)" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} className={inp} />
          <div>
            <label className="text-sm font-medium block mb-1">Logo (optional)</label>
            <input type="file" accept="image/*" onChange={onLogo} className="text-sm" />
            {form.logo && <img src={form.logo} alt="" className="w-14 h-14 rounded-full object-cover mt-2 border border-bronze/20" />}
          </div>
          <div className="flex gap-3">
            <button type="submit" className="btn-primary text-sm py-2 px-4">{editingId ? 'Save Changes' : 'Add Business'}</button>
            <button type="button" onClick={() => { setShowForm(false); setEditingId(null); }} className="text-sm text-bronze/60">Cancel</button>
          </div>
        </motion.form>
      )}

      {loading ? (
        <p className="text-bronze/60">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-bronze/60 text-sm">No businesses added yet. Add the first one above — the top bar appears on the public site once at least one exists.</p>
      ) : (
        <div className="space-y-3">
          {items.map((b) => (
            <div key={b.id} className="card flex justify-between items-start gap-4">
              <div className="flex gap-3 items-center">
                {b.logo && <img src={b.logo} alt="" className="w-12 h-12 rounded-full object-cover" />}
                <div>
                  <h4 className="font-serif text-lg">
                    {b.name} {b.is_primary && <span className="text-[10px] bg-gold/10 text-gold rounded-full px-2 py-0.5 ml-1">Primary</span>}
                  </h4>
                  <p className="text-xs text-bronze/60">{b.link ? b.link : 'No website link yet'}</p>
                </div>
              </div>
              <div className="flex gap-2 flex-wrap justify-end">
                {!b.is_primary && <button onClick={() => makePrimary(b.id)} className="btn-outline text-xs py-1.5 px-3">Set as primary</button>}
                <button onClick={() => startEdit(b)} className="btn-outline text-xs py-1.5 px-3">Edit</button>
                <button onClick={() => remove(b)} className="text-xs text-red-600">Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

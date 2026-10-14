import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { api } from '../api';

export default function BusinessSwitcher({ siteName }) {
  const [businesses, setBusinesses] = useState([]);
  const [open, setOpen] = useState(null);

  useEffect(() => {
    api.getBusinesses().then(setBusinesses).catch(() => {});
  }, []);

  const items = [{ id: 'self', name: siteName, isSelf: true }, ...businesses.filter((b) => !b.is_primary)];

  const handleClick = (b) => {
    if (b.isSelf) return;
    if (b.link) {
      window.open(b.link, '_blank', 'noopener,noreferrer');
      return;
    }
    setOpen(b);
  };

  if (businesses.length === 0) return null;

  return (
    <div className="bg-bronze text-linen text-xs">
      <div className="max-w-6xl mx-auto px-6 flex items-center gap-1 overflow-x-auto no-scrollbar">
        {items.map((b) => (
          <div key={b.id} className="flex items-center border-r border-linen/10">
            <button
              onClick={() => (b.isSelf ? null : b.link ? handleClick(b) : setOpen(b))}
              className={`whitespace-nowrap px-3 py-1.5 hover:bg-linen/10 transition-colors ${b.isSelf ? 'font-semibold text-goldlight' : ''}`}
            >
              {b.name}
            </button>
            {!b.isSelf && b.link && (
              <button onClick={() => setOpen(b)} className="pr-2 text-linen/60 hover:text-linen" title={`About ${b.name}`}>ⓘ</button>
            )}
          </div>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 text-bronze"
            onClick={() => setOpen(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="card w-full max-w-md bg-linen"
            >
              <div className="flex justify-between items-start mb-3">
                <div className="flex items-center gap-3">
                  {open.logo && <img src={open.logo} alt={open.name} className="w-12 h-12 rounded-full object-cover border border-bronze/20" />}
                  <div>
                    <h3 className="font-serif text-xl">{open.name}</h3>
                    {open.tagline && <p className="text-xs text-gold">{open.tagline}</p>}
                  </div>
                </div>
                <button onClick={() => setOpen(null)} className="text-bronze/50 hover:text-bronze text-xl leading-none">✕</button>
              </div>

              {open.description && <p className="text-sm text-bronze/80 mb-4">{open.description}</p>}

              {open.services?.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-bronze/50 uppercase tracking-wide mb-2">Services</p>
                  <ul className="text-sm text-bronze/80 space-y-1 list-disc list-inside">
                    {open.services.map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
              )}

              {open.link ? (
                <a href={open.link} target="_blank" rel="noopener noreferrer" className="btn-primary w-full justify-center">
                  Visit {open.name} →
                </a>
              ) : (
                <p className="text-xs text-bronze/50 bg-fawn/50 rounded-lg px-4 py-3 text-center">Website coming soon.</p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useRef, useState } from 'react';
import toast, { Toaster } from 'react-hot-toast';
import Turnstile from './Turnstile';

const API_URL = import.meta.env.VITE_CONTACT_API_URL;
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY;
const FALLBACK_EMAIL = 'adityaalok.0088@gmail.com';

const EMPTY_FORM = { firstName: '', lastName: '', email: '', message: '', website: '' };

const toastStyle = (color) => ({
  style: {
    background: '#0a0a0a',
    color,
    border: `1px solid ${color}`,
    fontFamily: 'monospace',
  },
  iconTheme: { primary: color, secondary: '#0a0a0a' },
});
const OK = toastStyle('#10b981');
const ERR = toastStyle('#ef4444');

const inputClass =
  'w-full bg-[#0a0a0a] border rounded p-3 text-gray-100 focus:outline-none transition-colors placeholder:text-gray-800';
const borderClass = (hasError) =>
  hasError ? 'border-red-500/60 focus:border-red-500' : 'border-gray-800 focus:border-emerald-500/50';
const labelClass = 'text-emerald-500 font-mono text-[10px] uppercase tracking-widest';

const FieldError = ({ messages }) =>
  messages?.length ? <p className="text-red-400 font-mono text-[11px] mt-1">{messages[0]}</p> : null;

const Contacts = () => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [token, setToken] = useState(null);
  const [sending, setSending] = useState(false);
  const turnstileRef = useRef(null);

  const update = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (fieldErrors[field]) setFieldErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token || sending) return;

    setSending(true);
    setFieldErrors({});
    const toastId = toast.loading('Initiating secure transmission...', OK);

    try {
      const res = await fetch(`${API_URL}/v1/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, turnstileToken: token }),
        signal: AbortSignal.timeout(15_000),
      });
      const data = await res.json().catch(() => ({}));

      if (res.ok) {
        toast.success('System: Transmission Successful.', { id: toastId, ...OK });
        setForm(EMPTY_FORM);
      } else if (res.status === 400 && data.fields) {
        setFieldErrors(data.fields);
        toast.error('Check the highlighted fields.', { id: toastId, ...ERR });
      } else {
        toast.error(data.error ?? 'Transmission failed. Please try again.', { id: toastId, ...ERR });
      }
    } catch {
      // Server down or network blocked: point the visitor to plain email.
      toast.error(`Server unreachable. Email me directly at ${FALLBACK_EMAIL}`, {
        id: toastId,
        duration: 8000,
        ...ERR,
      });
    } finally {
      setSending(false);
      turnstileRef.current?.reset(); // tokens are single-use
    }
  };

  return (
    <section id="contacts" className="max-w-[90%] 2xl:max-w-[1400px] mx-auto px-6 py-20 border-t border-gray-800/50 mb-20 relative">
      <Toaster position="bottom-right" reverseOrder={false} />

      <div className="grid md:grid-cols-2 gap-12">
        {/* --- LEFT COLUMN --- */}
        <div className="space-y-8">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-100 mb-6 flex items-center gap-3">
              <span className="text-emerald-500 font-mono text-2xl">&gt;</span> establish_connection
            </h2>
            <p className="text-gray-400 mb-8 leading-relaxed max-w-md">
              Based in <span className="text-gray-200">India</span>. Open to cloud, infrastructure and DevOps roles, and to technical collaborations in security, embedded systems and ML.
            </p>
          </div>

          <div className="space-y-6 font-mono text-sm">
            <div className="group">
              <p className="text-emerald-500 text-xs mb-1 uppercase tracking-widest">// Email_Primary</p>
              <a href={`mailto:${FALLBACK_EMAIL}`} className="text-gray-300 hover:text-emerald-400 transition-colors text-base break-all">
                {FALLBACK_EMAIL}
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
              <div className="group">
                <p className="text-emerald-500 text-xs mb-1 uppercase tracking-widest">// GitHub_Repo</p>
                <a href="https://github.com/Adi2329002" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-emerald-400 transition-colors">
                  Adi2329002
                </a>
              </div>
              <div className="group">
                <p className="text-emerald-500 text-xs mb-1 uppercase tracking-widest">// LinkedIn_ID</p>
                <a href="https://www.linkedin.com/in/adityaalok0088" target="_blank" rel="noopener noreferrer" className="text-gray-300 hover:text-emerald-400 transition-colors">
                  adityaalok0088
                </a>
              </div>
            </div>
          </div>

          <div className="inline-flex items-center gap-3 px-4 py-2 bg-[#111] border border-gray-800 rounded-md">
            <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
            <span className="text-gray-500 font-mono text-xs uppercase tracking-tighter">Current_Node: India</span>
          </div>
        </div>

        {/* --- RIGHT COLUMN (Form) --- */}
        <div className="bg-[#050505] p-8 rounded-lg border border-gray-800 shadow-2xl relative group">
          <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-lg blur opacity-30 group-hover:opacity-100 transition duration-1000 pointer-events-none"></div>

          <form onSubmit={handleSubmit} className="relative z-10 space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="first-name" className={labelClass}>First_Name</label>
                <input
                  id="first-name"
                  type="text"
                  autoComplete="given-name"
                  maxLength={50}
                  value={form.firstName}
                  onChange={update('firstName')}
                  placeholder="John"
                  className={`${inputClass} ${borderClass(fieldErrors.firstName)}`}
                />
                <FieldError messages={fieldErrors.firstName} />
              </div>
              <div className="space-y-1">
                <label htmlFor="last-name" className={labelClass}>Last_Name</label>
                <input
                  id="last-name"
                  type="text"
                  autoComplete="family-name"
                  maxLength={50}
                  value={form.lastName}
                  onChange={update('lastName')}
                  placeholder="Doe"
                  className={`${inputClass} ${borderClass(fieldErrors.lastName)}`}
                />
                <FieldError messages={fieldErrors.lastName} />
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="email" className={labelClass}>Email_Address</label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={form.email}
                onChange={update('email')}
                placeholder="user@network.com"
                className={`${inputClass} ${borderClass(fieldErrors.email)}`}
              />
              <FieldError messages={fieldErrors.email} />
            </div>

            <div className="space-y-1">
              <label htmlFor="message" className={labelClass}>Transmission_Payload</label>
              <textarea
                id="message"
                rows="4"
                required
                minLength={10}
                maxLength={5000}
                value={form.message}
                onChange={update('message')}
                placeholder="Enter your message here..."
                className={`${inputClass} ${borderClass(fieldErrors.message)} resize-none`}
              ></textarea>
              <FieldError messages={fieldErrors.message} />
            </div>

            {/* Honeypot: hidden from people and screen readers, bots fill it in */}
            <div aria-hidden="true" className="absolute -left-[9999px] w-px h-px overflow-hidden">
              <label htmlFor="website">Website</label>
              <input id="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} />
            </div>

            <Turnstile ref={turnstileRef} siteKey={TURNSTILE_SITE_KEY} onToken={setToken} />

            <button
              type="submit"
              disabled={!token || sending}
              className="w-full group/btn bg-emerald-500/5 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-500 hover:text-black transition-all duration-500 py-4 rounded font-mono text-xs uppercase tracking-[0.3em] mt-4 relative overflow-hidden disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-emerald-500/5 disabled:hover:text-emerald-400"
            >
              <span className="relative z-10">
                {sending ? 'Transmitting...' : token ? 'Execute_Send()' : 'Verifying_Human...'}
              </span>
              <div className="absolute inset-0 bg-emerald-500 translate-y-[101%] group-hover/btn:translate-y-0 group-disabled/btn:hidden transition-transform duration-300"></div>
            </button>
          </form>
        </div>
      </div>

      {/* --- FOOTER --- */}
      <div className="mt-20 pt-8 border-t border-gray-900 flex flex-col md:flex-row justify-between items-center gap-4 text-gray-600 font-mono text-[10px] uppercase tracking-widest">
        <p>© 2026 Aditya Alok. All rights reserved.</p>
        <div className="flex gap-6">
          <span className="text-emerald-500/50 hover:text-emerald-500 cursor-default transition-colors">System.v5.0.0</span>
          <span className="text-gray-800">|</span>
          <span>India</span>
        </div>
      </div>
    </section>
  );
};

export default Contacts;

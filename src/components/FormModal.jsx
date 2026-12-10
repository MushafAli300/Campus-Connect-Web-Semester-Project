import { useState } from 'react';
import Modal from './Modal';
import { compressImage, readFile } from '../utils';

/*
  Reusable popup form. Describe the fields and it builds the form.
  field = { name, label, type: text|number|date|textarea|select|file|image, options, required, placeholder, accept, default }
  onSubmit(values) -> return an error string to show it, or nothing to close the popup.
*/
export default function FormModal({ title, fields, onSubmit, onClose, submitLabel = 'Save', initial = {} }) {
  const [values, setValues] = useState(() =>
    Object.fromEntries(fields.map(f => [f.name, initial[f.name] ?? f.default ?? (f.type === 'select' ? f.options[0] : '')])));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (name, value) => setValues(prev => ({ ...prev, [name]: value }));

  async function handleFile(field, file) {
    if (!file) return;
    try { set(field.name, field.type === 'image' ? await compressImage(file) : await readFile(file)); setError(''); }
    catch (e) { setError(e.message); }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const missing = fields.find(f => f.required && !values[f.name]);
    if (missing) return setError(`Please fill in: ${missing.label}`);
    setBusy(true);
    const message = await onSubmit(values);
    setBusy(false);
    if (message) setError(message); else onClose();
  }

  return (
    <Modal title={title} onClose={onClose}>
      <form className="modal-form" onSubmit={handleSubmit}>
        {fields.map(f => (
          <label key={f.name}>{f.label}{f.required && ' *'}
            {f.type === 'textarea' ? (
              <textarea rows="3" value={values[f.name]} placeholder={f.placeholder} onChange={e => set(f.name, e.target.value)} />
            ) : f.type === 'select' ? (
              <select value={values[f.name]} onChange={e => set(f.name, e.target.value)}>{f.options.map(o => <option key={o}>{o}</option>)}</select>
            ) : f.type === 'file' || f.type === 'image' ? (
              <>
                <input type="file" accept={f.type === 'image' ? 'image/*' : f.accept} onChange={e => handleFile(f, e.target.files[0])} />
                {f.type === 'image' && values[f.name] && <img className="form-preview" src={values[f.name]} alt="Preview" />}
                {f.type === 'file' && values[f.name] && <small className="file-chosen"><i className="fa-solid fa-paperclip" /> {values[f.name].name}</small>}
              </>
            ) : (
              <input type={f.type || 'text'} value={values[f.name]} placeholder={f.placeholder} min={f.min} maxLength={f.maxLength}
                onChange={e => set(f.name, e.target.value)} />
            )}
          </label>
        ))}
        {error && <p className="form-error">{error}</p>}
        <div className="modal-actions">
          <button type="button" className="outline-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="primary-btn" disabled={busy}>{busy ? 'Saving...' : submitLabel}</button>
        </div>
      </form>
    </Modal>
  );
}

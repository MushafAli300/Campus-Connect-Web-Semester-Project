import { useState } from 'react';

// Shows a "Contact" button; clicking reveals the contact details.
export default function ContactButton({ contact, label = 'Contact', className = 'outline-btn', disabled }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className={className} disabled={disabled} onClick={() => setOpen(!open)}>{open ? 'Hide Contact' : label}</button>
      {open && <p className="listing-contact">{contact}</p>}
    </>
  );
}

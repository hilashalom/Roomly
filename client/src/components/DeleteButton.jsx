// "Delete" button with an inline "Are you sure?" step (no browser pop-ups).
import { useState } from 'react';
import { deleteListing } from '../api.js';

export default function DeleteButton({ listingId, onDeleted, onError }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleDelete() {
    setBusy(true);
    try {
      await deleteListing(listingId);
      onDeleted();
    } catch (err) {
      setBusy(false);
      setConfirming(false);
      onError(err.message);
    }
  }

  if (!confirming) {
    return <button className="btn btn-outline-danger btn-small" onClick={() => setConfirming(true)}>Delete</button>;
  }
  return (
    <span className="confirm-inline">
      Delete this listing?
      <button className="btn btn-danger btn-small" onClick={handleDelete} disabled={busy}>
        {busy ? 'Deleting...' : 'Yes, delete'}
      </button>
      <button className="btn btn-secondary btn-small" onClick={() => setConfirming(false)} disabled={busy}>Cancel</button>
    </span>
  );
}

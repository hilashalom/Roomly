// Lets the owner mark a listing as sold, or available again.
import { useState } from 'react';
import { updateListingStatus } from '../api.js';

export default function StatusButton({ listingId, status, onChanged, onError }) {
  const [busy, setBusy] = useState(false);
  const nextStatus = status === 'sold' ? 'available' : 'sold';

  async function handleClick() {
    setBusy(true);
    try {
      await updateListingStatus(listingId, nextStatus);
      onChanged(nextStatus);
    } catch (err) {
      onError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className="btn btn-secondary btn-small" onClick={handleClick} disabled={busy}>
      {status === 'sold' ? 'Mark as available' : 'Mark as sold'}
    </button>
  );
}

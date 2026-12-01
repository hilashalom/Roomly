// The logged-in user's own listings, with edit and delete actions.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyListings } from '../api.js';
import DeleteButton from '../components/DeleteButton.jsx';
import Flash from '../components/Flash.jsx';
import ListingCard from '../components/ListingCard.jsx';
import StatusButton from '../components/StatusButton.jsx';

export default function MyListings() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    getMyListings()
      .then(setListings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  function handleStatusChanged(id, status) {
    setListings(listings.map((listing) => (listing.id === id ? { ...listing, status } : listing)));
  }

  function handleDeleted(id) {
    setListings(listings.filter((listing) => listing.id !== id));
    setMessage('Listing deleted.');
  }

  return (
    <>
      <div className="page-header">
        <h1>My listings</h1>
        <Link to="/listings/new" className="btn btn-primary">Post an item</Link>
      </div>

      <Flash />
      {message && <div className="alert alert-success" role="status">{message}</div>}
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <p className="status">Loading...</p>}

      {!loading && !error && listings.length === 0 && (
        <div className="empty">
          <p>You have not posted anything yet.</p>
          <Link to="/listings/new" className="btn btn-primary">Post your first item</Link>
        </div>
      )}

      <div className="grid">
        {listings.map((listing) => (
          <div key={listing.id} className="card-wrap">
            <ListingCard listing={listing} />
            <div className="card-actions">
              <Link to={`/listings/${listing.id}/edit`} className="btn btn-secondary btn-small">Edit</Link>
              <StatusButton listingId={listing.id} status={listing.status}
                onChanged={(status) => handleStatusChanged(listing.id, status)} onError={setError} />
              <DeleteButton listingId={listing.id} onDeleted={() => handleDeleted(listing.id)} onError={setError} />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

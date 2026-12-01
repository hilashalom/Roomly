// Full details of a single listing, with its photos and the seller's contact details.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { getListing, imageUrl } from '../api.js';
import { useAuth } from '../AuthContext.jsx';
import DeleteButton from '../components/DeleteButton.jsx';
import Flash from '../components/Flash.jsx';
import StatusButton from '../components/StatusButton.jsx';
import { formatDate, formatPrice, whatsappLink } from '../components/format.js';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setError('');
    getListing(id)
      .then((data) => {
        setListing(data);
        setSelectedImage(0);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="status">Loading...</p>;
  if (!listing) {
    return (
      <div className="empty">
        <div className="alert alert-error" role="alert">{error || 'Listing not found.'}</div>
        <Link to="/" className="btn btn-secondary">Back to browse</Link>
      </div>
    );
  }

  const isOwner = user && user.id === listing.userId;

  return (
    <>
      <Flash />
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <Link to="/" className="back-link">&larr; Back to browse</Link>
      {listing.status === 'sold' && <div className="alert alert-info" role="status">This item has been sold.</div>}

      <div className="detail">
        <div className="gallery">
          <div className="gallery-main">
            {listing.images.length > 0 ? (
              <img src={imageUrl(listing.images[selectedImage])} alt={listing.title} />
            ) : (
              <div className="no-photo">No photo</div>
            )}
          </div>
          {listing.images.length > 1 && (
            <div className="thumbs">
              {listing.images.map((imageId, index) => (
                <button
                  key={imageId}
                  className={`thumb ${index === selectedImage ? 'thumb-active' : ''}`}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`Show photo ${index + 1}`}
                >
                  <img src={imageUrl(imageId)} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="detail-info">
          <p className="detail-category">{listing.category}</p>
          <h1>{listing.title}</h1>
          <p className="detail-price">{formatPrice(listing.price)}</p>
          <dl className="facts">
            <div><dt>Condition</dt><dd>{listing.itemCondition}</dd></div>
            <div><dt>City</dt><dd>{listing.city}</dd></div>
            <div><dt>Posted</dt><dd>{formatDate(listing.createdAt)}</dd></div>
          </dl>
          <h2>Description</h2>
          <p className="description">{listing.description}</p>

          <div className="seller">
            <h2>Seller</h2>
            <p className="seller-name">{listing.sellerName}</p>
            <a className="seller-phone" href={`tel:${listing.sellerPhone}`}>{listing.sellerPhone}</a>
            {!isOwner && (
              <a className="btn btn-whatsapp" href={whatsappLink(listing.sellerPhone, listing.title)} target="_blank" rel="noopener noreferrer">
                Message on WhatsApp
              </a>
            )}
          </div>

          {isOwner && (
            <div className="owner-actions">
              <Link to={`/listings/${listing.id}/edit`} className="btn btn-secondary btn-small">Edit</Link>
              <StatusButton
                listingId={listing.id}
                status={listing.status}
                onChanged={(status) => setListing({ ...listing, status })}
                onError={setError}
              />
              <DeleteButton
                listingId={listing.id}
                onDeleted={() => navigate('/my-listings', { state: { flash: 'Listing deleted.' } })}
                onError={setError}
              />
            </div>
          )}
        </div>
      </div>
    </>
  );
}

import { Link } from 'react-router-dom';
import { imageUrl } from '../api.js';
import { formatPrice } from './format.js';

// One listing in the grid (used on the home page and on "My listings").
export default function ListingCard({ listing }) {
  return (
    <Link to={`/listings/${listing.id}`} className={`card ${listing.status === 'sold' ? 'card-sold' : ''}`}>
      <div className="card-image">
        {listing.coverImageId ? (
          <img src={imageUrl(listing.coverImageId)} alt={listing.title} loading="lazy" />
        ) : (
          <div className="no-photo">No photo</div>
        )}
        <span className="badge">{listing.itemCondition}</span>
        {listing.status === 'sold' && <span className="badge badge-sold">Sold</span>}
      </div>
      <div className="card-body">
        <p className="card-price">{formatPrice(listing.price)}</p>
        <h3 className="card-title">{listing.title}</h3>
        <p className="card-meta">{listing.category} &middot; {listing.city}</p>
      </div>
    </Link>
  );
}

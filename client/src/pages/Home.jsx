// Browse page: search box, category filter and the grid of listings.
import { useEffect, useState } from 'react';
import { getCategories, getListings } from '../api.js';
import Flash from '../components/Flash.jsx';
import ListingCard from '../components/ListingCard.jsx';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [searchInput, setSearchInput] = useState(''); // what the user is typing
  const [search, setSearch] = useState('');           // what was actually searched
  const [category, setCategory] = useState('');       // selected category id ('' = all)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch((err) => setError(err.message));
  }, []);

  // Load listings again whenever the search text or the category changes
  useEffect(() => {
    setLoading(true);
    setError('');
    getListings({ search, category })
      .then(setListings)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [search, category]);

  function handleSearch(event) {
    event.preventDefault();
    setSearch(searchInput.trim());
  }

  function clearFilters() {
    setSearchInput('');
    setSearch('');
    setCategory('');
  }

  return (
    <>
      <Flash />
      <section className="hero">
        <h1>Give furniture a second home.</h1>
        <p>Find pre-loved sofas, tables, lamps and more from people near you.</p>
        <form className="search-form" onSubmit={handleSearch}>
          <input
            type="search"
            placeholder="Search for a sofa, lamp, desk..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            aria-label="Search listings"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </section>

      <div className="chips" role="group" aria-label="Filter by category">
        <button className={`chip ${category === '' ? 'chip-active' : ''}`} onClick={() => setCategory('')}>All</button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`chip ${String(c.id) === category ? 'chip-active' : ''}`}
            onClick={() => setCategory(String(c.id))}
          >
            {c.name}
          </button>
        ))}
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <p className="status">Loading listings...</p>}

      {!loading && !error && listings.length === 0 && (
        <div className="empty">
          <p>No items found.</p>
          {(search || category) && <button className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>}
        </div>
      )}

      {!loading && listings.length > 0 && (
        <>
          <p className="result-count">{listings.length} {listings.length === 1 ? 'item' : 'items'}</p>
          <div className="grid">
            {listings.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
        </>
      )}
    </>
  );
}

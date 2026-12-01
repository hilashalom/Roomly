// Browse page: search, category filter, price range, sorting and the paged grid of listings.
import { useEffect, useState } from 'react';
import { getCategories, getListings } from '../api.js';
import Flash from '../components/Flash.jsx';
import ListingCard from '../components/ListingCard.jsx';

const emptyFilters = { search: '', category: '', minPrice: '', maxPrice: '', sort: 'newest' };

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(emptyFilters); // filters currently applied
  const [draft, setDraft] = useState(emptyFilters);     // what the user is typing in the form
  const [page, setPage] = useState(1);
  const [result, setResult] = useState({ items: [], total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch((err) => setError(err.message));
  }, []);

  // Load listings again whenever the filters or the page change
  useEffect(() => {
    setLoading(true);
    setError('');
    getListings({ ...filters, page })
      .then(setResult)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [filters, page]);

  // Any change of filters goes back to the first page
  function applyFilters(changes) {
    setFilters({ ...filters, ...changes });
    setPage(1);
  }

  function handleSubmit(event) {
    event.preventDefault();
    applyFilters({
      search: draft.search.trim(),
      minPrice: draft.minPrice,
      maxPrice: draft.maxPrice,
    });
  }

  function clearFilters() {
    setDraft(emptyFilters);
    setFilters(emptyFilters);
    setPage(1);
  }

  const hasFilters = filters.search || filters.category || filters.minPrice !== '' || filters.maxPrice !== '';

  return (
    <>
      <Flash />
      <section className="hero">
        <h1>Give furniture a second home.</h1>
        <p>Find pre-loved sofas, tables, lamps and more from people near you.</p>
        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="search"
            placeholder="Search for a sofa, lamp, desk..."
            value={draft.search}
            onChange={(e) => setDraft({ ...draft, search: e.target.value })}
            aria-label="Search listings"
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>
      </section>

      <div className="chips" role="group" aria-label="Filter by category">
        <button className={`chip ${filters.category === '' ? 'chip-active' : ''}`} onClick={() => applyFilters({ category: '' })}>All</button>
        {categories.map((c) => (
          <button
            key={c.id}
            className={`chip ${String(c.id) === filters.category ? 'chip-active' : ''}`}
            onClick={() => applyFilters({ category: String(c.id) })}
          >
            {c.name}
          </button>
        ))}
      </div>

      <form className="filter-bar" onSubmit={handleSubmit}>
        <label>
          Min price (&#8362;)
          <input type="number" min="0" value={draft.minPrice} onChange={(e) => setDraft({ ...draft, minPrice: e.target.value })} />
        </label>
        <label>
          Max price (&#8362;)
          <input type="number" min="0" value={draft.maxPrice} onChange={(e) => setDraft({ ...draft, maxPrice: e.target.value })} />
        </label>
        <button type="submit" className="btn btn-secondary btn-small">Apply</button>
        <label className="sort-label">
          Sort by
          <select value={filters.sort} onChange={(e) => { setDraft({ ...draft, sort: e.target.value }); applyFilters({ sort: e.target.value }); }}>
            <option value="newest">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </label>
      </form>

      {error && <div className="alert alert-error" role="alert">{error}</div>}
      {loading && <p className="status">Loading listings...</p>}

      {!loading && !error && result.items.length === 0 && (
        <div className="empty">
          <p>No items found.</p>
          {hasFilters && <button className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>}
        </div>
      )}

      {!loading && result.items.length > 0 && (
        <>
          <p className="result-count">{result.total} {result.total === 1 ? 'item' : 'items'}</p>
          <div className="grid">
            {result.items.map((listing) => <ListingCard key={listing.id} listing={listing} />)}
          </div>
          {result.totalPages > 1 && (
            <nav className="pagination" aria-label="Pages">
              <button className="btn btn-secondary btn-small" onClick={() => setPage(page - 1)} disabled={page <= 1}>Previous</button>
              <span>Page {page} of {result.totalPages}</span>
              <button className="btn btn-secondary btn-small" onClick={() => setPage(page + 1)} disabled={page >= result.totalPages}>Next</button>
            </nav>
          )}
        </>
      )}
    </>
  );
}

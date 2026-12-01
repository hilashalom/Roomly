// One form used both to create a new listing and to edit an existing one.
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createListing, getCategories, getListing, imageUrl, updateListing } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

const CONDITIONS = ['New', 'Like New', 'Good', 'Fair'];
const MAX_IMAGES = 5;
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const emptyForm = { title: '', description: '', price: '', categoryId: '', itemCondition: '', city: '' };

export default function ListingForm() {
  const { id } = useParams();       // present only when editing
  const isEdit = Boolean(id);
  const { user } = useAuth();
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [existingImages, setExistingImages] = useState([]); // photo ids already saved (edit mode)
  const [removedIds, setRemovedIds] = useState([]);         // saved photos the user removed
  const [newFiles, setNewFiles] = useState([]);             // photos chosen in this form
  const [error, setError] = useState('');
  const [loadError, setLoadError] = useState(''); // problem loading the listing to edit
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getCategories().then(setCategories).catch((err) => setError(err.message));
  }, []);

  // In edit mode, load the listing and fill the form
  useEffect(() => {
    if (!isEdit) return;
    getListing(id)
      .then((listing) => {
        if (listing.userId !== user.id) {
          setLoadError('You can only edit your own listings.');
          return;
        }
        setForm({
          title: listing.title,
          description: listing.description,
          price: String(listing.price),
          categoryId: String(listing.categoryId),
          itemCondition: listing.itemCondition,
          city: listing.city,
        });
        setExistingImages(listing.images);
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [id, isEdit, user.id]);

  // Preview addresses for the newly chosen files
  const previews = useMemo(() => newFiles.map((file) => URL.createObjectURL(file)), [newFiles]);
  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  const keptImages = existingImages.filter((imageId) => !removedIds.includes(imageId));
  const totalPhotos = keptImages.length + newFiles.length;

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function handleFiles(event) {
    const chosen = Array.from(event.target.files);
    event.target.value = ''; // allows choosing the same file again later
    setError('');

    for (const file of chosen) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError('Only JPG, PNG or WEBP images are allowed.');
        return;
      }
      if (file.size > MAX_SIZE) {
        setError(`"${file.name}" is larger than 2MB.`);
        return;
      }
    }
    if (totalPhotos + chosen.length > MAX_IMAGES) {
      setError(`You can add up to ${MAX_IMAGES} photos.`);
      return;
    }
    setNewFiles([...newFiles, ...chosen]);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (totalPhotos < 1) {
      setError('Please add at least one photo.');
      return;
    }

    const data = new FormData();
    Object.entries(form).forEach(([key, value]) => data.append(key, value));
    newFiles.forEach((file) => data.append('images', file));
    if (isEdit) data.append('removeImageIds', JSON.stringify(removedIds));

    setSaving(true);
    try {
      if (isEdit) {
        await updateListing(id, data);
        navigate(`/listings/${id}`, { state: { flash: 'Listing updated successfully.' } });
      } else {
        const result = await createListing(data);
        navigate(`/listings/${result.id}`, { state: { flash: 'Your listing is now live!' } });
      }
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading) return <p className="status">Loading...</p>;
  if (loadError) {
    return (
      <div className="empty">
        <div className="alert alert-error" role="alert">{loadError}</div>
        <Link to="/my-listings" className="btn btn-secondary">Back to my listings</Link>
      </div>
    );
  }

  return (
    <div className="form-page">
      <h1>{isEdit ? 'Edit listing' : 'Post an item'}</h1>
      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <form className="form" onSubmit={handleSubmit}>
        <label>
          Title
          <input name="title" value={form.title} onChange={handleChange} maxLength={120} placeholder="e.g. Grey 3-seater sofa" required />
        </label>

        <div className="form-row">
          <label>
            Category
            <select name="categoryId" value={form.categoryId} onChange={handleChange} required>
              <option value="">Choose a category</option>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </label>
          <label>
            Condition
            <select name="itemCondition" value={form.itemCondition} onChange={handleChange} required>
              <option value="">Choose condition</option>
              {CONDITIONS.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
        </div>

        <div className="form-row">
          <label>
            Price (&#8362;)
            <input name="price" type="number" min="0" step="1" value={form.price} onChange={handleChange} placeholder="0" required />
          </label>
          <label>
            City
            <input name="city" value={form.city} onChange={handleChange} maxLength={80} placeholder="e.g. Tel Aviv" required />
          </label>
        </div>

        <label>
          Description
          <textarea name="description" rows={5} value={form.description} onChange={handleChange} maxLength={2000}
            placeholder="Size, age, any scratches, pickup details..." required />
        </label>

        <div className="photos">
          <p className="label-text">Photos ({totalPhotos}/{MAX_IMAGES}) - JPG, PNG or WEBP, up to 2MB each</p>
          <div className="photo-list">
            {keptImages.map((imageId) => (
              <div className="photo-item" key={imageId}>
                <img src={imageUrl(imageId)} alt="Saved photo" />
                <button type="button" className="photo-remove" aria-label="Remove photo"
                  onClick={() => setRemovedIds([...removedIds, imageId])}>&times;</button>
              </div>
            ))}
            {newFiles.map((file, index) => (
              <div className="photo-item" key={`${file.name}-${index}`}>
                <img src={previews[index]} alt={file.name} />
                <button type="button" className="photo-remove" aria-label="Remove photo"
                  onClick={() => setNewFiles(newFiles.filter((_, i) => i !== index))}>&times;</button>
              </div>
            ))}
          </div>
          {totalPhotos < MAX_IMAGES && (
            <input type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={handleFiles} />
          )}
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? 'Saving...' : isEdit ? 'Save changes' : 'Publish listing'}
          </button>
          <Link to={isEdit ? `/listings/${id}` : '/'} className="btn btn-secondary">Cancel</Link>
        </div>
      </form>
    </div>
  );
}

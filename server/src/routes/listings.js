// Listings: browse, search/filter, view, create, edit, delete.
const express = require('express');
const pool = require('../db');
const requireAuth = require('../middleware/auth');
const asyncHandler = require('../utils/asyncHandler');
const { validateListing, parsePriceFilter } = require('../utils/validate');
const { upload, hasValidImageContent, MAX_IMAGES } = require('../middleware/upload');

const router = express.Router();

const PAGE_SIZE = 12;
const SORT_OPTIONS = {
  newest: 'l.created_at DESC, l.id DESC',
  price_asc: 'l.price ASC, l.id DESC',
  price_desc: 'l.price DESC, l.id DESC',
};

// Columns shown on a listing card (home page and "my listings")
const CARD_SELECT = `
  SELECT l.id, l.title, l.price, l.city, l.item_condition AS itemCondition, l.status,
         l.created_at AS createdAt, c.name AS category,
         (SELECT id FROM listing_images WHERE listing_id = l.id ORDER BY id LIMIT 1) AS coverImageId
  FROM listings l
  JOIN categories c ON c.id = l.category_id`;

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// Reads the form fields of a create / edit request
function readListingFields(body) {
  return {
    title: body.title,
    description: body.description,
    price: body.price,
    categoryId: body.categoryId,
    itemCondition: body.itemCondition,
    city: body.city,
  };
}

// GET /api/listings?search=sofa&category=3&minPrice=100&maxPrice=900&sort=price_asc&page=2
// Sold items are not shown here (they stay visible in "My listings" and by direct link).
router.get('/', asyncHandler(async (req, res) => {
  const where = ["l.status = 'available'"];
  const params = [];

  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  if (search) {
    // escape LIKE wildcards so the user's text is searched literally
    const like = `%${search.replace(/[\\%_]/g, '\\$&')}%`;
    where.push('(l.title LIKE ? OR l.description LIKE ?)');
    params.push(like, like);
  }

  if (req.query.category) {
    const categoryId = parseId(req.query.category);
    if (!categoryId) return res.status(400).json({ error: 'Invalid category.' });
    where.push('l.category_id = ?');
    params.push(categoryId);
  }

  const min = parsePriceFilter(req.query.minPrice, 'Minimum price');
  if (min.error) return res.status(400).json({ error: min.error });
  const max = parsePriceFilter(req.query.maxPrice, 'Maximum price');
  if (max.error) return res.status(400).json({ error: max.error });
  if (min.value !== null && max.value !== null && min.value > max.value) {
    return res.status(400).json({ error: 'Minimum price cannot be higher than maximum price.' });
  }
  if (min.value !== null) { where.push('l.price >= ?'); params.push(min.value); }
  if (max.value !== null) { where.push('l.price <= ?'); params.push(max.value); }

  const sort = req.query.sort || 'newest';
  if (!SORT_OPTIONS[sort]) return res.status(400).json({ error: 'Invalid sort option.' });

  const page = req.query.page === undefined ? 1 : Number(req.query.page);
  if (!Number.isInteger(page) || page < 1) return res.status(400).json({ error: 'Invalid page.' });

  const whereSql = `WHERE ${where.join(' AND ')}`;
  const [countRows] = await pool.query(`SELECT COUNT(*) AS total FROM listings l ${whereSql}`, params);
  const total = countRows[0].total;

  const [items] = await pool.query(
    `${CARD_SELECT} ${whereSql} ORDER BY ${SORT_OPTIONS[sort]} LIMIT ? OFFSET ?`,
    [...params, PAGE_SIZE, (page - 1) * PAGE_SIZE]
  );
  res.json({ items, total, page, pageSize: PAGE_SIZE, totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)) });
}));

// GET /api/listings/mine - listings of the logged-in user
router.get('/mine', requireAuth, asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `${CARD_SELECT} WHERE l.user_id = ? ORDER BY l.created_at DESC, l.id DESC`,
    [req.user.id]
  );
  res.json(rows);
}));

// GET /api/listings/:id - full details of one listing
router.get('/:id', asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Listing not found.' });

  const [rows] = await pool.query(
    `SELECT l.id, l.title, l.description, l.price, l.city, l.item_condition AS itemCondition, l.status,
            l.created_at AS createdAt, l.user_id AS userId, l.category_id AS categoryId,
            c.name AS category, u.name AS sellerName, u.phone AS sellerPhone
     FROM listings l
     JOIN categories c ON c.id = l.category_id
     JOIN users u ON u.id = l.user_id
     WHERE l.id = ?`,
    [id]
  );
  if (rows.length === 0) return res.status(404).json({ error: 'Listing not found.' });

  const [images] = await pool.query('SELECT id FROM listing_images WHERE listing_id = ? ORDER BY id', [id]);
  res.json({ ...rows[0], images: images.map((img) => img.id) });
}));

// POST /api/listings - create a listing (multipart form with up to 5 photos)
router.post('/', requireAuth, upload.array('images', MAX_IMAGES), asyncHandler(async (req, res) => {
  const fields = readListingFields(req.body);
  const error = validateListing(fields);
  if (error) return res.status(400).json({ error });

  const files = req.files || [];
  if (files.length === 0) return res.status(400).json({ error: 'Please add at least one photo.' });
  if (!files.every(hasValidImageContent)) {
    return res.status(400).json({ error: 'One of the files is not a valid image.' });
  }

  const [categories] = await pool.query('SELECT id FROM categories WHERE id = ?', [fields.categoryId]);
  if (categories.length === 0) return res.status(400).json({ error: 'Please choose a valid category.' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query(
      `INSERT INTO listings (user_id, category_id, title, description, price, item_condition, city)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, fields.categoryId, fields.title.trim(), fields.description.trim(),
       Number(fields.price), fields.itemCondition, fields.city.trim()]
    );
    for (const file of files) {
      await conn.query('INSERT INTO listing_images (listing_id, mime_type, data) VALUES (?, ?, ?)',
        [result.insertId, file.mimetype, file.buffer]);
    }
    await conn.commit();
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

// PUT /api/listings/:id - edit a listing (owner only)
router.put('/:id', requireAuth, upload.array('images', MAX_IMAGES), asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Listing not found.' });

  const [found] = await pool.query('SELECT user_id FROM listings WHERE id = ?', [id]);
  if (found.length === 0) return res.status(404).json({ error: 'Listing not found.' });
  if (found[0].user_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only edit your own listings.' });
  }

  const fields = readListingFields(req.body);
  const error = validateListing(fields);
  if (error) return res.status(400).json({ error });

  const [categories] = await pool.query('SELECT id FROM categories WHERE id = ?', [fields.categoryId]);
  if (categories.length === 0) return res.status(400).json({ error: 'Please choose a valid category.' });

  const newFiles = req.files || [];
  if (!newFiles.every(hasValidImageContent)) {
    return res.status(400).json({ error: 'One of the files is not a valid image.' });
  }

  // removeImageIds is a JSON list such as "[4,7]" of existing photos to delete
  let removeIds = [];
  if (req.body.removeImageIds) {
    try {
      const parsed = JSON.parse(req.body.removeImageIds);
      if (!Array.isArray(parsed)) throw new Error('not a list');
      removeIds = parsed.map(Number).filter((n) => Number.isInteger(n) && n > 0);
    } catch (err) {
      return res.status(400).json({ error: 'Invalid list of photos to remove.' });
    }
  }

  const [existing] = await pool.query('SELECT id FROM listing_images WHERE listing_id = ?', [id]);
  const existingIds = existing.map((row) => row.id);
  const idsToRemove = removeIds.filter((imageId) => existingIds.includes(imageId));
  const finalCount = existingIds.length - idsToRemove.length + newFiles.length;
  if (finalCount < 1) return res.status(400).json({ error: 'A listing must have at least one photo.' });
  if (finalCount > MAX_IMAGES) return res.status(400).json({ error: `A listing can have up to ${MAX_IMAGES} photos.` });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE listings SET category_id = ?, title = ?, description = ?, price = ?, item_condition = ?, city = ?
       WHERE id = ?`,
      [fields.categoryId, fields.title.trim(), fields.description.trim(), Number(fields.price),
       fields.itemCondition, fields.city.trim(), id]
    );
    if (idsToRemove.length > 0) {
      await conn.query('DELETE FROM listing_images WHERE listing_id = ? AND id IN (?)', [id, idsToRemove]);
    }
    for (const file of newFiles) {
      await conn.query('INSERT INTO listing_images (listing_id, mime_type, data) VALUES (?, ?, ?)',
        [id, file.mimetype, file.buffer]);
    }
    await conn.commit();
    res.json({ id });
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}));

// PATCH /api/listings/:id/status - mark a listing as sold or available again (owner only)
router.patch('/:id/status', requireAuth, asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Listing not found.' });

  const status = req.body && req.body.status;
  if (status !== 'available' && status !== 'sold') {
    return res.status(400).json({ error: 'Status must be "available" or "sold".' });
  }

  const [found] = await pool.query('SELECT user_id FROM listings WHERE id = ?', [id]);
  if (found.length === 0) return res.status(404).json({ error: 'Listing not found.' });
  if (found[0].user_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only change your own listings.' });
  }

  await pool.query('UPDATE listings SET status = ? WHERE id = ?', [status, id]);
  res.json({ status });
}));

// DELETE /api/listings/:id - delete a listing (owner only). Its photos are deleted with it.
router.delete('/:id', requireAuth, asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(404).json({ error: 'Listing not found.' });

  const [found] = await pool.query('SELECT user_id FROM listings WHERE id = ?', [id]);
  if (found.length === 0) return res.status(404).json({ error: 'Listing not found.' });
  if (found[0].user_id !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete your own listings.' });
  }

  await pool.query('DELETE FROM listings WHERE id = ?', [id]);
  res.json({ message: 'Listing deleted.' });
}));

module.exports = router;

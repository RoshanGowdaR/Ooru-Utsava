import { supabase } from '../lib/supabase';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isUuid = (val) => typeof val === 'string' && UUID_REGEX.test(val);

const slugifyText = (text) => {
  const slug = String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
  return slug || 'event';
};

// Strip PostgREST filter syntax characters and escape LIKE wildcards
const sanitizePostgrestValue = (val) =>
  String(val || '')
    .trim()
    .replace(/[,()\\"]/g, ' ')
    .replace(/\s+/g, ' ');

const escapeLikePattern = (val) =>
  sanitizePostgrestValue(val).replace(/[%_]/g, (ch) => `\\${ch}`);

const parseValidDate = (val) => {
  if (!val) return null;
  if (typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val.trim())) {
    const [y, m, d] = val.trim().split('-').map(Number);
    const local = new Date(y, m - 1, d);
    return Number.isNaN(local.getTime()) ? null : local;
  }
  const parsed = new Date(val);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

// ---------- Row Mappers (keep UI field names consistent) ----------

export const mapWard = (w) =>
  w
    ? {
        _id: w.id,
        id: w.id,
        number: w.number,
        name: w.name,
        area: w.area,
        eventCount: w.event_count ?? 0,
        coordinates: w.coordinates || [76.0996, 13.0073],
      }
    : null;

export const mapCategory = (c) =>
  c
    ? {
        _id: c.id,
        id: c.id,
        name: c.name,
        slug: c.slug,
        icon: c.icon,
        color: c.color,
        description: c.description,
        eventCount: c.event_count ?? 0,
      }
    : null;

export const mapEvent = (e) => {
  if (!e) return null;
  return {
    _id: e.id,
    id: e.id,
    title: e.title,
    slug: e.slug,
    district: e.district || 'Hassan',
    description: e.description,
    category: mapCategory(e.category),
    ward: mapWard(e.ward),
    organizer: {
      _id: e.organizer_id || null,
      id: e.organizer_id || null,
      name: e.organizer_name || 'Hassan Community Committee',
      email: e.organizer_email || '',
      phone: e.organizer_phone || '',
      avatar: e.organizer_avatar || '',
      bio: e.organizer_bio || '',
      role: 'organizer',
    },
    date: e.date,
    endDate: e.end_date,
    time: e.time,
    endTime: e.end_time,
    venue: e.venue,
    address: e.address,
    location: {
      type: 'Point',
      coordinates: [e.longitude ?? 76.0996, e.latitude ?? 13.0073],
    },
    poster: e.poster,
    ticketType: e.ticket_type,
    ticketPrice: Number(e.ticket_price ?? 0),
    capacity: e.capacity ?? 0,
    rsvpCount: e.rsvp_count ?? 0,
    status: e.status,
    rejectReason: e.reject_reason,
    tags: e.tags || [],
    isFeatured: Boolean(e.is_featured),
    createdAt: e.created_at,
  };
};

export const mapFestival = (f, relatedEvents = []) =>
  f
    ? {
        _id: f.id,
        id: f.id,
        name: f.name,
        slug: f.slug,
        district: f.district || 'Hassan',
        description: f.description,
        startDate: f.start_date,
        endDate: f.end_date,
        heroImage: f.hero_image,
        gallery: f.gallery || [],
        location: f.location,
        schedule: f.schedule || [],
        history: f.history,
        significance: f.significance,
        facilities: f.facilities || [],
        relatedEvents,
        isFeatured: Boolean(f.is_featured),
      }
    : null;

const EVENT_SELECT = `
  *,
  category:categories(id, name, slug, icon, color, event_count),
  ward:wards(id, number, name, area, coordinates, event_count)
`;

// ---------- Categories & Wards ----------

export async function getCategories() {
  const { data, error } = await supabase
    .from('categories')
    .select('*')
    .order('name', { ascending: true });
  if (error) throw error;
  return (data || []).map(mapCategory);
}

export async function getWards() {
  const { data, error } = await supabase
    .from('wards')
    .select('*')
    .order('number', { ascending: true });
  if (error) throw error;
  return (data || []).map(mapWard);
}

// ---------- Events ----------

export async function getFeaturedEvents() {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('status', 'approved')
    .eq('is_featured', true)
    .order('date', { ascending: true })
    .limit(6);

  if (error) throw error;
  return (data || []).map(mapEvent);
}

export async function getTodayEvents() {
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);
  const next7Days = new Date(startOfToday.getTime() + 7 * 24 * 60 * 60 * 1000);

  const { data, error } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('status', 'approved')
    .gte('date', startOfToday.toISOString())
    .lte('date', next7Days.toISOString())
    .order('date', { ascending: true })
    .limit(8);

  if (error) throw error;
  if (data && data.length > 0) return data.map(mapEvent);

  const { data: upcoming, error: upcomingErr } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('status', 'approved')
    .gte('date', startOfToday.toISOString())
    .order('date', { ascending: true })
    .limit(8);

  if (upcomingErr) throw upcomingErr;
  return (upcoming || []).map(mapEvent);
}

export async function getEvents({
  keyword,
  category,
  ward,
  organizerId,
  date,
  startDate,
  endDate,
  ticketType,
  status = 'approved',
  isFeatured,
  sort = 'date',
  page = 1,
  limit = 12,
} = {}) {
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 12));

  let categoryId = null;
  if (category) {
    if (isUuid(category)) {
      categoryId = category;
    } else {
      const cleanCatSlug = slugifyText(category);
      const cleanCatName = sanitizePostgrestValue(category);
      const { data: catRow, error: catErr } = await supabase
        .from('categories')
        .select('id')
        .or(`slug.eq.${cleanCatSlug},name.eq."${cleanCatName}"`)
        .limit(1)
        .maybeSingle();
      if (catErr) throw catErr;
      if (!catRow) {
        return { data: [], total: 0, totalPages: 1, currentPage: pageNum };
      }
      categoryId = catRow.id;
    }
  }

  let wardId = null;
  if (ward !== undefined && ward !== null && String(ward).trim() !== '') {
    if (isUuid(ward)) {
      wardId = ward;
    } else {
      const wardNum = Number(ward);
      if (!Number.isInteger(wardNum) || wardNum < 1 || wardNum > 35) {
        return { data: [], total: 0, totalPages: 1, currentPage: pageNum };
      }
      const { data: wardRow, error: wardErr } = await supabase
        .from('wards')
        .select('id')
        .eq('number', wardNum)
        .limit(1)
        .maybeSingle();
      if (wardErr) throw wardErr;
      if (!wardRow) {
        return { data: [], total: 0, totalPages: 1, currentPage: pageNum };
      }
      wardId = wardRow.id;
    }
  }

  let query = supabase.from('events').select(EVENT_SELECT, { count: 'exact' });

  if (status) {
    query = query.eq('status', status);
  }
  if (organizerId) {
    query = query.eq('organizer_id', organizerId);
  }
  if (categoryId) {
    query = query.eq('category_id', categoryId);
  }
  if (wardId) {
    query = query.eq('ward_id', wardId);
  }
  if (ticketType && ticketType !== 'all') {
    query = query.eq('ticket_type', ticketType);
  }
  if (isFeatured !== undefined) {
    query = query.eq('is_featured', Boolean(isFeatured));
  }

  if (date) {
    const startOfDay = parseValidDate(date);
    if (!startOfDay) {
      return { data: [], total: 0, totalPages: 1, currentPage: pageNum };
    }
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);
    query = query.gte('date', startOfDay.toISOString()).lte('date', endOfDay.toISOString());
  } else {
    if (startDate) {
      const start = parseValidDate(startDate);
      if (!start) return { data: [], total: 0, totalPages: 1, currentPage: pageNum };
      query = query.gte('date', start.toISOString());
    }
    if (endDate) {
      const end = parseValidDate(endDate);
      if (!end) return { data: [], total: 0, totalPages: 1, currentPage: pageNum };
      query = query.lte('date', end.toISOString());
    }
  }

  if (keyword && keyword.trim()) {
    const clean = escapeLikePattern(keyword);
    if (clean) {
      query = query.or(`title.ilike.%${clean}%,description.ilike.%${clean}%,venue.ilike.%${clean}%`);
    }
  }

  if (sort === 'popular') {
    query = query.order('rsvp_count', { ascending: false });
  } else if (sort === 'newest') {
    query = query.order('created_at', { ascending: false });
  } else if (sort === 'date-desc') {
    query = query.order('date', { ascending: false });
  } else {
    query = query.order('date', { ascending: true });
  }

  const from = (pageNum - 1) * limitNum;
  const to = from + limitNum - 1;

  const { data, count, error } = await query.range(from, to);
  if (error) throw error;

  const total = count || 0;
  return {
    data: (data || []).map(mapEvent),
    total,
    totalPages: Math.max(1, Math.ceil(total / limitNum)),
    currentPage: pageNum,
  };
}

export async function getEvent(slugOrId) {
  const column = isUuid(slugOrId) ? 'id' : 'slug';
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq(column, slugOrId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Event not found');
  return mapEvent(data);
}

/**
 * Parse geographic coordinates from a "lat, lng" string, Google Maps URL, or { latitude, longitude }.
 * Returns `{ latitude, longitude }` or `null` when invalid or out of range.
 */
export function parseCoordinates(input) {
  let lat;
  let lng;

  if (input && typeof input === 'object') {
    if (input.latitude === '' || input.latitude === null || input.latitude === undefined) return null;
    if (input.longitude === '' || input.longitude === null || input.longitude === undefined) return null;
    lat = Number(input.latitude);
    lng = Number(input.longitude);
  } else if (typeof input === 'string') {
    const trimmed = input.trim();
    if (!trimmed) return null;
    const directMatch = trimmed.match(/^([-+]?\d+(?:\.\d+)?)\s*[,\s]\s*([-+]?\d+(?:\.\d+)?)$/);
    const mapsAtMatch = trimmed.match(/@([-+]?\d+(?:\.\d+)?),([-+]?\d+(?:\.\d+)?)/);
    const match = directMatch || mapsAtMatch;
    if (!match) return null;
    lat = Number(match[1]);
    lng = Number(match[2]);
  } else {
    return null;
  }

  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return { latitude: lat, longitude: lng };
}

export async function createEvent(payload, user) {
  if (!user?.id) throw new Error('Please sign in to publish an event');

  const parsedDate = parseValidDate(payload.date);
  if (!parsedDate) throw new Error('Please enter a valid event date');

  const posterUrl = (payload.poster || '').trim();
  let isValidPoster = false;
  try {
    const u = new URL(posterUrl);
    isValidPoster = u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    isValidPoster = false;
  }
  if (!isValidPoster) {
    throw new Error('Please enter a valid Poster Image URL (starting with http:// or https://)');
  }

  const venueName = (payload.venue || '').trim();
  if (!venueName) {
    throw new Error('Please enter a Location Name');
  }

  const coords =
    parseCoordinates(payload.coordinates) ||
    parseCoordinates({ latitude: payload.latitude, longitude: payload.longitude });
  if (!coords) {
    throw new Error('Please enter valid exact location coordinates (e.g. 13.0211, 76.0945)');
  }

  const parsedEndDate = payload.endDate ? parseValidDate(payload.endDate) : null;
  const slug = `${slugifyText(payload.title)}-${Date.now().toString(36)}`;
  const isAdmin = user.role === 'admin';
  const isPaid = payload.ticketType === 'paid';

  const row = {
    title: payload.title,
    slug,
    description: payload.description,
    category_id: payload.category,
    ward_id: payload.ward,
    organizer_id: user.id,
    organizer_name: user.name || 'Hassan Community Organizer',
    organizer_email: '',
    organizer_phone: '',
    organizer_avatar: user.avatar || '',
    organizer_bio: user.bio || '',
    date: parsedDate.toISOString(),
    end_date: parsedEndDate ? parsedEndDate.toISOString() : null,
    time: payload.time,
    end_time: payload.endTime || '',
    venue: venueName,
    address: (payload.address || '').trim(),
    latitude: coords.latitude,
    longitude: coords.longitude,
    poster: posterUrl,
    ticket_type: isPaid ? 'paid' : 'free',
    ticket_price: isPaid ? Math.max(0, Number(payload.ticketPrice || 0)) : 0,
    tags: Array.isArray(payload.tags) ? payload.tags.filter(Boolean) : [],
    status: isAdmin ? 'approved' : 'pending',
    is_featured: false,
    rsvp_count: 0,
  };

  const { data, error } = await supabase
    .from('events')
    .insert(row)
    .select(EVENT_SELECT)
    .single();

  if (error) throw error;
  return mapEvent(data);
}

export async function deleteEvent(id) {
  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) throw error;
}

// ---------- Festivals ----------

export async function getFestivals({ district, search, sort = 'featured' } = {}) {
  let query = supabase.from('festivals').select('*');

  if (district && district !== 'all') {
    query = query.eq('district', district);
  }

  if (search && search.trim()) {
    const clean = escapeLikePattern(search);
    if (clean) {
      query = query.or(`name.ilike.%${clean}%,description.ilike.%${clean}%,location.ilike.%${clean}%,district.ilike.%${clean}%`);
    }
  }

  if (sort === 'district') {
    query = query.order('district', { ascending: true }).order('start_date', { ascending: true });
  } else if (sort === 'date') {
    query = query.order('start_date', { ascending: true });
  } else {
    query = query.order('is_featured', { ascending: false }).order('start_date', { ascending: true });
  }

  const { data, error } = await query;
  if (error) throw error;

  let list = (data || []).map((f) => mapFestival(f));
  if (sort === 'duration') {
    list = [...list].sort((a, b) => {
      const durA = new Date(a.endDate) - new Date(a.startDate);
      const durB = new Date(b.endDate) - new Date(b.startDate);
      return durB - durA;
    });
  }
  return list;
}

export async function getFestival(slugOrId) {
  const column = isUuid(slugOrId) ? 'id' : 'slug';
  const { data, error } = await supabase
    .from('festivals')
    .select('*')
    .eq(column, slugOrId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Festival not found');

  let relatedEvents = [];
  if (Array.isArray(data.related_event_ids) && data.related_event_ids.length > 0) {
    const { data: relRows, error: relErr } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .in('id', data.related_event_ids)
      .eq('status', 'approved');
    if (relErr) throw relErr;
    relatedEvents = (relRows || []).map(mapEvent);
  }

  return mapFestival(data, relatedEvents);
}

// ---------- RSVPs ----------

export async function getEventRsvpStatus(eventId, userId) {
  if (!userId) return { isRsvpd: false, status: null };
  const { data, error } = await supabase
    .from('rsvps')
    .select('status')
    .eq('user_id', userId)
    .eq('event_id', eventId)
    .maybeSingle();

  if (error) throw error;
  const activeStatus = data?.status && data.status !== 'cancelled' ? data.status : null;
  return {
    isRsvpd: Boolean(activeStatus),
    status: activeStatus,
  };
}

export async function toggleOrUpdateRsvp(eventId, status = 'going', userId) {
  if (!userId) throw new Error('Please sign in to RSVP');

  const { data: existing, error: fetchErr } = await supabase
    .from('rsvps')
    .select('id, status')
    .eq('user_id', userId)
    .eq('event_id', eventId)
    .maybeSingle();

  if (fetchErr) throw fetchErr;

  if (existing) {
    if (existing.status === status) {
      const { error: delErr } = await supabase.from('rsvps').delete().eq('id', existing.id);
      if (delErr) throw delErr;
      return {
        message: 'RSVP removed',
        data: { status: null, isRsvpd: false },
      };
    }

    const { error: updErr } = await supabase
      .from('rsvps')
      .update({ status })
      .eq('id', existing.id);
    if (updErr) throw updErr;
    return {
      message: `RSVP updated to ${status}`,
      data: { status, isRsvpd: true },
    };
  }

  const { error: insErr } = await supabase
    .from('rsvps')
    .insert({ user_id: userId, event_id: eventId, status });
  if (insErr) throw insErr;

  return {
    message: `RSVP confirmed (${status})`,
    data: { status, isRsvpd: true },
  };
}

// ---------- Saved Events ----------

export async function getSavedEvents(userId) {
  if (!userId) return [];
  const { data, error } = await supabase
    .from('saved_events')
    .select(`event:events(${EVENT_SELECT})`)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || [])
    .map((row) => mapEvent(row.event))
    .filter(Boolean);
}

// ---------- Admin ----------

export async function getAdminStats() {
  const results = await Promise.all([
    supabase.from('events').select('*', { count: 'exact', head: true }),
    supabase.from('events').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
    supabase.from('events').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
    supabase.from('profiles').select('*', { count: 'exact', head: true }),
    supabase.from('categories').select('*', { count: 'exact', head: true }),
    supabase.from('wards').select('*', { count: 'exact', head: true }),
  ]);

  const firstError = results.find((r) => r.error)?.error;
  if (firstError) throw firstError;

  const [totalEvents, approvedEvents, pendingEvents, totalUsers, totalCategories, totalWards] =
    results;

  return {
    totalEvents: totalEvents.count || 0,
    approvedEvents: approvedEvents.count || 0,
    pendingEvents: pendingEvents.count || 0,
    totalUsers: totalUsers.count || 0,
    totalCategories: totalCategories.count || 0,
    totalWards: totalWards.count || 0,
  };
}

export async function getPendingEvents() {
  const { data, error } = await supabase
    .from('events')
    .select(EVENT_SELECT)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map(mapEvent);
}

export async function updateEventStatus(id, status, rejectReason = '') {
  const { data, error } = await supabase
    .from('events')
    .update({ status, reject_reason: rejectReason })
    .eq('id', id)
    .select(EVENT_SELECT)
    .single();

  if (error) throw error;
  return mapEvent(data);
}

export async function getAllAdminEvents({ status = '', search = '' } = {}) {
  let query = supabase
    .from('events')
    .select(EVENT_SELECT)
    .order('created_at', { ascending: false })
    .limit(100);

  if (status) {
    query = query.eq('status', status);
  }
  if (search && search.trim()) {
    const clean = escapeLikePattern(search);
    if (clean) {
      query = query.or(`title.ilike.%${clean}%,venue.ilike.%${clean}%,organizer_name.ilike.%${clean}%`);
    }
  }

  const { data, error } = await query;
  if (error) throw error;
  return (data || []).map(mapEvent);
}

export async function toggleEventFeatured(id, isFeatured) {
  const { data, error } = await supabase
    .from('events')
    .update({ is_featured: Boolean(isFeatured) })
    .eq('id', id)
    .select(EVENT_SELECT)
    .single();

  if (error) throw error;
  return mapEvent(data);
}

export async function adminDeleteEvent(id) {
  const { error } = await supabase.from('events').delete().eq('id', id);
  if (error) throw error;
}

export async function createFestival(payload) {
  const parsedStart = parseValidDate(payload.startDate);
  const parsedEnd = parseValidDate(payload.endDate || payload.startDate);
  if (!parsedStart || !parsedEnd) {
    throw new Error('Please enter valid start and end dates');
  }

  const slug = `${slugifyText(payload.name)}-${Date.now().toString(36)}`;
  const row = {
    name: payload.name,
    slug,
    district: payload.district || 'Hassan',
    description: payload.description,
    start_date: parsedStart.toISOString(),
    end_date: parsedEnd.toISOString(),
    hero_image: payload.heroImage || 'https://ssqmsaiycdlyqqucgtqs.supabase.co/storage/v1/object/public/festival-images/hasanamba.jpg',
    location: payload.location,
    history: payload.history || '',
    significance: payload.significance || '',
    facilities: Array.isArray(payload.facilities) ? payload.facilities.filter(Boolean) : [],
    schedule: Array.isArray(payload.schedule) ? payload.schedule : [],
    is_featured: Boolean(payload.isFeatured),
  };

  const { data, error } = await supabase.from('festivals').insert(row).select('*').single();
  if (error) throw error;
  return mapFestival(data);
}

export async function deleteFestival(id) {
  const { error } = await supabase.from('festivals').delete().eq('id', id);
  if (error) throw error;
}

export async function getAdminUsers() {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return (data || []).map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    createdAt: u.created_at,
  }));
}

export async function updateUserRole(userId, role) {
  if (!['user', 'organizer', 'admin'].includes(role)) {
    throw new Error('Invalid role');
  }
  const { data, error } = await supabase
    .from('profiles')
    .update({ role })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

import { supabase } from '../lib/supabase';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const isUuid = (val) => typeof val === 'string' && UUID_REGEX.test(val);

const slugifyText = (text) =>
  String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');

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
  const profile = e.organizer_profile || null;
  return {
    _id: e.id,
    id: e.id,
    title: e.title,
    slug: e.slug,
    description: e.description,
    category: mapCategory(e.category),
    ward: mapWard(e.ward),
    organizer: {
      _id: e.organizer_id || null,
      id: e.organizer_id || null,
      name: profile?.name || e.organizer_name || 'Hassan Community Committee',
      email: profile?.email || e.organizer_email || '',
      phone: profile?.phone || e.organizer_phone || '',
      avatar: profile?.avatar || e.organizer_avatar || '',
      bio: profile?.bio || e.organizer_bio || '',
      role: profile?.role || 'organizer',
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
  ward:wards(id, number, name, area, coordinates, event_count),
  organizer_profile:profiles!events_organizer_id_fkey(id, name, email, phone, avatar, bio, role)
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

  // Fallback to upcoming approved events if none fall strictly within 7 days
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
  let categoryId = null;
  if (category) {
    if (isUuid(category)) {
      categoryId = category;
    } else {
      const { data: catRow } = await supabase
        .from('categories')
        .select('id')
        .or(`slug.eq.${slugifyText(category)},name.eq.${category.replace(/[,()]/g, '')}`)
        .limit(1)
        .maybeSingle();
      if (!catRow) {
        return { data: [], total: 0, totalPages: 1, currentPage: page };
      }
      categoryId = catRow.id;
    }
  }

  let wardId = null;
  if (ward) {
    if (isUuid(ward)) {
      wardId = ward;
    } else if (!Number.isNaN(Number(ward))) {
      const { data: wardRow } = await supabase
        .from('wards')
        .select('id')
        .eq('number', Number(ward))
        .limit(1)
        .maybeSingle();
      if (!wardRow) {
        return { data: [], total: 0, totalPages: 1, currentPage: page };
      }
      wardId = wardRow.id;
    }
  }

  let query = supabase.from('events').select(EVENT_SELECT, { count: 'exact' });

  if (status) {
    query = query.eq('status', status);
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
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);
    query = query.gte('date', startOfDay.toISOString()).lte('date', endOfDay.toISOString());
  } else {
    if (startDate) query = query.gte('date', new Date(startDate).toISOString());
    if (endDate) query = query.lte('date', new Date(endDate).toISOString());
  }

  if (keyword && keyword.trim()) {
    const clean = keyword.trim().replace(/[,()]/g, ' ');
    query = query.or(`title.ilike.%${clean}%,description.ilike.%${clean}%,venue.ilike.%${clean}%`);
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

  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 12;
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

export async function createEvent(payload, user) {
  const slug = `${slugifyText(payload.title)}-${Date.now().toString(36)}`;
  const row = {
    title: payload.title,
    slug,
    description: payload.description,
    category_id: payload.category,
    ward_id: payload.ward,
    organizer_id: user.id,
    organizer_name: user.name,
    organizer_email: user.email,
    organizer_phone: user.phone || '',
    organizer_avatar: user.avatar || '',
    organizer_bio: user.bio || '',
    date: new Date(payload.date).toISOString(),
    end_date: payload.endDate ? new Date(payload.endDate).toISOString() : null,
    time: payload.time,
    end_time: payload.endTime || '',
    venue: payload.venue,
    address: payload.address || '',
    poster: payload.poster || '',
    ticket_type: payload.ticketType || 'free',
    ticket_price: Number(payload.ticketPrice || 0),
    tags: Array.isArray(payload.tags) ? payload.tags.filter(Boolean) : [],
    status: 'approved',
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

export async function getFestivals() {
  const { data, error } = await supabase
    .from('festivals')
    .select('*')
    .order('start_date', { ascending: true });
  if (error) throw error;
  return (data || []).map((f) => mapFestival(f));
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
    const { data: relRows } = await supabase
      .from('events')
      .select(EVENT_SELECT)
      .in('id', data.related_event_ids)
      .eq('status', 'approved');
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
  return {
    isRsvpd: Boolean(data),
    status: data?.status || null,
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
  const [totalEvents, approvedEvents, pendingEvents, totalUsers, totalCategories, totalWards] =
    await Promise.all([
      supabase.from('events').select('*', { count: 'exact', head: true }),
      supabase.from('events').select('*', { count: 'exact', head: true }).eq('status', 'approved'),
      supabase.from('events').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('profiles').select('*', { count: 'exact', head: true }),
      supabase.from('categories').select('*', { count: 'exact', head: true }),
      supabase.from('wards').select('*', { count: 'exact', head: true }),
    ]);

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

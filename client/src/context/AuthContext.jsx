import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedEventIds, setSavedEventIds] = useState([]);

  const loadUserProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null);
      setSavedEventIds([]);
      return;
    }

    try {
      const [{ data: profile }, { data: savedRows }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
        supabase.from('saved_events').select('event_id').eq('user_id', authUser.id),
      ]);

      const resolvedUser = {
        _id: authUser.id,
        id: authUser.id,
        email: authUser.email,
        name: profile?.name || authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
        phone: profile?.phone || authUser.user_metadata?.phone || '',
        role: profile?.role || 'user',
        avatar: profile?.avatar || '',
        bio: profile?.bio || '',
        ward: profile?.ward_id || null,
      };

      setUser(resolvedUser);
      setSavedEventIds((savedRows || []).map((r) => r.event_id));
    } catch (err) {
      console.error('Failed to load user profile', err);
      setUser({
        _id: authUser.id,
        id: authUser.id,
        email: authUser.email,
        name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || 'User',
        role: 'user',
      });
      setSavedEventIds([]);
    }
  }, []);

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (mounted) {
          await loadUserProfile(session?.user || null);
        }
      } catch (err) {
        console.error('Session initialization failed', err);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    initAuth();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) {
        loadUserProfile(session?.user || null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserProfile]);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    await loadUserProfile(data.user);
    return { success: true, user: data.user };
  };

  const register = async ({ name, email, password, phone, role }) => {
    const safeRole = role === 'organizer' ? 'organizer' : 'user';
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          name,
          phone: phone || '',
          role: safeRole,
        },
      },
    });
    if (error) throw new Error(error.message);

    if (data.session && data.user) {
      await loadUserProfile(data.user);
      return { success: true, requiresEmailVerification: false, user: data.user };
    }

    return {
      success: true,
      requiresEmailVerification: true,
      message: 'Account created! Please check your email to verify your address before signing in.',
    };
  };

  const logout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setSavedEventIds([]);
  };

  const toggleSaveEvent = async (eventId) => {
    if (!user) {
      return { requiresLogin: true };
    }
    const isSaved = savedEventIds.includes(eventId);
    if (isSaved) {
      const { error } = await supabase
        .from('saved_events')
        .delete()
        .eq('user_id', user.id)
        .eq('event_id', eventId);
      if (error) throw new Error(error.message);
      setSavedEventIds((prev) => prev.filter((id) => id !== eventId));
      return { isSaved: false };
    } else {
      const { error } = await supabase
        .from('saved_events')
        .insert({ user_id: user.id, event_id: eventId });
      if (error) throw new Error(error.message);
      setSavedEventIds((prev) => [...prev, eventId]);
      return { isSaved: true };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        savedEventIds,
        toggleSaveEvent,
        isAuthenticated: !!user,
        isAdmin: user?.role === 'admin',
        isOrganizer: user?.role === 'organizer' || user?.role === 'admin',
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

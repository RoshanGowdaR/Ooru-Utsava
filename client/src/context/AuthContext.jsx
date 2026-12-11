import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [savedEventIds, setSavedEventIds] = useState([]);
  const loadRequestIdRef = useRef(0);
  const saveLocksRef = useRef(new Set());

  const loadUserProfile = useCallback(async (authUser) => {
    const requestId = ++loadRequestIdRef.current;

    if (!authUser) {
      setUser(null);
      setSavedEventIds([]);
      return;
    }

    try {
      const [profileRes, savedRes] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
        supabase.from('saved_events').select('event_id').eq('user_id', authUser.id),
      ]);

      if (requestId !== loadRequestIdRef.current) return;

      if (profileRes.error) {
        console.error('Failed to load profile row:', profileRes.error.message);
      }
      if (savedRes.error) {
        console.error('Failed to load saved events:', savedRes.error.message);
      }

      const profile = profileRes.data;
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
      setSavedEventIds((savedRes.data || []).map((r) => r.event_id));
    } catch (err) {
      if (requestId !== loadRequestIdRef.current) return;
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

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (!mounted) return;
      await loadUserProfile(session?.user || null);
      if (
        (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') &&
        session?.user &&
        window.location.hash.includes('access_token=')
      ) {
        window.history.replaceState(
          null,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
      if (mounted) setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadUserProfile]);

  const login = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return { success: true, user: data.user };
  };

  const register = async ({ name, email, password, phone, role }) => {
    const safeRole = role === 'organizer' ? 'organizer' : 'user';
    const emailRedirectTo = `${window.location.origin}/login`;
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo,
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

  const resendVerificationEmail = async (email) => {
    if (!email) throw new Error('Please enter your email address first.');
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    if (error) throw new Error(error.message);
    return { success: true, message: 'Verification email resent! Please check your inbox and spam folder.' };
  };

  const logout = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
    loadRequestIdRef.current += 1;
    setUser(null);
    setSavedEventIds([]);
  };

  const toggleSaveEvent = async (eventId) => {
    if (!user) {
      return { requiresLogin: true };
    }
    if (saveLocksRef.current.has(eventId)) {
      return { isSaved: savedEventIds.includes(eventId) };
    }

    saveLocksRef.current.add(eventId);
    const isSaved = savedEventIds.includes(eventId);
    try {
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
        setSavedEventIds((prev) => (prev.includes(eventId) ? prev : [...prev, eventId]));
        return { isSaved: true };
      }
    } finally {
      saveLocksRef.current.delete(eventId);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        resendVerificationEmail,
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

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};

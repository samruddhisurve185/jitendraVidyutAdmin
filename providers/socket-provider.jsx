'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useQueryClient } from '@tanstack/react-query';   
import { io } from 'socket.io-client';
import { useAuth } from '@/providers/auth-provider';

const SocketContext = createContext({ socket: null });

const SOCKET_EVENTS = {
  NEW_LEAD:             'new-lead',
  NEW_BANNER:           'new-banner',
  JOIN_ADMIN:           'join-admin',
  UPDATE_BANNER_COUNT:  'update-banner-count',
  UPDATE_LEAD_COUNT:    'update-lead-count',
  PERMISSIONS_UPDATED:  'permissions-updated', 
  GST_DETAILS_UPDATED:  'gst-updated',
};

const SOCKET_ROOM = 'admin-room';

const deriveSocketUrl = () => {
  const url = process.env.NEXT_PUBLIC_API_URL;
  if (!url) return null;
  try {
    return new URL(url).origin;
  } catch {
    return url.replace(/\/admin$/, '');
  }
};

const requestDesktopPermission = async () => {
  if (typeof window === 'undefined' || !('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied') return false;
  return (await Notification.requestPermission()) === 'granted';
};

const showDesktopNotification = (payload, targetUrl) => {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  const n = new Notification(payload.title || 'New Notification', {
    body: payload.message || '',
    requireInteraction: true,
  });

  n.onclick = () => {
    window.focus();
    if (targetUrl) window.location.href = targetUrl;
    n.close();
  };
};

const CACHE_TTL = 60_000;
const recentNotifications = new Map();

const isDuplicate = (id) => {
  if (!id) return false;
  const now = Date.now();
  for (const [k, t] of recentNotifications) {
    if (now - t > CACHE_TTL) recentNotifications.delete(k);
  }
  if (recentNotifications.has(id)) return true;
  recentNotifications.set(id, now);
  return false;
};

export const SocketProvider = ({ children }) => {
  const { user, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [socket, setSocket] = useState(null);
  const socketRef        = useRef(null);
  const isConnectingRef  = useRef(false);
  const audioRef         = useRef(null);
  const invalidateTimer  = useRef(null);
  const permAskedRef     = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const audio = new Audio('/media/notify.mpeg');
    audio.preload = 'auto';
    audioRef.current = audio;
  }, []);

  const playSound = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }, []);

  const debouncedInvalidate = useCallback(() => {
    clearTimeout(invalidateTimer.current);
    invalidateTimer.current = setTimeout(() => {
      queryClient.invalidateQueries({ predicate: (q) => Array.isArray(q.queryKey) });
    }, 1000);
  }, [queryClient]);

  const handlePermissionsUpdated = useCallback(
    async ({ userId } = {}) => {
      if (!user?._id) return;
      if (userId && userId !== user._id.toString()) return;
      console.log('🔐 Permissions updated — refreshing user...');
      await refreshUser();
    },
    [user?._id, refreshUser],
  );

  const handleGstDetailsUpdated = useCallback((payload) => {
    if (isDuplicate(payload._id)) return;

    showDesktopNotification(payload, '/partners');
    playSound();

    queryClient.invalidateQueries({ queryKey: ['partners'] });
    debouncedInvalidate();

    console.log('🛎️ GST Notification received and shown');
  }, [queryClient, debouncedInvalidate, playSound]);

  useEffect(() => {
    if (!user) {
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
        setSocket(null);
      }
      clearTimeout(invalidateTimer.current);
      return;
    }

    if (socketRef.current || isConnectingRef.current) return;

    const baseUrl = deriveSocketUrl();
    if (!baseUrl) {
      console.warn('🚨 NEXT_PUBLIC_API_URL not configured');
      return;
    }

    isConnectingRef.current = true;

    const client = io(baseUrl, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });

    socketRef.current = client;
    setSocket(client);
    isConnectingRef.current = false;

    const handleConnect = async () => {
      console.log('✅ Socket connected:', client.id);
      client.emit(SOCKET_EVENTS.JOIN_ADMIN, SOCKET_ROOM);
      if (!permAskedRef.current) {
        permAskedRef.current = true;
        await requestDesktopPermission();
      }
    };

    const handleNewLead = (payload) => {
      if (isDuplicate(payload._id)) return;
      showDesktopNotification(payload, '/leads');
      if (payload?.sound !== false) playSound();
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      debouncedInvalidate();
    };

    const handleNewBanner = (payload) => {
      if (isDuplicate(payload._id)) return;
      showDesktopNotification(payload, '/home-banner-requests');
      playSound();
      queryClient.invalidateQueries({ queryKey: ['homeBannerRequests'] });
      debouncedInvalidate();
    };

    const handleUpdateBannerCount = () => {
      queryClient.invalidateQueries({ queryKey: ['homeBannerRequests'] });
      debouncedInvalidate();
    };

    const handleUpdateLeadCount = () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      debouncedInvalidate();
    };

    client.on('connect',                              handleConnect);
    client.on(SOCKET_EVENTS.NEW_LEAD,                 handleNewLead);
    client.on(SOCKET_EVENTS.NEW_BANNER,               handleNewBanner);
    client.on(SOCKET_EVENTS.UPDATE_BANNER_COUNT,      handleUpdateBannerCount);
    client.on(SOCKET_EVENTS.UPDATE_LEAD_COUNT,        handleUpdateLeadCount);
    client.on(SOCKET_EVENTS.PERMISSIONS_UPDATED,      handlePermissionsUpdated);
    client.on(SOCKET_EVENTS.GST_DETAILS_UPDATED,      handleGstDetailsUpdated);

    client.on('connect_error', (e) => console.error('❌ Socket error:', e.message));
    client.on('disconnect',    (r) => console.log('🔌 Disconnected:', r));
    client.on('reconnect_attempt', (n) => console.log('🔄 Reconnect #', n));

    return () => {
      client.off('connect',                           handleConnect);
      client.off(SOCKET_EVENTS.NEW_LEAD,              handleNewLead);
      client.off(SOCKET_EVENTS.NEW_BANNER,            handleNewBanner);
      client.off(SOCKET_EVENTS.UPDATE_BANNER_COUNT,   handleUpdateBannerCount);
      client.off(SOCKET_EVENTS.UPDATE_LEAD_COUNT,     handleUpdateLeadCount);
      client.off(SOCKET_EVENTS.PERMISSIONS_UPDATED,   handlePermissionsUpdated);
      client.off(SOCKET_EVENTS.GST_DETAILS_UPDATED,   handleGstDetailsUpdated);
      client.disconnect();
      socketRef.current = null;
      isConnectingRef.current = false;
      setSocket(null);
      clearTimeout(invalidateTimer.current);
    };
  }, [
    user,
    handlePermissionsUpdated,
    debouncedInvalidate,
    playSound,
    queryClient,
    handleGstDetailsUpdated,
  ]);

  const value = useMemo(() => ({ socket }), [socket]);

  return (
    <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
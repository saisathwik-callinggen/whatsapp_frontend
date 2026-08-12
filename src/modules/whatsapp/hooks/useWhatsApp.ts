import { useState, useCallback, useEffect } from 'react';
import { whatsappService } from '../services/whatsappService';

export function useWhatsApp(defaultInstanceName: string = 'callinggen_default') {
  const [instance, setInstance] = useState<string>(defaultInstanceName);
  const [qr, setQr] = useState<string | null>(null);
  const [status, setStatus] = useState<'Connected' | 'Disconnected' | 'Connecting'>('Disconnected');
  const [phoneNumber, setPhoneNumber] = useState<string | null>(null);
  const [lastConnected, setLastConnected] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchConnectionInfo = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await whatsappService.getConnectionInfo(instance);
      const data = result.data || {};
      const state = data.status || 'disconnected';
      
      if (state === 'open' || state === 'connected') {
        setStatus('Connected');
        setQr(null);
      } else if (state === 'connecting') {
        setStatus('Connecting');
      } else {
        setStatus('Disconnected');
      }

      setPhoneNumber(data.connected_phone || null);
      setLastConnected(data.last_connected || null);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch connection info');
      setStatus('Disconnected');
    } finally {
      setLoading(false);
    }
  }, [instance]);

  const generateQR = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      // First ensure the instance exists
      try {
        await whatsappService.createInstance(instance);
      } catch (e) {
        // May already exist, ignore or handle specifically if needed
      }

      const result = await whatsappService.getQRCode(instance);
      const data = result.data || {};
      if (data.base64) {
        setQr(data.base64);
        setStatus('Connecting');
      } else {
        // If it's already connected, it might not return a QR
        await fetchConnectionInfo();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate QR code');
    } finally {
      setLoading(false);
    }
  }, [instance, fetchConnectionInfo]);

  const disconnect = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await whatsappService.disconnect(instance);
      setStatus('Disconnected');
      setQr(null);
      setPhoneNumber(null);
      setLastConnected(null);
    } catch (err: any) {
      setError(err.message || 'Failed to disconnect');
    } finally {
      setLoading(false);
    }
  }, [instance, fetchConnectionInfo]);



  // Poll connection info while in 'Connecting' state
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === 'Connecting') {
      interval = setInterval(() => {
        fetchConnectionInfo();
      }, 3000); // poll every 3 seconds
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status, fetchConnectionInfo]);

  return {
    instance,
    qr,
    status,
    phoneNumber,
    lastConnected,
    loading,
    error,
    generateQR,
    fetchConnectionInfo,
    disconnect,
  };
}

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { AuthContext } from './AuthContext';

const SyncContext = createContext();

export const SyncProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const canSync = ['Admin', 'SuperAdmin'].includes(user?.role);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [syncQueue, setSyncQueue] = useState([]);
  const [isSyncing, setIsSyncing] = useState(false);

  // Load queue from localStorage on mount
  useEffect(() => {
    const savedQueue = localStorage.getItem('zootopia_sync_queue');
    if (savedQueue) {
      try {
        setSyncQueue(JSON.parse(savedQueue));
      } catch (e) {
        console.error('Failed to parse sync queue', e);
      }
    }
  }, []);

  // Save queue to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('zootopia_sync_queue', JSON.stringify(syncQueue));
  }, [syncQueue]);

  // Monitor online/offline status
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      if (canSync) toast.success('Connection restored! Syncing offline data...', { icon: '🌐' });
    };
    const handleOffline = () => {
      setIsOnline(false);
      toast.error('You are offline. Work will be saved locally.', { icon: '🚫' });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [canSync]);

  // Safety warning before closing tab if items are pending
  useEffect(() => {
    const handleUnload = (e) => {
      if (canSync && syncQueue.length > 0) {
        e.preventDefault();
        e.returnValue = 'You have unsynced data in your vault. Are you sure you want to exit?';
        return e.returnValue;
      }
    };
    window.addEventListener('beforeunload', handleUnload);
    return () => window.removeEventListener('beforeunload', handleUnload);
  }, [syncQueue, canSync]);

  // The Syncing Logic
  const processSyncQueue = useCallback(async () => {
    if (!canSync || syncQueue.length === 0 || isSyncing || !isOnline) return;

    setIsSyncing(true);
    setIsSyncing(true);
    
    const currentQueue = [...syncQueue];
    const failedItems = [];
    let successCount = 0;

    for (const item of currentQueue) {
      try {
        let finalData = { ...item.data };

        // Handle offline file uploads (Aadhaar)
        if (finalData.aadhaarUrl && finalData.aadhaarUrl.startsWith('data:')) {
          toast(`Uploading file for ${item.label}...`, { icon: '☁️', id: `sync-file-${item.id}` });
          
          const res = await fetch(finalData.aadhaarUrl);
          const blob = await res.blob();
          const file = new File([blob], finalData.aadhaarFileName || 'offline_aadhaar.jpg', { type: blob.type });

          const formData = new FormData();
          formData.append('file', file);
          
          const { data: uploadData } = await api.post('/upload/aadhaar', formData, {
            headers: { 
              'Content-Type': 'multipart/form-data',
              'X-Skip-Logout': 'true'
            }
          });
          
          finalData.aadhaarUrl = uploadData.url;
          finalData.aadhaarFileName = uploadData.fileName;
          toast.success(`File uploaded for ${item.label}`, { id: `sync-file-${item.id}` });
        }

        await api.post(item.url, finalData, {
          headers: { 'X-Skip-Logout': 'true' }
        });
        successCount++;
        toast.success(`Synced: ${item.label}`, { id: `sync-item-${item.id}` });
        
        // Signal other components to refresh
        window.dispatchEvent(new CustomEvent('sync-success'));
      } catch (err) {
        console.error('Sync failed for item:', item.label, err);
        const serverMsg = err.response?.data?.message || err.response?.data?.error || err.message;
        
        if (err.response && err.response.status === 401) {
          toast.error('Session expired. Please log in again to sync remaining items.');
          // Stop processing further items to avoid multiple login redirects
          failedItems.push(...currentQueue.slice(currentQueue.indexOf(item)));
          break;
        }
        
        failedItems.push(item);
        toast.error(`Failed to sync ${item.label}: ${serverMsg}`, { id: `sync-item-${item.id}`, duration: 5000 });
      }
    }

    setSyncQueue(failedItems);
    setIsSyncing(false);

    if (successCount > 0) {
      toast.success(`${successCount} item(s) uploaded successfully!`);
    }
  }, [syncQueue, isSyncing, isOnline, canSync]);

  // Trigger sync when online status changes to true
  useEffect(() => {
    if (isOnline && canSync) {
      processSyncQueue();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOnline, canSync]);

  const addToQueue = (label, url, data) => {
    const newItem = {
      id: Date.now(),
      label,
      url,
      data,
      timestamp: new Date().toISOString()
    };
    setSyncQueue(prev => [...prev, newItem]);
    toast('Saved to Offline Vault', { icon: '📦' });
  };

  return (
    <SyncContext.Provider value={{ isOnline, syncQueue, addToQueue, isSyncing }}>
      {children}
      {canSync && syncQueue.length > 0 && (
        <div style={{
          position: 'fixed', bottom: 20, left: 20, zIndex: 9999,
          background: '#0d2461', color: '#fff', padding: '8px 16px',
          borderRadius: 30, fontSize: 12, fontWeight: 800,
          boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
          display: 'flex', alignItems: 'center', gap: 10,
          border: '1.5px solid #c9a227'
        }}>
          <div className={`spinner-border spinner-border-sm ${isSyncing ? '' : 'd-none'}`} role="status"></div>
          <span style={{ color: '#c9a227' }}>●</span>
          {syncQueue.length} {syncQueue.length === 1 ? 'Item' : 'Items'} in Sync Vault
          {!isOnline && <span style={{ opacity: 0.6 }}>(Waiting for Connection)</span>}
          {isOnline && !isSyncing && (
            <button 
              onClick={() => processSyncQueue()}
              style={{
                background: '#c9a227', color: '#0d2461', border: 'none',
                borderRadius: 20, padding: '2px 10px', fontSize: 10,
                fontWeight: 900, cursor: 'pointer', marginLeft: 5
              }}
            >
              SYNC NOW
            </button>
          )}
        </div>
      )}
    </SyncContext.Provider>
  );
};

export const useSync = () => useContext(SyncContext);

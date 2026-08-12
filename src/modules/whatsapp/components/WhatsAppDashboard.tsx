"use client";

import React, { useEffect } from 'react';
import WhatsAppChatViewer from './WhatsAppChatViewer';
import { useWhatsApp } from '../hooks/useWhatsApp';

export default function WhatsAppDashboard() {
  const whatsappState = useWhatsApp();
  const { status, instance, fetchConnectionInfo } = whatsappState;

  useEffect(() => {
    fetchConnectionInfo();
  }, [fetchConnectionInfo]);

  return (
    <div className="h-[calc(100vh-120px)] w-full max-w-7xl mx-auto flex flex-col gap-4">
      {status === 'Connected' ? (
        <WhatsAppChatViewer instanceName={instance} />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl shadow-sm p-8 text-center">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-white mb-2">WhatsApp Not Connected</h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-6 max-w-md">
            Your WhatsApp number is not currently connected to the backend. Please run the backend script to connect your number.
          </p>
          <button 
            onClick={fetchConnectionInfo}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm font-medium"
          >
            Refresh Status
          </button>
        </div>
      )}
    </div>
  );
}

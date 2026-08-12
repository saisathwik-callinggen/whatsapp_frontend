export const whatsappService = {
  async createInstance(instanceName: string) {
    const res = await fetch('/api/whatsapp/instance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ instance_name: instanceName }),
    });
    if (!res.ok) throw new Error('Failed to create instance');
    return res.json();
  },

  async getQRCode(instanceName: string) {
    const res = await fetch(`/api/whatsapp/qr?instance_name=${encodeURIComponent(instanceName)}`);
    if (!res.ok) throw new Error('Failed to get QR code');
    return res.json();
  },

  async getConnectionStatus(instanceName: string) {
    const res = await fetch(`/api/whatsapp/status?instance_name=${encodeURIComponent(instanceName)}`);
    if (!res.ok) throw new Error('Failed to get connection status');
    return res.json();
  },

  async getConnectionInfo(instanceName: string) {
    const res = await fetch(`/api/whatsapp/info?instance_name=${encodeURIComponent(instanceName)}`);
    if (!res.ok) throw new Error('Failed to get connection info');
    return res.json();
  },

  async disconnect(instanceName: string) {
    const res = await fetch(`/api/whatsapp/logout?instance_name=${encodeURIComponent(instanceName)}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to disconnect');
    return res.json();
  },

  async getChats(instanceName: string) {
    const res = await fetch(`/api/whatsapp/chats?instance_name=${encodeURIComponent(instanceName)}`);
    if (!res.ok) throw new Error('Failed to get chats');
    return res.json();
  },

  async getMessages(instanceName: string, remoteJid: string) {
    const res = await fetch(`/api/whatsapp/messages?instance_name=${encodeURIComponent(instanceName)}&remote_jid=${encodeURIComponent(remoteJid)}`);
    if (!res.ok) throw new Error('Failed to get messages');
    return res.json();
  }
};

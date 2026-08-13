"use client";

import React, { useState, useEffect } from 'react';
import { whatsappService } from '../services/whatsappService';
import { Loader2, MessageSquare, User, Search, Plus, MoreVertical, FileText, IndianRupee, Calendar, Send, Sparkles, Mic, Paperclip, CheckCheck, Clock } from 'lucide-react';

export default function WhatsAppChatViewer({ instanceName }: { instanceName: string }) {
  const [chats, setChats] = useState<any[]>([]);
  const [loadingChats, setLoadingChats] = useState(true);
  const [selectedChat, setSelectedChat] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [messages, setMessages] = useState<any[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    fetchChats();
  }, [instanceName]);

  const fetchChats = async () => {
    setLoadingChats(true);
    try {
      const res = await whatsappService.getChats(instanceName);
      const chatList = res.data || res || [];
      const sorted = chatList.sort((a: any, b: any) => {
        const dateA = a.lastMessage?.messageTimestamp || 0;
        const dateB = b.lastMessage?.messageTimestamp || 0;
        return dateB - dateA;
      });
      
      const uniqueChats = [];
      const seenChatIds = new Set();
      for (const c of sorted) {
        const id = c.id || c.remoteJid;
        if (id && !seenChatIds.has(id)) {
          seenChatIds.add(id);
          uniqueChats.push(c);
        } else if (!id) {
          uniqueChats.push(c);
        }
      }
      setChats(uniqueChats);
    } catch (err) {
      console.error('Failed to fetch chats', err);
    } finally {
      setLoadingChats(false);
    }
  };

  const handleSelectChat = async (chat: any) => {
    setSelectedChat(chat);
    setLoadingMessages(true);
    try {
      const res = await whatsappService.getMessages(instanceName, chat.remoteJid);
      let msgs = [];
      if (Array.isArray(res.data?.messages?.records)) {
        msgs = res.data.messages.records;
      } else if (Array.isArray(res.data?.records)) {
        msgs = res.data.records;
      } else if (Array.isArray(res.data?.messages)) {
        msgs = res.data.messages;
      } else if (Array.isArray(res.data)) {
        msgs = res.data;
      } else if (Array.isArray(res)) {
        msgs = res;
      }
      
      const targetNumber = chat.remoteJid?.split('@')[0] || '';
      msgs = msgs.filter((m: any) => {
        const rJid = m.key?.remoteJid || '';
        return rJid === chat.remoteJid || (targetNumber && rJid.includes(targetNumber));
      });
      
      const sortedMsgs = msgs.sort((a: any, b: any) => {
        return (a.messageTimestamp || 0) - (b.messageTimestamp || 0);
      });
      
      const uniqueMsgs = [];
      const seenMsgIds = new Set();
      for (const m of sortedMsgs) {
        const id = m.key?.id;
        if (id && !seenMsgIds.has(id)) {
          seenMsgIds.add(id);
          uniqueMsgs.push(m);
        } else if (!id) {
          uniqueMsgs.push(m);
        }
      }
      
      setMessages(uniqueMsgs);
    } catch (err) {
      console.error('Failed to fetch messages', err);
    } finally {
      setLoadingMessages(false);
    }
  };

  const formatTimestamp = (ts?: number) => {
    if (!ts) return '';
    const date = new Date(ts * 1000);
    const today = new Date();
    if (date.toDateString() === today.toDateString()) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
  };

  const getMessageText = (msg: any) => {
    const messageContent = msg.message;
    if (!messageContent) return '...';
    if (typeof messageContent === 'string') return messageContent;
    if (messageContent.conversation) return messageContent.conversation;
    if (messageContent.extendedTextMessage?.text) return messageContent.extendedTextMessage.text;
    if (messageContent.documentMessage) {
      const fileName = messageContent.documentMessage.fileName || 'Document.pdf';
      const caption = messageContent.documentMessage.caption || '';
      return `📄 ${fileName}${caption ? `\n${caption}` : ''}`;
    }
    if (messageContent.documentWithCaptionMessage) {
      const doc = messageContent.documentWithCaptionMessage.message?.documentMessage;
      const fileName = doc?.fileName || 'Document.pdf';
      const caption = doc?.caption || '';
      return `📄 ${fileName}${caption ? `\n${caption}` : ''}`;
    }
    if (messageContent.imageMessage) return `📷 Image ${messageContent.imageMessage.caption || ''}`;
    if (messageContent.videoMessage) return `🎥 Video ${messageContent.videoMessage.caption || ''}`;
    if (messageContent.audioMessage) return '🎵 Audio Message';
    return '...';
  };

  const filteredChats = chats.filter(chat => {
    const name = chat.pushName || chat.remoteJid?.split('@')[0] || '';
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  return (
    <div className="flex h-full bg-white dark:bg-[#111b21] rounded-xl overflow-hidden shadow-sm border border-zinc-200 dark:border-zinc-800 text-[#111b21] dark:text-[#e9edef]">
      
      {/* Left Pane - Chat List */}
      <div className="w-[350px] flex flex-col border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111b21]">
        
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <h2 className="font-semibold text-lg">Chats</h2>
          </div>
          <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
            <Plus className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-3">
          <button className="w-full bg-[#f0f2f5] dark:bg-[#202c33] hover:bg-[#e4e6eb] dark:hover:bg-[#2a3942] text-[#111b21] dark:text-[#e9edef] py-2 px-4 rounded-lg font-medium transition-colors mb-4 flex items-center justify-center gap-2">
            <MessageSquare className="w-4 h-4" />
            New Broadcast
          </button>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-zinc-500" />
            </div>
            <input
              type="text"
              placeholder="Search contacts"
              className="w-full pl-10 pr-4 py-2 bg-[#f0f2f5] dark:bg-[#202c33] border-none rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-sm placeholder:text-zinc-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>
        
        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          {loadingChats ? (
            <div className="flex items-center justify-center h-full">
              <Loader2 className="w-6 h-6 animate-spin text-zinc-400" />
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="p-8 text-center text-zinc-500 text-sm">
              No chats found.
            </div>
          ) : (
            <div className="flex flex-col">
              {filteredChats.map((chat) => (
                <button
                  key={chat.id || chat.remoteJid}
                  onClick={() => handleSelectChat(chat)}
                  className={`px-3 py-3 flex items-center gap-3 transition-colors hover:bg-[#f5f6f6] dark:hover:bg-[#202c33] ${
                    selectedChat?.remoteJid === chat.remoteJid ? 'bg-[#f0f2f5] dark:bg-[#2a3942]' : ''
                  }`}
                >
                  <div className="w-12 h-12 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center overflow-hidden shrink-0">
                    {chat.profilePicUrl ? (
                      <img src={chat.profilePicUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-zinc-400" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0 border-b border-zinc-100 dark:border-zinc-800/50 pb-3">
                    <div className="flex justify-between items-baseline mb-1 mt-1">
                      <span className="font-medium text-base truncate pr-2">
                        {chat.pushName || chat.remoteJid?.split('@')[0]}
                      </span>
                      <span className="text-xs text-zinc-500 dark:text-zinc-400 shrink-0">
                        {formatTimestamp(chat.lastMessage?.messageTimestamp)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {chat.lastMessage?.key?.fromMe && (
                        <CheckCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                      )}
                      <p className="text-sm text-zinc-500 dark:text-zinc-400 truncate">
                        {chat.lastMessage ? getMessageText(chat.lastMessage) : '...'}
                      </p>
                    </div>
                    {/* Mock Tags */}
                    {Math.random() > 0.5 && (
                      <div className="flex gap-2 mt-1.5">
                        <span className="text-[10px] uppercase font-bold text-green-600 dark:text-green-400 bg-green-100 dark:bg-green-900/30 px-1.5 py-0.5 rounded">Interested</span>
                        <span className="text-[10px] uppercase font-bold text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/30 px-1.5 py-0.5 rounded">Lead Score: {Math.floor(Math.random() * 50 + 50)}</span>
                      </div>
                    )}
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Middle Pane - Active Chat */}
      <div className="flex-1 flex flex-col bg-[#efeae2] dark:bg-[#0b141a] relative min-w-0">
        {selectedChat ? (
          <>
            {/* Header */}
            <div className="h-16 px-4 bg-[#f0f2f5] dark:bg-[#202c33] border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between z-10">
              <div className="flex items-center gap-3 cursor-pointer">
                <div className="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center overflow-hidden">
                  {selectedChat.profilePicUrl ? (
                    <img src={selectedChat.profilePicUrl} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-6 h-6 text-zinc-400" />
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-medium">
                      {selectedChat.pushName || selectedChat.remoteJid?.split('@')[0]}
                    </h3>
                    <span className="w-2 h-2 rounded-full bg-green-500"></span>
                  </div>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Active now • Lead Score: 85
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <button className="flex items-center gap-2 px-3 py-1.5 text-sm bg-white dark:bg-[#2a3942] border border-zinc-200 dark:border-zinc-700 rounded-lg hover:bg-zinc-50 dark:hover:bg-[#324551] transition-colors">
                  <FileText className="w-4 h-4 text-blue-500" />
                  Call Summary
                </button>
                <button className="p-2 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Chat Area */}
            <div 
              className="flex-1 overflow-y-auto p-4 md:p-8 flex flex-col gap-2 relative" 
              style={{ backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")', backgroundSize: 'contain', opacity: 0.95 }}
            >
              {loadingMessages ? (
                <div className="flex items-center justify-center h-full">
                  <Loader2 className="w-8 h-8 animate-spin text-zinc-400" />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex items-center justify-center h-full">
                  <span className="bg-white/80 dark:bg-[#202c33]/80 px-4 py-2 rounded-lg text-sm text-zinc-500 shadow-sm">
                    No messages in this conversation.
                  </span>
                </div>
              ) : (
                <>
                  <div className="flex justify-center mb-4 mt-2">
                    <span className="bg-white/80 dark:bg-[#202c33]/80 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-600 dark:text-zinc-300 shadow-sm uppercase">
                      Today
                    </span>
                  </div>
                  
                  {messages.map((msg: any) => {
                    const isFromMe = msg.key?.fromMe;
                    return (
                      <div 
                        key={msg.key?.id} 
                        className={`flex mb-1 ${isFromMe ? 'justify-end' : 'justify-start'}`}
                      >
                        <div 
                          className={`max-w-[70%] rounded-lg px-3 py-1.5 shadow-sm relative group ${
                            isFromMe 
                              ? 'bg-[#d9fdd3] dark:bg-[#005c4b] text-[#111b21] dark:text-[#e9edef] rounded-tr-none' 
                              : 'bg-white dark:bg-[#202c33] text-[#111b21] dark:text-[#e9edef] rounded-tl-none'
                          }`}
                        >
                          <p className="text-[14.2px] leading-snug whitespace-pre-wrap break-words">{getMessageText(msg)}</p>
                          <div className={`flex items-center justify-end gap-1 mt-1 -mb-1`}>
                            <span className="text-[11px] text-zinc-500 dark:text-white/60">
                              {formatTimestamp(msg.messageTimestamp)}
                            </span>
                            {isFromMe && (
                              <CheckCheck className="w-3.5 h-3.5 text-blue-500" />
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
            
            {/* Input Area */}
            <div className="min-h-[62px] px-4 py-2.5 bg-[#f0f2f5] dark:bg-[#202c33] flex items-center gap-3">
              <button className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200">
                <Paperclip className="w-6 h-6" />
              </button>
              <div className="flex-1">
                <input 
                  type="text" 
                  placeholder="Type a message..."
                  className="w-full py-2.5 px-4 rounded-lg border-none bg-white dark:bg-[#2a3942] focus:outline-none focus:ring-0 text-sm"
                  readOnly
                />
              </div>
              <button className="p-2 text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200">
                <Mic className="w-6 h-6" />
              </button>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-400 bg-[#f0f2f5] dark:bg-[#222e35]">
            <img src="https://whatsapp.com/favicon.ico" alt="WhatsApp" className="w-20 h-20 mb-6 opacity-30 grayscale" />
            <h2 className="text-xl font-medium text-zinc-600 dark:text-zinc-300">WhatsApp for CallingGen</h2>
            <p className="mt-2 text-sm max-w-md text-center">Select a contact from the left sidebar to view their messages or trigger AI actions.</p>
          </div>
        )}
      </div>

      {/* Right Pane - AI Assistant */}
      <div className="w-[320px] flex flex-col border-l border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111b21] overflow-y-auto">
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
          <h2 className="font-semibold flex items-center gap-2">
            AI ASSISTANT
            <Sparkles className="w-4 h-4 text-purple-500" />
          </h2>
        </div>
        
        <div className="p-4 flex flex-col gap-6">
          
          {/* Context Analysis */}
          <div>
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <FileText className="w-3.5 h-3.5" />
              Context Analysis
            </h3>
            <div className="bg-[#f0f2f5] dark:bg-[#202c33] p-3 rounded-lg border border-zinc-200 dark:border-zinc-800/50">
              <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mb-1">LAST CALL OUTCOME</p>
              <p className="text-sm font-medium mb-3 italic">"Interested in 3BHK, price sensitive"</p>
              
              <div className="flex justify-between border-t border-zinc-200 dark:border-zinc-700 pt-2">
                <div>
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">INTENT</p>
                  <p className="text-sm font-semibold">High</p>
                  <p className="text-xs text-zinc-500">Purchase</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-zinc-500 dark:text-zinc-400">BUDGET</p>
                  <p className="text-sm font-semibold text-green-600 dark:text-green-400">₹3.5 - 4.0Cr</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div>
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5" />
              Quick Actions
            </h3>
            <div className="flex flex-col gap-2">
              <button className="flex items-center gap-3 p-3 bg-white dark:bg-[#111b21] border border-zinc-200 dark:border-zinc-800 rounded-lg hover:border-blue-500 transition-colors text-sm font-medium group">
                <div className="p-1.5 bg-blue-100 dark:bg-blue-900/30 rounded text-blue-600 dark:text-blue-400 group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <FileText className="w-4 h-4" />
                </div>
                Send Brochure
              </button>
              <button className="flex items-center gap-3 p-3 bg-white dark:bg-[#111b21] border border-zinc-200 dark:border-zinc-800 rounded-lg hover:border-green-500 transition-colors text-sm font-medium group">
                <div className="p-1.5 bg-green-100 dark:bg-green-900/30 rounded text-green-600 dark:text-green-400 group-hover:bg-green-500 group-hover:text-white transition-colors">
                  <IndianRupee className="w-4 h-4" />
                </div>
                Share Pricing
              </button>
              <button className="flex items-center gap-3 p-3 bg-white dark:bg-[#111b21] border border-zinc-200 dark:border-zinc-800 rounded-lg hover:border-purple-500 transition-colors text-sm font-medium group">
                <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded text-purple-600 dark:text-purple-400 group-hover:bg-purple-500 group-hover:text-white transition-colors">
                  <Calendar className="w-4 h-4" />
                </div>
                Schedule Visit
              </button>
            </div>
          </div>

          {/* Smart Templates */}
          <div>
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5" />
              Smart Templates
            </h3>
            <div className="bg-white dark:bg-[#111b21] border border-zinc-200 dark:border-zinc-800 rounded-lg p-3">
              <select className="w-full bg-[#f0f2f5] dark:bg-[#202c33] border-none rounded p-2 text-sm mb-3 focus:ring-0">
                <option>Follow-up after call</option>
                <option>Meeting reminder</option>
                <option>Post-visit follow-up</option>
              </select>
              
              <div className="p-3 bg-zinc-50 dark:bg-[#202c33] rounded-lg text-xs leading-relaxed italic text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-700/50 mb-3 relative">
                "Hi {selectedChat?.pushName?.split(' ')[0] || 'Rahul'}, as discussed during our call, I'm sharing the updated inventory for North Delhi. Let me know if you'd like to visit this weekend."
              </div>
              
              <div className="flex gap-2">
                <button className="flex-1 py-2 border border-zinc-200 dark:border-zinc-700 rounded-lg text-sm font-medium hover:bg-zinc-50 dark:hover:bg-[#2a3942] transition-colors">
                  Schedule
                </button>
                <button className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2 shadow-sm">
                  <Send className="w-3.5 h-3.5" />
                  Send Now
                </button>
              </div>
            </div>
          </div>

          {/* Automation Rules */}
          <div>
            <h3 className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Clock className="w-3.5 h-3.5" />
              Automation Rules
            </h3>
            <div className="flex flex-col gap-3">
              <label className="flex items-start gap-2 cursor-pointer group">
                <div className="mt-0.5 w-4 h-4 rounded border border-blue-500 bg-blue-500 flex items-center justify-center">
                  <CheckCheck className="w-3 h-3 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium leading-none mb-1 group-hover:text-blue-500 transition-colors">After successful outbound call</p>
                  <p className="text-[10px] text-zinc-500">Send summary message automatically</p>
                </div>
              </label>
              <label className="flex items-start gap-2 cursor-pointer group">
                <div className="mt-0.5 w-4 h-4 rounded border border-zinc-300 dark:border-zinc-600 group-hover:border-blue-500 transition-colors"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium leading-none mb-1 group-hover:text-blue-500 transition-colors">On meeting scheduled</p>
                  <p className="text-[10px] text-zinc-500">Sync with Google Calendar</p>
                </div>
              </label>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

"use client";

import { useState, useEffect, useRef } from "react";
import { Search, Send, Paperclip, Phone, Video, CheckCheck, Plus, X } from "lucide-react";
import { OrbitusLogo } from "@/components/ui/OrbitusLogo";
import { createBrowserClient } from "@supabase/ssr";

export default function ChatPage() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [activeChat, setActiveChat] = useState<any>(null);
  const [input, setInput] = useState("");
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [showNewChat, setShowNewChat] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  useEffect(() => {
    // 1. Get current user
    async function initUser() {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        // Fetch full profile
        const { data: profile } = await supabase.from('users').select('*').eq('auth_id', session.user.id).single();
        if (profile) setCurrentUser(profile);
      } else {
        // Fallback for dev: fake user if not logged in via Supabase Auth
        setCurrentUser({ id: 'fake-user-id', full_name: 'Dev User', role: 'student' });
      }
    }
    initUser();
  }, []);

  useEffect(() => {
    if (!currentUser) return;

    // 2. Fetch contacts (users we have chatted with)
    async function fetchContacts() {
      // In a real app, this requires a complex join or a view. 
      // For now, let's just fetch all users in the school as potential contacts
      const { data: users } = await supabase.from('users').select('*').neq('id', currentUser.id).limit(20);
      if (users) {
        const formattedContacts = users.map(u => ({
          id: u.id,
          name: u.full_name,
          role: u.role,
          lastMsg: "Click to start chatting",
          time: "",
          unread: 0,
          online: Math.random() > 0.5
        }));
        setContacts(formattedContacts);
        setAllUsers(formattedContacts);
        if (formattedContacts.length > 0 && !activeChat) {
          setActiveChat(formattedContacts[0]);
        }
      } else {
        // Fallback demo data if DB is empty/RLS blocks
        const demoContacts = [
          { id: '1', name: "Dr. Sarah Jenkins", role: "Physics Teacher", lastMsg: "Don't forget the assignment due tomorrow.", time: "10:42 AM", unread: 2, online: true },
          { id: '2', name: "Prof. Alan Turing", role: "Math Dept", lastMsg: "I'll review the syllabus changes.", time: "Monday", unread: 0, online: true },
        ];
        setContacts(demoContacts);
        setActiveChat(demoContacts[0]);
      }
    }
    fetchContacts();
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser || !activeChat) return;

    // 3. Fetch chat history
    async function fetchMessages() {
      // If using fallback
      if (activeChat.id === '1') {
        setMessages([
          { id: 'm1', sender_id: '1', body: "Good morning! Did you understand the Newton's Third Law concepts we covered?", created_at: new Date().toISOString() },
          { id: 'm2', sender_id: currentUser.id, body: "Yes, but I had a quick question about action-reaction pairs.", created_at: new Date().toISOString() }
        ]);
        return;
      }

      const { data: msgs } = await supabase
        .from('messages')
        .select('*')
        .or(`and(sender_id.eq.${currentUser.id},recipient_id.eq.${activeChat.id}),and(sender_id.eq.${activeChat.id},recipient_id.eq.${currentUser.id})`)
        .order('created_at', { ascending: true });
        
      if (msgs) setMessages(msgs);
    }
    
    fetchMessages();

    // 4. Real-time Subscription
    const channel = supabase.channel('realtime_messages')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (payload) => {
        const newMsg = payload.new;
        if (
          (newMsg.sender_id === currentUser.id && newMsg.recipient_id === activeChat.id) ||
          (newMsg.sender_id === activeChat.id && newMsg.recipient_id === currentUser.id)
        ) {
          setMessages(prev => [...prev, newMsg]);
          scrollToBottom();
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [activeChat, currentUser]);

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || !currentUser || !activeChat) return;

    const newMsgText = input.trim();
    setInput("");

    // Optimistic UI update
    const tempMsg = {
      id: Math.random().toString(),
      sender_id: currentUser.id,
      recipient_id: activeChat.id,
      body: newMsgText,
      created_at: new Date().toISOString(),
      channel: 'direct'
    };
    
    setMessages(prev => [...prev, tempMsg]);
    scrollToBottom();

    // Actual DB Insert
    // Only attempt insert if it's a real UUID (not our fallback)
    if (activeChat.id.length > 5) {
      await supabase.from('messages').insert([{
        sender_id: currentUser.id,
        recipient_id: activeChat.id,
        body: newMsgText,
        channel: 'direct',
        school_id: currentUser.school_id
      }]);
    }
  };

  const startNewChat = (user: any) => {
    if (!contacts.find(c => c.id === user.id)) {
      setContacts(prev => [user, ...prev]);
    }
    setActiveChat(user);
    setShowNewChat(false);
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-6rem)] w-full max-w-7xl gap-6 pt-4 animate-in fade-in duration-700 ease-[cubic-bezier(0.32,0.72,0,1)] pb-12">
      
      {/* Sidebar - Contacts */}
      <div className="hidden md:flex w-80 lg:w-[350px] shrink-0 flex-col relative group z-20">
        <div className="absolute -inset-2 bg-orbitus-lightBlue/20 rounded-[3rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        <div className="relative h-full flex flex-col rounded-[2.5rem] bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 p-2 overflow-hidden shadow-sm backdrop-blur-3xl">
          <div className="flex h-full w-full flex-col overflow-hidden rounded-[calc(2.5rem-0.5rem)] bg-gray-50 dark:bg-orbitus-blue/20 border border-gray-100 dark:border-white/5 relative">
            
            <div className="p-6 border-b border-gray-200 dark:border-white/10 flex items-center justify-between">
              <h2 className="text-xl font-medium text-gray-900 dark:text-white">Messages</h2>
              <button 
                onClick={() => setShowNewChat(!showNewChat)}
                className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 dark:bg-white/10 text-gray-900 dark:text-white hover:bg-orbitus-gold hover:text-orbitus-dark transition-all"
              >
                {showNewChat ? <X className="h-5 w-5" /> : <Plus className="h-5 w-5" />}
              </button>
            </div>

            {/* New Chat Slide-over */}
            <div className={`absolute inset-0 top-[89px] bg-gray-50 dark:bg-orbitus-blue/20 z-10 transition-transform duration-500 ease-[cubic-bezier(0.32,0.72,0,1)] ${showNewChat ? 'translate-x-0' : 'translate-x-full'}`}>
              <div className="p-4 border-b border-gray-200 dark:border-white/10">
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-white/40" />
                  <input type="text" placeholder="Search school directory..." className="w-full rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-2.5 pl-10 pr-4 text-sm text-gray-900 dark:text-white outline-none focus:border-orbitus-gold/50" />
                </div>
              </div>
              <div className="overflow-y-auto h-[calc(100%-73px)] p-4 space-y-2">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400 dark:text-white/40 px-2 pb-2">All Users</p>
                {allUsers.map(user => (
                  <button key={user.id} onClick={() => startNewChat(user)} className="w-full flex items-center gap-4 rounded-2xl p-3 text-left hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                    <OrbitusLogo className="h-10 w-10 rounded-full" />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white text-sm">{user.name}</p>
                      <p className="text-xs text-gray-500 dark:text-white/50">{user.role}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {!showNewChat && (
              <>
                <div className="p-4 border-b border-gray-200 dark:border-white/10">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 dark:text-white/40" />
                    <input 
                      type="text" 
                      placeholder="Search chats..." 
                      className="w-full rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 py-2.5 pl-10 pr-4 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 outline-none focus:border-orbitus-gold/50 focus:bg-gray-100 dark:focus:bg-white/10"
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-2">
                  {contacts.map((contact) => (
                    <button
                      key={contact.id}
                      onClick={() => setActiveChat(contact)}
                      className={`w-full flex items-center gap-4 rounded-2xl p-4 text-left transition-all duration-300 ${activeChat?.id === contact.id ? 'bg-gray-200 dark:bg-white/10 border border-gray-300 dark:border-white/20' : 'hover:bg-gray-100 dark:hover:bg-white/5 border border-transparent'}`}
                    >
                      <div className="relative shrink-0">
                        <OrbitusLogo className="h-12 w-12 rounded-full" />
                        {contact.online && (
                          <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white dark:border-orbitus-dark bg-emerald-500"></span>
                        )}
                      </div>
                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-gray-900 dark:text-white truncate">{contact.name}</span>
                          <span className="text-[10px] text-gray-400 dark:text-white/40 whitespace-nowrap ml-2">{contact.time}</span>
                        </div>
                        <div className="flex items-center justify-between mt-1">
                          <span className="text-xs text-gray-500 dark:text-white/50 truncate pr-2">{contact.lastMsg}</span>
                          {contact.unread > 0 && (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orbitus-gold text-[10px] font-bold text-gray-900 dark:text-orbitus-dark">
                              {contact.unread}
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            )}

          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative group min-w-0 z-10">
        <div className="absolute -inset-2 bg-orbitus-lightBlue/20 rounded-[3rem] blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        <div className="relative h-full flex flex-col rounded-[2.5rem] bg-white dark:bg-white/[0.02] border border-gray-200 dark:border-white/10 p-2 overflow-hidden shadow-sm backdrop-blur-3xl">
          <div className="flex h-full w-full flex-col overflow-hidden rounded-[calc(2.5rem-0.5rem)] bg-gray-50 dark:bg-orbitus-blue/20 border border-gray-100 dark:border-white/5">
            
            {activeChat ? (
              <>
                {/* Chat Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/5">
                  <div className="flex items-center gap-4">
                    <OrbitusLogo className="h-12 w-12 rounded-full" />
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white">{activeChat.name}</h3>
                      <p className="text-xs text-gray-500 dark:text-white/50">{activeChat.role}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/70 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                      <Phone className="h-4 w-4" />
                    </button>
                    <button className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-white/70 hover:bg-gray-200 dark:hover:bg-white/10 transition-colors">
                      <Video className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                  <div className="flex justify-center">
                    <span className="rounded-full bg-gray-200 dark:bg-white/5 px-4 py-1 text-[10px] font-bold uppercase tracking-widest text-gray-500 dark:text-white/40">Today</span>
                  </div>
                  {messages.map((msg) => {
                    const isMe = msg.sender_id === currentUser?.id;
                    const date = msg.created_at ? new Date(msg.created_at) : new Date();
                    const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                    
                    return (
                      <div key={msg.id} className={`flex w-full ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-[80%] md:max-w-[70%] rounded-3xl p-4 shadow-sm ${
                          isMe 
                            ? 'bg-gray-900 dark:bg-white text-white dark:text-black rounded-tr-sm' 
                            : 'bg-white dark:bg-white/10 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded-tl-sm'
                        }`}>
                          <p className="text-sm leading-relaxed">{msg.body}</p>
                          <div className={`mt-2 flex items-center justify-end gap-1 ${isMe ? 'text-white/50 dark:text-black/50' : 'text-gray-400 dark:text-white/40'}`}>
                            <span className="text-[10px]">{timeString}</span>
                            {isMe && <CheckCheck className="h-3 w-3" />}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/5">
                  <div className="flex items-center gap-2 relative">
                    <button type="button" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-gray-400 dark:text-white/40 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors">
                      <Paperclip className="h-5 w-5" />
                    </button>
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder="Type a message..."
                      className="flex-1 h-12 rounded-full border border-gray-200 dark:border-white/10 bg-white dark:bg-white/5 px-6 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-white/30 outline-none focus:border-orbitus-gold/50 focus:bg-gray-50 dark:focus:bg-white/10 transition-all"
                    />
                    <button type="submit" disabled={!input.trim()} className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orbitus-gold text-orbitus-dark hover:brightness-110 transition-all shadow-[0_0_20px_rgba(197,168,128,0.2)] disabled:opacity-50 disabled:hover:brightness-100">
                      <Send className="h-5 w-5" />
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex h-full items-center justify-center flex-col text-gray-500 dark:text-white/40 space-y-4">
                <OrbitusLogo className="h-20 w-20 opacity-20" />
                <p>Select a contact to start chatting</p>
              </div>
            )}

          </div>
        </div>
      </div>

    </div>
  );
}

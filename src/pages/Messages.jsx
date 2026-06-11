import { useState, useRef, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, Search, ArrowLeft, MoreVertical, MessageSquare, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../hooks/useApi';
import s from './Messages.module.css';

const isLoggedIn = () => !!localStorage.getItem('access_token');

function fmtTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diffDays = Math.floor((now - d) / 86400000);
  if (diffDays === 0) return d.toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' });
  if (diffDays === 1) return 'Kecha';
  if (diffDays < 7)  return d.toLocaleDateString('uz-UZ', { weekday: 'short' });
  return d.toLocaleDateString('uz-UZ', { day: 'numeric', month: 'short' });
}

function getOtherParticipant(conv, myId) {
  if (!conv.participants_detail?.length) return null;
  return conv.participants_detail.find(p => p.id !== myId) || conv.participants_detail[0];
}

function initials(p) {
  if (!p) return '?';
  const fn = (p.first_name?.[0] || '').toUpperCase();
  const ln = (p.last_name?.[0]  || '').toUpperCase();
  return fn + ln || p.email?.[0]?.toUpperCase() || '?';
}

const COLORS = ['#E91E8C','#9333EA','#0EA5E9','#10B981','#F59E0B','#EF4444'];
function colorFor(id) { return COLORS[id % COLORS.length]; }

export default function Messages() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { state, dispatch, toast, refreshMsgUnread } = useApp();
  const [activeId,  setActiveId]  = useState(() => {
    const conv = searchParams.get('conv');
    return conv ? Number(conv) : null;
  });
  const [text,      setText]      = useState('');
  const [query,     setQuery]     = useState('');
  const [apiConvs,  setApiConvs]  = useState([]);
  const [apiLoaded, setApiLoaded] = useState(false);
  const [apiError,  setApiError]  = useState(false);
  const [apiMsgs,   setApiMsgs]   = useState({});
  const [sending,   setSending]   = useState(false);
  const messagesEndRef = useRef(null);

  const loggedIn = isLoggedIn();

  const [myId, setMyId] = useState(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || 'null')
        || JSON.parse(localStorage.getItem('admin_user') || 'null');
      return u?.id ?? null;
    } catch { return null; }
  });

  useEffect(() => {
    try {
      const u = JSON.parse(localStorage.getItem('user') || 'null')
        || JSON.parse(localStorage.getItem('admin_user') || 'null');
      setMyId(u?.id ?? null);
    } catch { setMyId(null); }
  }, [loggedIn]);
  const apiMode = loggedIn && apiLoaded;

  const loadConvs = useCallback(async () => {
    if (!loggedIn) return;
    setApiError(false);
    try {
      const data = await api.get('/api/messages/conversations/');
      const list = Array.isArray(data) ? data : (data?.results ?? []);
      setApiConvs(list);
      refreshMsgUnread?.(list);
    } catch {
      setApiError(true);
      setApiConvs([]);
      toast('Xabarlar yuklanmadi. Qayta urinib ko\'ring.', 'error');
    } finally {
      setApiLoaded(true);
    }
  }, [loggedIn, toast, refreshMsgUnread]);

  useEffect(() => { loadConvs(); }, [loadConvs]);

  useEffect(() => {
    if (!loggedIn) return undefined;
    const timer = setInterval(loadConvs, 12000);
    return () => clearInterval(timer);
  }, [loggedIn, loadConvs]);

  useEffect(() => {
    const conv = searchParams.get('conv');
    setActiveId(conv ? Number(conv) : null);
  }, [searchParams]);

  const loadMsgs = useCallback(async (convId) => {
    if (!loggedIn || !convId) return;
    try {
      const data = await api.get(`/api/messages/conversations/${convId}/messages/`);
      setApiMsgs(prev => ({ ...prev, [convId]: Array.isArray(data) ? data : (data?.results ?? []) }));
      loadConvs();
    } catch {
      toast('Xabarlar ochilmadi', 'error');
    }
  }, [loggedIn, loadConvs, toast]);

  useEffect(() => {
    if (activeId && apiMode) loadMsgs(activeId);
  }, [activeId, apiMode, loadMsgs]);

  useEffect(() => {
    if (!activeId || !apiMode) return undefined;
    const timer = setInterval(() => loadMsgs(activeId), 8000);
    return () => clearInterval(timer);
  }, [activeId, apiMode, loadMsgs]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [apiMsgs, activeId, state.conversations]);

  const openConv = (id) => {
    setActiveId(id);
    setSearchParams({ conv: String(id) });
    if (!apiMode) dispatch({ type: 'MARK_READ', convId: id });
  };

  const sendMsg = async () => {
    if (!text.trim() || !activeId) return;
    if (!loggedIn) {
      toast('Xabar yuborish uchun tizimga kiring', 'warning');
      return;
    }
    if (apiMode) {
      setSending(true);
      const body = text.trim();
      setText('');
      try {
        await api.post(`/api/messages/conversations/${activeId}/messages/`, { text: body });
        await loadMsgs(activeId);
        await loadConvs();
      } catch (err) {
        setText(body);
        toast(err?.text?.[0] || err?.detail || 'Xabar yuborilmadi', 'error');
      } finally {
        setSending(false);
      }
    } else {
      dispatch({ type: 'SEND_MESSAGE', convId: activeId, text: text.trim() });
      setText('');
    }
  };

  const convs = apiMode
    ? apiConvs.filter(c => {
        if (!query) return true;
        const other = getOtherParticipant(c, myId);
        const name = other ? `${other.first_name || ''} ${other.last_name || ''}`.trim() || other.email : '';
        return name.toLowerCase().includes(query.toLowerCase());
      })
    : state.conversations.filter(c => !query || c.name.toLowerCase().includes(query.toLowerCase()));

  const activeConv = apiMode
    ? apiConvs?.find(c => c.id === activeId)
    : state.conversations.find(c => c.id === activeId);

  const activeMsgs = apiMode
    ? (apiMsgs[activeId] || [])
    : (activeConv?.messages || []);

  const renderConvItem = (conv) => {
    if (!apiMode) {
      return (
        <button key={conv.id} className={`${s.convItem} ${activeId===conv.id?s.convActive:''}`} onClick={() => openConv(conv.id)}>
          <div className={s.convAvatar} style={{background: conv.color}}>
            <span style={{color:'#fff',fontSize:10,fontWeight:800}}>{conv.avatar}</span>
          </div>
          <div className={s.convInfo}>
            <div className={s.convTop}>
              <span className={s.convName}>{conv.name}</span>
              <span className={s.convTime}>{conv.time}</span>
            </div>
            <div className={s.convBot}>
              <span className={s.convLast}>{conv.messages[conv.messages.length-1]?.text}</span>
              {conv.unread > 0 && <span className={s.unreadDot}>{conv.unread}</span>}
            </div>
          </div>
        </button>
      );
    }
    const other = getOtherParticipant(conv, myId);
    const name  = other ? (`${other.first_name||''} ${other.last_name||''}`.trim() || other.email) : `Suhbat #${conv.id}`;
    const ini   = initials(other);
    const color = colorFor(conv.id);
    const unread = conv.unread_count || 0;
    const lastText = conv.last_message?.text || '';
    const lastTime = conv.last_message ? fmtTime(conv.last_message.created_at) : fmtTime(conv.updated_at);
    return (
      <button key={conv.id} className={`${s.convItem} ${activeId===conv.id?s.convActive:''}`} onClick={() => openConv(conv.id)}>
        <div className={s.convAvatar} style={{background: color}}>
          <span style={{color:'#fff',fontSize:10,fontWeight:800}}>{ini}</span>
        </div>
        <div className={s.convInfo}>
          <div className={s.convTop}>
            <span className={s.convName}>{name}</span>
            <span className={s.convTime}>{lastTime}</span>
          </div>
          <div className={s.convBot}>
            <span className={s.convLast}>{lastText}</span>
            {unread > 0 && <span className={s.unreadDot}>{unread}</span>}
          </div>
        </div>
      </button>
    );
  };

  const renderChatHeader = () => {
    if (!activeConv) return null;
    if (!apiMode) {
      return (
        <div className={s.chatHeader}>
          <button className={s.backBtn} onClick={() => { setActiveId(null); setSearchParams({}); }}><ArrowLeft size={18}/></button>
          <div className={s.chatAvatar} style={{background: activeConv.color}}>
            <span style={{color:'#fff',fontSize:10,fontWeight:800}}>{activeConv.avatar}</span>
          </div>
          <div className={s.chatInfo}>
            <span className={s.chatName}>{activeConv.name}</span>
            <span className={s.chatRole}>{activeConv.role}</span>
          </div>
          <button className={s.moreBtn}><MoreVertical size={18}/></button>
        </div>
      );
    }
    const other = getOtherParticipant(activeConv, myId);
    const name  = other ? (`${other.first_name||''} ${other.last_name||''}`.trim() || other.email) : `Suhbat #${activeConv.id}`;
    const ini   = initials(other);
    const role  = other?.title || other?.role || '';
    const color = colorFor(activeConv.id);
    return (
      <div className={s.chatHeader}>
        <button className={s.backBtn} onClick={() => { setActiveId(null); setSearchParams({}); }}><ArrowLeft size={18}/></button>
        <div className={s.chatAvatar} style={{background: color}}>
          <span style={{color:'#fff',fontSize:10,fontWeight:800}}>{ini}</span>
        </div>
        <div className={s.chatInfo}>
          <span className={s.chatName}>{name}</span>
          {role && <span className={s.chatRole}>{role}</span>}
        </div>
        <button className={s.moreBtn}><MoreVertical size={18}/></button>
      </div>
    );
  };

  const renderMsg = (msg, idx) => {
    if (!apiMode) {
      return (
        <div key={msg.id || idx} className={`${s.bubble} ${msg.from==='me'?s.bubbleMe:s.bubbleThem}`}>
          <span className={s.bubbleText}>{msg.text}</span>
          <span className={s.bubbleTime}>{msg.time}</span>
        </div>
      );
    }
    const isMe = msg.sender === myId || msg.sender_detail?.id === myId;
    return (
      <div key={msg.id || idx} className={`${s.bubble} ${isMe?s.bubbleMe:s.bubbleThem}`}>
        <span className={s.bubbleText}>{msg.text}</span>
        <span className={s.bubbleTime}>{fmtTime(msg.created_at)}</span>
      </div>
    );
  };

  return (
    <div className={s.page}>
      <div className={`${s.list} ${activeId ? s.listHidden : ''}`}>
        <div className={s.listHeader}>
          <h2 className={s.listTitle}>Xabarlar</h2>
          {!loggedIn && (
            <span className={s.demoHint}>Demo rejim — kirish uchun tizimga kiring</span>
          )}
        </div>
        <div className={s.searchBox}>
          <Search size={14} className={s.searchIco} />
          <input className={s.searchIn} placeholder="Qidirish..." value={query} onChange={e => setQuery(e.target.value)} />
        </div>
        <div className={s.convList}>
          {loggedIn && !apiLoaded ? (
            <div className={s.emptyState}>
              <Loader2 size={28} className={s.spinner} />
              <p>Yuklanmoqda...</p>
            </div>
          ) : convs.length === 0 ? (
            <div className={s.emptyState}>
              <MessageSquare size={32} />
              <p>{apiError ? 'Xabarlar yuklanmadi' : 'Hali xabarlar yo\'q'}</p>
              {apiError && (
                <button type="button" className={s.retryBtn} onClick={loadConvs}>Qayta urinish</button>
              )}
            </div>
          ) : convs.map(c => renderConvItem(c))}
        </div>
      </div>

      <div className={`${s.chat} ${!activeId ? s.chatHidden : ''}`}>
        {activeId ? (
          <>
            {activeConv ? renderChatHeader() : (
              <div className={s.chatHeader}>
                <button type="button" className={s.backBtn} onClick={() => { setActiveId(null); setSearchParams({}); }}>
                  <ArrowLeft size={18}/>
                </button>
                <span className={s.chatName}>Suhbat yuklanmoqda...</span>
              </div>
            )}
            <div className={s.messages}>
              {activeMsgs.map((msg, i) => renderMsg(msg, i))}
              <div ref={messagesEndRef} />
            </div>
            <div className={s.inputRow}>
              <input
                className={s.msgInput}
                placeholder={loggedIn ? 'Xabar yozing...' : 'Xabar yuborish uchun kiring'}
                value={text}
                onChange={e => setText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !sending && sendMsg()}
                disabled={!loggedIn || sending}
              />
              <button
                type="button"
                className={`${s.sendBtn} ${text.trim()?s.sendActive:''}`}
                onClick={sendMsg}
                disabled={sending || !loggedIn}
              >
                <Send size={17}/>
              </button>
            </div>
          </>
        ) : (
          <div className={s.noChat}>
            <div className={s.noChatIcon}>💬</div>
            <h3>Suhbat tanlang</h3>
            <p>Chap tarafdan suhbat tanlang</p>
          </div>
        )}
      </div>
    </div>
  );
}

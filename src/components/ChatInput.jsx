import React, { useState, useRef, useCallback } from 'react';
const URL_REGEX = /^https?:\/\/.+\..+/i;
export default function ChatInput({ onSend, disabled, tokens, onBuyTokens }) {
  const [value, setValue] = useState('');
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const trimmed = value.trim();
  const isUrl = URL_REGEX.test(trimmed);
  const isText = trimmed.length > 0 && !isUrl;
  const noTokens = tokens === 0;
  const canSend = (isUrl || file) && !disabled && !noTokens;
  const handleSend = useCallback(() => {
    if (!canSend) return;
    onSend(trimmed, file || null);
    setValue(''); setFile(null);
    if (textareaRef.current) textareaRef.current.style.height = 'auto';
  }, [canSend, trimmed, file, onSend]);
  const handleKeyDown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } };
  const handleChange = e => {
    setValue(e.target.value);
    const el = textareaRef.current;
    if (el) { el.style.height = 'auto'; el.style.height = Math.min(el.scrollHeight, 160) + 'px'; }
  };
  const handleFile = f => {
    if (!f) return;
    if (!f.type.startsWith('image/')) { alert('Только изображения (PNG, JPG, WebP)'); return; }
    setFile(f);
  };
  const handleDrop = e => { e.preventDefault(); setDragging(false); handleFile(e.dataTransfer.files[0]); };
  const wrapClass = ['chat-input-wrap', isUrl?'chat-input-wrap--url':'', isText?'chat-input-wrap--warn':'', dragging?'chat-input-wrap--drag':'', noTokens?'chat-input-wrap--no-tokens':''].filter(Boolean).join(' ');
  return (
    <div className="chat-input-outer">
      {isText && <div className="chat-input-warning">⚠ Для анализа нужен URL, начинающийся с <code>https://</code></div>}
      {file && (
        <div className="chat-input-file-preview">
          <img src={URL.createObjectURL(file)} alt="screenshot" className="chat-input-file-preview__img" />
          <button className="chat-input-file-preview__remove" onClick={() => setFile(null)}>✕</button>
        </div>
      )}
      <div className={wrapClass} onDragOver={e=>{e.preventDefault();setDragging(true);}} onDragLeave={()=>setDragging(false)} onDrop={handleDrop}>
        <button className="chat-input__attach" onClick={()=>fileInputRef.current?.click()} disabled={disabled} title="Прикрепить скриншот">📎</button>
        <input ref={fileInputRef} type="file" accept="image/*" style={{display:'none'}} onChange={e=>handleFile(e.target.files[0])} />
        <textarea ref={textareaRef} className="chat-input__field" placeholder="Вставьте ссылку на сайт" value={value} onChange={handleChange} onKeyDown={handleKeyDown} disabled={disabled} rows={1} />
        <button className={`chat-input__send ${canSend?'chat-input__send--active':''}`} onClick={handleSend} disabled={!canSend}>
          {disabled ? <span className="chat-input__spinner"/> : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>}
        </button>
      </div>
      <div className="tokens-row">
        {noTokens ? (
          <p className="tokens-row__error">Закончились токены. <button className="tokens-row__buy-link" onClick={onBuyTokens}>Хотите докупить ещё?</button></p>
        ) : (
          <p className="tokens-row__count"><span className="tokens-row__icon">◈</span>Осталось токенов: <strong>{tokens}</strong></p>
        )}
      </div>
    </div>
  );
}

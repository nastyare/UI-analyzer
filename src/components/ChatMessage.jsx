import React from 'react';
import ReactMarkdown from 'react-markdown';
import AnalysisLoader from './AnalysisLoader';

const IS_REPORT = t => t.includes('КРИТИЧЕСКИЕ ПРОБЛЕМЫ') || t.includes('РЕКОМЕНДАЦИИ');

function markdownToHtml(md) {
  return md
    .replace(/^#{1,3} (.+)$/gm, (_,t) => `<h2>${t}</h2>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^---$/gm, '<hr/>')
    .replace(/^• (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, m => `<ul>${m}</ul>`)
    .replace(/\n{2,}/g, '</p><p>');
}

function downloadPDF(content) {
  const win = window.open('', '_blank');
  win.document.write(`<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"/><title>Отчёт UI Analyzer</title>
  <style>body{font-family:Arial,sans-serif;padding:40px;max-width:800px;margin:0 auto}strong{font-weight:700}hr{border:none;border-top:1px solid #ddd;margin:20px 0}ul{padding-left:20px}@media print{button{display:none}}</style>
  </head><body><h1>Отчёт об анализе — UI Analyzer</h1><p style="color:#888">${new Date().toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'})}</p>
  ${markdownToHtml(content)}<script>window.onload=function(){window.print();setTimeout(function(){window.close();},500)}<\/script></body></html>`);
  win.document.close();
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const isReport = !isUser && !message.loading && IS_REPORT(message.content || '');
  return (
    <div className={`chat-message chat-message--${message.role}`}>
      <div className="chat-message__avatar">{isUser ? '👤' : '✦'}</div>
      <div className="chat-message__bubble-wrap">
        <div className="chat-message__bubble">
          {message.loading ? <AnalysisLoader /> : isUser ? <p>{message.content}</p> : <ReactMarkdown>{message.content || '▋'}</ReactMarkdown>}
        </div>
        {isReport && message.content.length > 200 && message.streamingDone && (
          <button className="pdf-btn" onClick={() => downloadPDF(message.content)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="15" height="15"><path d="M12 3v12M7 11l5 5 5-5" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 19h18" strokeLinecap="round"/></svg>
            Скачать PDF
          </button>
        )}
      </div>
    </div>
  );
}

import React, { useState } from 'react';

const TOKEN_PLANS = [
  { id:'t1', label:'Разовый', price:'149 ₽', tokens:100, badge:null, desc:'1 анализ — оплата разово', features:['1 полный анализ','PDF-отчёт','Рекомендации ИИ'] },
  { id:'t2', label:'Пакет 5', price:'599 ₽', tokens:500, badge:'Экономия 20%', desc:'5 анализов, не сгорают', features:['5 полных анализов','PDF-отчёт','Рекомендации ИИ','Приоритетная очередь'] },
  { id:'t3', label:'Пакет 15', price:'1 499 ₽', tokens:1500, badge:'Экономия 33%', desc:'15 анализов, не сгорают', features:['15 полных анализов','PDF-отчёт','Рекомендации ИИ','Приоритетная очередь','История навсегда'] },
];
const SUB_PLANS = [
  { id:'s1', label:'Месячная', price:'1 490 ₽', period:'/месяц', tokens:2000, desc:'20 анализов/мес, обновляются', features:['20 анализов/мес','PDF-отчёты','Рекомендации ИИ','Приоритетная очередь','История навсегда'] },
  { id:'s2', label:'Годовая', price:'14 900 ₽', period:'/год', tokens:24000, badge:'Экономия 17%', highlight:true, desc:'20 анализов/мес × 12 мес', features:['20 анализов/мес × 12','PDF-отчёты','Рекомендации ИИ','Приоритетная очередь','История навсегда','Ранний доступ к функциям'] },
  { id:'s3', label:'Командная', price:'3 990 ₽', period:'/месяц', tokens:6000, badge:'До 5 человек', team:true, desc:'60 анализов/мес, до 5 участников', features:['60 анализов/мес','Общий пул токенов','Управление ролями','Командная история','Приоритетная поддержка'] },
];

function CheckIcon() {
  return <svg viewBox="0 0 16 16" fill="none" width="14" height="14"><circle cx="8" cy="8" r="7" fill="rgba(38,70,200,0.15)" stroke="rgba(38,70,200,0.4)" strokeWidth="1"/><path d="M5 8l2 2 4-4" stroke="#2646c8" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>;
}

export default function SubscriptionPage({ onBack, onBuy, isAuthed, onNeedAuth }) {
  const [tab, setTab] = useState('tokens');
  const [selected, setSelected] = useState(null);
  const plans = tab === 'tokens' ? TOKEN_PLANS : SUB_PLANS;
  const handleBuy = () => {
    if (!selected) return;
    // Если пользователь не авторизован — показываем окно входа вместо оплаты
    if (!isAuthed) {
      if (onNeedAuth) onNeedAuth();
      return;
    }
    const plan = plans.find(p => p.id === selected);
    if (onBuy) onBuy(plan);
    onBack();
  };

  return (
    <div className="sub-page">
      <div className="sub-page__header">
        <button className="account-back-btn" onClick={onBack}>← Назад</button>
        <h1 className="sub-page__title">Выберите подходящий план</h1>
        <p className="sub-page__sub">Оплата разовая или по подписке — как удобно</p>
      </div>
      <div className="sub-page__tabs">
        <button className={`sub-tab ${tab==='tokens'?'sub-tab--active':''}`} onClick={()=>{setTab('tokens');setSelected(null);}}>Токены</button>
        <button className={`sub-tab ${tab==='sub'?'sub-tab--active':''}`} onClick={()=>{setTab('sub');setSelected(null);}}>Подписка</button>
      </div>
      <div className={`sub-page__cards ${tab==='sub'?'sub-page__cards--3':''}`}>
        {plans.map(plan => (
          <button key={plan.id} className={['sub-card', selected===plan.id?'sub-card--selected':'', plan.highlight?'sub-card--highlight':'', plan.team?'sub-card--team':''].filter(Boolean).join(' ')} onClick={()=>setSelected(plan.id)}>
            {plan.badge && <span className="sub-card__badge">{plan.badge}</span>}
            <div className="sub-card__top">
              <span className="sub-card__label">{plan.label}</span>
              <div className="sub-card__price-row"><span className="sub-card__price">{plan.price}</span>{plan.period && <span className="sub-card__period">{plan.period}</span>}</div>
              <p className="sub-card__desc">{plan.desc}</p>
            </div>
            <ul className="sub-card__features">{plan.features.map((f,i)=><li key={i} className="sub-card__feature"><CheckIcon/><span>{f}</span></li>)}</ul>
            {selected===plan.id && <span className="sub-card__tick">✓</span>}
          </button>
        ))}
      </div>
      <div className="sub-page__footer">
        <button className={`sub-page__buy ${selected?'sub-page__buy--active':''}`} disabled={!selected} onClick={handleBuy}>
          {selected
            ? (isAuthed ? `Оплатить ${plans.find(p=>p.id===selected)?.price}` : `Войти и оплатить ${plans.find(p=>p.id===selected)?.price}`)
            : 'Выберите план'}
        </button>
        {!isAuthed && selected && (
          <p className="sub-page__auth-hint">⚠ Для оплаты необходимо войти в аккаунт</p>
        )}
        <p className="sub-page__legal">Безопасная оплата. Отмена в любой момент.</p>
      </div>
    </div>
  );
}

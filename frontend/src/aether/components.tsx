'use client';

import { useId, useState, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode, type FormEvent } from 'react';

const cx = (...values: (string | undefined | false)[]) => values.filter(Boolean).join(' ');

export function Button({ variant = 'solid', className, type = 'button', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'solid' | 'quiet' }) {
  return <button {...props} type={type} className={cx('ae-button', `ae-button--${variant}`, className)} />;
}

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={cx('ae-badge', className)} />;
}

export function GradientText({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return <span {...props} className={cx('ae-gradient-text', className)} />;
}

export function SurfaceCard({ children, className, ...props }: HTMLAttributes<HTMLElement>) {
  return <article {...props} className={cx('ae-card', className)}>{children}</article>;
}

export function BentoGrid({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={cx('ae-bento', className)} />;
}

export function SectionHeading({ eyebrow, title, children, id }: { eyebrow?: string; title: string; children?: ReactNode; id?: string }) {
  return <header className="ae-section-heading">{eyebrow && <p className="ae-eyebrow">{eyebrow}</p>}<h2 id={id}>{title}</h2>{children && <p>{children}</p>}</header>;
}

export function Hero({ eyebrow, title, description, actions, visual }: { eyebrow: string; title: ReactNode; description: string; actions?: ReactNode; visual?: ReactNode }) {
  return <section className="ae-hero"><div><p className="ae-eyebrow">{eyebrow}</p><h1>{title}</h1><p className="ae-lede">{description}</p><div className="ae-actions">{actions}</div></div>{visual && <div className="ae-hero-visual">{visual}</div>}</section>;
}

export function FeatureCard({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return <SurfaceCard><span className="ae-feature-number" aria-hidden="true">{number}</span><h3>{title}</h3><p>{children}</p></SurfaceCard>;
}

export function StatCard({ value, label }: { value: string; label: string }) {
  return <SurfaceCard><p className="ae-stat">{value}</p><p>{label}</p></SurfaceCard>;
}

export function Testimonial({ quote, name, role }: { quote: string; name: string; role?: string }) {
  return <figure className="ae-card ae-testimonial"><blockquote><p>“{quote}”</p></blockquote><figcaption>{name}{role && <span> · {role}</span>}</figcaption></figure>;
}

export function Accordion({ items }: { items: { id: string; title: string; content: ReactNode }[] }) {
  return <div className="ae-accordion">{items.map(item => <details key={item.id}><summary>{item.title}</summary><div>{item.content}</div></details>)}</div>;
}

export function Tabs({ items, label }: { label: string; items: { id: string; label: string; content: ReactNode }[] }) {
  const base = useId();
  const [active, setActive] = useState(items[0]?.id);
  const selected = items.some(item => item.id === active) ? active : items[0]?.id;
  return <div className="ae-tabs"><div role="tablist" aria-label={label}>{items.map((item, index) => <button key={item.id} type="button" role="tab" id={`${base}-tab-${item.id}`} aria-selected={item.id === selected} aria-controls={`${base}-panel-${item.id}`} tabIndex={item.id === selected ? 0 : -1} onClick={() => setActive(item.id)} onKeyDown={event => {
    let next: number | undefined;
    if (event.key === 'ArrowRight') next = (index + 1) % items.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + items.length) % items.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = items.length - 1;
    if (next !== undefined) { event.preventDefault(); setActive(items[next].id); (event.currentTarget.parentElement?.children[next] as HTMLElement)?.focus(); }
  }}>{item.label}</button>)}</div>{items.map(item => <div key={item.id} role="tabpanel" id={`${base}-panel-${item.id}`} aria-labelledby={`${base}-tab-${item.id}`} hidden={item.id !== selected} tabIndex={0}>{item.content}</div>)}</div>;
}

export function CodeBlock({ code, label = 'Terminal' }: { code: string; label?: string }) {
  const [status, setStatus] = useState('');
  return <div className="ae-code"><div className="ae-code-toolbar"><span>{label}</span><Button variant="quiet" onClick={async () => {
    try { await navigator.clipboard.writeText(code); setStatus('Copied'); } catch { setStatus('Copy unavailable. Select the code to copy.'); }
  }}>Copy code</Button></div><pre tabIndex={0} role="region" aria-label={`${label} code`}><code>{code}</code></pre><span role="status">{status}</span></div>;
}

export function NewsletterForm({ onSubscribe }: { onSubscribe: (email: string) => Promise<void> }) {
  const id = useId();
  const [state, setState] = useState<'idle' | 'pending' | 'success' | 'error'>('idle');
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'pending') return;
    const email = String(new FormData(event.currentTarget).get('email') ?? '');
    setState('pending');
    try { await onSubscribe(email); setState('success'); } catch { setState('error'); }
  }
  return <form className="ae-newsletter" onSubmit={submit} aria-busy={state === 'pending'}><label htmlFor={id}>Email address</label><div className="ae-actions"><input id={id} name="email" type="email" autoComplete="email" required disabled={state === 'pending'} aria-describedby={`${id}-status`} /><Button type="submit" disabled={state === 'pending'}>{state === 'pending' ? 'Submitting…' : 'Subscribe'}</Button></div><p id={`${id}-status`} role="status">{state === 'success' ? 'Subscribed successfully.' : state === 'error' ? 'Could not subscribe. Please try again.' : ''}</p></form>;
}

export function SiteFooter({ name, links }: { name: string; links: { label: string; href: string }[] }) {
  return <footer className="ae-footer"><p>{name}</p><nav aria-label="Footer">{links.map(link => <a key={link.href} href={link.href}>{link.label}</a>)}</nav></footer>;
}

import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'
export function Button({ children, variant='primary', className='', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?:'primary'|'secondary'|'ghost' }) { return <button className={`button button-${variant} ${className}`} {...props}>{children}</button> }
export function Badge({ children, tone='blue' }: { children:ReactNode; tone?:'blue'|'green'|'amber'|'slate' }) { return <span className={`badge badge-${tone}`}>{children}</span> }
export function Card({ children, className='', ...props }: HTMLAttributes<HTMLDivElement>) { return <div className={`card ${className}`} {...props}>{children}</div> }
export function SectionTitle({ eyebrow, title, action }: { eyebrow?:string; title:string; action?:ReactNode }) { return <div className="section-title"><div>{eyebrow && <div className="eyebrow">{eyebrow}</div>}<h2>{title}</h2></div>{action}</div> }
export function Brand() { return <Link to="/" className="brand"><span className="brand-mark">Р</span><span>РУСТУРИСТО<small>ПУТЕШЕСТВИЯ БЕЗ ГРАНИЦ</small></span></Link> }
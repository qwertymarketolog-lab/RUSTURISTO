export type Tour = { id: string; title: string; region: string; category: string; price: number; days: number; rating: number; image: string; tag?: string; description: string }
export type Booking = { id: string; tour: string; date: string; guests: number; status: 'Подтверждена' | 'Ожидает ответа' | 'Завершена' }
export type PartnerLead = { id: string; customer: string; tour: string; date: string; guests: number; status: 'Новая' | 'В работе' | 'Подтверждена' }
export type User = { id: string; name: string; email: string; role: 'tourist' | 'partner' | 'admin' }
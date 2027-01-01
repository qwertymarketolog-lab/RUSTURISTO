import type { Booking, PartnerLead, Tour, User } from '../types'

const tours: Tour[] = [
 { id:'altai-belukha', title:'Путешествие к Белухе', region:'Республика Алтай', category:'Активный отдых', price:42900, days:6, rating:4.9, tag:'Хит продаж', image:'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=85', description:'Горные долины, бирюзовые реки и панорамы Алтайских гор в сопровождении местного гида.' },
 { id:'baikal', title:'Легенды Байкала', region:'Иркутская область', category:'Природа', price:31800, days:4, rating:4.8, tag:'Популярное', image:'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1200&q=85', description:'Знакомство с берегами самого глубокого озера планеты, прогулки и локальная кухня.' },
 { id:'karelia', title:'Выходные в Карелии', region:'Республика Карелия', category:'Выходные', price:18600, days:3, rating:4.9, image:'https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=1200&q=85', description:'Леса, водопады и озёрные пейзажи для спокойного путешествия на выходные.' },
 { id:'kamchatka', title:'Край вулканов', region:'Камчатский край', category:'Приключения', price:87900, days:8, rating:5.0, tag:'Новинка', image:'https://images.unsplash.com/photo-1464278533981-50106e6176b1?auto=format&fit=crop&w=1200&q=85', description:'Вулканы, Тихий океан и горячие источники на краю света.' },
 { id:'sochi', title:'Море и горы Сочи', region:'Краснодарский край', category:'Море', price:25400, days:5, rating:4.7, image:'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=85', description:'Сочетание морского отдыха, горных видов и прогулок по курортному городу.' },
 { id:'kazan', title:'Казань: две культуры', region:'Республика Татарстан', category:'Город', price:14900, days:2, rating:4.8, image:'https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=1200&q=85', description:'Архитектура, гастрономия и история одного из самых ярких городов России.' }
]
const bookings: Booking[] = [
 { id:'RT-2048', tour:'Путешествие к Белухе', date:'18 июля 2027', guests:2, status:'Подтверждена' },
 { id:'RT-2031', tour:'Выходные в Карелии', date:'2 августа 2027', guests:1, status:'Ожидает ответа' }
]
const leads: PartnerLead[] = [
 { id:'ЗА-1048', customer:'Анна Смирнова', tour:'Путешествие к Белухе', date:'18 июля', guests:2, status:'Новая' },
 { id:'ЗА-1047', customer:'Иван Петров', tour:'Легенды Байкала', date:'22 июля', guests:3, status:'В работе' },
 { id:'ЗА-1046', customer:'Мария Орлова', tour:'Выходные в Карелии', date:'2 августа', guests:2, status:'Подтверждена' }
]
export const demoUser: User = { id:'demo-user', name:'Александр', email:'hello@example.ru', role:'tourist' }
const wait = <T,>(value:T):Promise<T> => Promise.resolve(value)
export const api = {
 getTours: (query='') => wait(tours.filter(t => (t.title+' '+t.region+' '+t.category).toLowerCase().includes(query.toLowerCase()))),
 getTour: (id:string) => wait(tours.find(t => t.id===id) ?? tours[0]),
 getBookings: () => wait(bookings),
 getPartnerLeads: () => wait(leads),
 createBooking: (tourId:string) => wait({ id:'RT-DEMO-NEW', tourId, status:'Заявка создана (демо)' })
}
// Replace this mock adapter with fetch('/api/v1/...') when the backend contract is approved.

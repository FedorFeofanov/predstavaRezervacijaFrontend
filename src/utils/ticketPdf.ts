import pdfMake from 'pdfmake/build/pdfmake'
import fonts from 'pdfmake/build/vfs_fonts'
import type { Show, Ticket } from '../api/generated'
import { ticketId } from './booking'

pdfMake.addVirtualFileSystem(fonts)

const pine = '#095329'
const ink = '#152f3e'
const red = '#b00411'
const sky = '#4675ad'
const gold = '#efd49a'
const muted = '#52677b'

export async function downloadTicket(show: Show, ticket: Ticket) {
  const id = ticketId(ticket.id)
  const pdf = pdfMake.createPdf({
    info: { title: `${show.title} · Karta ${id}`, author: show.theatre },
    pageSize: { width: 320, height: 'auto' },
    pageMargins: [24, 16, 24, 22],
    defaultStyle: { alignment: 'center', color: ink, fontSize: 12 },
    background: {
      svg: `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="46" viewBox="0 0 320 46">
        <rect width="320" height="44" fill="${sky}"/>
        <rect y="44" width="320" height="2" fill="${gold}"/>
        <g fill="#e2effc">
          <path d="M48 14q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8M272 14q1 7 6 8-5 1-6 8-1-7-6-8 5-1 6-8"/>
          <circle cx="18" cy="12" r="1.5"/><circle cx="302" cy="32" r="1.5"/>
          <circle cx="30" cy="34" r="1"/><circle cx="290" cy="10" r="1"/>
          <circle cx="70" cy="9" r="1"/><circle cx="250" cy="35" r="1"/>
          <circle cx="78" cy="30" r="1.5"/><circle cx="242" cy="14" r="1.5"/>
        </g>
      </svg>`,
    },
    styles: {
      label: { fontSize: 9, characterSpacing: 1.4, bold: true, color: muted },
      number: { fontSize: 24, bold: true, marginTop: 4, color: pine },
    },
    content: [
      { text: 'GIMNAZIJA SMART', style: 'label', color: '#fff', characterSpacing: 2 },
      { text: show.title, color: pine, fontSize: 25, bold: true, margin: [0, 40, 0, 12] },
      { text: `${show.date}  ·  ${show.time}\u00a0h`, color: red, bold: true, fontSize: 14, marginBottom: 7 },
      { text: show.theatre },
      { text: show.venue, marginTop: 3 },
      {
        canvas: [{ type: 'line', x1: 0, x2: 272, y1: 0, y2: 0, lineColor: gold, dash: { length: 4, space: 3 } }],
        margin: [0, 23, 0, 22],
      },
      { text: 'IME I PREZIME', style: 'label' },
      { text: ticket.name, color: pine, fontSize: 18, bold: true, margin: [0, 5, 0, 21] },
      { columns: [
        { stack: [{ text: 'KARTA', style: 'label' }, { text: id, style: 'number' }] },
        { stack: [{ text: 'BROJ MESTA', style: 'label' }, { text: String(ticket.seats), style: 'number' }] },
      ] },
      { text: 'Pokažite kartu na ulazu.', color: muted, fontSize: 11, marginTop: 22 },
    ],
  })
  await pdf.download(`karta-${id.slice(1)}.pdf`)
}

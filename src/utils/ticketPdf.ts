import pdfMake from 'pdfmake/build/pdfmake'
import fonts from 'pdfmake/build/vfs_fonts'
import type { Show, Ticket } from '../api/generated'
import { ticketId } from './booking'

pdfMake.addVirtualFileSystem(fonts)

const pine = '#0e4031'
const gold = '#f2d79e'

export async function downloadTicket(show: Show, ticket: Ticket) {
  const id = ticketId(ticket.id)
  const pdf = pdfMake.createPdf({
    info: { title: `${show.title} · Karta ${id}`, author: show.theatre },
    pageSize: { width: 320, height: 'auto' },
    pageMargins: [24, 16, 24, 22],
    defaultStyle: { alignment: 'center', color: pine, fontSize: 12 },
    background: {
      canvas: [
        { type: 'rect', x: 0, y: 0, w: 320, h: 44, color: pine },
        { type: 'rect', x: 0, y: 44, w: 320, h: 2, color: gold },
      ],
    },
    styles: {
      label: { fontSize: 9, characterSpacing: 1.4, bold: true, color: '#50695e' },
      number: { fontSize: 24, bold: true, marginTop: 4 },
    },
    content: [
      { text: 'GIMNAZIJA SMART', style: 'label', color: gold, characterSpacing: 2 },
      { text: show.title, fontSize: 25, bold: true, margin: [0, 40, 0, 12] },
      { text: `${show.date}  ·  ${show.time}`, bold: true, fontSize: 14, marginBottom: 7 },
      { text: show.theatre },
      { text: show.venue, marginTop: 3 },
      {
        canvas: [{ type: 'line', x1: 0, x2: 272, y1: 0, y2: 0, lineColor: '#8c9b8e', dash: { length: 4, space: 3 } }],
        margin: [0, 23, 0, 22],
      },
      { text: 'IME I PREZIME', style: 'label' },
      { text: ticket.name, fontSize: 18, bold: true, margin: [0, 5, 0, 21] },
      { columns: [
        { stack: [{ text: 'KARTA', style: 'label' }, { text: id, style: 'number' }] },
        { stack: [{ text: 'BROJ MESTA', style: 'label' }, { text: String(ticket.seats), style: 'number' }] },
      ] },
      { text: 'Pokažite kartu na ulazu.', fontSize: 11, marginTop: 22 },
    ],
  })
  await pdf.download(`karta-${id.slice(1)}.pdf`)
}

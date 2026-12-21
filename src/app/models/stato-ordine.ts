// etichetta in italiano per ogni stato dell'ordine
// (il colore del badge lo decide il template con [class.stato-...])
// la usano i miei ordini, il dettaglio e la gestione admin
export const STATO_ORDINE = [
  { value: 'PENDING_PAYMENT', label: 'In attesa di pagamento' },
  { value: 'PAID',            label: 'Pagato' },
  { value: 'SHIPPED',         label: 'Spedito' },
  { value: 'DELIVERED',       label: 'Consegnato' },
  { value: 'CANCELLED',       label: 'Annullato' },
];
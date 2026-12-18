import { OrderStatus } from './dto';

// etichetta in italiano e classe CSS (in styles.css) per ogni stato:
// la usano i miei ordini, il dettaglio e la gestione admin
export const STATO_ORDINE: Record<OrderStatus, { label: string; classe: string }> = {
  PENDING_PAYMENT: { label: 'In attesa di pagamento', classe: 'stato-attesa' },
  PAID:            { label: 'Pagato',                 classe: 'stato-pagato' },
  SHIPPED:         { label: 'Spedito',                classe: 'stato-spedito' },
  DELIVERED:       { label: 'Consegnato',             classe: 'stato-consegnato' },
  CANCELLED:       { label: 'Annullato',              classe: 'stato-annullato' },
};
// Export main component
export { default } from './RepairTicketsRefactored';

// Export individual components for reuse
export { default as RepairTicketsHeader } from './components/RepairTicketsHeader';
export { default as RepairTicketsTable } from './components/RepairTicketsTable';
export { default as RepairTicketsGrid } from './components/RepairTicketsGrid';
export { default as RepairTicketsPagination } from './components/RepairTicketsPagination';
export { default as RepairTicketModal } from './components/RepairTicketModal';
export { default as RepairTicketDetail } from './RepairTicketDetail';

// Export hooks
export { useRepairTickets } from './hooks/useRepairTickets';

// Export utilities
export * from './utils';
export * from './constants';
export * from './mappers';

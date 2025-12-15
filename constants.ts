import { UserRole } from './types';

export const USERS = [
  { username: 'cesarsanchez', password: 'cesarsanchez', role: UserRole.ADMIN },
  { username: '403201', password: '403201', role: UserRole.ENTREGADOR },
  { username: '403202', password: '403202', role: UserRole.ENTREGADOR },
  { username: '403203', password: '403203', role: UserRole.ENTREGADOR },
  { username: '403204', password: '403204', role: UserRole.ENTREGADOR },
  { username: '403205', password: '403205', role: UserRole.ENTREGADOR },
  { username: '403206', password: '403206', role: UserRole.ENTREGADOR },
  { username: '403207', password: '403207', role: UserRole.ENTREGADOR },
  { username: '403208', password: '403208', role: UserRole.ENTREGADOR },
  { username: '403209', password: '403209', role: UserRole.ENTREGADOR },
  { username: '403210', password: '403210', role: UserRole.ENTREGADOR },
  { username: '403211', password: '403211', role: UserRole.ENTREGADOR },
  { username: 'entrenador', password: 'entrenador', role: UserRole.ENTRENADOR }, // Added based on requirements
];

export const INCIDENT_REASONS = [
  'Negocio cerrado',
  'No dinero',
  'Cliente ausente',
  'No hizo pedido',
  'No en envase',
  'Error en facturación',
  'Pedido duplicado',
  'Falta de bonificación',
  'Pedido adicional',
  'Mal digitado',
  'Condición de venta incorrecta',
];

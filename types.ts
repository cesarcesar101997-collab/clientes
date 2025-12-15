export enum UserRole {
  ADMIN = 'ADMIN',
  ENTREGADOR = 'ENTREGADOR',
  ENTRENADOR = 'ENTRENADOR'
}

export interface User {
  username: string;
  role: UserRole;
}

export interface Client {
  id: string; // generated or code
  code: string;
  name: string;
  address: string;
  executive: string;
  supervisor: string;
}

export enum IncidentType {
  NEGOCIO_CERRADO = 'Negocio cerrado',
  NO_DINERO = 'No dinero',
  CLIENTE_AUSENTE = 'Cliente ausente',
  NO_HIZO_PEDIDO = 'No hizo pedido',
  NO_EN_ENVASE = 'No en envase',
  ERROR_FACTURACION = 'Error en facturación',
  PEDIDO_DUPLICADO = 'Pedido duplicado',
  FALTA_BONIFICACION = 'Falta de bonificación',
  PEDIDO_ADICIONAL = 'Pedido adicional',
  MAL_DIGITADO = 'Mal digitado',
  CONDICION_VENTA_INCORRECTA = 'Condición de venta incorrecta'
}

export interface IncidentReport {
  id: string;
  date: string; // ISO string
  userId: string;
  clientCode: string;
  clientName: string;
  reason: IncidentType;
  missingContainerType?: 'Vidrio 12oz' | 'Medio Litro';
  missingQuantity?: number;
  note?: string;
  attachments?: string[]; // Base64 strings
}

export interface SupervisorVisit {
  id: string;
  date: string;
  userId: string;
  clientCode: string;
  clientName: string;
  reason: IncidentType;
  supervisorType: 'ENTREGA' | 'VENTA';
  note?: string;
  attachments?: string[];
}

export interface ClientModRequest {
  id: string;
  date: string;
  userId: string;
  clientCode: string;
  currentName: string; // From DB at time of request
  requestedName?: string;
  requestedAddress?: string;
  gpsCoordinates?: { lat: number; lng: number };
  note?: string;
}

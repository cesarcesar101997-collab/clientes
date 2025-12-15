import { Client, IncidentReport, SupervisorVisit, ClientModRequest } from '../types';

const CLIENTS_KEY = 'trackmaster_clients';
const INCIDENTS_KEY = 'trackmaster_incidents';
const VISITS_KEY = 'trackmaster_visits';
const MODS_KEY = 'trackmaster_mods';

export const StorageService = {
  getClients: (): Client[] => {
    const data = localStorage.getItem(CLIENTS_KEY);
    return data ? JSON.parse(data) : [];
  },
  
  saveClients: (clients: Client[]) => {
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
  },

  addClient: (client: Client) => {
    const clients = StorageService.getClients();
    clients.push(client);
    StorageService.saveClients(clients);
  },

  deleteClient: (id: string) => {
    const clients = StorageService.getClients();
    const filtered = clients.filter(c => c.id !== id);
    StorageService.saveClients(filtered);
  },

  getIncidents: (): IncidentReport[] => {
    const data = localStorage.getItem(INCIDENTS_KEY);
    return data ? JSON.parse(data) : [];
  },

  addIncident: (incident: IncidentReport) => {
    const list = StorageService.getIncidents();
    list.push(incident);
    localStorage.setItem(INCIDENTS_KEY, JSON.stringify(list));
  },
  
  deleteIncident: (id: string) => {
    const list = StorageService.getIncidents();
    const filtered = list.filter(i => i.id !== id);
    localStorage.setItem(INCIDENTS_KEY, JSON.stringify(filtered));
  },

  getVisits: (): SupervisorVisit[] => {
    const data = localStorage.getItem(VISITS_KEY);
    return data ? JSON.parse(data) : [];
  },

  addVisit: (visit: SupervisorVisit) => {
    const list = StorageService.getVisits();
    list.push(visit);
    localStorage.setItem(VISITS_KEY, JSON.stringify(list));
  },

  getMods: (): ClientModRequest[] => {
    const data = localStorage.getItem(MODS_KEY);
    return data ? JSON.parse(data) : [];
  },

  addMod: (mod: ClientModRequest) => {
    const list = StorageService.getMods();
    list.push(mod);
    localStorage.setItem(MODS_KEY, JSON.stringify(list));
  }
};

import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { Client, IncidentType, SupervisorVisit, User } from '../types';
import { INCIDENT_REASONS } from '../constants';
import { Search, Camera, Share2, Save } from 'lucide-react';

interface Props {
  user: User;
}

export const SupervisorForm: React.FC<Props> = ({ user }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  const [form, setForm] = useState<{
    reason: string;
    supType: 'ENTREGA' | 'VENTA';
    note: string;
    attachment: string | null;
  }>({
    reason: '',
    supType: 'ENTREGA',
    note: '',
    attachment: null
  });

  useEffect(() => {
    setClients(StorageService.getClients());
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, attachment: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (share: boolean) => {
    if (!selectedClient || !form.reason) return;

    const visit: SupervisorVisit = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      userId: user.username,
      clientCode: selectedClient.code,
      clientName: selectedClient.name,
      reason: form.reason as IncidentType,
      supervisorType: form.supType,
      note: form.note,
      attachments: form.attachment ? [form.attachment] : []
    };

    StorageService.addVisit(visit);

    if (share) {
      let text = `*Reporte Visita Supervisor*\nCliente: ${selectedClient.name}\nTipo: Supervisor ${form.supType}\nMotivo: ${form.reason}\nNota: ${form.note}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    } else {
      alert('Visita registrada.');
    }

    setSelectedClient(null);
    setSearch('');
    setForm({ ...form, reason: '', note: '', attachment: null });
  };

  const filteredClients = search.length > 2 
  ? clients.filter(c => 
      Object.values(c).some(val => 
        val.toString().toLowerCase().includes(search.toLowerCase())
      )
    )
  : [];

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Registro Visita Supervisor</h1>

      <div className="bg-white p-6 rounded-lg shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Cliente</label>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-accent focus:border-accent bg-slate-800 text-white placeholder-gray-400"
            placeholder="Escriba código o nombre..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setSelectedClient(null); }}
          />
        </div>
         {/* Search Results Dropdown */}
         {search.length > 2 && !selectedClient && (
          <div className="mt-2 bg-slate-900 rounded-lg shadow-xl max-h-80 overflow-y-auto z-10 border border-slate-700">
            {filteredClients.map(client => (
              <div 
                key={client.id}
                onClick={() => {
                  setSelectedClient(client);
                  setSearch(client.name);
                }}
                className="p-4 hover:bg-slate-700 cursor-pointer text-white border-b border-slate-700 last:border-0 transition-colors"
              >
                <div className="font-bold text-lg text-white mb-1">{client.name}</div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-1 text-sm text-gray-200">
                  <div><span className="text-blue-400 font-semibold">Código:</span> {client.code}</div>
                  <div><span className="text-blue-400 font-semibold">Dirección:</span> {client.address}</div>
                  <div><span className="text-blue-400 font-semibold">Ejecutivo:</span> {client.executive}</div>
                  <div><span className="text-blue-400 font-semibold">Supervisor:</span> {client.supervisor}</div>
                </div>
              </div>
            ))}
             {filteredClients.length === 0 && (
               <div className="p-4 text-gray-300">No encontrado</div>
            )}
          </div>
        )}
        
        {selectedClient && (
          <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-md">
            <h3 className="font-bold text-blue-800">Cliente Seleccionado:</h3>
            <p className="text-blue-700 font-medium text-lg">{selectedClient.name} ({selectedClient.code})</p>
            <p className="text-sm text-blue-600 mt-1">Ejec: {selectedClient.executive} | Sup: {selectedClient.supervisor}</p>
          </div>
        )}
      </div>

      {selectedClient && (
        <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
          <div>
            <span className="block text-sm font-medium text-gray-700 mb-2">Tipo de Supervisor</span>
            <div className="flex space-x-4">
              <label className="flex items-center">
                <input type="radio" checked={form.supType === 'ENTREGA'} onChange={() => setForm({...form, supType: 'ENTREGA'})} className="mr-2" />
                Entrega
              </label>
              <label className="flex items-center">
                <input type="radio" checked={form.supType === 'VENTA'} onChange={() => setForm({...form, supType: 'VENTA'})} className="mr-2" />
                Venta
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
            <select
              className="w-full p-2 border rounded-md"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            >
              <option value="">Seleccione...</option>
              {INCIDENT_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nota</label>
            <textarea
              className="w-full p-2 border rounded-md"
              rows={3}
              value={form.note}
              onChange={(e) => setForm({...form, note: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Adjuntar</label>
            <input type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-accent file:text-white hover:file:bg-blue-600"/>
          </div>

          <div className="pt-4 flex gap-4 sticky bottom-4">
            <button onClick={() => handleSave(false)} className="flex-1 flex items-center justify-center px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700">
                <Save className="mr-2" size={20} /> Guardar
            </button>
            <button onClick={() => handleSave(true)} className="flex-1 flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700">
                <Share2 className="mr-2" size={20} /> WhatsApp
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
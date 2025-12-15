import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { Client, IncidentType, IncidentReport, User } from '../types';
import { INCIDENT_REASONS } from '../constants';
import { Search, Camera, Share2, Save } from 'lucide-react';

interface IncidentsProps {
  user: User;
}

export const Incidents: React.FC<IncidentsProps> = ({ user }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  
  const [form, setForm] = useState<{
    reason: string;
    missingType: 'Vidrio 12oz' | 'Medio Litro';
    missingQty: number;
    note: string;
    attachment: string | null;
  }>({
    reason: '',
    missingType: 'Vidrio 12oz',
    missingQty: 0,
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
    if (!selectedClient || !form.reason) {
      alert('Seleccione un cliente y un motivo');
      return;
    }

    const incident: IncidentReport = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      userId: user.username,
      clientCode: selectedClient.code,
      clientName: selectedClient.name,
      reason: form.reason as IncidentType,
      note: form.note,
      missingContainerType: form.reason === IncidentType.NO_EN_ENVASE ? form.missingType : undefined,
      missingQuantity: form.reason === IncidentType.NO_EN_ENVASE ? form.missingQty : undefined,
      attachments: form.attachment ? [form.attachment] : []
    };

    StorageService.addIncident(incident);

    if (share) {
      let text = `*Reporte de Rechazo*\nCliente: ${selectedClient.name} (${selectedClient.code})\nMotivo: ${form.reason}\nUsuario: ${user.username}`;
      if (form.reason === IncidentType.NO_EN_ENVASE) {
        text += `\nFaltante: ${form.missingQty} u. - ${form.missingType}`;
      }
      if (form.note) text += `\nNota: ${form.note}`;
      
      // WhatsApp does not support direct file attachment via URL scheme, only text.
      text += `\n(Imagen guardada en sistema)`;
      
      const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank');
    } else {
      alert('Incidencia guardada correctamente');
    }

    // Reset
    setSelectedClient(null);
    setForm({
      reason: '',
      missingType: 'Vidrio 12oz',
      missingQty: 0,
      note: '',
      attachment: null
    });
    setSearch('');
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
      <h1 className="text-2xl font-bold text-gray-800">Registro de Rechazo</h1>

      {/* Client Search */}
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Cliente</label>
        <div className="relative">
          <Search className="absolute left-3 top-3 text-gray-400" size={20} />
          <input
            type="text"
            className="w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-accent focus:border-accent bg-slate-800 text-white placeholder-gray-400"
            placeholder="Escriba código o nombre..."
            value={search}
            onChange={(e) => {
                setSearch(e.target.value);
                setSelectedClient(null);
            }}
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
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
            <h3 className="font-bold text-green-800">Cliente Seleccionado:</h3>
            <p className="text-green-700 font-medium text-lg">{selectedClient.name} ({selectedClient.code})</p>
            <p className="text-sm text-green-700">{selectedClient.address}</p>
            <p className="text-sm text-green-600 mt-1">Ejec: {selectedClient.executive} | Sup: {selectedClient.supervisor}</p>
          </div>
        )}
      </div>

      {selectedClient && (
        <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Motivo</label>
            <select
              className="w-full p-2 border rounded-md"
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
            >
              <option value="">Seleccione un motivo</option>
              {INCIDENT_REASONS.map(r => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>

          {form.reason === IncidentType.NO_EN_ENVASE && (
            <div className="grid grid-cols-2 gap-4 bg-gray-50 p-4 rounded-md">
              <div>
                <label className="block text-sm font-medium text-gray-700">Tipo de Envase</label>
                <select 
                  className="w-full p-2 border rounded-md mt-1"
                  value={form.missingType}
                  onChange={(e: any) => setForm({...form, missingType: e.target.value})}
                >
                  <option value="Vidrio 12oz">Vidrio 12oz</option>
                  <option value="Medio Litro">Medio Litro</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Cantidad Faltante</label>
                <input 
                  type="number" 
                  className="w-full p-2 border rounded-md mt-1"
                  value={form.missingQty}
                  onChange={(e) => setForm({...form, missingQty: parseInt(e.target.value) || 0})}
                />
              </div>
            </div>
          )}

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
            <label className="block text-sm font-medium text-gray-700 mb-1">Adjuntar Evidencia</label>
            <div className="flex items-center space-x-4">
              <label className="flex items-center justify-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 cursor-pointer">
                <Camera className="mr-2" size={18} />
                Cámara / Galería
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
              </label>
              {form.attachment && <span className="text-green-600 text-sm font-medium">Imagen adjuntada</span>}
            </div>
             {form.attachment && (
                <img src={form.attachment} alt="Preview" className="mt-2 h-20 w-auto rounded border" />
             )}
          </div>

          <div className="pt-4 flex gap-4 sticky bottom-4">
             <button
              onClick={() => handleSave(false)}
              className="flex-1 flex items-center justify-center px-4 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 shadow-md"
            >
              <Save className="mr-2" size={20} />
              Guardar
            </button>
            <button
              onClick={() => handleSave(true)}
              className="flex-1 flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-md"
            >
              <Share2 className="mr-2" size={20} />
              Guardar y WhatsApp
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
import React, { useState, useEffect } from 'react';
import { StorageService } from '../services/storageService';
import { Client, ClientModRequest, User } from '../types';
import { Search, MapPin, Share2, Save, Loader } from 'lucide-react';

interface Props {
  user: User;
}

export const ModRequestForm: React.FC<Props> = ({ user }) => {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [loadingGPS, setLoadingGPS] = useState(false);
  
  const [form, setForm] = useState<{
    reqName: string;
    reqAddress: string;
    note: string;
    lat: number | null;
    lng: number | null;
  }>({
    reqName: '',
    reqAddress: '',
    note: '',
    lat: null,
    lng: null
  });

  useEffect(() => {
    setClients(StorageService.getClients());
  }, []);

  const getGPS = () => {
    if (!navigator.geolocation) {
      alert("GPS no soportado en este navegador.");
      return;
    }
    setLoadingGPS(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm({ ...form, lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLoadingGPS(false);
      },
      (err) => {
        console.error(err);
        alert("Error obteniendo ubicación. Asegúrese de dar permisos.");
        setLoadingGPS(false);
      }
    );
  };

  const handleSave = (share: boolean) => {
    if (!selectedClient) return;

    const req: ClientModRequest = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      userId: user.username,
      clientCode: selectedClient.code,
      currentName: selectedClient.name,
      requestedName: form.reqName || undefined,
      requestedAddress: form.reqAddress || undefined,
      note: form.note,
      gpsCoordinates: (form.lat && form.lng) ? { lat: form.lat, lng: form.lng } : undefined
    };

    StorageService.addMod(req);

    if (share) {
      let text = `*Solicitud Modificación Cliente*\nActual: ${selectedClient.name} (${selectedClient.code})`;
      if (form.reqName) text += `\nNuevo Nombre: ${form.reqName}`;
      if (form.reqAddress) text += `\nNueva Dir: ${form.reqAddress}`;
      if (form.lat) text += `\nGPS: ${form.lat}, ${form.lng}`;
      text += `\nNota: ${form.note}`;
      window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
    } else {
      alert('Solicitud guardada.');
    }

    setSelectedClient(null);
    setSearch('');
    setForm({ reqName: '', reqAddress: '', note: '', lat: null, lng: null });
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
      <h1 className="text-2xl font-bold text-gray-800">Solicitud Modificar Cliente</h1>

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
                </div>
              </div>
            ))}
             {filteredClients.length === 0 && (
               <div className="p-4 text-gray-300">No encontrado</div>
            )}
          </div>
        )}

        {selectedClient && (
          <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-md">
             <h3 className="font-bold text-orange-800">Cliente Seleccionado:</h3>
            <p className="text-orange-700 font-medium text-lg">{selectedClient.name} ({selectedClient.code})</p>
            <p className="text-sm text-orange-600 mt-1">{selectedClient.address}</p>
          </div>
        )}
      </div>

      {selectedClient && (
        <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
            
          <button 
            onClick={getGPS}
            disabled={loadingGPS}
            className={`w-full flex items-center justify-center px-4 py-3 border rounded-md ${form.lat ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-700 border-gray-200'}`}
          >
            {loadingGPS ? <Loader className="animate-spin mr-2" /> : <MapPin className="mr-2" />}
            {form.lat ? `Ubicación Cargada: ${form.lat.toFixed(4)}, ${form.lng.toFixed(4)}` : 'Cargar Ubicación GPS'}
          </button>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nuevo Nombre (Opcional)</label>
            <input
              type="text"
              className="w-full p-2 border rounded-md"
              value={form.reqName}
              onChange={(e) => setForm({...form, reqName: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nueva Dirección (Opcional)</label>
            <input
              type="text"
              className="w-full p-2 border rounded-md"
              value={form.reqAddress}
              onChange={(e) => setForm({...form, reqAddress: e.target.value})}
            />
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
import React, { useState, useEffect } from 'react';
import { Client } from '../types';
import { StorageService } from '../services/storageService';
import { Upload, Trash2, Plus, Search, FileDown } from 'lucide-react';

declare const XLSX: any;

export const Clients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newClient, setNewClient] = useState<Partial<Client>>({});

  useEffect(() => {
    setClients(StorageService.getClients());
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (evt) => {
      const bstr = evt.target?.result;
      const wb = XLSX.read(bstr, { type: 'binary' });
      const wsname = wb.SheetNames[0];
      const ws = wb.Sheets[wsname];
      // Expected headers: Codigo, Cliente, Direccion, Ejecutivo, Supervisor
      const data = XLSX.utils.sheet_to_json(ws);
      
      const importedClients: Client[] = data.map((row: any) => ({
        id: (row.Codigo || row.Code || Math.random().toString(36).substr(2, 9)).toString(),
        code: (row.Codigo || row.Code || '').toString(),
        name: (row.Cliente || row.Nombre || row.Name || '').toString(),
        address: (row.Direccion || row.Address || '').toString(),
        executive: (row.Ejecutivo || row.Executive || '').toString(),
        supervisor: (row.Supervisor || '').toString()
      }));

      StorageService.saveClients([...clients, ...importedClients]);
      setClients([...clients, ...importedClients]);
      alert(`Se importaron ${importedClients.length} clientes.`);
    };
    reader.readAsBinaryString(file);
  };

  const handleAddClient = () => {
    if (!newClient.name || !newClient.code) {
      alert('Código y Nombre son obligatorios');
      return;
    }
    const client: Client = {
      id: newClient.code!,
      code: newClient.code!,
      name: newClient.name!,
      address: newClient.address || '',
      executive: newClient.executive || '',
      supervisor: newClient.supervisor || ''
    };
    StorageService.addClient(client);
    setClients([...clients, client]);
    setNewClient({});
    setIsModalOpen(false);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('¿Seguro que desea eliminar este cliente?')) {
      StorageService.deleteClient(id);
      setClients(clients.filter(c => c.id !== id));
    }
  };

  const downloadTemplate = () => {
    const ws = XLSX.utils.json_to_sheet([{
      Codigo: "C001",
      Cliente: "Nombre del Cliente",
      Direccion: "Dirección 123",
      Ejecutivo: "Juan Perez",
      Supervisor: "Maria Lopez"
    }]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Plantilla");
    XLSX.writeFile(wb, "Plantilla_Carga_Clientes.xlsx");
  };

  const filteredClients = clients.filter(c => 
    Object.values(c).some(val => 
      val.toString().toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-800">Base de Datos de Clientes</h1>
        <div className="flex gap-2">
          <button onClick={downloadTemplate} className="flex items-center px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
            <FileDown size={18} className="mr-2" />
            Plantilla
          </button>
          <label className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 cursor-pointer">
            <Upload size={18} className="mr-2" />
            Importar Excel
            <input type="file" accept=".xlsx, .xls" onChange={handleFileUpload} className="hidden" />
          </label>
          <button onClick={() => setIsModalOpen(true)} className="flex items-center px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">
            <Plus size={18} className="mr-2" />
            Nuevo
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-3 text-gray-400" size={20} />
        <input 
          type="text" 
          placeholder="Buscar por código, nombre, dirección..." 
          className="w-full pl-10 pr-4 py-3 rounded-lg border focus:ring-2 focus:ring-accent focus:border-transparent bg-slate-800 text-white placeholder-gray-400 shadow-sm"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="bg-primary rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-secondary text-white">
              <tr>
                <th className="px-6 py-3 text-sm font-semibold">Código</th>
                <th className="px-6 py-3 text-sm font-semibold">Cliente</th>
                <th className="px-6 py-3 text-sm font-semibold">Dirección</th>
                <th className="px-6 py-3 text-sm font-semibold">Ejecutivo</th>
                <th className="px-6 py-3 text-sm font-semibold">Supervisor</th>
                <th className="px-6 py-3 text-sm font-semibold text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {filteredClients.map(client => (
                <tr key={client.id} className="hover:bg-slate-800 transition-colors">
                  <td className="px-6 py-4 text-white font-medium">{client.code}</td>
                  <td className="px-6 py-4 text-white">{client.name}</td>
                  <td className="px-6 py-4 text-gray-200">{client.address}</td>
                  <td className="px-6 py-4 text-gray-300">{client.executive}</td>
                  <td className="px-6 py-4 text-gray-300">{client.supervisor}</td>
                  <td className="px-6 py-4 text-right">
                    <button onClick={() => handleDelete(client.id)} className="text-red-400 hover:text-red-300">
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredClients.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-gray-400">
                    No se encontraron clientes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">Agregar Cliente</h2>
            <div className="space-y-3">
              <input 
                placeholder="Código" 
                className="w-full border p-2 rounded" 
                onChange={e => setNewClient({...newClient, code: e.target.value})} 
              />
              <input 
                placeholder="Nombre Cliente" 
                className="w-full border p-2 rounded" 
                onChange={e => setNewClient({...newClient, name: e.target.value})} 
              />
              <input 
                placeholder="Dirección" 
                className="w-full border p-2 rounded" 
                onChange={e => setNewClient({...newClient, address: e.target.value})} 
              />
              <input 
                placeholder="Ejecutivo" 
                className="w-full border p-2 rounded" 
                onChange={e => setNewClient({...newClient, executive: e.target.value})} 
              />
              <input 
                placeholder="Supervisor" 
                className="w-full border p-2 rounded" 
                onChange={e => setNewClient({...newClient, supervisor: e.target.value})} 
              />
            </div>
            <div className="mt-6 flex justify-end gap-2">
              <button onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded">Cancelar</button>
              <button onClick={handleAddClient} className="px-4 py-2 bg-accent text-white rounded hover:bg-blue-600">Guardar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
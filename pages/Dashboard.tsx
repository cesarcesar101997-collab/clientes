import React, { useState, useEffect, useMemo } from 'react';
import { StorageService } from '../services/storageService';
import { Client, IncidentReport, IncidentType } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { FileText, Download, Share2 } from 'lucide-react';

declare const jsPDF: any;

export const Dashboard: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [incidents, setIncidents] = useState<IncidentReport[]>([]);
  const [activeTab, setActiveTab] = useState<'history' | 'packaging' | 'stats'>('stats');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Packaging filters
  const [packFilter, setPackFilter] = useState({ start: '', end: '', client: '' });

  useEffect(() => {
    setClients(StorageService.getClients());
    setIncidents(StorageService.getIncidents());
  }, []);

  // --- Statistics Logic ---
  const statsData = useMemo(() => {
    // Top 10 Clients with rejections
    const clientCounts: {[key: string]: number} = {};
    incidents.forEach(inc => {
      clientCounts[inc.clientName] = (clientCounts[inc.clientName] || 0) + 1;
    });
    const sortedClients = Object.entries(clientCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([name, count]) => ({ name, count }));

    return { sortedClients };
  }, [incidents]);

  // --- Packaging Report Logic ---
  const packagingData = useMemo(() => {
    return incidents.filter(inc => {
      if (inc.reason !== IncidentType.NO_EN_ENVASE) return false;
      if (packFilter.start && new Date(inc.date) < new Date(packFilter.start)) return false;
      if (packFilter.end && new Date(inc.date) > new Date(packFilter.end)) return false;
      if (packFilter.client && !inc.clientName.toLowerCase().includes(packFilter.client.toLowerCase())) return false;
      return true;
    }).map(inc => {
      const client = clients.find(c => c.code === inc.clientCode);
      return {
        ...inc,
        executive: client?.executive || 'N/A',
        supervisor: client?.supervisor || 'N/A'
      };
    });
  }, [incidents, clients, packFilter]);

  const totalPackaging = packagingData.reduce((acc, curr) => acc + (curr.missingQuantity || 0), 0);

  const exportPackagingPDF = () => {
    const doc = new jsPDF();
    doc.text("Informe de Envase", 14, 15);
    doc.autoTable({
      head: [['Cod', 'Cliente', 'Ejecutivo', 'Superv.', 'Tipo', 'Cant']],
      body: packagingData.map(d => [d.clientCode, d.clientName, d.executive, d.supervisor, d.missingContainerType, d.missingQuantity]),
    });
    doc.save("informe_envase.pdf");
  };

  const sharePackagingSummary = () => {
    const text = `*Resumen Envase*\nTotal Faltante: ${totalPackaging}\nPeriodo: ${packFilter.start || 'Inicio'} a ${packFilter.end || 'Fin'}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  // --- History Logic ---
  const historyData = useMemo(() => {
    return incidents.filter(i => 
      i.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      i.clientCode.includes(searchTerm)
    );
  }, [incidents, searchTerm]);

  return (
    <div className="space-y-6">
      <div className="flex space-x-2 border-b overflow-x-auto">
        <button onClick={() => setActiveTab('stats')} className={`px-4 py-2 ${activeTab === 'stats' ? 'border-b-2 border-accent font-bold' : ''}`}>Estadísticas</button>
        <button onClick={() => setActiveTab('packaging')} className={`px-4 py-2 ${activeTab === 'packaging' ? 'border-b-2 border-accent font-bold' : ''}`}>Informe Envase</button>
        <button onClick={() => setActiveTab('history')} className={`px-4 py-2 ${activeTab === 'history' ? 'border-b-2 border-accent font-bold' : ''}`}>Historial Clientes</button>
      </div>

      {activeTab === 'stats' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-bold mb-4">Top 10 Clientes con Rechazos</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statsData.sortedClients} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" />
                  <YAxis dataKey="name" type="category" width={100} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#3b82f6" name="Rechazos" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* Placeholder for weekly/monthly stats - simplified for now */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-bold mb-4">Resumen General</h3>
            <div className="grid grid-cols-2 gap-4">
               <div className="bg-blue-50 p-4 rounded text-center">
                 <div className="text-2xl font-bold text-blue-700">{incidents.length}</div>
                 <div className="text-sm text-gray-600">Total Rechazos</div>
               </div>
               <div className="bg-red-50 p-4 rounded text-center">
                 <div className="text-2xl font-bold text-red-700">{clients.length}</div>
                 <div className="text-sm text-gray-600">Total Clientes</div>
               </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'packaging' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4 bg-white p-4 rounded shadow">
             <input type="date" className="border p-2 rounded" onChange={e => setPackFilter({...packFilter, start: e.target.value})} />
             <input type="date" className="border p-2 rounded" onChange={e => setPackFilter({...packFilter, end: e.target.value})} />
             <input type="text" placeholder="Buscar Cliente..." className="border p-2 rounded" onChange={e => setPackFilter({...packFilter, client: e.target.value})} />
             <div className="flex-1"></div>
             <button onClick={exportPackagingPDF} className="flex items-center px-3 py-2 bg-red-600 text-white rounded"><Download size={16} className="mr-2"/> PDF</button>
             <button onClick={sharePackagingSummary} className="flex items-center px-3 py-2 bg-green-600 text-white rounded"><Share2 size={16} className="mr-2"/> WhatsApp</button>
          </div>
          <div className="bg-white rounded shadow p-4">
             <div className="font-bold text-lg mb-2">Total Envases Faltantes: {totalPackaging}</div>
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left text-gray-500">
                  <thead className="text-xs text-gray-700 uppercase bg-gray-50">
                    <tr>
                      <th className="px-4 py-3">Fecha</th>
                      <th className="px-4 py-3">Código</th>
                      <th className="px-4 py-3">Cliente</th>
                      <th className="px-4 py-3">Tipo</th>
                      <th className="px-4 py-3">Cantidad</th>
                    </tr>
                  </thead>
                  <tbody>
                    {packagingData.map(d => (
                      <tr key={d.id} className="bg-white border-b hover:bg-gray-50">
                        <td className="px-4 py-2">{new Date(d.date).toLocaleDateString()}</td>
                        <td className="px-4 py-2">{d.clientCode}</td>
                        <td className="px-4 py-2">{d.clientName}</td>
                        <td className="px-4 py-2">{d.missingContainerType}</td>
                        <td className="px-4 py-2 font-bold">{d.missingQuantity}</td>
                      </tr>
                    ))}
                  </tbody>
               </table>
             </div>
          </div>
        </div>
      )}

      {activeTab === 'history' && (
         <div className="space-y-4">
           <div className="bg-white p-4 rounded shadow">
             <input 
              type="text" 
              placeholder="Buscar historial por cliente..." 
              className="w-full border p-2 rounded"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
             />
           </div>
           <div className="bg-white rounded shadow overflow-hidden">
             <table className="w-full text-sm text-left">
               <thead className="bg-gray-50 text-xs uppercase">
                 <tr>
                   <th className="px-4 py-3">Fecha</th>
                   <th className="px-4 py-3">Cliente</th>
                   <th className="px-4 py-3">Incidencia</th>
                   <th className="px-4 py-3">Nota</th>
                   <th className="px-4 py-3">Usuario</th>
                 </tr>
               </thead>
               <tbody className="divide-y">
                 {historyData.map(h => (
                   <tr key={h.id} className="hover:bg-gray-50">
                     <td className="px-4 py-2">{new Date(h.date).toLocaleDateString()}</td>
                     <td className="px-4 py-2">{h.clientName}</td>
                     <td className="px-4 py-2">
                       <span className="px-2 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800">
                         {h.reason}
                       </span>
                     </td>
                     <td className="px-4 py-2 text-gray-500">{h.note}</td>
                     <td className="px-4 py-2">{h.userId}</td>
                   </tr>
                 ))}
               </tbody>
             </table>
           </div>
         </div>
      )}
    </div>
  );
};

// components/ListaClientes.tsx
import { useEffect, useState } from 'react';
import { obtenerClientes } from '../services/clientesService';

function ListaClientes() {
  const [clientes, setClientes] = useState([]);

  useEffect(() => {
    obtenerClientes()
      .then(setClientes)
      .catch(console.error);
  }, []);

  return (
    <div>
      <h2>Lista de Clientes</h2>
      <ul>
        {clientes.map(cliente => (
          <li key={cliente.id}>{cliente.nombre} - {cliente.email}</li>
        ))}
      </ul>
    </div>
  );
}

export default ListaClientes;
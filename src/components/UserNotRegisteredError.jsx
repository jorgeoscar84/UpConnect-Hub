import React from 'react';

export default function UserNotRegisteredError() {
  return (
    <div className="flex items-center justify-center h-screen w-full bg-slate-50">
      <div className="text-center space-y-4 max-w-md p-6 bg-white rounded-lg shadow-sm border border-slate-100">
        <h1 className="text-2xl font-bold text-slate-800">Acceso Denegado</h1>
        <p className="text-slate-600">Tu usuario no se encuentra registrado en el sistema o no tienes los permisos necesarios para acceder a esta plataforma.</p>
        <button 
          onClick={() => window.location.reload()}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Volver a intentar
        </button>
      </div>
    </div>
  );
}
import React from 'react';
import { Package, Users, QrCode, FileText, Clock, Truck } from 'lucide-react';

export const EmptyState = ({ type, onAction, actionText, darkMode }) => {
  const emptyStates = {
    items: {
      icon: Package,
      title: 'No Items Yet',
      description: 'Start by adding your first machine, employee, tool, or tipper to the system.',
      color: 'text-blue-500'
    },
    users: {
      icon: Users,
      title: 'No Users Found',
      description: 'Create user accounts to manage access and permissions.',
      color: 'text-green-500'
    },
    scans: {
      icon: QrCode,
      title: 'No Scans Yet',
      description: 'Scan QR codes to track items and log activities.',
      color: 'text-purple-500'
    },
    workHours: {
      icon: Clock,
      title: 'No Work Hours Logged',
      description: 'Start logging work hours for machines and employees.',
      color: 'text-orange-500'
    },
    tipperLoads: {
      icon: Truck,
      title: 'No Tipper Loads',
      description: 'Begin tracking tipper loads for better fleet management.',
      color: 'text-indigo-500'
    },
    reports: {
      icon: FileText,
      title: 'No Reports Available',
      description: 'Reports will appear here once you have data to analyze.',
      color: 'text-pink-500'
    }
  };

  const state = emptyStates[type] || emptyStates.items;
  const Icon = state.icon;

  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
      <div className={`p-6 rounded-full ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} mb-4`}>
        <Icon className={`w-16 h-16 ${state.color}`} />
      </div>
      <h3 className={`text-xl font-semibold mb-2 ${darkMode ? 'text-white' : 'text-gray-900'}`}>
        {state.title}
      </h3>
      <p className="text-center max-w-md mb-6">{state.description}</p>
      {onAction && actionText && (
        <button
          onClick={onAction}
          className="px-6 py-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:shadow-lg transition-all"
        >
          {actionText}
        </button>
      )}
    </div>
  );
};

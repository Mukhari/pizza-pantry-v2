'use client';

import { useState, useEffect } from 'react';

interface DatabaseStatus {
  status: 'healthy' | 'unhealthy' | 'loading';
  database: string;
  models?: {
    items: number;
    audits: number;
  };
  error?: string;
  timestamp?: string;
}

export function DatabaseStatusIndicator() {
  const [status, setStatus] = useState<DatabaseStatus>({ 
    status: 'loading', 
    database: 'checking' 
  });

  useEffect(() => {
    checkDatabaseStatus();
  }, []);

  const checkDatabaseStatus = async () => {
    try {
      const response = await fetch('/api/health');
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      setStatus({
        status: 'unhealthy',
        database: 'connection_failed',
        error: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  };

  const getStatusColor = () => {
    switch (status.status) {
      case 'healthy': return 'text-green-600';
      case 'unhealthy': return 'text-red-600';
      default: return 'text-yellow-600';
    }
  };

  const getStatusIcon = () => {
    switch (status.status) {
      case 'healthy': return '✅';
      case 'unhealthy': return '❌';
      default: return '⏳';
    }
  };

  return (
    <div className="flex items-center gap-2 text-sm">
      <span>{getStatusIcon()}</span>
      <span className={getStatusColor()}>
        DB: {status.database}
      </span>
      {status.models && (
        <span className="text-gray-500">
          ({status.models.items} items, {status.models.audits} logs)
        </span>
      )}
      {status.error && (
        <span className="text-red-500 text-xs" title={status.error}>
          Error
        </span>
      )}
    </div>
  );
}
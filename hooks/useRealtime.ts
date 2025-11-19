import { useState, useEffect } from 'react';

export const useRealtime = () => {
  const [lastEvent, setLastEvent] = useState<any>(null);
  
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly generate an event
      if (Math.random() > 0.7) {
        const events = [
          { type: 'log', msg: 'New connection from 192.168.1.4' },
          { type: 'record', msg: 'Record updated in "users"' },
          { type: 'system', msg: 'Backup completed' },
          { type: 'file', msg: 'New image uploaded to gallery' }
        ];
        const evt = events[Math.floor(Math.random() * events.length)];
        setLastEvent({ ...evt, id: Date.now() });
      }
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return lastEvent;
};

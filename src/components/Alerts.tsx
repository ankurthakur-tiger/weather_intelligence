import React, { useState } from 'react';
import { WeatherAlert } from '../types';

interface AlertsProps {
  alerts: WeatherAlert[];
}

export default function Alerts({ alerts }: AlertsProps) {
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const handleDismiss = (id: string) => {
    setDismissedAlerts((prev) => [...prev, id]);
  };

  const getAlertStyles = (severity: string) => {
    switch (severity) {
      case 'high':
        return {
          container: 'bg-rose-50/70 border-rose-600',
          badgeText: 'text-rose-600',
          messageText: 'text-rose-800',
          btnText: 'text-rose-600'
        };
      case 'medium':
        return {
          container: 'bg-amber-50/70 border-amber-600',
          badgeText: 'text-amber-600',
          messageText: 'text-amber-800',
          btnText: 'text-amber-600'
        };
      case 'low':
      default:
        return {
          container: 'bg-blue-50/70 border-blue-600',
          badgeText: 'text-blue-600',
          messageText: 'text-blue-800',
          btnText: 'text-blue-600'
        };
    }
  };

  const visibleAlerts = alerts.filter((alert) => !dismissedAlerts.includes(alert.id));

  if (visibleAlerts.length === 0) return null;

  return (
    <div id="alerts-container" className="space-y-3">
      {visibleAlerts.map((alert) => {
        const styles = getAlertStyles(alert.severity);

        return (
          <div
            key={alert.id}
            id={`weather-alert-${alert.id}`}
            className={`border-l-4 px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-r-xl transition-all duration-300 ${styles.container}`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <span className={`font-bold uppercase text-[10px] tracking-widest font-mono whitespace-nowrap ${styles.badgeText}`}>
                {alert.title}
              </span>
              <p className={`text-[11px] leading-relaxed font-sans ${styles.messageText}`}>
                {alert.message}
              </p>
            </div>
            
            <button
              onClick={() => handleDismiss(alert.id)}
              className={`text-[10px] font-bold uppercase tracking-widest hover:underline cursor-pointer text-right whitespace-nowrap font-mono self-end sm:self-auto ${styles.btnText}`}
            >
              Dismiss
            </button>
          </div>
        );
      })}
    </div>
  );
}

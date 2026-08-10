import { useState, useEffect, useCallback } from 'react';
import { InterviewSchedule } from '../types';

export interface UpcomingAlert {
  interview: InterviewSchedule;
  minutesRemaining: number;
}

export function useInterviewNotifications(interviews: InterviewSchedule[]) {
  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      return Notification.permission;
    }
    return 'unsupported';
  });

  const [notifiedKeys, setNotifiedKeys] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem('marcus_notified_interviews');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [upcoming30MinAlerts, setUpcoming30MinAlerts] = useState<UpcomingAlert[]>([]);

  // Request browser notification permission
  const requestPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setPermission('unsupported');
      return 'unsupported';
    }
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      return result;
    } catch (err) {
      console.error('Error requesting notification permission:', err);
      return 'denied';
    }
  }, []);

  // Fire a sample test notification
  const sendTestNotification = useCallback(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      alert('Browser notifications are not supported in this browser.');
      return;
    }

    if (Notification.permission === 'granted') {
      new Notification('🔔 Interview Alert System Active', {
        body: 'Pippins Career Suite will notify you 30 minutes before all scheduled interviews!',
        tag: 'test-notification',
      });
    } else {
      requestPermission().then((res) => {
        if (res === 'granted') {
          new Notification('🔔 Interview Alert System Active', {
            body: 'Pippins Career Suite will notify you 30 minutes before all scheduled interviews!',
            tag: 'test-notification',
          });
        } else {
          alert('Notification permission was not granted.');
        }
      });
    }
  }, [requestPermission]);

  // Main timer loop checking interviews
  useEffect(() => {
    const checkInterviews = () => {
      const now = new Date();
      const currentAlerts: UpcomingAlert[] = [];
      const updatedKeys = { ...notifiedKeys };
      let keysChanged = false;

      interviews.forEach((interview) => {
        if (!interview.date || !interview.time) return;

        // Parse date (YYYY-MM-DD) and time (HH:mm)
        const [year, month, day] = interview.date.split('-').map(Number);
        const [hours, minutes] = interview.time.split(':').map(Number);

        if (!year || !month || !day || isNaN(hours) || isNaN(minutes)) return;

        const startTime = new Date(year, month - 1, day, hours, minutes, 0);
        const diffMs = startTime.getTime() - now.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));

        // Check if starting within 30 minutes (and hasn't already passed)
        if (diffMs > 0 && diffMins <= 30) {
          currentAlerts.push({
            interview,
            minutesRemaining: diffMins,
          });

          // Unique key for this specific interview slot
          const key = `${interview.id}_${interview.date}_${interview.time}`;

          if (!updatedKeys[key]) {
            updatedKeys[key] = true;
            keysChanged = true;

            // Trigger browser notification if permitted
            if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
              const notif = new Notification(`⏰ Interview in ${diffMins}m: ${interview.company}`, {
                body: `${interview.type} - "${interview.title}" at ${interview.time}.\n${
                  interview.meetingLink ? 'Click to open meeting link.' : ''
                }`,
                tag: `interview-reminder-${interview.id}`,
                requireInteraction: true,
              });

              if (interview.meetingLink) {
                notif.onclick = () => {
                  window.open(interview.meetingLink, '_blank');
                };
              }
            }
          }
        }
      });

      setUpcoming30MinAlerts(currentAlerts);

      if (keysChanged) {
        setNotifiedKeys(updatedKeys);
        try {
          localStorage.setItem('marcus_notified_interviews', JSON.stringify(updatedKeys));
        } catch (e) {
          console.error('Failed to save notified keys to localStorage:', e);
        }
      }
    };

    checkInterviews();
    const interval = setInterval(checkInterviews, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, [interviews, notifiedKeys]);

  return {
    permission,
    requestPermission,
    sendTestNotification,
    upcoming30MinAlerts,
  };
}

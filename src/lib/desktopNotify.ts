/** Desktop reminder notification: native Electron notification with a web fallback. */
export function showDesktopNotification(title: string, body: string): void {
  try {
    const api = (window as any).electronAPI;
    if (api?.showNotification) {
      void api.showNotification({ title, body });
      return;
    }
    if ('Notification' in window) {
      if (Notification.permission === 'granted') {
        new Notification(title, { body });
      } else if (Notification.permission !== 'denied') {
        void Notification.requestPermission().then((permission) => {
          if (permission === 'granted') new Notification(title, { body });
        });
      }
    }
  } catch {
    /* ignore */
  }
}

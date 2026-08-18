import React, { useEffect } from 'react';
import { styles } from '../styles/styles.js';

export const Notification = ({ message, visible, onClose }) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [visible, onClose]);

  if (!visible) return null;

  return (
    <div style={styles.notification}>
      ✓ {message}
    </div>
  );
};
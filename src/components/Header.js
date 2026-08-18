import React from 'react';
import { styles } from '../styles/styles.js';

export const Header = () => {
  return (
    <header style={styles.header}>
      <div style={styles.headerContent}>
        <div style={styles.logo}>
          <div style={styles.logoBox}>N</div>
          <span style={styles.logoText}>NOMAD<span style={styles.logoBlue}>ByYou</span></span>
        </div>
        <nav style={styles.nav}>
          {['Création', 'Catalogue', 'Inspiration', 'Support'].map(item => (
            <a key={item} href="#" style={styles.navLink}>{item}</a>
          ))}
        </nav>
        <button style={styles.cartBtn}>🛒 Panier</button>
      </div>
    </header>
  );
};
import React from 'react';
import './Preloader.css';
import { assets } from '../../assets/assets';

const Preloader = () => {
  return (
    <div className="preloader">
      <div className="loader-content">
        <img src={assets.gemini_icon} alt="Jarvis" className="loader-logo" />
        <div className="loader-bar">
          <div className="loader-progress"></div>
        </div>
      </div>
    </div>
  );
};

export default Preloader;

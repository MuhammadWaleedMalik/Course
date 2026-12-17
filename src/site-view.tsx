'use client';
import React from 'react';
import App from './App';
import './index.css';
import { websiteInfo } from './data/website/info';
import { Provider } from 'react-redux';
import store from './store';
export default function SiteView() {
  return <div id="root"><React.StrictMode>
      
    <Provider store={store}>
      <App />
    </Provider>    
  </React.StrictMode></div>;
}

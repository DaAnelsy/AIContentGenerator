import React from 'react';
import Header from './components/Header';
import ContentGenerator from './components/ContentGenerator';
import './App.css';

function App() {
  return (
    <div className="App">
      <div className="container">
        <Header />
        <ContentGenerator />
      </div>
    </div>
  );
}

export default App;
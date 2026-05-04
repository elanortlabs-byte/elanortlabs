import React, { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import IntroAnimation from './components/IntroAnimation';
import { doc, getDocFromServer } from 'firebase/firestore';
import { db } from './services/firebase';

// Page Imports
import Home from './pages/Home';
import Architectures from './pages/Architectures';
import Sectors from './pages/Sectors';
import Impact from './pages/Impact';
import Firm from './pages/Firm';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import Consultation from './pages/Consultation';

const App: React.FC = () => {
  const [showIntro, setShowIntro] = useState(true);

  useEffect(() => {
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (error) {
        if (error instanceof Error && (error.message.includes('the client is offline') || error.message.includes('permission-denied'))) {
          if (!error.message.includes('permission-denied')) {
             console.error("Please check your Firebase configuration or network connection.");
          }
        }
      }
    }
    testConnection();
  }, []);

  return (
    <>
      {showIntro ? (
        <IntroAnimation onComplete={() => setShowIntro(false)} />
      ) : (
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/architectures" element={<Architectures />} />
            <Route path="/sectors" element={<Sectors />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/firm" element={<Firm />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/consultation" element={<Consultation />} />
          </Routes>
        </Layout>
      )}
    </>
  );
};

export default App;

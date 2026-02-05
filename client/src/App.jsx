import React, { useState, useEffect } from 'react';

function App() {
  const [links, setLinks] = useState([]);
  const [config, setConfig] = useState({ name: '', email: '', phone: '', cvPath: '' });
  const [manualPath, setManualPath] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState('');

  useEffect(() => {
    fetch('http://localhost:3001/api/links')
      .then(res => res.json())
      .then(data => setLinks(data))
      .catch(err => console.error(err));
  }, []);

  const handleConfigChange = (e) => {
    setConfig({ ...config, [e.target.name]: e.target.value });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('cv', file);

    try {
      const res = await fetch('http://localhost:3001/api/upload', {
        method: 'POST',
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setConfig(prev => ({ ...prev, cvPath: data.path }));
        setStatus('CV Uploaded successfully');
      }
    } catch (err) {
      console.error(err);
      setStatus('CV Upload failed');
    }
  };

  const saveConfig = async () => {
    try {
      // If manual path is entered, use it, otherwise use the one from upload
      const finalCvPath = manualPath || config.cvPath;

      await fetch('http://localhost:3001/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...config, cvPath: finalCvPath })
      });
      setStatus('Configuration saved!');
    } catch (err) {
      setStatus('Error saving config');
    }
  };

  const runBulk = async () => {
    await saveConfig();
    fetch('http://localhost:3001/api/run/bulk', { method: 'POST' });
    setStatus('Bulk process started. Check opened browser tabs.');
  };

  const runNext = async () => {
    if (currentIndex >= links.length) {
      setStatus('All links processed!');
      return;
    }
    await saveConfig();
    const url = links[currentIndex];
    await fetch('http://localhost:3001/api/run/single', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url })
    });
    setStatus(`Opened: ${url}`);
    setCurrentIndex(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8 font-sans">
      <div className="max-w-4xl mx-auto space-y-8">

        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-600">
            NTI Job Fair Applier
          </h1>
          <p className="text-slate-400 text-lg">Automate your application process.</p>
        </div>

        {/* Configuration */}
        <div className="bg-slate-800/50 backdrop-blur-md p-6 rounded-2xl border border-slate-700 shadow-xl">
          <h2 className="text-2xl font-bold mb-4 text-blue-300">1. Your Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              name="name"
              placeholder="Full Name (e.g. Yusuf Hussien)"
              className="bg-slate-700 border border-slate-600 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={config.name}
              onChange={handleConfigChange}
            />
            <input
              name="phone"
              placeholder="Phone Number (e.g. 01277...)"
              className="bg-slate-700 border border-slate-600 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={config.phone}
              onChange={handleConfigChange}
            />
            <input
              name="email"
              placeholder="Email (e.g. yhussien01@...)"
              className="bg-slate-700 border border-slate-600 p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              value={config.email}
              onChange={handleConfigChange}
            />

            <div className="space-y-2">
              <label className="block text-sm text-slate-400">CV (Upload OR Paste Path)</label>
              <div className="flex gap-2">
                <input
                  type="file"
                  onChange={handleFileUpload}
                  className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-700 text-slate-300"
                />
              </div>
              <input
                placeholder="OR Absolute Path (C:\Users\...)"
                className="w-full bg-slate-700 border border-slate-600 p-2 rounded-lg text-sm text-slate-300"
                value={manualPath}
                onChange={(e) => setManualPath(e.target.value)}
              />
              {config.cvPath && <p className="text-xs text-green-400">Target Path: {config.cvPath}</p>}
            </div>
          </div>
          <button
            onClick={saveConfig}
            className="mt-4 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-lg transition"
          >
            Save Configuration
          </button>
        </div>

        {/* Dashboard */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Controls */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700">
              <h2 className="text-xl font-bold mb-4 text-purple-300">2. Actions</h2>
              <div className="space-y-3">
                <button
                  onClick={runNext}
                  className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 py-4 px-6 rounded-xl font-bold text-lg shadow-lg transform hover:scale-105 transition"
                >
                  Apply Next ({currentIndex + 1}/{links.length})
                </button>
                <button
                  onClick={runBulk}
                  className="w-full bg-slate-700 hover:bg-slate-600 py-3 rounded-lg font-medium text-slate-300"
                >
                  Open All (Bulk)
                </button>
              </div>
            </div>

            {status && (
              <div className="bg-slate-800 p-4 rounded-xl border border-slate-700 animate-pulse">
                <p className="text-center text-yellow-400 font-mono">{status}</p>
              </div>
            )}
          </div>

          {/* Link List */}
          <div className="lg:col-span-2 bg-slate-800 p-6 rounded-2xl border border-slate-700 h-96 overflow-y-auto custom-scrollbar">
            <h2 className="text-xl font-bold mb-4 text-pink-300">Job Links</h2>
            <div className="space-y-2">
              {links.map((link, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg flex items-center justify-between transition ${idx === currentIndex
                      ? 'bg-blue-900/50 border border-blue-500'
                      : idx < currentIndex
                        ? 'bg-slate-700/30 text-slate-500'
                        : 'bg-slate-700/50'
                    }`}
                >
                  <span className="font-mono text-sm truncate w-3/4">{link}</span>
                  {idx === currentIndex && <span className="text-xs bg-blue-500 px-2 py-1 rounded text-white">Next</span>}
                  {idx < currentIndex && <span className="text-xs text-green-400">Done</span>}
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default App;

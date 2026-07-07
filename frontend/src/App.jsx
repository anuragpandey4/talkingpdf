import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import ChatWindow from './components/ChatWindow';

function App() {
  const [activeDoc, setActiveDoc] = useState(null);

  const handleUploadSuccess = (fileName, chunksCount) => {
    setActiveDoc({
      name: fileName,
      chunks: chunksCount
    });
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden text-foreground selection:bg-primary/30">
      <Sidebar onUploadSuccess={handleUploadSuccess} activeDoc={activeDoc} />
      <ChatWindow activeDoc={activeDoc} />
    </div>
  );
}

export default App;
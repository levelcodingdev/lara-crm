import React from 'react';

interface ProtectedPageProps {
  children: React.ReactNode;
}

const ProtectedPage: React.FC<ProtectedPageProps> = ({ children }) => {
  return <>{children}</>;
};

export default ProtectedPage; 

import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="py-8 text-center border-b border-slate-700">
      <h1 className="text-4xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">
        West Virginia GovWatch
      </h1>
      <p className="mt-2 text-lg text-slate-400">
        AI-Powered Tip Sheets for Local Government Reporting
      </p>
    </header>
  );
};

export default Header;

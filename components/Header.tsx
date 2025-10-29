
import React from 'react';
import { Leaf } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-white dark:bg-gray-800 shadow-sm">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center h-16">
          <div className="flex items-center">
            <Leaf className="h-8 w-8 text-emerald-500" />
            <span className="ml-3 text-2xl font-bold text-gray-900 dark:text-white">
              Smart Diet Planner
            </span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
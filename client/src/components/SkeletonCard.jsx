// client/src/components/SkeletonCard.jsx
import React from 'react';

const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden animate-pulse">
      {/* Target Image Size */}
      <div className="w-full h-48 bg-gray-200"></div>
      
      <div className="p-4 space-y-4">
        {/* Category & Badge Row */}
        <div className="flex justify-between items-center">
          <div className="h-4 bg-gray-200 rounded w-1/4"></div>
          <div className="h-6 bg-gray-200 rounded-full w-16"></div>
        </div>
        
        {/* Title */}
        <div className="h-5 bg-gray-200 rounded w-3/4"></div>
        
        {/* Rating */}
        <div className="flex items-center gap-2">
          <div className="h-4 bg-gray-200 rounded w-24"></div>
          <div className="h-3 bg-gray-200 rounded w-12"></div>
        </div>
        
        {/* Price Row */}
        <div className="pt-2 flex justify-between items-center border-t border-gray-100">
          <div className="space-y-1">
            <div className="h-6 bg-gray-200 rounded w-20"></div>
            <div className="h-3 bg-gray-200 rounded w-12"></div>
          </div>
          <div className="h-10 bg-gray-200 rounded-full w-10"></div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonCard;

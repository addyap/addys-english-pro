import React, { useRef } from 'react';
import { useScrollProgress } from '@/hooks/useScrollProgress';

/** Reading progress bar at the top of a blog article, over a faint track. */
const ReadingProgress: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  useScrollProgress(ref);

  return (
    <div className="fixed top-0 left-0 right-0 h-1 bg-primary/20 z-50" aria-hidden="true">
      <div
        ref={ref}
        className="h-full bg-primary"
        style={{ width: '0%' }}
      />
    </div>
  );
};

export default ReadingProgress;

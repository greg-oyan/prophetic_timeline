import React from 'react';

export default function ProgressBar({ progress, color }) {
  return (
    <div className="scroll-progress" role="progressbar" aria-label="Reading progress" aria-valuenow={progress}
      style={{ width: `${progress}%`, background: color }} />
  );
}

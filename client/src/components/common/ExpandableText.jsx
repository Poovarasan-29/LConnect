import { useState } from 'react';

/**
 * Long posts and notes stay compact until the reader asks for the rest.
 */
export default function ExpandableText({ text = '', limit = 420, className = '' }) {
  const [expanded, setExpanded] = useState(false);
  const value = String(text || '');
  const isLong = value.length > limit;
  const shown = !isLong || expanded ? value : `${value.slice(0, limit).trimEnd()}…`;

  return (
    <div className={className}>
      <p className="whitespace-pre-line break-words select-text">{shown}</p>
      {isLong && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="mt-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
        >
          {expanded ? 'Show less' : 'Show more...'}
        </button>
      )}
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';

const URL_PATTERN = /((?:https?:\/\/|www\.)[^\s<]+)/gi;
const TRAILING_PUNCTUATION = /[),.!?;:]+$/;

const renderLinkedText = (value) => value.split(URL_PATTERN).map((part, index) => {
  if (!/^(?:https?:\/\/|www\.)/i.test(part)) return part;
  const trailing = part.match(TRAILING_PUNCTUATION)?.[0] || '';
  const url = trailing ? part.slice(0, -trailing.length) : part;
  return (
    <span key={`${url}-${index}`}>
      <a
        href={url.startsWith('www.') ? `https://${url}` : url}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-brand-600 underline decoration-brand-300 underline-offset-2 hover:text-brand-700"
      >
        {url}
      </a>
      {trailing}
    </span>
  );
});

/** Keeps long content compact by height and safely turns typed web addresses into links. */
export default function ExpandableText({ text = '', maxHeight = 360, className = '' }) {
  const [expanded, setExpanded] = useState(false);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const contentRef = useRef(null);
  const value = String(text || '');

  useEffect(() => {
    setExpanded(false);
  }, [value]);

  useEffect(() => {
    const element = contentRef.current;
    if (!element || expanded) return;
    setIsOverflowing(element.scrollHeight > maxHeight + 1);
  }, [value, maxHeight, expanded]);

  return (
    <div className={className}>
      <p
        ref={contentRef}
        className="whitespace-pre-line break-words select-text overflow-hidden"
        style={expanded ? undefined : { maxHeight: `${maxHeight}px` }}
      >
        {renderLinkedText(value)}
      </p>
      {(isOverflowing || expanded) && (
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

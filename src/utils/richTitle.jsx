import React from 'react';

// Titles of the portfolio JSON are plain text with two markers: a line break is "\n" and {braces} mark the accent word(s).
// "From curiosity\nto {creation.}" -> From curiosity<br />to <span>creation.</span>
export function renderTitle(title) {
  const lines = String(title || '').split('\n');
  return lines.map(function (line, lineIndex) {
    const parts = line.split(/(\{[^}]*\})/g).filter(Boolean).map(function (part, partIndex) {
      if (part.startsWith('{') && part.endsWith('}')) {
        return <span key={partIndex}>{part.slice(1, -1)}</span>;
      } else {
        return part;
      }
    });
    return <React.Fragment key={lineIndex}>{lineIndex > 0 && <br />}{parts}</React.Fragment>;
  });
}

// The same markers as renderTitle, but every word is its own masked box (.word > .word-inner) with its order in --w,
// so the hero can raise the words one after another. The accent word(s) carry the class "accent".
export function renderTitleWords(title) {
  let order = 0;
  const lines = String(title || '').split('\n');
  return lines.map(function (line, lineIndex) {
    const parts = line.split(/(\{[^}]*\})/g).filter(Boolean).map(function (part, partIndex) {
      const isAccent = part.startsWith('{') && part.endsWith('}');
      const words = (isAccent ? part.slice(1, -1) : part).split(/(\s+)/).filter(Boolean);
      return words.map(function (word, wordIndex) {
        if (/^\s+$/.test(word)) {
          return ' ';
        } else {
          order += 1;
          return <span className="word" key={`${partIndex}-${wordIndex}`}><span className={`word-inner ${isAccent ? 'accent' : ''}`.trim()} style={{ '--w': order }}>{word}</span></span>;
        }
      });
    });
    return <React.Fragment key={lineIndex}>{lineIndex > 0 && <br />}{parts}</React.Fragment>;
  });
}

// "Building practical\nsoftware" -> Building practical<br />software
export function renderLines(text) {
  return String(text || '').split('\n').map(function (line, index) {
    return <React.Fragment key={index}>{index > 0 && <br />}{line}</React.Fragment>;
  });
}

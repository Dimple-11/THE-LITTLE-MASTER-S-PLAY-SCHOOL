export function Classroom() {
  return (
    <div className="classroom">
      <svg viewBox="0 0 640 490" role="img" aria-label="Illustration of three children playing with colourful blocks and stacking rings in class">
        <defs>
          <path id="frame" d="M33 245C37 132 115 42 236 44C324 44 369 9 470 36C597 70 639 199 603 319C574 415 493 472 376 453C240 431 199 494 102 426C43 385 26 313 33 245Z" />
          <clipPath id="classroom-edge"><use href="#frame" /></clipPath>
        </defs>
        <use href="#frame" fill="#ffd557" transform="translate(7 11)" />
        <use href="#frame" stroke="white" strokeWidth="15" fill="white" />
        <image href="/Learning_thorugh_play.png" x="18" y="25" width="605" height="440" preserveAspectRatio="xMidYMid slice" clipPath="url(#classroom-edge)" />
        <g transform="translate(74 68) scale(.91) rotate(-12)">
          {Array.from({length: 12}, (_, i) => (
            <path key={i} d="M0 -55V-68" transform={`rotate(${i * 30})`} stroke="#ffb11b" strokeWidth="7" strokeLinecap="round" />
          ))}
          <circle r="46" fill="#ffcf33" />
          <g fill="#242e53">
            <ellipse cx="-16" cy="-4" rx="3.3" ry="6" />
            <ellipse cx="16" cy="-4" rx="3.3" ry="6" />
          </g>
          <path d="M-10 10Q0 24 10 10" stroke="#242e53" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g fill="#ff9170"><ellipse cx="-26" cy="7" rx="7" ry="4.5" /><ellipse cx="26" cy="7" rx="7" ry="4.5" /></g>
        </g>
        <g transform="translate(555 411) rotate(12)">
          {Array.from({length: 6}, (_, i) => (
            <ellipse key={i} cy="-25" rx="16" ry="24" fill="#ff8394" transform={`rotate(${i * 60})`} />
          ))}
          <circle r="19" fill="#ffda44" stroke="#fff9e8" strokeWidth="4" />
        </g>
        <path d="M580 64l13 -22m4 36l26 -9m-20 29l22 6" stroke="#3268cb" strokeWidth="7" strokeLinecap="round" />
      </svg>
    </div>
  );
}

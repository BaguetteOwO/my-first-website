// Runs before anything else (first thing in <head>), so it must stay tiny and never wait on CSS.
const root = document.documentElement;
root.classList.add('js');

// Weak device or data-saver: switch off the costly effects (see .fx-low in style.css, tiers in gl.js, stack.js).
const nav = navigator;
if ((nav.hardwareConcurrency || 8) <= 4 || (nav.deviceMemory || 8) <= 2 || (nav.connection && nav.connection.saveData)) {
  root.classList.add('fx-low');
}

// Fonts are added from script so the Google Fonts stylesheet never blocks the first paint (font-display: swap).
const fonts = document.createElement('link');
fonts.rel = 'stylesheet';
fonts.href = 'https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Aref+Ruqaa:wght@400&family=Cormorant+Garamond:ital,wght@0,500;1,500&display=swap';
document.head.append(fonts);

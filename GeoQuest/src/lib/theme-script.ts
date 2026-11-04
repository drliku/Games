/** Inline script that applies the saved theme before first paint (avoids a flash). */
export const themeInitScript = `try{var t=JSON.parse(localStorage.getItem('geoquest:pref:theme')||'"dark"');document.documentElement.dataset.theme=t==='light'?'light':'dark'}catch(e){document.documentElement.dataset.theme='dark'}`;

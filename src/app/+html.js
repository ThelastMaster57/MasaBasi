import { ScrollViewStyleReset } from 'expo-router/html';

const TEMEL = '/MasaBasi';
const KAYIT = `if ('serviceWorker' in navigator && location.pathname.indexOf('${TEMEL}/') === 0) {
  window.addEventListener('load', function () {
    navigator.serviceWorker
      .register('${TEMEL}/sw.js', { scope: '${TEMEL}/' })
      .catch(function () {});
  });
}`;
const GOVDE_STILI = `html, body { background-color: #1C1917; }`;

export default function Kok({ children }) {
  return (
    <html lang="tr">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no, viewport-fit=cover"
        />
        <meta
          name="description"
          content="Kutu ve kart oyunu geceleri için skor tablosu, zar, yazı tura ve iddia çarkı."
        />
        <meta name="theme-color" content="#1C1917" />
        <meta name="color-scheme" content="dark" />
        <link rel="manifest" href={`${TEMEL}/manifest.json`} />
        <link rel="apple-touch-icon" href={`${TEMEL}/icons/icon-192.png`} />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-title" content="MasaBasi" />
        <meta name="mobile-web-app-capable" content="yes" />
        <ScrollViewStyleReset />
        <style dangerouslySetInnerHTML={{ __html: GOVDE_STILI }} />
      </head>
      <body>
        {children}
        <script dangerouslySetInnerHTML={{ __html: KAYIT }} />
      </body>
    </html>
  );
}
import './globals.css';

export const metadata = { title: 'Tally — your to-do lists', description: 'Simple to-do lists that follow you across devices.' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

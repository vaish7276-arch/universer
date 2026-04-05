import './globals.css';

export const metadata = {
  title: 'Universer — Ask Anything',
  description: 'Universer — your intelligent AI chat companion, crafted by Vaishnavi.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" style={{ height: '100%' }}>
      <body style={{ height: '100%', overflow: 'hidden' }}>{children}</body>
    </html>
  );
}

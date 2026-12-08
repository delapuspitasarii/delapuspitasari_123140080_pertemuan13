export const metadata = {
  title: "Ringkas Pengumuman AI",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body style={{ fontFamily: "system-ui, sans-serif", margin: 0, background: "#f8fafc", color: "#0f172a" }}>
        {children}
      </body>
    </html>
  );
}

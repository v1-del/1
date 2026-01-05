import "./globals.css";

export const metadata = {
  title: "Remote Jobs + AI",
  description: "Remote jobs with AI matching and AI-filtered user postings.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

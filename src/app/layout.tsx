import type { Metadata } from "next";
import { Suspense } from "react";
import Header from "@/components/layout/Header";
import { AuthProvider } from "@/context/AuthContext";
import { Loading } from "@/components/ui/States";
import "./globals.css";

export const metadata: Metadata = {
  title: "Turf Booking — Find & Book Sports Turfs",
  description: "Search turfs, pick a slot, book and pay online.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <Header />
          <main className="container">
            <Suspense fallback={<Loading />}>{children}</Suspense>
          </main>
          <footer className="footer">
            <div className="container footer-inner">
              <div><strong>{process.env.NEXT_PUBLIC_APP_NAME || "Turf Booking"}</strong><p>Find a turf · Pick a slot · Play</p></div>
              <nav className="footer-nav" aria-label="Footer">
                <a href="/turfs">Find a Turf</a><a href="/login">Login</a><a href="/register">Register</a>
              </nav>
              <span>Built for players, owners &amp; admins.</span>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}

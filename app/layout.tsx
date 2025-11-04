import "../styles/globals.css";

export const metadata = {
  title: "FieldWise + AgriStandard",
  description: "AI advisor and buyer standards micro-training for smallholder farmers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head />
      <body className="min-h-screen bg-[#f8fafc] text-[#1a1a1a]">
        <div className="max-w-md mx-auto">
          <header className="sticky top-0 z-10 bg-white/95 backdrop-blur border-b border-neutral-200 shadow-sm">
            <div className="flex items-center gap-2 p-3">
              <img src="/logo.svg" alt="FieldWise" className="h-7 w-7" />
              <div>
                <h1 className="text-base font-semibold text-gray-900">FieldWise · AgriStandard</h1>
                <p className="text-xs text-gray-500">Advisor + Standards Training</p>
              </div>
            </div>
          </header>
          <main className="p-3">{children}</main>
        </div>
      </body>
    </html>
  );
}
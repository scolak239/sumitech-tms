export default function Home() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-12 sm:px-10">
      <section
        aria-labelledby="product-name"
        className="w-full max-w-3xl rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-14"
      >
        <p className="flex items-center gap-2 text-sm font-medium text-slate-600">
          <span aria-hidden="true" className="size-2 rounded-full bg-teal-600" />
          Development Environment
        </p>
        <h1
          id="product-name"
          className="mt-6 text-4xl font-semibold tracking-tight text-balance sm:text-6xl"
        >
          SumiTech TMS
        </h1>
        <p className="mt-3 text-lg leading-relaxed text-pretty text-slate-600">
          AI-powered Transportation Management System
        </p>
        <p className="mt-10 border-t border-slate-200 pt-5 text-sm font-medium text-slate-700">
          M01 - Project Foundation
        </p>
      </section>
    </main>
  );
}

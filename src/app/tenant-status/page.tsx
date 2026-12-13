import Link from "next/link";

type TenantStatusPageProps = {
  searchParams: {
    slug?: string;
    status?: string;
    school?: string;
    accent?: string;
    logo?: string;
  };
};

const copyByStatus: Record<string, { title: string; message: string }> = {
  pending: {
    title: "School setup in progress",
    message: "This school workspace is waiting for approval. Please check back soon.",
  },
  suspended: {
    title: "Workspace temporarily unavailable",
    message: "This school workspace is currently suspended. Please contact your school administrator.",
  },
  rejected: {
    title: "Workspace unavailable",
    message: "This school workspace is not available.",
  },
  not_found: {
    title: "School not found",
    message: "We could not find a school workspace at this address. Check the URL and try again.",
  },
  unavailable: {
    title: "We could not verify this school",
    message: "The school service is temporarily unavailable. Please try again in a few minutes.",
  },
};

export default function TenantStatusPage({ searchParams }: TenantStatusPageProps) {
  const status = searchParams.status || "not_found";
  const copy = copyByStatus[status] || copyByStatus.not_found;
  const accent = /^#[0-9a-f]{6}$/i.test(searchParams.accent || "")
    ? searchParams.accent
    : "#34d399";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080b10] px-5 py-12 text-white">
      <section className="w-full max-w-xl rounded-3xl border border-white/10 bg-white/[0.04] p-8 text-center shadow-2xl md:p-12">
        {searchParams.logo ? (
          // The URL is provided by the tenant branding service and rendered without HTML injection.
          <img
            src={searchParams.logo}
            alt=""
            className="mx-auto mb-7 h-16 w-16 rounded-2xl object-cover"
          />
        ) : (
          <div
            className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-black"
            style={{ backgroundColor: `${accent}22`, color: accent }}
          >
            O
          </div>
        )}
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.24em]" style={{ color: accent }}>
          {searchParams.school || searchParams.slug || "Orbitus"}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-7 text-slate-400">{copy.message}</p>
        <Link
          href="https://orbitus.study"
          className="mt-8 inline-flex rounded-xl px-5 py-3 text-sm font-bold text-slate-950 transition hover:opacity-90"
          style={{ backgroundColor: accent }}
        >
          Return to Orbitus
        </Link>
      </section>
    </main>
  );
}

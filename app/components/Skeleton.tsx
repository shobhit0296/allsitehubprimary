import React from 'react';

export function SkeletonProgressBar() {
  return (
    <div className="sk-progress-rail" role="progressbar" aria-label="Loading page" aria-busy="true">
      <div className="sk-progress-bar" />
    </div>
  );
}

export function SiteCardSkeleton() {
  return (
    <div className="sk-card" aria-hidden="true">
      {/* Row 1: Badge pill + Star icon */}
      <div className="flex items-center justify-between w-full min-h-[16px] sm:min-h-[18px]">
        <div className="sk-bone h-[13px] w-[46px] rounded-full" />
        <div className="sk-bone h-[13px] w-[13px] rounded-full" />
      </div>

      {/* Row 2: Center logo shimmer */}
      <div className="flex items-center justify-center flex-1 py-1">
        <div className="sk-bone h-[22px] sm:h-[26px] w-[62%] rounded-[7px]" />
      </div>

      {/* Row 3: Globe dot + Domain URL */}
      <div className="flex items-center gap-1.5 w-full min-h-[13px]">
        <div className="sk-bone h-[10px] w-[10px] rounded-full shrink-0" />
        <div className="sk-bone h-[9px] w-[54%] rounded-full" />
      </div>
    </div>
  );
}

export function SiteGridSkeleton({ count = 12 }: { count?: number }) {
  return (
    <div className="sites-grid" aria-hidden="true">
      {Array.from({ length: count }).map((_, idx) => (
        <SiteCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export function CategorySectionSkeleton({
  cards = 12,
  showSearch = false,
}: {
  cards?: number;
  showSearch?: boolean;
}) {
  return (
    <section className="mb-8 sm:mb-12" aria-hidden="true">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-3 sm:mb-4 gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <div className="sk-bone w-[3px] h-5 sm:h-6 rounded-full shrink-0" />
          <div className="sk-bone w-[18px] h-[18px] rounded-md shrink-0" />
          <div className="sk-bone h-[18px] sm:h-[20px] w-[140px] sm:w-[175px] rounded-md" />
          <div className="sk-bone h-[18px] w-[28px] rounded-full" />
        </div>
        {showSearch && (
          <div className="sk-bone h-[34px] w-full sm:w-[220px] md:w-[250px] lg:w-[280px] rounded-lg" />
        )}
      </div>
      <SiteGridSkeleton count={cards} />
    </section>
  );
}

export function SidebarSkeleton() {
  const widths = ['78%', '56%', '62%', '84%', '48%', '52%', '68%', '54%'];
  return (
    <aside
      className="hidden lg:block w-full self-start sticky top-[84px] z-30"
      aria-hidden="true"
    >
      <div className="flex flex-col gap-5 pb-6 pr-1">
        <div>
          <div className="flex items-center justify-between mb-3 px-1">
            <div className="sk-bone h-[11px] w-[82px] rounded-full" />
            <div className="sk-bone h-[10px] w-[18px] rounded-full" />
          </div>
          <div className="flex flex-col gap-1.5">
            {widths.map((w, i) => (
              <div
                key={i}
                className="flex items-center justify-between px-3 py-2 rounded-xl border border-white/[0.04] bg-white/[0.015]"
              >
                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                  <div className="sk-bone w-[16px] h-[16px] rounded-md shrink-0" />
                  <div className="sk-bone h-[12px] rounded-full" style={{ width: w }} />
                </div>
                <div className="sk-bone h-[15px] w-[24px] rounded-full shrink-0 ml-2" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </aside>
  );
}

function HeaderBarSkeleton() {
  return (
    <div
      className="w-full sticky top-0 z-40 border-b border-white/[0.06] bg-[#050507]/85 backdrop-blur-md"
      aria-hidden="true"
    >
      <div className="max-w-[1740px] mx-auto px-3 sm:px-6 h-[56px] flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="sk-bone w-8 h-8 rounded-xl shrink-0" />
          <div className="sk-bone h-[16px] w-[96px] rounded-md" />
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="sk-bone h-[32px] w-[82px] rounded-full" />
          <div className="sk-bone h-[32px] w-[88px] rounded-full" />
          <div className="sk-bone h-[32px] w-[74px] rounded-full" />
        </div>
        <div className="flex items-center gap-2">
          <div className="sk-bone h-[30px] w-[76px] rounded-full" />
          <div className="sk-bone h-[30px] w-[30px] rounded-full" />
        </div>
      </div>
    </div>
  );
}

export function HomePageSkeleton() {
  return (
    <div className="sk-shell min-h-screen flex flex-col relative overflow-x-clip max-w-full">
      <SkeletonProgressBar />
      <HeaderBarSkeleton />

      {/* Hero skeleton */}
      <section className="relative overflow-hidden w-full" aria-hidden="true">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-10 lg:gap-14 items-center pt-10 sm:pt-14 pb-8 sm:pb-12 lg:pb-16">
          <div className="flex flex-col gap-4">
            <div className="sk-bone h-[28px] w-[210px] rounded-full" />
            <div className="sk-bone h-[44px] sm:h-[58px] w-[92%] rounded-xl" />
            <div className="sk-bone h-[44px] sm:h-[58px] w-[70%] rounded-xl" />
            <div className="sk-bone h-[16px] w-[84%] rounded-full mt-1" />
            <div className="sk-bone h-[16px] w-[60%] rounded-full" />
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <div className="sk-bone h-[44px] w-[160px] rounded-full" />
              <div className="sk-bone h-[44px] w-[132px] rounded-full" />
            </div>
          </div>

          <div className="hidden lg:grid grid-cols-2 gap-4">
            <div className="sk-card !aspect-[16/10]" />
            <div className="sk-card !aspect-[16/10] translate-y-4" />
            <div className="sk-card !aspect-[16/10]" />
            <div className="sk-card !aspect-[16/10] translate-y-4" />
          </div>
        </div>
      </section>

      {/* Main directory skeleton */}
      <section
        className="max-w-[1740px] mx-auto px-3 sm:px-5 md:px-6 lg:px-5 xl:px-6 w-full grid grid-cols-1 lg:grid-cols-[225px_1fr] xl:grid-cols-[245px_1fr] gap-5 lg:gap-6 xl:gap-7 mb-12 sm:mb-16"
        aria-busy="true"
        aria-label="Loading website directory"
      >
        <SidebarSkeleton />

        <div className="min-w-0 w-full">
          {/* Mobile horizontal chip skeleton */}
          <div className="flex lg:hidden gap-2 overflow-hidden mb-5 sm:mb-7" aria-hidden="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="sk-bone h-[34px] w-[108px] rounded-full shrink-0" />
            ))}
          </div>

          <CategorySectionSkeleton cards={12} showSearch />
          <CategorySectionSkeleton cards={6} />
        </div>
      </section>
    </div>
  );
}

export function CategoryPageSkeleton() {
  return (
    <div className="sk-shell min-h-screen flex flex-col relative">
      <SkeletonProgressBar />
      <HeaderBarSkeleton />

      <section className="px-4 pt-12 pb-10 sm:pt-16 sm:pb-14 text-center" aria-hidden="true">
        <div className="max-w-3xl mx-auto flex flex-col items-center gap-4">
          <div className="sk-bone h-[26px] w-[180px] rounded-full" />
          <div className="sk-bone h-[44px] sm:h-[52px] w-[72%] max-w-[460px] rounded-xl" />
          <div className="sk-bone h-[15px] w-[85%] max-w-[520px] rounded-full" />
          <div className="sk-bone h-[15px] w-[60%] max-w-[360px] rounded-full" />
        </div>
      </section>

      <main
        className="max-w-[1600px] mx-auto px-4 sm:px-6 md:px-10 lg:px-16 w-full pb-16"
        aria-busy="true"
        aria-label="Loading category websites"
      >
        <SiteGridSkeleton count={18} />
      </main>
    </div>
  );
}

export function SiteDetailSkeleton() {
  return (
    <div className="sk-shell min-h-screen flex flex-col relative">
      <SkeletonProgressBar />
      <HeaderBarSkeleton />

      <main
        className="max-w-[1200px] mx-auto px-4 sm:px-6 md:px-10 w-full py-10 sm:py-14"
        aria-busy="true"
        aria-label="Loading website details"
      >
        <div className="sk-bone h-[14px] w-[220px] rounded-full mb-8" />

        <div className="rounded-2xl border border-white/[0.08] bg-black/70 p-6 sm:p-10 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5 mb-6">
            <div className="sk-bone w-[64px] h-[64px] rounded-2xl shrink-0" />
            <div className="flex flex-col gap-2.5 flex-1">
              <div className="sk-bone h-[32px] w-[220px] rounded-lg" />
              <div className="sk-bone h-[14px] w-[150px] rounded-full" />
            </div>
            <div className="sk-bone h-[44px] w-[148px] rounded-full shrink-0" />
          </div>
          <div className="flex flex-col gap-2.5">
            <div className="sk-bone h-[14px] w-full rounded-full" />
            <div className="sk-bone h-[14px] w-[92%] rounded-full" />
            <div className="sk-bone h-[14px] w-[68%] rounded-full" />
          </div>
        </div>

        <div className="sk-bone h-[22px] w-[180px] rounded-md mb-4" />
        <SiteGridSkeleton count={6} />
      </main>
    </div>
  );
}

export function CollectionsPageSkeleton() {
  return (
    <div className="sk-shell min-h-screen flex flex-col relative">
      <SkeletonProgressBar />
      <HeaderBarSkeleton />

      <main
        className="max-w-[1400px] mx-auto px-4 sm:px-6 md:px-10 w-full py-12 sm:py-16"
        aria-busy="true"
        aria-label="Loading collections"
      >
        <div className="flex flex-col items-center gap-4 mb-12">
          <div className="sk-bone h-[24px] w-[140px] rounded-full" />
          <div className="sk-bone h-[42px] w-[65%] max-w-[420px] rounded-xl" />
          <div className="sk-bone h-[15px] w-[80%] max-w-[520px] rounded-full" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="rounded-2xl border border-white/[0.08] bg-black/70 p-6 flex flex-col gap-3"
              aria-hidden="true"
            >
              <div className="flex items-center justify-between">
                <div className="sk-bone w-10 h-10 rounded-xl" />
                <div className="sk-bone h-[20px] w-[52px] rounded-full" />
              </div>
              <div className="sk-bone h-[20px] w-[72%] rounded-md mt-2" />
              <div className="sk-bone h-[13px] w-full rounded-full" />
              <div className="sk-bone h-[13px] w-[65%] rounded-full" />
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

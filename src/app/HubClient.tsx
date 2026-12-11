"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export type HubNominee = {
  id: string;
  category_id: string;
  name_en: string;
  name_am: string;
  handle: string;
  avatar_url: string | null;
  bio_en: string | null;
  bio_am: string | null;
  vote_count: number;
};

export type HubCategory = {
  id: string;
  slug: string;
  name_en: string;
  name_am: string;
  sort_order: number;
  nominees: HubNominee[];
};

type HubClientProps = {
  categories: HubCategory[];
  totalVotes: number;
  isAuthenticated: boolean;
  userVoteCount: number;
  votedCategoryIds: string[];
};

export default function HubClient({
  categories,
  totalVotes,
  isAuthenticated,
  userVoteCount,
  votedCategoryIds,
}: HubClientProps) {
  const [lang, setLang] = useState<"en" | "am">("en");
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [activeNominee, setActiveNominee] = useState<HubNominee | null>(null);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const votedSet = useMemo(() => new Set(votedCategoryIds), [votedCategoryIds]);

  const totalNominees = useMemo(
    () => categories.reduce((sum, cat) => sum + cat.nominees.length, 0),
    [categories]
  );

  const visibleCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return categories
      .filter(
        (cat) => selectedCategoryId === "all" || cat.id === selectedCategoryId
      )
      .map((cat) => {
        if (!q) return cat;
        const catMatches =
          cat.name_en.toLowerCase().includes(q) ||
          cat.name_am.toLowerCase().includes(q);
        if (catMatches) return cat;
        return {
          ...cat,
          nominees: cat.nominees.filter(
            (n) =>
              n.name_en.toLowerCase().includes(q) ||
              n.name_am.toLowerCase().includes(q) ||
              n.handle.toLowerCase().includes(q)
          ),
        };
      })
      .filter((cat) => cat.nominees.length > 0 || !q);
  }, [categories, selectedCategoryId, query]);

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col">
      {/* Top Bar */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-2 border-b border-outline-variant">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className="material-symbols-outlined text-title-lg text-primary shrink-0"
            aria-hidden="true"
          >
            trophy
          </span>
          <div className="min-w-0">
            <p className="font-body text-label-sm text-primary uppercase tracking-wider truncate">
              {lang === "en" ? " Voting Hub" : "የምርጫ ማዕከል"}
            </p>
            <h1 className="font-headline text-title-md text-on-surface truncate">
              {lang === "en" ? "Abyssinia Awards '26" : "አቢሲኒያ ሽልማት 2026"}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {/* Language Switcher */}
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full bg-surface-container border border-outline p-0.5"
          >
            <button
              type="button"
              aria-pressed={lang === "en"}
              onClick={() => setLang("en")}
              className={
                lang === "en"
                  ? "px-1.5 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors duration-state-change ease-state-change"
                  : "px-1.5 py-0.5 rounded-full text-on-surface-variant font-body text-label-sm hover:text-on-surface transition-colors duration-state-change ease-state-change"
              }
            >
              EN
            </button>
            <button
              type="button"
              aria-pressed={lang === "am"}
              onClick={() => setLang("am")}
              className={
                lang === "am"
                  ? "px-1.5 py-0.5 rounded-full bg-primary text-on-primary font-body text-label-sm transition-colors duration-state-change ease-state-change"
                  : "px-1.5 py-0.5 rounded-full text-on-surface-variant font-body text-label-sm hover:text-on-surface transition-colors duration-state-change ease-state-change"
              }
            >
              አማ
            </button>
          </div>

          {/* Primary CTA */}
          <Link
            href={isAuthenticated ? "/vote" : "/login?next=/vote"}
            className="px-2.5 py-1.5 rounded-full bg-primary text-on-primary font-body text-label-sm hover:opacity-95 transition-opacity shrink-0"
          >
            {isAuthenticated
              ? lang === "en"
                ? `Ballot (${userVoteCount}/${categories.length})`
                : `ምርጫዬ (${userVoteCount}/${categories.length})`
              : lang === "en"
              ? "Sign In"
              : "ግባ"}
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-lg">
        {/* Hero Card */}
        <section className="rounded-lg bg-surface-container border border-outline p-gutter-lg flex flex-col gap-gutter-md">
          <div className="inline-flex items-center gap-1.5 self-start px-2.5 py-1 rounded-full bg-primary-container border border-primary/40">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald animate-pulse" />
            <span className="font-body text-label-sm text-primary">
              {lang === "en" ? "Public Voting Live" : "የሕዝብ ምርጫ ተከፍቷል"}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-headline-md text-on-surface">
              {lang === "en"
                ? "Celebrate Ethiopia's Top Digital Creators"
                : "የኢትዮጵያን ምርጥ የዲጂታል ፈጣሪዎች ያክብሩ"}
            </h2>
            <p className="font-body text-body-sm text-on-surface-variant">
              {lang === "en"
                ? "Verified one-phone, one-vote per category across domestic and diaspora communities."
                : "በሀገር ውስጥ እና በዳያስፖራ ማህበረሰብ በተረጋገጠ ስልክ በእያንዳንዱ ምድብ አንድ ድምፅ ይስጡ።"}
            </p>
          </div>

          {/* Live Stats Row */}
          <div className="grid grid-cols-3 gap-gutter-xs pt-gutter-xs border-t border-outline-variant">
            <div className="rounded-md bg-surface-container-high p-gutter-sm flex flex-col">
              <span className="font-mono text-title-md text-primary tabular-nums">
                {totalVotes.toLocaleString()}
              </span>
              <span className="font-body text-label-sm text-on-surface-variant">
                {lang === "en" ? "Total Votes" : "ጠቅላላ ድምፅ"}
              </span>
            </div>
            <div className="rounded-md bg-surface-container-high p-gutter-sm flex flex-col">
              <span className="font-mono text-title-md text-on-surface tabular-nums">
                {categories.length}
              </span>
              <span className="font-body text-label-sm text-on-surface-variant">
                {lang === "en" ? "Categories" : "ምድቦች"}
              </span>
            </div>
            <div className="rounded-md bg-surface-container-high p-gutter-sm flex flex-col">
              <span className="font-mono text-title-md text-on-surface tabular-nums">
                {totalNominees}
              </span>
              <span className="font-body text-label-sm text-on-surface-variant">
                {lang === "en" ? "Nominees" : "እጩዎች"}
              </span>
            </div>
          </div>

          <Link
            href={isAuthenticated ? "/vote" : "/login?next=/vote"}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-95 transition-opacity"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              how_to_vote
            </span>
            <span>
              {isAuthenticated
                ? lang === "en"
                  ? "Open My Ballot"
                  : "የእኔን ምርጫ ክፈት"
                : lang === "en"
                ? "Verify Phone & Vote"
                : "ስልክ አረጋግጠው ይምረጡ"}
            </span>
          </Link>
        </section>

        {/* Search & Category Filter */}
        <section className="flex flex-col gap-gutter-sm">
          <label className="relative flex items-center w-full">
            <span className="sr-only">
              {lang === "en" ? "Search creators or categories" : "ፈጣሪዎችን ወይም ምድቦችን ይፈልጉ"}
            </span>
            <span
              className="material-symbols-outlined absolute left-3 text-on-surface-variant text-title-md"
              aria-hidden="true"
            >
              search
            </span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                lang === "en"
                  ? "Search creators, @handles, categories..."
                  : "ፈጣሪዎችን፣ @መለያዎችን ወይም ምድቦችን ይፈልጉ..."
              }
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-md bg-surface-container border border-outline text-on-surface font-body text-body-sm placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </label>

          {/* Horizontal Category Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={
                selectedCategoryId === "all"
                  ? "px-3 py-1 rounded-full bg-primary text-on-primary font-body text-label-sm shrink-0"
                  : "px-3 py-1 rounded-full bg-surface-container border border-outline text-on-surface-variant font-body text-label-sm hover:text-on-surface shrink-0"
              }
            >
              {lang === "en" ? "All Categories" : "ሁሉም ምድቦች"}
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={
                  selectedCategoryId === cat.id
                    ? "px-3 py-1 rounded-full bg-primary text-on-primary font-body text-label-sm shrink-0"
                    : "px-3 py-1 rounded-full bg-surface-container border border-outline text-on-surface-variant font-body text-label-sm hover:text-on-surface shrink-0"
                }
              >
                {lang === "en" ? cat.name_en : cat.name_am}
              </button>
            ))}
          </div>
        </section>

        {/* Live Categories & Nominee Standings */}
        <section className="flex flex-col gap-gutter-lg">
          {visibleCategories.length === 0 ? (
            <div className="rounded-lg bg-surface-container border border-outline p-gutter-lg text-center font-body text-body-sm text-on-surface-variant">
              {lang === "en"
                ? "No matching creators or categories found."
                : "ምንም ተዛማጅ ፈጣሪዎች ወይም ምድቦች አልተገኙም።"}
            </div>
          ) : (
            visibleCategories.map((category) => {
              const catTitle =
                lang === "en" ? category.name_en : category.name_am;
              const categoryTotalVotes = category.nominees.reduce(
                (sum, n) => sum + n.vote_count,
                0
              );
              const alreadyVotedInCat = votedSet.has(category.id);

              return (
                <div
                  key={category.id}
                  className="rounded-lg bg-surface-container border border-outline p-gutter-md flex flex-col gap-gutter-md"
                >
                  <div className="flex items-center justify-between gap-2 border-b border-outline-variant pb-gutter-sm">
                    <div className="min-w-0">
                      <h3 className="font-body text-title-md text-on-surface truncate">
                        {catTitle}
                      </h3>
                      <p className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                        {lang === "en"
                          ? `${categoryTotalVotes.toLocaleString()} votes cast`
                          : `${categoryTotalVotes.toLocaleString()} ድምፆች ተሰጥተዋል`}
                      </p>
                    </div>

                    <Link
                      href={isAuthenticated ? "/vote" : "/login?next=/vote"}
                      className={
                        alreadyVotedInCat
                          ? "shrink-0 px-2.5 py-1 rounded-full bg-primary-container text-primary border border-primary/40 font-body text-label-sm"
                          : "shrink-0 px-2.5 py-1 rounded-full bg-primary text-on-primary font-body text-label-sm hover:opacity-95"
                      }
                    >
                      {alreadyVotedInCat
                        ? lang === "en"
                          ? "Voted ✓"
                          : "ተመርጧል ✓"
                        : lang === "en"
                        ? "Vote →"
                        : "ምረጥ →"}
                    </Link>
                  </div>

                  {/* Nominees List */}
                  {category.nominees.length === 0 ? (
                    <p className="font-body text-body-sm text-on-surface-variant">
                      {lang === "en"
                        ? "Nominees will be announced soon."
                        : "እጩዎች በቅርቡ ይፋ ይሆናሉ።"}
                    </p>
                  ) : (
                    <ul className="flex flex-col gap-gutter-xs">
                      {category.nominees.map((nominee, idx) => {
                        const nomName =
                          lang === "en" ? nominee.name_en : nominee.name_am;
                        const sharePct =
                          categoryTotalVotes > 0
                            ? Math.round(
                                (nominee.vote_count / categoryTotalVotes) * 100
                              )
                            : 0;

                        return (
                          <li key={nominee.id}>
                            <button
                              type="button"
                              onClick={() => setActiveNominee(nominee)}
                              className="w-full rounded-md bg-surface-container-high border border-outline p-gutter-sm text-left flex flex-col gap-1.5 hover:border-primary/60 transition-colors"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-2 min-w-0">
                                  <span className="w-6 h-6 rounded-full bg-surface-container border border-outline font-mono text-label-sm text-primary flex items-center justify-center shrink-0">
                                    #{idx + 1}
                                  </span>
                                  <div className="min-w-0">
                                    <p className="font-body text-body-sm text-on-surface truncate">
                                      {nomName}
                                    </p>
                                    {nominee.handle && (
                                      <p className="font-mono text-label-sm text-on-surface-variant truncate">
                                        {nominee.handle}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="text-right shrink-0">
                                  <p className="font-mono text-label-sm text-primary tabular-nums">
                                    {sharePct}%
                                  </p>
                                  <p className="font-mono text-label-sm text-on-surface-variant tabular-nums">
                                    {nominee.vote_count.toLocaleString()}
                                  </p>
                                </div>
                              </div>

                              {/* Share Bar */}
                              <div className="w-full h-1.5 rounded-full bg-surface-container overflow-hidden">
                                <div
                                  className="h-full rounded-full bg-primary transition-all duration-surface-enter ease-surface-enter"
                                  style={{ width: `${sharePct}%` }}
                                />
                              </div>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>
              );
            })
          )}
        </section>
      </main>

      {/* Nominee Bio Modal */}
      {activeNominee && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 flex items-end sm:items-center justify-center p-4"
          onClick={() => setActiveNominee(null)}
        >
          <div
            className="w-full max-w-[360px] rounded-lg bg-surface-container border border-outline p-gutter-lg flex flex-col gap-gutter-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-headline text-title-lg text-on-surface">
                  {lang === "en" ? activeNominee.name_en : activeNominee.name_am}
                </h3>
                {activeNominee.handle && (
                  <p className="font-mono text-body-sm text-primary">
                    {activeNominee.handle}
                  </p>
                )}
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setActiveNominee(null)}
                className="w-8 h-8 rounded-full bg-surface-container-high border border-outline text-on-surface-variant hover:text-on-surface flex items-center justify-center shrink-0"
              >
                <span className="material-symbols-outlined text-body-md">
                  close
                </span>
              </button>
            </div>

            <p className="font-body text-body-sm text-on-surface-variant">
              {(lang === "en" ? activeNominee.bio_en : activeNominee.bio_am) ||
                (lang === "en"
                  ? "Official nominee for The Abyssinia Creator Awards 2026."
                  : "የ2026 አቢሲኒያ የፈጣሪዎች ሽልማት ይፋዊ እጩ።")}
            </p>

            <div className="flex items-center justify-between rounded-md bg-surface-container-high px-gutter-md py-gutter-sm border border-outline">
              <span className="font-body text-label-sm text-on-surface-variant">
                {lang === "en" ? "Current Votes" : "የአሁን ድምፅ"}
              </span>
              <span className="font-mono text-title-md text-primary tabular-nums">
                {activeNominee.vote_count.toLocaleString()}
              </span>
            </div>

            <Link
              href={isAuthenticated ? "/vote" : "/login?next=/vote"}
              className="w-full inline-flex items-center justify-center gap-2 px-gutter-lg py-gutter-md rounded-md bg-primary text-on-primary font-body text-label-lg hover:opacity-95"
            >
              <span>
                {isAuthenticated
                  ? lang === "en"
                    ? "Vote on My Ballot →"
                    : "በምርጫዬ ላይ ድምፅ ስጥ →"
                  : lang === "en"
                  ? "Sign In to Vote →"
                  : "ድምፅ ለመስጠት ይግቡ →"}
              </span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
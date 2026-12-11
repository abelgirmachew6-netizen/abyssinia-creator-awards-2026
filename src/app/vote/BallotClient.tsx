"use client";

import React, { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import {
  castVote,
  signOutAction,
  type BallotCategory,
  type BallotNominee,
  type SavedVote,
} from "./actions";

type BallotClientProps = {
  initialCategories: BallotCategory[];
  initialVotes: Record<string, SavedVote>;
  phoneBadge: string;
};

export default function BallotClient({
  initialCategories,
  initialVotes,
  phoneBadge,
}: BallotClientProps) {
  const [lang, setLang] = useState<"en" | "am">("en");
  const [query, setQuery] = useState("");
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [votes, setVotes] = useState(initialVotes);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [copiedNotice, setCopiedNotice] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setVotes(initialVotes);
  }, [initialVotes]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const totalCategories = initialCategories.length;
  const votedCount = Object.keys(votes).length;
  const remainingCount = Math.max(0, totalCategories - votedCount);
  const progressPercent =
    totalCategories > 0 ? Math.round((votedCount / totalCategories) * 100) : 0;

  const filteredCategories = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return initialCategories;
    return initialCategories.filter(
      (cat) =>
        cat.name_en.toLowerCase().includes(q) ||
        cat.name_am.toLowerCase().includes(q)
    );
  }, [initialCategories, query]);

  function handleCastVote(categoryId: string, nominee: BallotNominee) {
    setStatusMessage(null);

    startTransition(async () => {
      const formData = new FormData();
      formData.set("categoryId", categoryId);
      formData.set("nomineeId", nominee.id);

      const result = await castVote(formData);
      if (result?.error) {
        setStatusMessage(result.error);
        return;
      }

      setVotes((prev) => ({
        ...prev,
        [categoryId]: {
          nomineeId: nominee.id,
          name_en: nominee.name_en,
          name_am: nominee.name_am,
          handle: nominee.handle,
        },
      }));
      setActiveCategoryId(null);
    });
  }

  function handleShareBallot() {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      const summary = Object.entries(votes)
        .map(([catId, nom]) => {
          const cat = initialCategories.find((c) => c.id === catId);
          return `${cat?.name_en ?? catId}: ${nom.name_en}${
            nom.handle ? ` (${nom.handle})` : ""
          }`;
        })
        .join("\n");
      navigator.clipboard.writeText(
        `The Abyssinia Creator Awards 2026 — My Ballot (${votedCount}/${totalCategories})\n${summary}`
      );
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    }
  }

  return (
    <div className="min-h-screen w-full max-w-[390px] mx-auto bg-surface flex flex-col">
      {/* Header */}
      <header className="px-page-margin pt-gutter-lg pb-gutter-md flex items-center justify-between gap-gutter-sm border-b border-outline-variant">
        <div className="flex items-center gap-gutter-sm min-w-0">
          <Link
            href="/"
            aria-label={lang === "en" ? "Back to voting hub" : "ወደ ምርጫ ማዕከል ተመለስ"}
            className="w-9 h-9 rounded-full bg-surface-container text-on-surface border border-outline flex items-center justify-center shrink-0 hover:border-primary hover:text-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
          </Link>
          <h1 className="font-headline text-headline-md text-on-surface whitespace-nowrap">
            {lang === "en" ? "My Ballot" : "የእኔ ምርጫ"}
          </h1>
        </div>

        <div className="flex items-center gap-1 shrink-0 min-w-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="inline-flex items-center rounded-full bg-surface-container border border-outline p-0.5 shrink-0"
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

          {/* Verified Phone Badge */}
          <div className="inline-flex items-center gap-1 px-1.5 py-1 rounded-full bg-surface-container border border-emerald min-w-0 max-w-[110px]">
            <span
              className="w-1.5 h-1.5 rounded-full bg-emerald shrink-0"
              aria-hidden="true"
            />
            <span className="font-mono text-label-sm text-on-surface tabular-nums truncate">
              {phoneBadge}
            </span>
          </div>

          {/* Sign Out Button */}
          <form action={signOutAction}>
            <button
              type="submit"
              title={lang === "en" ? "Sign out" : "ውጣ"}
              aria-label={lang === "en" ? "Sign out" : "ውጣ"}
              className="w-8 h-8 rounded-full bg-surface-container border border-outline text-on-surface-variant hover:text-crimson hover:border-crimson flex items-center justify-center shrink-0 transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                logout
              </span>
            </button>
          </form>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-page-margin pt-gutter-lg pb-gutter-xl flex flex-col gap-gutter-xl">
        {statusMessage && (
          <div
            role="alert"
            className="rounded-md bg-surface-container border border-crimson px-gutter-md py-gutter-sm font-body text-body-sm text-on-surface"
          >
            {statusMessage}
          </div>
        )}

        {/* Progress Summary Card */}
        <section
          aria-label="Ballot progress summary"
          className="rounded-lg bg-surface-container border border-outline p-gutter-lg flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-body text-label-sm text-on-surface-variant uppercase tracking-wider">
                {lang === "en" ? "Ballot Progress" : "የምርጫ ሂደት"}
              </span>
              <h2 className="font-body text-title-lg text-on-surface tabular-nums">
                {lang === "en"
                  ? `${votedCount} of ${totalCategories} Categories Voted`
                  : `ከ${totalCategories} ምድቦች ${votedCount} ተመርጠዋል`}
              </h2>
            </div>
            <span className="font-mono text-mono-lg text-primary tabular-nums">
              {progressPercent}%
            </span>
          </div>

          <div
            className="w-full h-2 rounded-full bg-surface-container-high overflow-hidden"
            role="progressbar"
            aria-valuenow={votedCount}
            aria-valuemin={0}
            aria-valuemax={totalCategories}
          >
            <div
              className="h-full rounded-full bg-primary transition-all duration-surface-enter ease-surface-enter"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <button
            type="button"
            onClick={handleShareBallot}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded-md bg-primary text-on-primary font-body text-label-lg transition-colors duration-state-change ease-state-change hover:opacity-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              ios_share
            </span>
            <span>
              {copiedNotice
                ? lang === "en"
                  ? "Ballot Copied!"
                  : "ምርጫው ተቀድቷል!"
                : lang === "en"
                ? "Share Full Ballot"
                : "ሙሉ ምርጫውን አጋራ"}
            </span>
          </button>
        </section>

        {/* Category Checklist */}
        <section aria-label="Category checklist" className="flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2 className="font-body text-title-md text-on-surface">
              {lang === "en"
                ? `All ${totalCategories} Categories`
                : `ሁሉም ${totalCategories} ምድቦች`}
            </h2>
            <span className="font-body text-body-sm text-on-surface-variant">
              {lang === "en"
                ? `${remainingCount} remaining`
                : `${remainingCount} ቀርተዋል`}
            </span>
          </div>

          <label className="relative flex items-center w-full">
            <span className="sr-only">
              {lang === "en" ? "Filter categories" : "ምድቦችን አጣራ"}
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
                  ? `Filter ${totalCategories} categories...`
                  : `${totalCategories} ምድቦችን ይፈልጉ...`
              }
              className="w-full pl-10 pr-gutter-md py-gutter-sm rounded-md bg-surface-container border border-outline text-on-surface font-body text-body-sm placeholder:text-on-surface-variant focus:border-primary focus:outline-none"
            />
          </label>

          <ul className="flex flex-col gap-gutter-xs">
            {filteredCategories.map((category) => {
              const selectedVote = votes[category.id];
              const isExpanded = activeCategoryId === category.id;
              const title = lang === "en" ? category.name_en : category.name_am;
              const votedName = selectedVote
                ? lang === "en"
                  ? selectedVote.name_en
                  : selectedVote.name_am
                : "";

              return (
                <li
                  key={category.id}
                  className={
                    selectedVote
                      ? "rounded-lg bg-surface-container border border-primary p-gutter-sm flex flex-col gap-gutter-sm"
                      : "rounded-lg bg-surface-container border border-outline p-gutter-sm flex flex-col gap-gutter-sm"
                  }
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <div className="flex items-center gap-gutter-sm min-w-0">
                      {selectedVote ? (
                        <span
                          className="material-symbols-outlined text-title-md text-primary shrink-0"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          check_circle
                        </span>
                      ) : (
                        <span
                          className="material-symbols-outlined text-title-md text-outline shrink-0"
                          aria-hidden="true"
                        >
                          radio_button_unchecked
                        </span>
                      )}
                      <div className="min-w-0 flex flex-col">
                        <span className="font-body text-body-md text-on-surface truncate">
                          {title}
                        </span>
                        {selectedVote && (
                          <span className="font-body text-body-sm text-primary truncate">
                            {lang === "en"
                              ? `Voted: ${votedName}${
                                  selectedVote.handle ? ` (${selectedVote.handle})` : ""
                                }`
                              : `የተመረጠው: ${votedName}${
                                  selectedVote.handle ? ` (${selectedVote.handle})` : ""
                                }`}
                          </span>
                        )}
                      </div>
                    </div>

                    {!selectedVote ? (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() =>
                          setActiveCategoryId(isExpanded ? null : category.id)
                        }
                        className="shrink-0 px-gutter-sm py-1 rounded-full bg-primary text-on-primary font-body text-label-sm hover:opacity-95 transition-colors duration-state-change ease-state-change disabled:opacity-50"
                      >
                        {isExpanded
                          ? lang === "en"
                            ? "Close"
                            : "ዝጋ"
                          : lang === "en"
                          ? "Vote →"
                          : "ምረጥ →"}
                      </button>
                    ) : (
                      <span className="shrink-0 px-gutter-sm py-1 rounded-full bg-primary-container text-primary border border-primary/40 font-body text-label-sm">
                        {lang === "en" ? "Voted ✓" : "ተመርጧል ✓"}
                      </span>
                    )}
                  </div>

                  {isExpanded && !selectedVote && (
                    <div className="pt-gutter-xs border-t border-outline-variant flex flex-col gap-gutter-xs">
                      {category.nominees.length === 0 ? (
                        <p className="font-body text-body-sm text-on-surface-variant py-1">
                          {lang === "en"
                            ? "No nominees available yet."
                            : "እስካሁን ምንም እጩዎች የሉም።"}
                        </p>
                      ) : (
                        category.nominees.map((nominee) => {
                          const nomName =
                            lang === "en" ? nominee.name_en : nominee.name_am;
                          return (
                            <button
                              key={nominee.id}
                              type="button"
                              disabled={isPending}
                              onClick={() => handleCastVote(category.id, nominee)}
                              className="w-full px-gutter-sm py-gutter-xs rounded-md bg-surface-container-high border border-outline text-left flex items-center justify-between gap-2 hover:border-primary/60 disabled:opacity-50"
                            >
                              <div className="min-w-0">
                                <div className="font-body text-body-sm text-on-surface truncate">
                                  {nomName}
                                </div>
                                {nominee.handle && (
                                  <div className="font-mono text-label-sm text-on-surface-variant truncate">
                                    {nominee.handle}
                                  </div>
                                )}
                              </div>
                              <span className="font-body text-label-sm text-primary shrink-0">
                                {isPending
                                  ? lang === "en"
                                    ? "Saving..."
                                    : "በማስቀመጥ ላይ..."
                                  : lang === "en"
                                  ? "Select"
                                  : "ምረጥ"}
                              </span>
                            </button>
                          );
                        })
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </main>
    </div>
  );
}
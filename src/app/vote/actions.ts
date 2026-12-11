"use server";

import crypto from "crypto";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

function getAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY");
  }

  return createSupabaseAdmin(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function hashPhone(phone: string) {
  const salt = process.env.VOTE_PHONE_HASH_SALT ?? "abyssinia-2026-dev-salt";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${phone.trim()}`)
    .digest("hex");
}

function detectRegionType(phone: string): "domestic" | "diaspora" {
  const normalized = phone.replace(/\s+/g, "");
  return normalized.startsWith("+251") || normalized.startsWith("251")
    ? "domestic"
    : "diaspora";
}

export async function signOutAction() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function castVote(formData: FormData) {
  const categoryId = String(formData.get("categoryId") ?? "");
  const nomineeId = String(formData.get("nomineeId") ?? "");

  if (!categoryId || !nomineeId) {
    return { error: "Missing category or nominee selection." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/vote");
  }

  const phoneOrFallback = user.phone || `user:${user.id}`;
  const voterPhoneHash = hashPhone(phoneOrFallback);
  const regionType = user.phone ? detectRegionType(user.phone) : "domestic";

  const reqHeaders = await headers();
  const ipAddress =
    reqHeaders.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    reqHeaders.get("x-real-ip") ??
    null;
  const userAgent = reqHeaders.get("user-agent") ?? null;

  const admin = getAdminClient();
  const { error } = await admin.from("votes").insert({
    category_id: categoryId,
    nominee_id: nomineeId,
    voter_phone_hash: voterPhoneHash,
    region_type: regionType,
    ip_address: ipAddress,
    user_agent: userAgent,
  });

  if (error) {
    if (error.code === "23505") {
      return { error: "You have already voted in this category." };
    }
    return { error: error.message };
  }

  revalidatePath("/vote");
  return { success: true };
}

export type BallotNominee = {
  id: string;
  category_id: string;
  name_en: string;
  name_am: string;
  handle: string;
  avatar_url: string | null;
  bio_en: string | null;
  bio_am: string | null;
};

export type BallotCategory = {
  id: string;
  slug: string;
  name_en: string;
  name_am: string;
  sort_order: number;
  nominees: BallotNominee[];
};

export type SavedVote = {
  nomineeId: string;
  name_en: string;
  name_am: string;
  handle: string;
};

export type BallotData = {
  categories: BallotCategory[];
  votesByCategory: Record<string, SavedVote>;
  phoneBadge: string;
};

function formatPhoneBadge(phone?: string | null) {
  if (!phone) return "Verified ✓";
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.length <= 6) return `${digits} ✓`;
  return `${digits.slice(0, 7)}•••${digits.slice(-3)} ✓`;
}

export async function getBallotData(): Promise<BallotData> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login?next=/vote");
  }

  const [{ data: categoriesData }, { data: nomineesData }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug, name_en, name_am, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("nominees")
      .select("id, category_id, name_en, name_am, handle, avatar_url, bio_en, bio_am")
      .eq("is_active", true)
      .order("name_en", { ascending: true }),
  ]);

  const nomineesByCategory = new Map<string, BallotNominee[]>();
  const nomineeLookup = new Map<string, BallotNominee>();

  for (const nom of nomineesData ?? []) {
    const item: BallotNominee = {
      id: String(nom.id),
      category_id: String(nom.category_id),
      name_en: String(nom.name_en),
      name_am: String(nom.name_am ?? nom.name_en),
      handle: String(nom.handle ?? ""),
      avatar_url: nom.avatar_url ? String(nom.avatar_url) : null,
      bio_en: nom.bio_en ? String(nom.bio_en) : null,
      bio_am: nom.bio_am ? String(nom.bio_am) : null,
    };
    nomineeLookup.set(item.id, item);
    const list = nomineesByCategory.get(item.category_id) ?? [];
    list.push(item);
    nomineesByCategory.set(item.category_id, list);
  }

  const categories: BallotCategory[] = (categoriesData ?? []).map((cat) => ({
    id: String(cat.id),
    slug: String(cat.slug ?? ""),
    name_en: String(cat.name_en),
    name_am: String(cat.name_am ?? cat.name_en),
    sort_order: Number(cat.sort_order ?? 0),
    nominees: nomineesByCategory.get(String(cat.id)) ?? [],
  }));

  const phoneOrFallback = user.phone || `user:${user.id}`;
  const voterPhoneHash = hashPhone(phoneOrFallback);

  const admin = getAdminClient();
  const { data: existingVotes } = await admin
    .from("votes")
    .select("category_id, nominee_id")
    .eq("voter_phone_hash", voterPhoneHash);

  const votesByCategory: Record<string, SavedVote> = {};

  for (const v of existingVotes ?? []) {
    const catId = String(v.category_id);
    const nomId = String(v.nominee_id);
    const nom = nomineeLookup.get(nomId);
    votesByCategory[catId] = {
      nomineeId: nomId,
      name_en: nom?.name_en ?? "Selected Nominee",
      name_am: nom?.name_am ?? nom?.name_en ?? "የተመረጠ እጩ",
      handle: nom?.handle ?? "",
    };
  }

  return {
    categories,
    votesByCategory,
    phoneBadge: formatPhoneBadge(user.phone),
  };
}
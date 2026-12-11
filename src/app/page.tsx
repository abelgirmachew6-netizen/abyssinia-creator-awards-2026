import crypto from "crypto";
import { createClient as createSupabaseAdmin } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import HubClient, { type HubCategory, type HubNominee } from "./HubClient";

export const dynamic = "force-dynamic";

function hashPhone(phone: string) {
  const salt = process.env.VOTE_PHONE_HASH_SALT ?? "abyssinia-2026-dev-salt";
  return crypto
    .createHash("sha256")
    .update(`${salt}:${phone.trim()}`)
    .digest("hex");
}

export default async function HomePage() {
  const supabase = await createClient();

  const [
    {
      data: { user },
    },
    { data: categoriesData },
    { data: nomineesData },
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("categories")
      .select("id, slug, name_en, name_am, sort_order")
      .eq("is_active", true)
      .order("sort_order", { ascending: true }),
    supabase
      .from("nominees")
      .select(
        "id, category_id, name_en, name_am, handle, avatar_url, bio_en, bio_am, vote_count"
      )
      .eq("is_active", true)
      .order("vote_count", { ascending: false }),
  ]);

  const nomineesByCategory = new Map<string, HubNominee[]>();
  let totalVotes = 0;

  for (const nom of nomineesData ?? []) {
    const count = Number(nom.vote_count ?? 0);
    totalVotes += count;
    const item: HubNominee = {
      id: String(nom.id),
      category_id: String(nom.category_id),
      name_en: String(nom.name_en),
      name_am: String(nom.name_am ?? nom.name_en),
      handle: String(nom.handle ?? ""),
      avatar_url: nom.avatar_url ? String(nom.avatar_url) : null,
      bio_en: nom.bio_en ? String(nom.bio_en) : null,
      bio_am: nom.bio_am ? String(nom.bio_am) : null,
      vote_count: count,
    };
    const list = nomineesByCategory.get(item.category_id) ?? [];
    list.push(item);
    nomineesByCategory.set(item.category_id, list);
  }

  const categories: HubCategory[] = (categoriesData ?? []).map((cat) => ({
    id: String(cat.id),
    slug: String(cat.slug ?? ""),
    name_en: String(cat.name_en),
    name_am: String(cat.name_am ?? cat.name_en),
    sort_order: Number(cat.sort_order ?? 0),
    nominees: nomineesByCategory.get(String(cat.id)) ?? [],
  }));

  let votedCategoryIds: string[] = [];

  if (user && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = createSupabaseAdmin(
      process.env.NEXT_PUBLIC_SUPABASE_URL,
      process.env.SUPABASE_SERVICE_ROLE_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } }
    );
    const phoneOrFallback = user.phone || `user:${user.id}`;
    const voterPhoneHash = hashPhone(phoneOrFallback);
    const { data: userVotes } = await admin
      .from("votes")
      .select("category_id")
      .eq("voter_phone_hash", voterPhoneHash);

    votedCategoryIds = (userVotes ?? []).map((v) => String(v.category_id));
  }

  return (
    <HubClient
      categories={categories}
      totalVotes={totalVotes}
      isAuthenticated={Boolean(user)}
      userVoteCount={votedCategoryIds.length}
      votedCategoryIds={votedCategoryIds}
    />
  );
}
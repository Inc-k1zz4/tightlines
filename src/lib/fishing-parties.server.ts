import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { getSql } from "@/lib/db";
import { authMiddleware } from "@/lib/auth/middleware";

const partyInput = z.object({
  waterId: z.string().min(1).max(120),
  waterName: z.string().min(1).max(160),
  title: z.string().min(3).max(100),
  description: z.string().max(500).default(""),
  startsAt: z.string().datetime(),
  endsAt: z.string().datetime().optional(),
  maxAnglers: z.number().int().min(2).max(30).default(6),
  displayName: z.string().min(1).max(60),
});
const idInput = z.object({ partyId: z.string().min(1).max(100) });
const messageInput = z.object({
  partyId: z.string().min(1).max(100),
  message: z.string().trim().min(1).max(1000),
  displayName: z.string().min(1).max(60),
});

type FishingPartyListRow = {
  id: string;
  organiserId: string;
  organiserName: string;
  waterId: string;
  waterName: string;
  title: string;
  description: string;
  startsAt: string;
  endsAt: string | null;
  maxAnglers: number;
  status: string;
  createdAt: string;
  memberCount: number;
  isMember: boolean;
  isCheckedIn: boolean;
};

type FishingPartyMessageRow = {
  id: string;
  displayName: string;
  message: string;
  createdAt: string;
};

export const listFishingParties = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    const rows = await sql.query<FishingPartyListRow>(
      `SELECT p.id, p.organiser_id AS "organiserId", p.organiser_name AS "organiserName",
        p.water_id AS "waterId", p.water_name AS "waterName", p.title, p.description,
        p.starts_at::text AS "startsAt", p.ends_at::text AS "endsAt", p.max_anglers AS "maxAnglers",
        p.status, p.created_at::text AS "createdAt",
        COUNT(m.user_id) FILTER (WHERE m.status IN ('joined','checked_in'))::int AS "memberCount",
        COALESCE(BOOL_OR(m.user_id = $1 AND m.status IN ('joined','checked_in')), false) AS "isMember",
        COALESCE(BOOL_OR(m.user_id = $1 AND m.status = 'checked_in'), false) AS "isCheckedIn"
       FROM fishing_parties p
       LEFT JOIN fishing_party_members m ON m.party_id = p.id
       WHERE p.status = 'open' AND p.starts_at > now() - interval '24 hours'
       GROUP BY p.id ORDER BY p.starts_at ASC LIMIT 100`,
      [context.userId],
    );
    return rows;
  });

export const createFishingParty = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator(partyInput)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const id = crypto.randomUUID();
    await sql.query(
      `INSERT INTO fishing_parties
       (id, organiser_id, organiser_name, water_id, water_name, title, description, starts_at, ends_at, max_anglers)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)`,
      [id, context.userId, data.displayName, data.waterId, data.waterName, data.title,
        data.description, data.startsAt, data.endsAt ?? null, data.maxAnglers],
    );
    await sql.query(
      `INSERT INTO fishing_party_members (party_id,user_id,display_name) VALUES ($1,$2,$3)`,
      [id, context.userId, data.displayName],
    );
    return { id };
  });

export const joinFishingParty = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator(z.object({ ...idInput.shape, displayName: z.string().min(1).max(60) }))
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const parties = await sql.query<{ maxAnglers: number; memberCount: number; status: string }>(
      `SELECT p.max_anglers AS "maxAnglers",
        COUNT(m.user_id) FILTER (WHERE m.status IN ('joined','checked_in'))::int AS "memberCount",
        p.status FROM fishing_parties p LEFT JOIN fishing_party_members m ON m.party_id=p.id
       WHERE p.id=$1 GROUP BY p.id`,
      [data.partyId],
    );
    const party = parties[0];
    if (!party || party.status !== "open") throw new Error("This party is no longer available.");
    if (party.memberCount >= party.maxAnglers) throw new Error("This party is full.");
    await sql.query(
      `INSERT INTO fishing_party_members (party_id,user_id,display_name)
       VALUES ($1,$2,$3) ON CONFLICT (party_id,user_id)
       DO UPDATE SET display_name=EXCLUDED.display_name, status='joined', joined_at=now(), checked_in_at=NULL`,
      [data.partyId, context.userId, data.displayName],
    );
    return { ok: true };
  });

export const leaveFishingParty = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    await sql.query(
      `UPDATE fishing_party_members SET status='left', checked_in_at=NULL
       WHERE party_id=$1 AND user_id=$2`,
      [data.partyId, context.userId],
    );
    return { ok: true };
  });

export const checkInFishingParty = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const result = await sql.query(
      `UPDATE fishing_party_members SET status='checked_in', checked_in_at=now()
       WHERE party_id=$1 AND user_id=$2 AND status='joined' RETURNING party_id`,
      [data.partyId, context.userId],
    );
    if (!result.length) throw new Error("Join this party before checking in.");
    return { ok: true };
  });

export const listFishingPartyMessages = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .inputValidator(idInput)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const membership = await sql.query(
      `SELECT 1 FROM fishing_party_members WHERE party_id=$1 AND user_id=$2 AND status IN ('joined','checked_in')`,
      [data.partyId, context.userId],
    );
    if (!membership.length) throw new Error("Join this party to view its chat.");
    return sql.query<FishingPartyMessageRow>(
      `SELECT id, display_name AS "displayName", message, created_at::text AS "createdAt"
       FROM fishing_party_messages WHERE party_id=$1 ORDER BY created_at DESC LIMIT 100`,
      [data.partyId],
    );
  });

export const sendFishingPartyMessage = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .inputValidator(messageInput)
  .handler(async ({ data, context }) => {
    const sql = await getSql();
    const membership = await sql.query(
      `SELECT 1 FROM fishing_party_members WHERE party_id=$1 AND user_id=$2 AND status IN ('joined','checked_in')`,
      [data.partyId, context.userId],
    );
    if (!membership.length) throw new Error("Join this party before posting.");
    await sql.query(
      `INSERT INTO fishing_party_messages (id,party_id,user_id,display_name,message)
       VALUES ($1,$2,$3,$4,$5)`,
      [crypto.randomUUID(), data.partyId, context.userId, data.displayName, data.message],
    );
    return { ok: true };
  });

// Club system — create/join clubs + club & world chat
import { base44 } from "@/api/base44Client";

const CLUB_COLORS = [
  "from-primary to-accent",
  "from-cyan-500 to-blue-500",
  "from-amber-500 to-orange-500",
  "from-green-500 to-emerald-500",
  "from-rose-500 to-pink-500",
  "from-violet-500 to-purple-500",
];
const CLUB_EMOJIS = ["🎮", "🔥", "⚡", "🏆", "👑", "🚀", "💎", "🌟", "🐺", "🦅", "🐉", "🎯"];

function randomStyle() {
  return {
    emoji: CLUB_EMOJIS[Math.floor(Math.random() * CLUB_EMOJIS.length)],
    color: CLUB_COLORS[Math.floor(Math.random() * CLUB_COLORS.length)],
  };
}

export async function listClubs() {
  return base44.entities.Club.list("-member_count", 50);
}

export async function getMyMembership(userEmail) {
  const members = await base44.entities.ClubMember.filter({ user_email: userEmail });
  return members[0] || null;
}

export async function getMyClub(userEmail) {
  const m = await getMyMembership(userEmail);
  if (!m) return null;
  return base44.entities.Club.get(m.club_id);
}

export async function createClub({ name, description, founderEmail, founderName }) {
  const style = randomStyle();
  const club = await base44.entities.Club.create({
    name,
    description: description || "",
    emoji: style.emoji,
    color: style.color,
    founder_email: founderEmail,
    founder_name: founderName,
    member_count: 1,
  });
  await base44.entities.ClubMember.create({
    club_id: club.id,
    club_name: name,
    user_email: founderEmail,
    user_name: founderName,
    is_founder: true,
  });
  return club;
}

export async function joinClub(club, userEmail, userName) {
  const existing = await getMyMembership(userEmail);
  if (existing) throw new Error("Você já está em um clube");
  await base44.entities.ClubMember.create({
    club_id: club.id,
    club_name: club.name,
    user_email: userEmail,
    user_name: userName,
    is_founder: false,
  });
  await base44.entities.Club.update(club.id, { member_count: (club.member_count || 1) + 1 });
}

export async function leaveClub(club, membership) {
  await base44.entities.ClubMember.delete(membership.id);
  const newCount = Math.max(0, (club.member_count || 1) - 1);
  await base44.entities.Club.update(club.id, { member_count: newCount });
}

// ---- Club Chat ----
export async function getClubChat(clubId) {
  return base44.entities.ClubChat.filter({ club_id: clubId }, "-created_date", 50);
}

export async function sendClubChat(clubId, email, name, message) {
  return base44.entities.ClubChat.create({
    club_id: clubId,
    sender_email: email,
    sender_name: name,
    message,
  });
}

export function subscribeClubChat(clubId, cb) {
  return base44.entities.ClubChat.subscribe((event) => {
    if (event.data?.club_id === clubId) cb(event);
  });
}

// ---- World Chat ----
export async function getWorldChat() {
  return base44.entities.WorldChat.list("-created_date", 50);
}

export async function sendWorldChat(email, name, message) {
  return base44.entities.WorldChat.create({
    sender_email: email,
    sender_name: name,
    message,
  });
}

export function subscribeWorldChat(cb) {
  return base44.entities.WorldChat.subscribe((event) => cb(event));
}
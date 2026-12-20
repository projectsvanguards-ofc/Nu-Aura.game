// Online duel room operations backed by the DuelRoom entity
import { base44 } from "@/api/base44Client";

const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCode() {
  let code = "";
  for (let i = 0; i < 6; i++) code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return code;
}

export async function createRoom({ hostEmail, hostName, guestEmail = "", isFriend = false }) {
  return base44.entities.DuelRoom.create({
    code: generateCode(),
    host_email: hostEmail,
    host_name: hostName,
    guest_email: guestEmail,
    guest_name: "",
    status: "waiting",
    is_friend_challenge: isFriend,
    host_ready: false,
    guest_ready: false,
    round: 0,
    host_played: "",
    guest_played: "",
    host_wins: 0,
    guest_wins: 0,
    winner: "",
  });
}

export async function findRoomByCode(code) {
  const rooms = await base44.entities.DuelRoom.filter({ code });
  return rooms[0] || null;
}

export async function joinRoom(roomId, guestEmail, guestName) {
  return base44.entities.DuelRoom.update(roomId, {
    guest_email: guestEmail,
    guest_name: guestName,
    status: "playing",
  });
}

export async function getPendingChallenges(email) {
  return base44.entities.DuelRoom.filter({
    guest_email: email,
    status: "waiting",
    is_friend_challenge: true,
  });
}

export async function cancelRoom(roomId) {
  return base44.entities.DuelRoom.delete(roomId);
}

export async function getRoom(roomId) {
  return base44.entities.DuelRoom.get(roomId);
}

export async function updateRoom(roomId, data) {
  return base44.entities.DuelRoom.update(roomId, data);
}

// Subscribe to DuelRoom changes; callback receives the updated room when it matches roomId
export function subscribeRoom(roomId, onChange) {
  return base44.entities.DuelRoom.subscribe((event) => {
    if (event.data?.id === roomId) onChange(event.data);
  });
}
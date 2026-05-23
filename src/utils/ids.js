/** Backend may expose target user as userId or id */
export function getEntityUserId(entity) {
  if (!entity || typeof entity !== "object") return null;
  const id = entity.userid ?? entity.userId ?? entity.id;
  return id != null && String(id).length ? String(id) : null;
}

const pickFirst = (values) => {
  for (const value of values) {
    if (value != null && String(value).trim()) return String(value);
  }
  return null;
};

const normalizeId = (value) => (value != null && String(value).trim() ? String(value) : null);

/**
 * Resolve a backend User ID for chat/routing only.
 * Prefer real user id fields; keep legacy profile fallbacks only if no user id is exposed.
 */
export function getChatUserId(entity) {
  if (!entity || typeof entity !== "object") return null;

  const profile = entity.profile || entity.fromUser || entity.toUser || entity.user || null;

  return normalizeId(
    entity.userid ??
      entity.userId ??
      entity.otherUserId ??
      entity.matchUserId ??
      entity.matchedUserId ??
      entity.fromUserId ??
      entity.toUserId ??
      entity.senderId ??
      entity.receiverId ??
      profile?.userId ??
      entity.fromUser?.userId ??
      entity.toUser?.userId ??
      entity.sender?.userId ??
      entity.recipient?.userId ??
      entity.matchUser?.userId ??
      entity.profileId ??
      profile?.profileId ??
      profile?.id ??
      entity.id
  );
}

/**
 * Resolve the UI profile id separately from the chat user id.
 * This is only for display/navigation metadata.
 */
export function getChatProfileId(entity) {
  if (!entity || typeof entity !== "object") return null;

  const profile = entity.profile || entity.fromUser || entity.toUser || entity.user || null;

  return normalizeId(
    entity.profileId ??
      profile?.profileId ??
      profile?.id ??
      entity.profile?.id ??
      entity.fromUser?.id ??
      entity.toUser?.id ??
      entity.sender?.id ??
      entity.recipient?.id ??
      entity.matchUser?.id
  );
}

/**
 * Chat routing payload for the UI.
 */
export function getChatIdentity(entity) {
  const peerUserId = getChatUserId(entity);
  const peerProfileId = getChatProfileId(entity);
  return { peerUserId, peerProfileId };
}

/**
 * Resolve the real backend user id for request actions.
 * Supports direct `userid` values and nested profile ids returned by the API.
 */
export function getRequestActionUserId(entity, kind = "received") {
  if (!entity || typeof entity !== "object") return null;

  const profile = entity.profile || entity.fromUser || entity.toUser || entity.user || null;

  const candidatesByKind = {
    received: [
      entity.userid,
      entity.fromUserId,
      entity.senderId,
      profile?.userId,
      profile?.id,
      entity.fromUser?.userId,
      entity.sender?.userId,
      entity.fromUser?.id,
      entity.sender?.id,
      entity.userId,
    ],
    sent: [
      entity.userid,
      entity.toUserId,
      entity.receiverId,
      profile?.userId,
      profile?.id,
      entity.toUser?.userId,
      entity.recipient?.userId,
      entity.toUser?.id,
      entity.recipient?.id,
      entity.userId,
    ],
    matches: [
      entity.userid,
      profile?.userId,
      profile?.id,
      entity.userId,
      entity.otherUserId,
      entity.matchUserId,
      entity.matchedUserId,
      entity.toUserId,
      entity.fromUserId,
      entity.fromUser?.userId,
      entity.toUser?.userId,
      entity.fromUser?.id,
      entity.toUser?.id,
    ],
  };

  return normalizeId(candidatesByKind[kind]?.find((value) => value != null && String(value).trim()) ?? entity.userid ?? profile?.userId ?? profile?.id ?? entity.userId ?? entity.id);
}

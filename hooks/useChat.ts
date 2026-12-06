import { and, eq, inArray } from "@tanstack/db";
import { useLiveQuery } from "@tanstack/react-db";
import { useAuth } from "@tinycld/core/lib/auth";
import { useStore } from "@tinycld/core/lib/pocketbase";
import { useCurrentRole } from "@tinycld/core/lib/use-current-role";
import { useCallback, useMemo, useState } from "react";
import type {
	ChatChannel,
	ChatDmMessage,
	ChatDmThread,
	ChatMessage,
} from "../tinycld/chat/types";

function generateRecordId(): string {
	const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
	const bytes = new Uint8Array(15);
	crypto.getRandomValues(bytes);
	let id = "";
	for (let i = 0; i < 15; i++) {
		id += chars[bytes[i] % chars.length];
	}
	return id;
}

async function awaitStoreOp(opResult: unknown): Promise<void> {
	if (
		opResult &&
		typeof (opResult as { persisted?: Promise<unknown> }).persisted !==
			"undefined"
	) {
		await (opResult as { persisted: Promise<unknown> }).persisted;
	} else if (
		opResult &&
		typeof (opResult as Promise<unknown>).then === "function"
	) {
		await (opResult as Promise<unknown>);
	}
}

export function formatUserLabel(row: {
	id: string;
	name?: string | null;
	username?: string | null;
	email?: string | null;
}): string {
	return row.name || row.username || row.email || row.id;
}

function normalizeMembers(
	raw: unknown,
	userA: string,
	userB: string,
): string[] {
	const parsed = Array.isArray(raw)
		? raw
		: typeof raw === "string" && raw.trim().startsWith("[")
			? (JSON.parse(raw) as unknown[])
			: [];
	const combined = [
		...parsed.filter((v): v is string => typeof v === "string" && Boolean(v)),
		userA,
		userB,
	].filter(Boolean);
	return [...new Set(combined)].sort();
}

export function formatDmThreadTitle(
	thread: {
		title?: string;
		otherUserIds: string[];
	},
	userNames: Map<string, string>,
): string {
	const custom = thread.title?.trim();
	if (custom) return custom;
	if (thread.otherUserIds.length === 0) return "Direct Message";
	return thread.otherUserIds.map((id) => userNames.get(id) ?? id).join(", ");
}

export function useChatUsers(options?: { enabled?: boolean }) {
	const enabled = options?.enabled !== false;
	const [usersStore] = useStore("users");
	const { user } = useAuth({ throwIfAnon: false });

	const { data: rows = [], isLoading } = useLiveQuery({
		queryKey: ["chat_dm_candidates", enabled ? "enabled" : "disabled"],
		query: (q) => {
			if (!enabled || !user?.id) return null;
			return q
				.from({ u: usersStore })
				.where(({ u }) =>
					and(
						inArray(u.role, ["owner", "admin", "member"]),
						eq(u.disabled, false),
					),
				)
				.orderBy(({ u }) => u.name, "asc")
				.select(({ u }) => ({
					id: u.id,
					name: u.name,
					username: u.username,
					email: u.email,
				}));
		},
	});

	const users = useMemo(
		() =>
			rows
				.filter((row) => row.id !== user?.id)
				.map((row) => ({
					id: row.id,
					label: formatUserLabel(row),
				})),
		[rows, user?.id],
	);

	return { users, isLoading };
}

export function useUserNames(userIds: readonly string[]): Map<string, string> {
	const [usersStore] = useStore("users");
	const sortedIds = [...new Set(userIds.filter(Boolean))].sort().join(",");

	const { data: rows = [] } = useLiveQuery({
		queryKey: ["chat_user_names", sortedIds],
		query: (q) => {
			if (!sortedIds) return null;
			return q
				.from({ u: usersStore })
				.where(({ u }) => inArray(u.id, sortedIds.split(",")))
				.select(({ u }) => ({
					id: u.id,
					name: u.name,
					username: u.username,
					email: u.email,
				}));
		},
	});

	return useMemo(
		() => new Map(rows.map((row) => [row.id, formatUserLabel(row)])),
		[rows],
	);
}

export function useChatChannels() {
	const [channelsStore] = useStore("chat_channels");
	const { user } = useAuth({ throwIfAnon: false });
	const [isCreating, setIsCreating] = useState(false);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const { data: channels = [], isLoading } = useLiveQuery({
		query: (q) =>
			q
				.from({ channel: channelsStore })
				.orderBy(({ channel }) => channel.created, "asc")
				.select(({ channel }) => ({
					id: channel.id,
					name: channel.name,
					description: channel.description,
					owner: channel.owner,
					created: channel.created,
					updated: channel.updated,
				})),
	});

	const createChannel = useCallback(
		async (input: {
			name: string;
			description?: string;
		}): Promise<ChatChannel | null> => {
			const trimmedName = input.name.trim();
			if (!trimmedName) {
				setError("Channel name is required.");
				return null;
			}
			if (!user?.id) {
				setError("You must be signed in to create a channel.");
				return null;
			}

			setIsCreating(true);
			setError(null);
			try {
				const draft = {
					id: generateRecordId(),
					name: trimmedName,
					description: input.description?.trim() ?? "",
					owner: user.id,
				};
				const tx = channelsStore.insert(draft);
				await awaitStoreOp(tx);
				return draft as ChatChannel;
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to create channel.",
				);
				return null;
			} finally {
				setIsCreating(false);
			}
		},
		[channelsStore, user?.id],
	);

	const deleteChannel = useCallback(
		async (channelId: string): Promise<boolean> => {
			if (!channelId) return false;
			setDeletingId(channelId);
			setError(null);
			try {
				const tx = channelsStore.delete(channelId);
				await awaitStoreOp(tx);
				return true;
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to delete channel.",
				);
				return false;
			} finally {
				setDeletingId(null);
			}
		},
		[channelsStore],
	);

	return {
		channels,
		isLoading,
		isCreating,
		deletingId,
		error,
		createChannel,
		deleteChannel,
	};
}

export function useChannelMessages(channelId: string | undefined) {
	const [messagesStore] = useStore("chat_messages");
	const { user } = useAuth({ throwIfAnon: false });
	const [isSending, setIsSending] = useState(false);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const { data: allMessages = [], isLoading } = useLiveQuery({
		queryKey: ["chat_messages", channelId ?? ""],
		query: (q) =>
			channelId
				? q
						.from({ msg: messagesStore })
						.where(({ msg }) => eq(msg.channel, channelId))
						.orderBy(({ msg }) => msg.created, "asc")
						.select(({ msg }) => ({
							id: msg.id,
							channel: msg.channel,
							author: msg.author,
							body: msg.body,
							parent_id: msg.parent_id,
							created: msg.created,
							updated: msg.updated,
						}))
				: null,
	});

	const messages = useMemo(
		() => allMessages.filter((m) => !m.parent_id),
		[allMessages],
	);

	const repliesByParent = useMemo(() => {
		const map = new Map<string, ChatMessage[]>();
		for (const msg of allMessages) {
			if (!msg.parent_id) continue;
			const list = map.get(msg.parent_id) ?? [];
			list.push(msg);
			map.set(msg.parent_id, list);
		}
		return map;
	}, [allMessages]);

	const sendMessage = useCallback(
		async (body: string, parentId?: string): Promise<ChatMessage | null> => {
			const trimmedBody = body.trim();
			if (!trimmedBody) return null;
			if (!channelId) {
				setError("Missing channel ID.");
				return null;
			}
			if (!user?.id) {
				setError("You must be signed in to send a message.");
				return null;
			}

			setIsSending(true);
			setError(null);
			try {
				const draft: Record<string, string> = {
					id: generateRecordId(),
					channel: channelId,
					author: user.id,
					body: trimmedBody,
				};
				if (parentId) {
					draft.parent_id = parentId;
				}
				const tx = messagesStore.insert(draft as ChatMessage);
				await awaitStoreOp(tx);
				return draft as ChatMessage;
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to send message.",
				);
				return null;
			} finally {
				setIsSending(false);
			}
		},
		[messagesStore, channelId, user?.id],
	);

	const deleteMessage = useCallback(
		async (messageId: string): Promise<boolean> => {
			if (!messageId) return false;
			setDeletingId(messageId);
			setError(null);
			try {
				const tx = messagesStore.delete(messageId);
				await awaitStoreOp(tx);
				return true;
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to delete message.",
				);
				return false;
			} finally {
				setDeletingId(null);
			}
		},
		[messagesStore],
	);

	return {
		messages,
		allMessages,
		repliesByParent,
		isLoading,
		isSending,
		deletingId,
		error,
		sendMessage,
		deleteMessage,
	};
}

export function useDirectMessages() {
	const [threadsStore] = useStore("chat_dm_threads");
	const { user } = useAuth({ throwIfAnon: false });
	const { role, isReady: isRoleReady } = useCurrentRole();
	const [isOpening, setIsOpening] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const authRole = (user as { role?: string } | null)?.role ?? null;
	const effectiveRole = role ?? authRole;
	const isGuest = effectiveRole === "guest";
	const canCreateDm =
		Boolean(user?.id) && !isGuest && (isRoleReady || Boolean(authRole));

	const { data: allThreads = [], isLoading } = useLiveQuery({
		query: (q) =>
			q
				.from({ t: threadsStore })
				.orderBy(({ t }) => t.updated, "desc")
				.select(({ t }) => ({
					id: t.id,
					user_a: t.user_a,
					user_b: t.user_b,
					members: t.members,
					title: t.title,
					created: t.created,
					updated: t.updated,
				})),
	});

	const threads = useMemo(() => {
		if (!user?.id) return [];
		return allThreads
			.map((t) => {
				const members = normalizeMembers(t.members, t.user_a, t.user_b);
				const otherUserIds = members.filter((id) => id !== user.id);
				return {
					...t,
					members,
					otherUserIds,
					otherUserId: otherUserIds[0] ?? t.user_a,
					isGroup: members.length > 2,
				};
			})
			.filter((t) => t.members.includes(user.id));
	}, [allThreads, user?.id]);

	const openOrCreateDm = useCallback(
		async (
			targetUserIds: string | readonly string[],
			title?: string,
		): Promise<ChatDmThread | null> => {
			if (!user?.id) {
				setError("You must be signed in to start a DM.");
				return null;
			}
			if (!canCreateDm) {
				setError("Guest accounts cannot create direct messages.");
				return null;
			}

			const rawIds =
				typeof targetUserIds === "string"
					? [targetUserIds]
					: [...targetUserIds];
			const others = [
				...new Set(rawIds.filter((id) => Boolean(id) && id !== user.id)),
			];
			if (others.length === 0) {
				setError("Select at least one other user to message.");
				return null;
			}

			const sortedMembers = [...new Set([user.id, ...others])].sort();
			const trimmedTitle = title?.trim() ?? "";

			const existing = threads.find((t) => {
				const sameMembers =
					t.members.length === sortedMembers.length &&
					t.members.every((m, i) => m === sortedMembers[i]);
				if (!sameMembers) return false;
				if (trimmedTitle) {
					return (t.title ?? "").trim() === trimmedTitle;
				}
				return true;
			});
			if (existing) {
				return existing;
			}

			setIsOpening(true);
			setError(null);
			try {
				const draft: Record<string, unknown> = {
					id: generateRecordId(),
					user_a: user.id,
					user_b: others[0],
					members: sortedMembers,
					title: trimmedTitle,
				};
				const tx = threadsStore.insert(draft as ChatDmThread);
				await awaitStoreOp(tx);
				return draft as ChatDmThread;
			} catch (err) {
				setError(
					err instanceof Error
						? err.message
						: "Failed to start direct message.",
				);
				return null;
			} finally {
				setIsOpening(false);
			}
		},
		[threadsStore, threads, user?.id, canCreateDm],
	);

	return {
		threads,
		isLoading,
		isOpening,
		canCreateDm,
		error,
		openOrCreateDm,
	};
}

export function useDmThreadMessages(threadId: string | undefined) {
	const [messagesStore] = useStore("chat_dm_messages");
	const { user } = useAuth({ throwIfAnon: false });
	const [isSending, setIsSending] = useState(false);
	const [deletingId, setDeletingId] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	const { data: allMessages = [], isLoading } = useLiveQuery({
		queryKey: ["chat_dm_messages", threadId ?? ""],
		query: (q) =>
			threadId
				? q
						.from({ msg: messagesStore })
						.where(({ msg }) => eq(msg.thread, threadId))
						.orderBy(({ msg }) => msg.created, "asc")
						.select(({ msg }) => ({
							id: msg.id,
							thread: msg.thread,
							author: msg.author,
							body: msg.body,
							parent_id: msg.parent_id,
							created: msg.created,
							updated: msg.updated,
						}))
				: null,
	});

	const messages = useMemo(
		() => allMessages.filter((m) => !m.parent_id),
		[allMessages],
	);

	const repliesByParent = useMemo(() => {
		const map = new Map<string, ChatDmMessage[]>();
		for (const msg of allMessages) {
			if (!msg.parent_id) continue;
			const list = map.get(msg.parent_id) ?? [];
			list.push(msg);
			map.set(msg.parent_id, list);
		}
		return map;
	}, [allMessages]);

	const sendDmMessage = useCallback(
		async (body: string, parentId?: string): Promise<ChatDmMessage | null> => {
			const trimmedBody = body.trim();
			if (!trimmedBody) return null;
			if (!threadId) {
				setError("Missing DM thread ID.");
				return null;
			}
			if (!user?.id) {
				setError("You must be signed in to send a message.");
				return null;
			}

			setIsSending(true);
			setError(null);
			try {
				const draft: Record<string, string> = {
					id: generateRecordId(),
					thread: threadId,
					author: user.id,
					body: trimmedBody,
				};
				if (parentId) {
					draft.parent_id = parentId;
				}
				const tx = messagesStore.insert(draft as ChatDmMessage);
				await awaitStoreOp(tx);
				return draft as ChatDmMessage;
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to send message.",
				);
				return null;
			} finally {
				setIsSending(false);
			}
		},
		[messagesStore, threadId, user?.id],
	);

	const deleteDmMessage = useCallback(
		async (messageId: string): Promise<boolean> => {
			if (!messageId) return false;
			setDeletingId(messageId);
			setError(null);
			try {
				const tx = messagesStore.delete(messageId);
				await awaitStoreOp(tx);
				return true;
			} catch (err) {
				setError(
					err instanceof Error ? err.message : "Failed to delete message.",
				);
				return false;
			} finally {
				setDeletingId(null);
			}
		},
		[messagesStore],
	);

	return {
		messages,
		allMessages,
		repliesByParent,
		isLoading,
		isSending,
		deletingId,
		error,
		sendDmMessage,
		deleteDmMessage,
	};
}

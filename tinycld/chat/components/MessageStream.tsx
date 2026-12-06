import { useAuth } from "@tinycld/core/lib/auth";
import { useCurrentRole } from "@tinycld/core/lib/use-current-role";
import { CornerUpLeft, MessageSquare, Trash2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ConfirmModal } from "./ConfirmModal";
import { MessageBody } from "./MessageBody";

export interface ChatMessageItem {
	id: string;
	author: string;
	body: string;
	parent_id?: string;
	created?: string;
}

const BUBBLE_THEME = {
	canvas: "#1d1e22",
	incomingBg: "#2b2d33",
	incomingBorder: "#383b43",
	outgoingBg: "#3d4056",
	outgoingBorder: "#4d516c",
	elevated: "#2e3139",
	text: "#f5f6f8",
	muted: "#a5abb8",
	subtle: "#878d9a",
	accent: "#8b93ff",
	danger: "#f87171",
	avatarBg: "#e7c6d4",
	avatarText: "#2a1f25",
};

export function getInitials(label: string): string {
	const clean = label.trim();
	if (!clean) return "?";
	const parts = clean.split(/\s+/);
	if (parts.length >= 2) {
		return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
	}
	return clean.slice(0, 2).toUpperCase();
}

export function formatTime(created?: string): string | null {
	if (!created) return null;
	const d = new Date(created);
	if (Number.isNaN(d.getTime())) return null;
	return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function getDayDiffFromToday(created?: string): number | null {
	if (!created) return null;
	const d = new Date(created);
	if (Number.isNaN(d.getTime())) return null;

	const now = new Date();
	const startOfToday = new Date(
		now.getFullYear(),
		now.getMonth(),
		now.getDate(),
	);
	const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
	return {
		date: d,
		now,
		diffDays: Math.round(
			(startOfToday.getTime() - startOfDay.getTime()) / 86400000,
		),
	}.diffDays;
}

function formatDayAndTime(created?: string): string | null {
	if (!created) return null;
	const d = new Date(created);
	if (Number.isNaN(d.getTime())) return null;

	const diffDays = getDayDiffFromToday(created);
	const timePart = d.toLocaleTimeString([], {
		hour: "numeric",
		minute: "2-digit",
	});

	if (diffDays === 0) return `Today ${timePart}`;
	if (diffDays === 1) return `Yesterday ${timePart}`;

	const weekday = d.toLocaleDateString([], { weekday: "long" });
	return `${weekday} ${timePart}`;
}

function getDateKey(created?: string): string {
	if (!created) return "";
	const d = new Date(created);
	if (Number.isNaN(d.getTime())) return "";
	return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function formatDateDivider(created?: string): string | null {
	if (!created) return null;
	const d = new Date(created);
	if (Number.isNaN(d.getTime())) return null;

	const now = new Date();
	const diffDays = getDayDiffFromToday(created);

	if (diffDays === 0) return "Today";
	if (diffDays === 1) return "Yesterday";

	return d.toLocaleDateString([], {
		weekday: "long",
		month: "long",
		day: "numeric",
		...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
	});
}

function MessageDateDivider({ label }: { label: string | null }) {
	if (!label) return null;
	return (
		<View className="items-center my-3">
			<Text
				style={{
					color: BUBBLE_THEME.subtle,
					fontSize: 11.5,
					fontWeight: "500",
				}}
			>
				{label}
			</Text>
		</View>
	);
}

function MessageThreadPill({
	msg,
	replies,
	onOpenThread,
}: {
	msg: ChatMessageItem;
	replies: ChatMessageItem[];
	onOpenThread?: (message: ChatMessageItem) => void;
}) {
	if (replies.length === 0 || !onOpenThread) return null;
	const lastReply = replies[replies.length - 1];
	const lastReplyTime = formatTime(lastReply?.created);
	const replyNoun = replies.length === 1 ? "reply" : "replies";

	return (
		<Pressable
			onPress={() => onOpenThread(msg)}
			className="flex-row items-center gap-1.5 self-start mt-0.5"
			style={{
				backgroundColor: BUBBLE_THEME.canvas,
				borderWidth: 1,
				borderColor: BUBBLE_THEME.incomingBorder,
				borderRadius: 6,
				paddingHorizontal: 7,
				paddingVertical: 3,
			}}
		>
			<MessageSquare size={11} color={BUBBLE_THEME.accent} />
			<Text
				style={{
					color: BUBBLE_THEME.accent,
					fontSize: 11.5,
					fontWeight: "600",
				}}
			>
				{replies.length} {replyNoun}
			</Text>
			{lastReplyTime ? (
				<Text
					style={{
						color: BUBBLE_THEME.subtle,
						fontSize: 10.5,
					}}
				>
					Last reply {lastReplyTime}
				</Text>
			) : null}
		</Pressable>
	);
}

interface MessageActionBarProps {
	msg: ChatMessageItem;
	isOwn: boolean;
	canDelete: boolean;
	isDeleting: boolean;
	onOpenThread?: (message: ChatMessageItem) => void;
	onEnterRow: (id: string) => void;
	onLeaveRow: (id: string) => void;
	onRequestDelete: (message: ChatMessageItem) => void;
}

function MessageActionBar({
	msg,
	isOwn,
	canDelete,
	isDeleting,
	onOpenThread,
	onEnterRow,
	onLeaveRow,
	onRequestDelete,
}: MessageActionBarProps) {
	return (
		<View
			// @ts-expect-error web pointer events keep toolbar active when hovering buttons
			onPointerEnter={() => onEnterRow(msg.id)}
			onPointerLeave={() => onLeaveRow(msg.id)}
			className="flex-row items-center gap-0.5"
			style={{
				position: "absolute",
				right: isOwn ? 0 : undefined,
				left: isOwn ? undefined : 38,
				top: -12,
				backgroundColor: BUBBLE_THEME.elevated,
				borderWidth: 1,
				borderColor: BUBBLE_THEME.outgoingBorder,
				borderRadius: 6,
				paddingHorizontal: 4,
				paddingVertical: 2,
				zIndex: 20,
			}}
		>
			{onOpenThread ? (
				<Pressable
					onHoverIn={() => onEnterRow(msg.id)}
					onPress={() => {
						onEnterRow(msg.id);
						onOpenThread(msg);
					}}
					accessibilityLabel="Reply in thread"
					style={{
						paddingHorizontal: 6,
						paddingVertical: 3,
						borderRadius: 4,
					}}
					className="flex-row items-center gap-1"
				>
					<CornerUpLeft size={12} color={BUBBLE_THEME.muted} />
					<Text
						style={{
							color: BUBBLE_THEME.text,
							fontSize: 11,
							fontWeight: "600",
						}}
					>
						Reply
					</Text>
				</Pressable>
			) : null}

			{canDelete ? (
				<Pressable
					onHoverIn={() => onEnterRow(msg.id)}
					onPress={() => {
						onEnterRow(msg.id);
						onRequestDelete(msg);
					}}
					disabled={isDeleting}
					accessibilityLabel="Delete message"
					style={{
						paddingHorizontal: 6,
						paddingVertical: 3,
						borderRadius: 4,
					}}
					className="flex-row items-center gap-1"
				>
					<Trash2 size={12} color={BUBBLE_THEME.danger} />
					<Text
						style={{
							color: BUBBLE_THEME.danger,
							fontSize: 11,
							fontWeight: "600",
						}}
					>
						{isDeleting ? "Deleting..." : "Delete"}
					</Text>
				</Pressable>
			) : null}
		</View>
	);
}

interface MessageStreamRowProps {
	msg: ChatMessageItem;
	prev: ChatMessageItem | undefined;
	userId: string | undefined;
	canModerate: boolean;
	userNames: Map<string, string>;
	replies: ChatMessageItem[];
	isDeleting: boolean;
	isHovered: boolean;
	compact: boolean;
	onOpenThread?: (message: ChatMessageItem) => void;
	onEnterRow: (id: string) => void;
	onLeaveRow: (id: string) => void;
	onRequestDelete: (message: ChatMessageItem) => void;
}

function MessageStreamRow({
	msg,
	prev,
	userId,
	canModerate,
	userNames,
	replies,
	isDeleting,
	isHovered,
	compact,
	onOpenThread,
	onEnterRow,
	onLeaveRow,
	onRequestDelete,
}: MessageStreamRowProps) {
	const dateKey = getDateKey(msg.created);
	const prevDateKey = prev ? getDateKey(prev.created) : "";
	const showDateDivider = Boolean(dateKey && dateKey !== prevDateKey);
	const dateLabel = showDateDivider ? formatDateDivider(msg.created) : null;

	const isOwn = Boolean(userId && msg.author === userId);
	const canDelete = isOwn || canModerate;
	const isGrouped = Boolean(
		prev && !showDateDivider && prev.author === msg.author,
	);
	const authorName = userNames.get(msg.author) ?? msg.author;
	const stampLabel = formatDayAndTime(msg.created);
	const showActions =
		(isHovered || isDeleting) && (Boolean(onOpenThread) || canDelete);

	return (
		<View>
			<MessageDateDivider label={dateLabel} />

			<View
				// @ts-expect-error web pointer events keep hover stable across child buttons
				onPointerEnter={() => onEnterRow(msg.id)}
				onPointerLeave={() => onLeaveRow(msg.id)}
				style={{
					position: "relative",
					marginTop: isGrouped ? 3 : 12,
					alignItems: isOwn ? "flex-end" : "flex-start",
				}}
			>
				{!isGrouped ? (
					<View
						className="flex-row items-center gap-2 mb-1"
						style={{
							paddingLeft: isOwn ? 0 : 38,
						}}
					>
						{!isOwn ? (
							<Text
								style={{
									color: BUBBLE_THEME.subtle,
									fontSize: 11.5,
									fontWeight: "500",
								}}
							>
								{authorName}
							</Text>
						) : null}
						{stampLabel ? (
							<Text
								style={{
									color: BUBBLE_THEME.subtle,
									fontSize: 11.5,
								}}
							>
								{stampLabel}
							</Text>
						) : null}
					</View>
				) : null}

				<View
					className="flex-row items-start gap-2.5"
					style={{
						maxWidth: compact ? "92%" : "76%",
						justifyContent: isOwn ? "flex-end" : "flex-start",
					}}
				>
					{!isOwn ? (
						!isGrouped ? (
							<View
								style={{
									width: 28,
									height: 28,
									borderRadius: 999,
									backgroundColor: BUBBLE_THEME.avatarBg,
									alignItems: "center",
									justifyContent: "center",
									marginTop: 2,
								}}
							>
								<Text
									style={{
										color: BUBBLE_THEME.avatarText,
										fontSize: 10.5,
										fontWeight: "700",
									}}
								>
									{getInitials(authorName)}
								</Text>
							</View>
						) : (
							<View style={{ width: 28 }} />
						)
					) : null}

					<Pressable
						onHoverIn={() => onEnterRow(msg.id)}
						onHoverOut={() => onLeaveRow(msg.id)}
						style={{
							backgroundColor: isOwn
								? BUBBLE_THEME.outgoingBg
								: BUBBLE_THEME.incomingBg,
							borderWidth: 1,
							borderColor: isOwn
								? BUBBLE_THEME.outgoingBorder
								: BUBBLE_THEME.incomingBorder,
							borderRadius: 10,
							paddingHorizontal: 13,
							paddingVertical: 8,
						}}
						className="gap-1.5"
					>
						<MessageBody body={msg.body} />
						<MessageThreadPill
							msg={msg}
							replies={replies}
							onOpenThread={onOpenThread}
						/>
					</Pressable>
				</View>

				{showActions ? (
					<MessageActionBar
						msg={msg}
						isOwn={isOwn}
						canDelete={canDelete}
						isDeleting={isDeleting}
						onOpenThread={onOpenThread}
						onEnterRow={onEnterRow}
						onLeaveRow={onLeaveRow}
						onRequestDelete={onRequestDelete}
					/>
				) : null}
			</View>
		</View>
	);
}

export function MessageStream({
	messages,
	repliesByParent,
	userNames,
	isLoading,
	emptyText,
	deletingId,
	onDeleteMessage,
	onOpenThread,
	compact = false,
}: {
	messages: ChatMessageItem[];
	repliesByParent?: Map<string, ChatMessageItem[]>;
	userNames: Map<string, string>;
	isLoading: boolean;
	emptyText: string;
	deletingId: string | null;
	onDeleteMessage: (id: string) => Promise<unknown> | undefined;
	onOpenThread?: (message: ChatMessageItem) => void;
	compact?: boolean;
}) {
	const { user } = useAuth({ throwIfAnon: false });
	const { role } = useCurrentRole();
	const authRole = (user as { role?: string } | null)?.role ?? null;
	const effectiveRole = role ?? authRole;
	const canModerate = effectiveRole === "owner" || effectiveRole === "admin";
	const [hoveredId, setHoveredId] = useState<string | null>(null);
	const [pendingDeleteMsg, setPendingDeleteMsg] =
		useState<ChatMessageItem | null>(null);
	const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		return () => {
			if (leaveTimerRef.current) {
				clearTimeout(leaveTimerRef.current);
			}
		};
	}, []);

	const enterRow = (id: string) => {
		if (leaveTimerRef.current) {
			clearTimeout(leaveTimerRef.current);
			leaveTimerRef.current = null;
		}
		setHoveredId(id);
	};

	const scheduleLeaveRow = (id: string) => {
		if (leaveTimerRef.current) {
			clearTimeout(leaveTimerRef.current);
		}
		leaveTimerRef.current = setTimeout(() => {
			setHoveredId((curr) => (curr === id ? null : curr));
			leaveTimerRef.current = null;
		}, 180);
	};

	const handleConfirmDelete = async () => {
		if (!pendingDeleteMsg) return;
		const targetId = pendingDeleteMsg.id;
		setPendingDeleteMsg(null);
		await onDeleteMessage(targetId);
	};

	if (isLoading) {
		return (
			<ScrollView
				className="flex-1"
				style={{ backgroundColor: BUBBLE_THEME.canvas }}
				contentContainerStyle={{ padding: 16 }}
			>
				<Text style={{ color: BUBBLE_THEME.muted, fontSize: 13 }}>
					Loading messages...
				</Text>
			</ScrollView>
		);
	}

	if (messages.length === 0) {
		return (
			<ScrollView
				className="flex-1"
				style={{ backgroundColor: BUBBLE_THEME.canvas }}
				contentContainerStyle={{ padding: 16 }}
			>
				<Text style={{ color: BUBBLE_THEME.muted, fontSize: 13 }}>
					{emptyText}
				</Text>
			</ScrollView>
		);
	}

	return (
		<>
			<ScrollView
				className="flex-1"
				style={{ backgroundColor: BUBBLE_THEME.canvas }}
				contentContainerStyle={{
					paddingHorizontal: compact ? 14 : 24,
					paddingTop: 12,
					paddingBottom: 18,
				}}
			>
				{messages.map((msg, idx) => (
					<MessageStreamRow
						key={msg.id}
						msg={msg}
						prev={idx > 0 ? messages[idx - 1] : undefined}
						userId={user?.id}
						canModerate={canModerate}
						userNames={userNames}
						replies={repliesByParent?.get(msg.id) ?? []}
						isDeleting={deletingId === msg.id}
						isHovered={hoveredId === msg.id}
						compact={compact}
						onOpenThread={onOpenThread}
						onEnterRow={enterRow}
						onLeaveRow={scheduleLeaveRow}
						onRequestDelete={setPendingDeleteMsg}
					/>
				))}
			</ScrollView>

			<ConfirmModal
				visible={Boolean(pendingDeleteMsg)}
				title="Delete message?"
				description={
					pendingDeleteMsg
						? `Remove message from ${userNames.get(pendingDeleteMsg.author) ?? pendingDeleteMsg.author}? This cannot be undone.`
						: ""
				}
				confirmLabel="Delete message"
				isBusy={Boolean(deletingId)}
				onConfirm={() => {
					void handleConfirmDelete();
				}}
				onCancel={() => setPendingDeleteMsg(null)}
			/>
		</>
	);
}

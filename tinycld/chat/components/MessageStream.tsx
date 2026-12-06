import { CornerUpLeft, MessageSquare, Trash2 } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { MessageBody } from "./MessageBody";

export interface ChatMessageItem {
	id: string;
	author: string;
	body: string;
	parent_id?: string;
	created?: string;
}

const SLATE = {
	canvas: "#1e1f22",
	surface: "#27292e",
	hover: "#26282d",
	border: "#34373e",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	subtle: "#787e8a",
	accent: "#60a5fa",
	danger: "#f87171",
	avatarBg: "#2e3138",
	avatarBorder: "#454952",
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
	const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
	const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate());
	const diffDays = Math.round(
		(startOfToday.getTime() - startOfDay.getTime()) / 86400000,
	);

	if (diffDays === 0) return "Today";
	if (diffDays === 1) return "Yesterday";

	return d.toLocaleDateString([], {
		weekday: "long",
		month: "long",
		day: "numeric",
		...(d.getFullYear() !== now.getFullYear() ? { year: "numeric" } : {}),
	});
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
	onDeleteMessage: (id: string) => Promise<unknown> | void;
	onOpenThread?: (message: ChatMessageItem) => void;
	compact?: boolean;
}) {
	const [hoveredId, setHoveredId] = useState<string | null>(null);

	if (isLoading) {
		return (
			<ScrollView
				className="flex-1"
				style={{ backgroundColor: SLATE.canvas }}
				contentContainerStyle={{ padding: 16 }}
			>
				<Text style={{ color: SLATE.muted, fontSize: 13 }}>
					Loading messages...
				</Text>
			</ScrollView>
		);
	}

	if (messages.length === 0) {
		return (
			<ScrollView
				className="flex-1"
				style={{ backgroundColor: SLATE.canvas }}
				contentContainerStyle={{ padding: 16 }}
			>
				<Text style={{ color: SLATE.muted, fontSize: 13 }}>{emptyText}</Text>
			</ScrollView>
		);
	}

	return (
		<ScrollView
			className="flex-1"
			style={{ backgroundColor: SLATE.canvas }}
			contentContainerStyle={{ paddingVertical: 12 }}
		>
			{messages.map((msg, idx) => {
				const prev = idx > 0 ? messages[idx - 1] : undefined;
				const dateKey = getDateKey(msg.created);
				const prevDateKey = prev ? getDateKey(prev.created) : "";
				const showDateDivider = Boolean(dateKey && dateKey !== prevDateKey);
				const dateLabel = showDateDivider
					? formatDateDivider(msg.created)
					: null;

				const isGrouped = Boolean(
					prev && !showDateDivider && prev.author === msg.author,
				);
				const authorName = userNames.get(msg.author) ?? msg.author;
				const timeLabel = formatTime(msg.created);
				const isDeleting = deletingId === msg.id;
				const isHovered = hoveredId === msg.id;
				const showActions = isHovered || isDeleting;

				const replies = repliesByParent?.get(msg.id) ?? [];
				const lastReply =
					replies.length > 0 ? replies[replies.length - 1] : undefined;
				const lastReplyTime = formatTime(lastReply?.created);

				return (
					<View key={msg.id}>
						{dateLabel ? (
							<View
								className="flex-row items-center my-3"
								style={{ paddingHorizontal: compact ? 14 : 18 }}
							>
								<View
									className="flex-1"
									style={{ height: 1, backgroundColor: SLATE.border }}
								/>
								<View
									style={{
										backgroundColor: SLATE.surface,
										borderWidth: 1,
										borderColor: SLATE.border,
										borderRadius: 999,
										paddingHorizontal: 12,
										paddingVertical: 3,
										marginHorizontal: 10,
									}}
								>
									<Text
										style={{
											color: SLATE.muted,
											fontSize: 11,
											fontWeight: "600",
										}}
									>
										{dateLabel}
									</Text>
								</View>
								<View
									className="flex-1"
									style={{ height: 1, backgroundColor: SLATE.border }}
								/>
							</View>
						) : null}

						<Pressable
							onHoverIn={() => setHoveredId(msg.id)}
							onHoverOut={() =>
								setHoveredId((curr) => (curr === msg.id ? null : curr))
							}
							style={{
								backgroundColor: isHovered ? SLATE.hover : "transparent",
								paddingHorizontal: compact ? 14 : 18,
								paddingTop: isGrouped ? 2 : 10,
								paddingBottom: isGrouped ? 2 : 6,
							}}
						>
							<View className="flex-row items-start gap-3">
								{isGrouped ? (
									<View
										style={{ width: 34, alignItems: "center", paddingTop: 2 }}
									>
										{timeLabel && isHovered ? (
											<Text style={{ color: SLATE.subtle, fontSize: 10 }}>
												{timeLabel}
											</Text>
										) : null}
									</View>
								) : (
									<View
										style={{
											width: 34,
											height: 34,
											borderRadius: 8,
											backgroundColor: SLATE.avatarBg,
											borderWidth: 1,
											borderColor: SLATE.avatarBorder,
											alignItems: "center",
											justifyContent: "center",
											marginTop: 1,
										}}
									>
										<Text
											style={{
												color: SLATE.text,
												fontSize: 12,
												fontWeight: "700",
											}}
										>
											{getInitials(authorName)}
										</Text>
									</View>
								)}

								<View className="flex-1 min-w-0 gap-1">
									{!isGrouped ? (
										<View className="flex-row items-baseline gap-2">
											<Text
												style={{
													color: SLATE.text,
													fontSize: 14,
													fontWeight: "700",
												}}
											>
												{authorName}
											</Text>
											{timeLabel ? (
												<Text style={{ color: SLATE.subtle, fontSize: 11 }}>
													{timeLabel}
												</Text>
											) : null}
										</View>
									) : null}

									<MessageBody body={msg.body} />

									{replies.length > 0 && onOpenThread ? (
										<Pressable
											onPress={() => onOpenThread(msg)}
											className="flex-row items-center gap-2 self-start mt-1"
											style={{
												backgroundColor: SLATE.surface,
												borderWidth: 1,
												borderColor: SLATE.border,
												borderRadius: 6,
												paddingHorizontal: 8,
												paddingVertical: 4,
											}}
										>
											<MessageSquare size={12} color={SLATE.accent} />
											<Text
												style={{
													color: SLATE.accent,
													fontSize: 12,
													fontWeight: "600",
												}}
											>
												{replies.length}{" "}
												{replies.length === 1 ? "reply" : "replies"}
											</Text>
											{lastReplyTime ? (
												<Text style={{ color: SLATE.subtle, fontSize: 11 }}>
													Last reply {lastReplyTime}
												</Text>
											) : null}
										</Pressable>
									) : null}
								</View>

								{showActions ? (
									<View
										className="flex-row items-center gap-1"
										style={{
											backgroundColor: SLATE.surface,
											borderWidth: 1,
											borderColor: SLATE.border,
											borderRadius: 6,
											paddingHorizontal: 4,
											paddingVertical: 2,
										}}
									>
										{onOpenThread ? (
											<Pressable
												onPress={() => onOpenThread(msg)}
												accessibilityLabel="Reply in thread"
												style={{
													paddingHorizontal: 6,
													paddingVertical: 3,
													borderRadius: 4,
												}}
												className="flex-row items-center gap-1"
											>
												<CornerUpLeft size={12} color={SLATE.muted} />
												<Text
													style={{
														color: SLATE.muted,
														fontSize: 11,
														fontWeight: "600",
													}}
												>
													Reply
												</Text>
											</Pressable>
										) : null}

										<Pressable
											onPress={() => {
												void onDeleteMessage(msg.id);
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
											<Trash2 size={12} color={SLATE.danger} />
											<Text
												style={{
													color: SLATE.danger,
													fontSize: 11,
													fontWeight: "600",
												}}
											>
												{isDeleting ? "Deleting..." : "Delete"}
											</Text>
										</Pressable>
									</View>
								) : null}
							</View>
						</Pressable>
					</View>
				);
			})}
		</ScrollView>
	);
}


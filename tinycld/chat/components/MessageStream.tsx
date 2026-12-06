import { CornerUpLeft, MessageSquare, Trash2 } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { MessageBody } from "./MessageBody";

export interface ChatMessageItem {
	id: string;
	author: string;
	body: string;
	parent_id?: string;
	created?: string;
}

const TEAMS_SLATE = {
	canvas: "#1b1c20",
	surface: "#26282e",
	elevated: "#2e3139",
	hover: "#23252b",
	border: "#32353e",
	text: "#f5f6f8",
	muted: "#a0a6b2",
	subtle: "#7a808c",
	accent: "#7f85f5",
	danger: "#f87171",
	avatarBg: "#2c2f38",
	avatarBorder: "#414552",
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

	if (isLoading) {
		return (
			<ScrollView
				className="flex-1"
				style={{ backgroundColor: TEAMS_SLATE.canvas }}
				contentContainerStyle={{ padding: 16 }}
			>
				<Text style={{ color: TEAMS_SLATE.muted, fontSize: 13 }}>
					Loading messages...
				</Text>
			</ScrollView>
		);
	}

	if (messages.length === 0) {
		return (
			<ScrollView
				className="flex-1"
				style={{ backgroundColor: TEAMS_SLATE.canvas }}
				contentContainerStyle={{ padding: 16 }}
			>
				<Text style={{ color: TEAMS_SLATE.muted, fontSize: 13 }}>
					{emptyText}
				</Text>
			</ScrollView>
		);
	}

	return (
		<ScrollView
			className="flex-1"
			style={{ backgroundColor: TEAMS_SLATE.canvas }}
			contentContainerStyle={{ paddingTop: 10, paddingBottom: 16 }}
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
								className="flex-row items-center my-2.5"
								style={{ paddingHorizontal: compact ? 14 : 20 }}
							>
								<View
									className="flex-1"
									style={{ height: 1, backgroundColor: TEAMS_SLATE.border }}
								/>
								<View
									style={{
										backgroundColor: TEAMS_SLATE.surface,
										borderWidth: 1,
										borderColor: TEAMS_SLATE.border,
										borderRadius: 12,
										paddingHorizontal: 10,
										paddingVertical: 2,
										marginHorizontal: 10,
									}}
								>
									<Text
										style={{
											color: TEAMS_SLATE.muted,
											fontSize: 11,
											fontWeight: "600",
										}}
									>
										{dateLabel}
									</Text>
								</View>
								<View
									className="flex-1"
									style={{ height: 1, backgroundColor: TEAMS_SLATE.border }}
								/>
							</View>
						) : null}

						<View
							// @ts-expect-error web pointer events keep hover stable across child buttons
							onPointerEnter={() => enterRow(msg.id)}
							onPointerLeave={() => scheduleLeaveRow(msg.id)}
							style={{ position: "relative" }}
						>
							<Pressable
								onHoverIn={() => enterRow(msg.id)}
								onHoverOut={() => scheduleLeaveRow(msg.id)}
								style={{
									backgroundColor: isHovered
										? TEAMS_SLATE.hover
										: "transparent",
									paddingHorizontal: compact ? 14 : 20,
									paddingTop: isGrouped ? 2 : 8,
									paddingBottom: isGrouped ? 2 : 5,
								}}
							>
								<View className="flex-row items-start gap-3">
									{isGrouped ? (
										<View
											style={{
												width: 32,
												alignItems: "center",
												paddingTop: 2,
											}}
										>
											{timeLabel && isHovered ? (
												<Text
													style={{
														color: TEAMS_SLATE.subtle,
														fontSize: 10,
													}}
												>
													{timeLabel}
												</Text>
											) : null}
										</View>
									) : (
										<View
											style={{
												width: 32,
												height: 32,
												borderRadius: 999,
												backgroundColor: TEAMS_SLATE.avatarBg,
												borderWidth: 1,
												borderColor: TEAMS_SLATE.avatarBorder,
												alignItems: "center",
												justifyContent: "center",
												marginTop: 1,
											}}
										>
											<Text
												style={{
													color: TEAMS_SLATE.text,
													fontSize: 11,
													fontWeight: "600",
												}}
											>
												{getInitials(authorName)}
											</Text>
										</View>
									)}

									<View className="flex-1 min-w-0 gap-0.5">
										{!isGrouped ? (
											<View className="flex-row items-baseline gap-2">
												<Text
													style={{
														color: TEAMS_SLATE.text,
														fontSize: 13.5,
														fontWeight: "600",
													}}
												>
													{authorName}
												</Text>
												{timeLabel ? (
													<Text
														style={{
															color: TEAMS_SLATE.subtle,
															fontSize: 11,
														}}
													>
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
													backgroundColor: TEAMS_SLATE.surface,
													borderWidth: 1,
													borderColor: TEAMS_SLATE.border,
													borderRadius: 6,
													paddingHorizontal: 8,
													paddingVertical: 4,
												}}
											>
												<MessageSquare
													size={12}
													color={TEAMS_SLATE.accent}
												/>
												<Text
													style={{
														color: TEAMS_SLATE.accent,
														fontSize: 12,
														fontWeight: "600",
													}}
												>
													{replies.length}{" "}
													{replies.length === 1 ? "reply" : "replies"}
												</Text>
												{lastReplyTime ? (
													<Text
														style={{
															color: TEAMS_SLATE.subtle,
															fontSize: 11,
														}}
													>
														Last reply {lastReplyTime}
													</Text>
												) : null}
											</Pressable>
										) : null}
									</View>
								</View>
							</Pressable>

							{showActions ? (
								<View
									// @ts-expect-error web pointer events keep toolbar active when hovering buttons
									onPointerEnter={() => enterRow(msg.id)}
									onPointerLeave={() => scheduleLeaveRow(msg.id)}
									className="flex-row items-center gap-0.5"
									style={{
										position: "absolute",
										right: compact ? 12 : 16,
										top: -10,
										backgroundColor: TEAMS_SLATE.elevated,
										borderWidth: 1,
										borderColor: TEAMS_SLATE.avatarBorder,
										borderRadius: 6,
										paddingHorizontal: 4,
										paddingVertical: 2,
										zIndex: 20,
									}}
								>
									{onOpenThread ? (
										<Pressable
											onHoverIn={() => enterRow(msg.id)}
											onPress={() => {
												enterRow(msg.id);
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
											<CornerUpLeft
												size={12}
												color={TEAMS_SLATE.muted}
											/>
											<Text
												style={{
													color: TEAMS_SLATE.text,
													fontSize: 11,
													fontWeight: "600",
												}}
											>
												Reply
											</Text>
										</Pressable>
									) : null}

									<Pressable
										onHoverIn={() => enterRow(msg.id)}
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
										<Trash2
											size={12}
											color={TEAMS_SLATE.danger}
										/>
										<Text
											style={{
												color: TEAMS_SLATE.danger,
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
					</View>
				);
			})}
		</ScrollView>
	);
}


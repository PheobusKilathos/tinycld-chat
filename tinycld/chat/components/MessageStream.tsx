import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { MessageBody } from "./MessageBody";

export interface ChatMessageItem {
	id: string;
	author: string;
	body: string;
	created?: string;
}

const SLATE = {
	canvas: "#1e1f22",
	hover: "#26282d",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	subtle: "#787e8a",
	danger: "#f87171",
	avatarBg: "#2e3138",
	avatarBorder: "#454952",
};

function getInitials(label: string): string {
	const clean = label.trim();
	if (!clean) return "?";
	const parts = clean.split(/\s+/);
	if (parts.length >= 2) {
		return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
	}
	return clean.slice(0, 2).toUpperCase();
}

function formatTime(created?: string): string | null {
	if (!created) return null;
	const d = new Date(created);
	if (Number.isNaN(d.getTime())) return null;
	return d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

export function MessageStream({
	messages,
	userNames,
	isLoading,
	emptyText,
	deletingId,
	onDeleteMessage,
}: {
	messages: ChatMessageItem[];
	userNames: Map<string, string>;
	isLoading: boolean;
	emptyText: string;
	deletingId: string | null;
	onDeleteMessage: (id: string) => Promise<unknown> | void;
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
				const isGrouped = Boolean(prev && prev.author === msg.author);
				const authorName = userNames.get(msg.author) ?? msg.author;
				const timeLabel = formatTime(msg.created);
				const isDeleting = deletingId === msg.id;
				const showActions = hoveredId === msg.id || isDeleting;

				return (
					<Pressable
						key={msg.id}
						onHoverIn={() => setHoveredId(msg.id)}
						onHoverOut={() =>
							setHoveredId((curr) => (curr === msg.id ? null : curr))
						}
						style={{
							backgroundColor:
								hoveredId === msg.id ? SLATE.hover : "transparent",
							paddingHorizontal: 18,
							paddingTop: isGrouped ? 2 : 10,
							paddingBottom: isGrouped ? 2 : 6,
						}}
					>
						<View className="flex-row items-start gap-3">
							{isGrouped ? (
								<View
									style={{ width: 34, alignItems: "center", paddingTop: 2 }}
								>
									{timeLabel && hoveredId === msg.id ? (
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
							</View>

							<Pressable
								onPress={() => {
									void onDeleteMessage(msg.id);
								}}
								disabled={isDeleting}
								style={{
									opacity: showActions ? 1 : 0,
									paddingHorizontal: 6,
									paddingVertical: 2,
									borderRadius: 4,
								}}
							>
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
					</Pressable>
				);
			})}
		</ScrollView>
	);
}


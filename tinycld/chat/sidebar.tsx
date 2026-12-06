import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { useUrl } from "@tinycld/core/lib/use-url";
import { useRouter } from "expo-router";
import {
	ChevronDown,
	ChevronRight,
	Hash,
	MessageSquare,
	Users,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import {
	formatDmThreadTitle,
	useChatChannels,
	useDirectMessages,
	useUserNames,
} from "../../hooks/useChat";

const TEAMS_SLATE = {
	sidebarBg: "#222429",
	activeBg: "#2f323b",
	border: "#32353e",
	text: "#f5f6f8",
	muted: "#a0a6b2",
	subtle: "#7a808c",
	avatarBg: "#2c2f38",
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

export default function ChatSidebar() {
	const router = useRouter();
	const { pathname } = useUrl();
	const orgHref = useOrgHref();
	const { channels, isLoading } = useChatChannels();
	const { threads } = useDirectMessages();
	const allDmUserIds = threads.flatMap((t) => t.otherUserIds);
	const dmUserNames = useUserNames(allDmUserIds);

	const [channelsOpen, setChannelsOpen] = useState(true);
	const [dmsOpen, setDmsOpen] = useState(true);

	const chatRootHref = orgHref("chat");
	const isOverviewActive = pathname === chatRootHref;

	return (
		<View
			className="flex-1 p-3 gap-3.5"
			style={{ backgroundColor: TEAMS_SLATE.sidebarBg }}
		>
			<Pressable
				onPress={() => router.push(chatRootHref)}
				style={{
					backgroundColor: isOverviewActive
						? TEAMS_SLATE.activeBg
						: "transparent",
					borderRadius: 6,
					paddingHorizontal: 8,
					paddingVertical: 6,
				}}
				className="flex-row items-center gap-2"
			>
				<MessageSquare size={14} color={TEAMS_SLATE.muted} />
				<Text
					style={{
						color: TEAMS_SLATE.text,
						fontSize: 13,
						fontWeight: "600",
					}}
				>
					All chats & channels
				</Text>
			</Pressable>

			<View className="gap-1">
				<Pressable
					onPress={() => setChannelsOpen((v) => !v)}
					className="flex-row items-center gap-1.5 px-1.5 py-1"
				>
					{channelsOpen ? (
						<ChevronDown size={13} color={TEAMS_SLATE.muted} />
					) : (
						<ChevronRight size={13} color={TEAMS_SLATE.muted} />
					)}
					<Text
						style={{
							color: TEAMS_SLATE.muted,
							fontSize: 12,
							fontWeight: "600",
						}}
					>
						Channels
					</Text>
				</Pressable>

				{channelsOpen ? (
					isLoading ? (
						<Text
							style={{
								color: TEAMS_SLATE.subtle,
								fontSize: 12,
								paddingLeft: 22,
							}}
						>
							Loading...
						</Text>
					) : channels.length === 0 ? (
						<Text
							style={{
								color: TEAMS_SLATE.subtle,
								fontSize: 12,
								paddingLeft: 22,
							}}
						>
							No channels yet.
						</Text>
					) : (
						channels.map((channel) => {
							const href = orgHref("chat/[id]", { id: channel.id });
							const active = pathname === `/a/chat/${channel.id}`;
							return (
								<Pressable
									key={channel.id}
									onPress={() => router.push(href)}
									style={{
										backgroundColor: active
											? TEAMS_SLATE.activeBg
											: "transparent",
										borderRadius: 6,
										paddingHorizontal: 8,
										paddingVertical: 5,
									}}
									className="flex-row items-center gap-2"
								>
									<Hash
										size={14}
										color={active ? TEAMS_SLATE.text : TEAMS_SLATE.muted}
									/>
									<Text
										numberOfLines={1}
										style={{
											color: active ? TEAMS_SLATE.text : "#d6dae2",
											fontSize: 13,
											fontWeight: active ? "600" : "400",
										}}
									>
										{channel.name}
									</Text>
								</Pressable>
							);
						})
					)
				) : null}
			</View>

			<View
				className="gap-1 pt-3"
				style={{
					borderTopWidth: 1,
					borderTopColor: TEAMS_SLATE.border,
				}}
			>
				<Pressable
					onPress={() => setDmsOpen((v) => !v)}
					className="flex-row items-center gap-1.5 px-1.5 py-1"
				>
					{dmsOpen ? (
						<ChevronDown size={13} color={TEAMS_SLATE.muted} />
					) : (
						<ChevronRight size={13} color={TEAMS_SLATE.muted} />
					)}
					<Text
						style={{
							color: TEAMS_SLATE.muted,
							fontSize: 12,
							fontWeight: "600",
						}}
					>
						Direct Messages
					</Text>
				</Pressable>

				{dmsOpen ? (
					threads.length === 0 ? (
						<Text
							style={{
								color: TEAMS_SLATE.subtle,
								fontSize: 12,
								paddingLeft: 22,
							}}
						>
							No DMs yet.
						</Text>
					) : (
						threads.map((thread) => {
							const href = orgHref("chat/dm/[id]", { id: thread.id });
							const active = pathname === `/a/chat/dm/${thread.id}`;
							const label = formatDmThreadTitle(thread, dmUserNames);
							return (
								<Pressable
									key={thread.id}
									onPress={() => router.push(href)}
									style={{
										backgroundColor: active
											? TEAMS_SLATE.activeBg
											: "transparent",
										borderRadius: 6,
										paddingHorizontal: 8,
										paddingVertical: 5,
									}}
									className="flex-row items-center gap-2"
								>
									<View
										style={{
											width: 22,
											height: 22,
											borderRadius: thread.isGroup ? 6 : 999,
											backgroundColor: TEAMS_SLATE.avatarBg,
											alignItems: "center",
											justifyContent: "center",
										}}
									>
										{thread.isGroup ? (
											<Users size={11} color={TEAMS_SLATE.text} />
										) : (
											<Text
												style={{
													color: TEAMS_SLATE.text,
													fontSize: 10,
													fontWeight: "600",
												}}
											>
												{getInitials(label)}
											</Text>
										)}
									</View>
									<Text
										numberOfLines={1}
										style={{
											color: active ? TEAMS_SLATE.text : "#d6dae2",
											fontSize: 13,
											fontWeight: active ? "600" : "400",
										}}
									>
										{label}
									</Text>
								</Pressable>
							);
						})
					)
				) : null}
			</View>
		</View>
	);
}

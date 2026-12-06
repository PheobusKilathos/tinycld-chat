import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { usePathname, useRouter } from "expo-router";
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

const SLATE = {
	sidebarBg: "#23252a",
	activeBg: "#31343c",
	border: "#34373e",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	subtle: "#787e8a",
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
	const pathname = usePathname();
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
			className="flex-1 p-3 gap-4"
			style={{ backgroundColor: SLATE.sidebarBg }}
		>
			<Pressable
				onPress={() => router.push(chatRootHref)}
				style={{
					backgroundColor: isOverviewActive ? SLATE.activeBg : "transparent",
					borderRadius: 6,
					paddingHorizontal: 8,
					paddingVertical: 6,
				}}
				className="flex-row items-center gap-2"
			>
				<MessageSquare size={14} color={SLATE.muted} />
				<Text style={{ color: SLATE.text, fontSize: 13, fontWeight: "600" }}>
					All chats & channels
				</Text>
			</Pressable>

			<View className="gap-1">
				<Pressable
					onPress={() => setChannelsOpen((v) => !v)}
					className="flex-row items-center gap-1.5 px-1.5 py-1"
				>
					{channelsOpen ? (
						<ChevronDown size={14} color={SLATE.muted} />
					) : (
						<ChevronRight size={14} color={SLATE.muted} />
					)}
					<Text
						style={{
							color: SLATE.muted,
							fontSize: 12,
							fontWeight: "700",
							letterSpacing: 0.3,
						}}
					>
						Channels
					</Text>
				</Pressable>

				{channelsOpen ? (
					isLoading ? (
						<Text style={{ color: SLATE.subtle, fontSize: 12, paddingLeft: 22 }}>
							Loading...
						</Text>
					) : channels.length === 0 ? (
						<Text style={{ color: SLATE.subtle, fontSize: 12, paddingLeft: 22 }}>
							No channels yet.
						</Text>
					) : (
						channels.map((channel) => {
							const href = orgHref("chat/[id]", { id: channel.id });
							const active = pathname === href;
							return (
								<Pressable
									key={channel.id}
									onPress={() => router.push(href)}
									style={{
										backgroundColor: active ? SLATE.activeBg : "transparent",
										borderRadius: 6,
										paddingHorizontal: 8,
										paddingVertical: 6,
									}}
									className="flex-row items-center gap-2"
								>
									<Hash
										size={14}
										color={active ? SLATE.text : SLATE.muted}
									/>
									<Text
										numberOfLines={1}
										style={{
											color: active ? SLATE.text : "#d4d7dd",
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
				style={{ borderTopWidth: 1, borderTopColor: SLATE.border }}
			>
				<Pressable
					onPress={() => setDmsOpen((v) => !v)}
					className="flex-row items-center gap-1.5 px-1.5 py-1"
				>
					{dmsOpen ? (
						<ChevronDown size={14} color={SLATE.muted} />
					) : (
						<ChevronRight size={14} color={SLATE.muted} />
					)}
					<Text
						style={{
							color: SLATE.muted,
							fontSize: 12,
							fontWeight: "700",
							letterSpacing: 0.3,
						}}
					>
						Direct Messages
					</Text>
				</Pressable>

				{dmsOpen ? (
					threads.length === 0 ? (
						<Text style={{ color: SLATE.subtle, fontSize: 12, paddingLeft: 22 }}>
							No DMs yet.
						</Text>
					) : (
						threads.map((thread) => {
							const href = orgHref("chat/dm/[id]", { id: thread.id });
							const active = pathname === href;
							const label = formatDmThreadTitle(thread, dmUserNames);
							return (
								<Pressable
									key={thread.id}
									onPress={() => router.push(href)}
									style={{
										backgroundColor: active ? SLATE.activeBg : "transparent",
										borderRadius: 6,
										paddingHorizontal: 8,
										paddingVertical: 5,
									}}
									className="flex-row items-center gap-2"
								>
									{thread.isGroup ? (
										<View
											style={{
												width: 20,
												height: 20,
												borderRadius: 5,
												backgroundColor: "#2e3138",
												alignItems: "center",
												justifyContent: "center",
											}}
										>
											<Users size={11} color={SLATE.text} />
										</View>
									) : (
										<View
											style={{
												width: 20,
												height: 20,
												borderRadius: 5,
												backgroundColor: "#2e3138",
												alignItems: "center",
												justifyContent: "center",
											}}
										>
											<Text
												style={{
													color: SLATE.text,
													fontSize: 10,
													fontWeight: "700",
												}}
											>
												{getInitials(label)}
											</Text>
										</View>
									)}
									<Text
										numberOfLines={1}
										style={{
											color: active ? SLATE.text : "#d4d7dd",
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


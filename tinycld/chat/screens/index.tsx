import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { useRouter } from "expo-router";
import { Hash } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import {
	useChatChannels,
	useChatUsers,
	useDirectMessages,
	useUserNames,
} from "../../../hooks/useChat";

const SLATE = {
	canvas: "#1e1f22",
	surface: "#27292e",
	border: "#34373e",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	danger: "#f87171",
	buttonBg: "#3b3f48",
};

export default function ChatIndex() {
	const router = useRouter();
	const orgHref = useOrgHref();

	const {
		channels,
		isLoading: channelsLoading,
		isCreating,
		deletingId,
		error: channelError,
		createChannel,
		deleteChannel,
	} = useChatChannels();

	const {
		threads,
		isLoading: dmsLoading,
		isOpening,
		canCreateDm,
		error: dmError,
		openOrCreateDm,
	} = useDirectMessages();
	const { users } = useChatUsers({ enabled: canCreateDm });
	const dmUserNames = useUserNames(threads.map((t) => t.otherUserId));

	const [name, setName] = useState("");
	const [description, setDescription] = useState("");

	const handleCreate = async () => {
		const created = await createChannel({ name, description });
		if (created) {
			setName("");
			setDescription("");
		}
	};

	const handleStartDm = async (otherUserId: string) => {
		const thread = await openOrCreateDm(otherUserId);
		if (thread) {
			router.push(orgHref("chat/dm/[id]", { id: thread.id }));
		}
	};

	return (
		<ScrollView className="flex-1" style={{ backgroundColor: SLATE.canvas }}>
			<View className="p-6 gap-6">
				<View className="gap-4">
					<Text style={{ color: SLATE.text, fontSize: 20, fontWeight: "700" }}>
						Channels
					</Text>

					<View className="gap-2.5">
						<TextInput
							placeholder="Channel name (e.g. general)"
							placeholderTextColor={SLATE.muted}
							value={name}
							onChangeText={setName}
							style={{
								color: SLATE.text,
								backgroundColor: SLATE.surface,
								borderWidth: 1,
								borderColor: SLATE.border,
								borderRadius: 8,
								paddingHorizontal: 12,
								paddingVertical: 9,
								fontSize: 14,
							}}
						/>
						<TextInput
							placeholder="Description (optional)"
							placeholderTextColor={SLATE.muted}
							value={description}
							onChangeText={setDescription}
							style={{
								color: SLATE.text,
								backgroundColor: SLATE.surface,
								borderWidth: 1,
								borderColor: SLATE.border,
								borderRadius: 8,
								paddingHorizontal: 12,
								paddingVertical: 9,
								fontSize: 14,
							}}
						/>
						<Pressable
							onPress={handleCreate}
							disabled={isCreating}
							style={{
								backgroundColor: SLATE.buttonBg,
								borderRadius: 8,
								paddingHorizontal: 14,
								paddingVertical: 9,
								alignSelf: "flex-start",
							}}
						>
							<Text
								style={{ color: SLATE.text, fontSize: 13, fontWeight: "600" }}
							>
								{isCreating ? "Creating..." : "Create Channel"}
							</Text>
						</Pressable>
						{channelError ? (
							<Text style={{ color: SLATE.danger, fontSize: 13 }}>
								{channelError}
							</Text>
						) : null}
					</View>

					{channelsLoading ? (
						<Text style={{ color: SLATE.muted, fontSize: 13 }}>
							Loading channels...
						</Text>
					) : channels.length === 0 ? (
						<Text style={{ color: SLATE.muted, fontSize: 13 }}>
							No channels yet.
						</Text>
					) : (
						<View className="gap-2">
							{channels.map((channel) => {
								const isDeleting = deletingId === channel.id;
								return (
									<View
										key={channel.id}
										style={{
											backgroundColor: SLATE.surface,
											borderWidth: 1,
											borderColor: SLATE.border,
											borderRadius: 8,
											padding: 12,
										}}
										className="flex-row items-center justify-between gap-3"
									>
										<Pressable
											onPress={() =>
												router.push(orgHref("chat/[id]", { id: channel.id }))
											}
											className="flex-1 gap-1"
										>
											<View className="flex-row items-center gap-1.5">
												<Hash size={14} color={SLATE.muted} />
												<Text
													style={{
														color: SLATE.text,
														fontSize: 14,
														fontWeight: "600",
													}}
												>
													{channel.name}
												</Text>
											</View>
											{channel.description ? (
												<Text style={{ color: SLATE.muted, fontSize: 12 }}>
													{channel.description}
												</Text>
											) : null}
										</Pressable>
										<Pressable
											onPress={() => {
												void deleteChannel(channel.id);
											}}
											disabled={isDeleting}
											style={{
												borderWidth: 1,
												borderColor: SLATE.border,
												borderRadius: 6,
												paddingHorizontal: 10,
												paddingVertical: 6,
											}}
										>
											<Text
												style={{
													color: SLATE.danger,
													fontSize: 12,
													fontWeight: "600",
												}}
											>
												{isDeleting ? "Deleting..." : "Delete"}
											</Text>
										</Pressable>
									</View>
								);
							})}
						</View>
					)}
				</View>

				<View
					className="gap-3 pt-5"
					style={{ borderTopWidth: 1, borderTopColor: SLATE.border }}
				>
					<Text style={{ color: SLATE.text, fontSize: 18, fontWeight: "700" }}>
						Direct Messages
					</Text>

					{dmError ? (
						<Text style={{ color: SLATE.danger, fontSize: 13 }}>{dmError}</Text>
					) : null}

					{canCreateDm && users.length > 0 ? (
						<View className="flex-row flex-wrap gap-2">
							{users.map((u) => (
								<Pressable
									key={u.id}
									onPress={() => {
										void handleStartDm(u.id);
									}}
									disabled={isOpening}
									style={{
										backgroundColor: SLATE.surface,
										borderWidth: 1,
										borderColor: SLATE.border,
										borderRadius: 8,
										paddingHorizontal: 12,
										paddingVertical: 7,
									}}
								>
									<Text style={{ color: SLATE.text, fontSize: 12 }}>
										DM {u.label}
									</Text>
								</Pressable>
							))}
						</View>
					) : null}

					{dmsLoading ? (
						<Text style={{ color: SLATE.muted, fontSize: 13 }}>
							Loading direct messages...
						</Text>
					) : threads.length === 0 ? (
						<Text style={{ color: SLATE.muted, fontSize: 13 }}>
							No direct message threads yet.
						</Text>
					) : (
						<View className="gap-2">
							{threads.map((thread) => (
								<Pressable
									key={thread.id}
									onPress={() =>
										router.push(orgHref("chat/dm/[id]", { id: thread.id }))
									}
									style={{
										backgroundColor: SLATE.surface,
										borderWidth: 1,
										borderColor: SLATE.border,
										borderRadius: 8,
										padding: 12,
									}}
								>
									<Text
										style={{
											color: SLATE.text,
											fontSize: 14,
											fontWeight: "600",
										}}
									>
										{dmUserNames.get(thread.otherUserId) ?? thread.otherUserId}
									</Text>
								</Pressable>
							))}
						</View>
					)}
				</View>
			</View>
		</ScrollView>
	);
}


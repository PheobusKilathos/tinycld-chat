import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { useRouter } from "expo-router";
import { Hash, Users } from "lucide-react-native";
import { useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";
import {
	formatDmThreadTitle,
	useChatChannels,
	useChatUsers,
	useDirectMessages,
	useUserNames,
} from "../../../hooks/useChat";
import type { ChatChannel, ChatDmThread } from "../types";
import { ConfirmModal } from "../components/ConfirmModal";

const SLATE = {
	canvas: "#1e1f22",
	surface: "#27292e",
	selected: "#333741",
	border: "#34373e",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	danger: "#f87171",
	buttonBg: "#3b3f48",
};

type PendingTarget =
	| { kind: "channel"; channel: ChatChannel }
	| {
			kind: "dm";
			thread: ChatDmThread & { otherUserIds: string[]; isGroup: boolean };
			label: string;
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
		deletingId: deletingThreadId,
		canCreateDm,
		error: dmError,
		openOrCreateDm,
		deleteDmThread,
	} = useDirectMessages();
	const { users } = useChatUsers({ enabled: canCreateDm });
	const dmUserNames = useUserNames(threads.flatMap((t) => t.otherUserIds));

	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);
	const [groupTitle, setGroupTitle] = useState("");
	const [pendingTarget, setPendingTarget] = useState<PendingTarget | null>(null);

	const toggleUser = (userId: string) => {
		setSelectedUserIds((prev) =>
			prev.includes(userId)
				? prev.filter((id) => id !== userId)
				: [...prev, userId],
		);
	};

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

	const handleStartGroupDm = async () => {
		if (selectedUserIds.length === 0) return;
		const thread = await openOrCreateDm(selectedUserIds, groupTitle);
		if (thread) {
			setSelectedUserIds([]);
			setGroupTitle("");
			router.push(orgHref("chat/dm/[id]", { id: thread.id }));
		}
	};

	const handleConfirmDelete = async () => {
		if (!pendingTarget) return;
		const target = pendingTarget;
		setPendingTarget(null);
		if (target.kind === "channel") {
			await deleteChannel(target.channel.id);
		} else {
			await deleteDmThread(target.thread.id);
		}
	};

	return (
		<>
			<ScrollView className="flex-1" style={{ backgroundColor: SLATE.canvas }}>
				<View className="p-6 gap-6">
					<View className="gap-4">
						<Text
							style={{ color: SLATE.text, fontSize: 20, fontWeight: "700" }}
						>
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
									style={{
										color: SLATE.text,
										fontSize: 13,
										fontWeight: "600",
									}}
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
													router.push(
														orgHref("chat/[id]", { id: channel.id }),
													)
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
													<Text
														style={{
															color: SLATE.muted,
															fontSize: 12,
														}}
													>
														{channel.description}
													</Text>
												) : null}
											</Pressable>
											<Pressable
												onPress={() =>
													setPendingTarget({ kind: "channel", channel })
												}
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
						<Text
							style={{ color: SLATE.text, fontSize: 18, fontWeight: "700" }}
						>
							Direct Messages & Group DMs
						</Text>

						{dmError ? (
							<Text style={{ color: SLATE.danger, fontSize: 13 }}>
								{dmError}
							</Text>
						) : null}

						{canCreateDm && users.length > 0 ? (
							<View
								className="gap-3 p-3.5"
								style={{
									backgroundColor: SLATE.surface,
									borderWidth: 1,
									borderColor: SLATE.border,
									borderRadius: 8,
								}}
							>
								<Text
									style={{
										color: SLATE.muted,
										fontSize: 12,
										fontWeight: "600",
									}}
								>
									Quick DM (click for 1-on-1, or select multiple to start a group DM)
								</Text>

								<View className="flex-row flex-wrap gap-2">
									{users.map((u) => {
										const isSelected = selectedUserIds.includes(u.id);
										return (
											<View key={u.id} className="flex-row items-center gap-1">
												<Pressable
													onPress={() => {
														void handleStartDm(u.id);
													}}
													disabled={isOpening}
													style={{
														backgroundColor: SLATE.canvas,
														borderWidth: 1,
														borderColor: SLATE.border,
														borderRadius: 6,
														paddingHorizontal: 10,
														paddingVertical: 6,
													}}
												>
													<Text
														style={{
															color: SLATE.text,
															fontSize: 12,
														}}
													>
														DM {u.label}
													</Text>
												</Pressable>
												<Pressable
													onPress={() => toggleUser(u.id)}
													accessibilityLabel={`Select ${u.label} for group DM`}
													style={{
														backgroundColor: isSelected
															? SLATE.selected
															: SLATE.canvas,
														borderWidth: 1,
														borderColor: isSelected
															? "#60a5fa"
															: SLATE.border,
														borderRadius: 6,
														paddingHorizontal: 8,
														paddingVertical: 6,
													}}
												>
													<Text
														style={{
															color: isSelected
																? "#93c5fd"
																: SLATE.muted,
															fontSize: 11,
															fontWeight: "600",
														}}
													>
														{isSelected ? "Selected" : "+ Group"}
													</Text>
												</Pressable>
											</View>
										);
									})}
								</View>

								{selectedUserIds.length > 0 ? (
									<View className="flex-row flex-wrap items-center gap-2 pt-1">
										<TextInput
											placeholder="Optional group name (e.g. Weekend crew)"
											placeholderTextColor={SLATE.muted}
											value={groupTitle}
											onChangeText={setGroupTitle}
											style={{
												color: SLATE.text,
												backgroundColor: SLATE.canvas,
												borderWidth: 1,
												borderColor: SLATE.border,
												borderRadius: 6,
												paddingHorizontal: 10,
												paddingVertical: 7,
												fontSize: 13,
												minWidth: 220,
											}}
											className="flex-1"
										/>
										<Pressable
											onPress={() => {
												void handleStartGroupDm();
											}}
											disabled={isOpening}
											style={{
												backgroundColor: SLATE.buttonBg,
												borderRadius: 6,
												paddingHorizontal: 12,
												paddingVertical: 8,
											}}
										>
											<Text
												style={{
													color: SLATE.text,
													fontSize: 12,
													fontWeight: "600",
												}}
											>
												{isOpening
													? "Starting..."
													: `Start Group DM (${selectedUserIds.length})`}
											</Text>
										</Pressable>
									</View>
								) : null}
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
								{threads.map((thread) => {
									const isDeleting = deletingThreadId === thread.id;
									const label = formatDmThreadTitle(thread, dmUserNames);
									return (
										<View
											key={thread.id}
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
													router.push(
														orgHref("chat/dm/[id]", { id: thread.id }),
													)
												}
												className="flex-1 flex-row items-center justify-between gap-2 min-w-0"
											>
												<View className="flex-row items-center gap-2 min-w-0">
													{thread.isGroup ? (
														<Users size={14} color={SLATE.muted} />
													) : null}
													<Text
														numberOfLines={1}
														style={{
															color: SLATE.text,
															fontSize: 14,
															fontWeight: "600",
														}}
													>
														{label}
													</Text>
												</View>
												{thread.isGroup ? (
													<Text
														style={{
															color: SLATE.muted,
															fontSize: 11,
														}}
													>
														{thread.members.length} members
													</Text>
												) : null}
											</Pressable>
											<Pressable
												onPress={() =>
													setPendingTarget({
														kind: "dm",
														thread,
														label,
													})
												}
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
				</View>
			</ScrollView>

			<ConfirmModal
				visible={Boolean(pendingTarget)}
				title={
					pendingTarget?.kind === "channel"
						? "Delete #" + pendingTarget.channel.name + "?"
						: pendingTarget?.kind === "dm"
							? "Delete " + pendingTarget.label + "?"
							: ""
				}
				description={
					pendingTarget?.kind === "channel"
						? "This permanently deletes the channel and all of its messages."
						: pendingTarget?.kind === "dm"
							? "This permanently deletes this conversation and its messages."
							: ""
				}
				confirmLabel={
					pendingTarget?.kind === "channel"
						? "Delete channel"
						: "Delete chat"
				}
				isBusy={Boolean(deletingId || deletingThreadId)}
				onConfirm={() => {
					void handleConfirmDelete();
				}}
				onCancel={() => setPendingTarget(null)}
			/>
		</>
	);
}


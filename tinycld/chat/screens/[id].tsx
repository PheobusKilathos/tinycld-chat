import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { useStore } from "@tinycld/core/lib/pocketbase";
import { useRecord } from "@tinycld/core/lib/use-record";
import { EmojiPicker } from "@tinycld/core/ui/emoji-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Hash, Send, Smile } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import {
	useChannelMessages,
	useChatChannels,
	useUserNames,
} from "../../../hooks/useChat";
import { ConfirmModal } from "../components/ConfirmModal";
import { GifPicker } from "../components/GifPicker";
import { MessageStream } from "../components/MessageStream";
import { ThreadDrawer } from "../components/ThreadDrawer";

const SLATE = {
	canvas: "#1e1f22",
	surface: "#27292e",
	border: "#34373e",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	danger: "#f87171",
	sendBg: "#3b3f48",
};

export default function ChatDetail() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const channelId = Array.isArray(id) ? id[0] : id;
	const router = useRouter();
	const orgHref = useOrgHref();

	const [channelsStore] = useStore("chat_channels");
	const { record: channel } = useRecord(channelsStore, channelId ?? "");
	const { deleteChannel, deletingId: deletingChannelId } = useChatChannels();
	const {
		messages,
		allMessages,
		repliesByParent,
		isLoading,
		isSending,
		deletingId: deletingMessageId,
		error,
		sendMessage,
		deleteMessage,
	} = useChannelMessages(channelId);
	const userNames = useUserNames(allMessages.map((m) => m.author));
	const [draft, setDraft] = useState("");
	const [activeThreadId, setActiveThreadId] = useState<string | null>(null);
	const [confirmDeleteChannel, setConfirmDeleteChannel] = useState(false);
	const inputRef = useRef<TextInput>(null);

	const isDeletingChannel = channelId ? deletingChannelId === channelId : false;
	const activeParent = activeThreadId
		? (messages.find((m) => m.id === activeThreadId) ?? null)
		: null;

	const focusInput = () => {
		requestAnimationFrame(() => {
			inputRef.current?.focus();
		});
	};

	const handleInsertEmoji = (glyph: string) => {
		setDraft((prev) => `${prev}${glyph}`);
		focusInput();
	};

	const handleSendGif = async (gifUrl: string) => {
		await sendMessage(gifUrl);
		focusInput();
	};

	const handleSend = async () => {
		const sent = await sendMessage(draft);
		if (sent) {
			setDraft("");
		}
		focusInput();
	};

	const handleDeleteChannel = async () => {
		if (!channelId) return;
		setConfirmDeleteChannel(false);
		const ok = await deleteChannel(channelId);
		if (ok) {
			router.push(orgHref("chat"));
		}
	};

	return (
		<View className="flex-1 flex-row" style={{ backgroundColor: SLATE.canvas }}>
			<View className="flex-1 min-w-0">
				<View
					className="flex-row items-center justify-between gap-3 px-5 py-3"
					style={{
						backgroundColor: SLATE.canvas,
						borderBottomWidth: 1,
						borderBottomColor: SLATE.border,
					}}
				>
					<View className="flex-row items-center gap-2 min-w-0">
						<Hash size={18} color={SLATE.muted} />
						<View className="gap-0.5">
							<Text
								style={{ color: SLATE.text, fontSize: 16, fontWeight: "700" }}
							>
								{channel?.name ?? `channel-${channelId ?? "unknown"}`}
							</Text>
							{channel?.description ? (
								<Text style={{ color: SLATE.muted, fontSize: 12 }}>
									{channel.description}
								</Text>
							) : null}
						</View>
					</View>
					<View className="flex-row items-center gap-3">
						{channelId ? (
							<Pressable
								onPress={() => setConfirmDeleteChannel(true)}
								disabled={isDeletingChannel}
								style={{
									borderWidth: 1,
									borderColor: SLATE.border,
									borderRadius: 6,
									paddingHorizontal: 10,
									paddingVertical: 5,
								}}
							>
								<Text
									style={{
										color: SLATE.danger,
										fontSize: 12,
										fontWeight: "600",
									}}
								>
									{isDeletingChannel ? "Deleting..." : "Delete channel"}
								</Text>
							</Pressable>
						) : null}
						<Pressable onPress={() => router.push(orgHref("chat"))}>
							<Text style={{ color: SLATE.muted, fontSize: 12 }}>
								All channels
							</Text>
						</Pressable>
					</View>
				</View>

				<MessageStream
					messages={messages}
					repliesByParent={repliesByParent}
					userNames={userNames}
					isLoading={isLoading}
					emptyText="No messages yet. Start the conversation below."
					deletingId={deletingMessageId}
					onDeleteMessage={deleteMessage}
					onOpenThread={(msg) => setActiveThreadId(msg.id)}
				/>

				{error ? (
					<Text
						style={{
							color: SLATE.danger,
							fontSize: 12,
							paddingHorizontal: 18,
							paddingVertical: 4,
						}}
					>
						{error}
					</Text>
				) : null}

				<View
					className="px-4 pb-4 pt-2"
					style={{ backgroundColor: SLATE.canvas }}
				>
					<View
						className="flex-row items-center gap-2 px-3 py-2"
						style={{
							backgroundColor: SLATE.surface,
							borderWidth: 1,
							borderColor: SLATE.border,
							borderRadius: 10,
						}}
					>
						<EmojiPicker
							placement="top-start"
							onPick={handleInsertEmoji}
							trigger={
								<Pressable
									disabled={isSending}
									accessibilityLabel="Insert emoji"
									className="p-1.5 justify-center items-center"
								>
									<Smile size={18} color={SLATE.muted} />
								</Pressable>
							}
						/>
						<GifPicker onSelectGif={handleSendGif} disabled={isSending} />
						<TextInput
							ref={inputRef}
							placeholder={
								channel?.name
									? `Message #${channel.name}`
									: "Write a message..."
							}
							placeholderTextColor={SLATE.muted}
							value={draft}
							onChangeText={setDraft}
							onSubmitEditing={() => {
								void handleSend();
							}}
							blurOnSubmit={false}
							style={{ color: SLATE.text, fontSize: 14 }}
							className="flex-1 px-2 py-1"
						/>
						<Pressable
							onPress={() => {
								void handleSend();
							}}
							disabled={isSending}
							accessibilityLabel="Send message"
							style={{
								backgroundColor: SLATE.sendBg,
								borderRadius: 6,
								paddingHorizontal: 10,
								paddingVertical: 7,
							}}
							className="flex-row items-center gap-1.5"
						>
							<Send size={14} color={SLATE.text} />
							<Text
								style={{ color: SLATE.text, fontSize: 13, fontWeight: "600" }}
							>
								{isSending ? "Sending..." : "Send"}
							</Text>
						</Pressable>
					</View>
				</View>
			</View>

			{activeParent ? (
				<ThreadDrawer
					parentMessage={activeParent}
					replies={repliesByParent.get(activeParent.id) ?? []}
					userNames={userNames}
					isSending={isSending}
					deletingId={deletingMessageId}
					onSendReply={(body, parentId) => sendMessage(body, parentId)}
					onDeleteMessage={deleteMessage}
					onClose={() => setActiveThreadId(null)}
				/>
			) : null}

			<ConfirmModal
				visible={confirmDeleteChannel}
				title={`Delete #${channel?.name ?? "channel"}?`}
				description="This permanently deletes the channel and all of its messages."
				confirmLabel="Delete channel"
				isBusy={isDeletingChannel}
				onConfirm={() => {
					void handleDeleteChannel();
				}}
				onCancel={() => setConfirmDeleteChannel(false)}
			/>
		</View>
	);
}

import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { EmojiPicker } from "@tinycld/core/ui/emoji-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Send, Smile, Users } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import {
	formatDmThreadTitle,
	useDirectMessages,
	useDmThreadMessages,
	useUserNames,
} from "../../../../hooks/useChat";
import { GifPicker } from "../../components/GifPicker";
import { MessageStream, getInitials } from "../../components/MessageStream";
import { ThreadDrawer } from "../../components/ThreadDrawer";

const SLATE = {
	canvas: "#1e1f22",
	surface: "#27292e",
	border: "#34373e",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	danger: "#f87171",
	sendBg: "#3b3f48",
	avatarBg: "#2e3138",
};

export default function DmDetail() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const threadId = Array.isArray(id) ? id[0] : id;
	const router = useRouter();
	const orgHref = useOrgHref();

	const { threads } = useDirectMessages();
	const thread = threads.find((t) => t.id === threadId);
	const {
		messages,
		allMessages,
		repliesByParent,
		isLoading,
		isSending,
		deletingId,
		error,
		sendDmMessage,
		deleteDmMessage,
	} = useDmThreadMessages(threadId);

	const idsToResolve = [
		...(thread?.otherUserIds ?? []),
		...allMessages.map((m) => m.author),
	];
	const userNames = useUserNames(idsToResolve);
	const threadTitle = thread
		? formatDmThreadTitle(thread, userNames)
		: "Direct Message";

	const [draft, setDraft] = useState("");
	const [activeThreadId, setActiveThreadId] = useState<string | null>(null);

	const activeParent = activeThreadId
		? (messages.find((m) => m.id === activeThreadId) ?? null)
		: null;

	const handleInsertEmoji = (glyph: string) => {
		setDraft((prev) => `${prev}${glyph}`);
	};

	const handleSendGif = async (gifUrl: string) => {
		await sendDmMessage(gifUrl);
	};

	const handleSend = async () => {
		const sent = await sendDmMessage(draft);
		if (sent) {
			setDraft("");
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
					<View className="flex-row items-center gap-2.5 min-w-0">
						<View
							style={{
								width: 28,
								height: 28,
								borderRadius: 6,
								backgroundColor: SLATE.avatarBg,
								borderWidth: 1,
								borderColor: SLATE.border,
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							{thread?.isGroup ? (
								<Users size={13} color={SLATE.text} />
							) : (
								<Text
									style={{ color: SLATE.text, fontSize: 11, fontWeight: "700" }}
								>
									{getInitials(threadTitle)}
								</Text>
							)}
						</View>
						<Text
							numberOfLines={1}
							style={{ color: SLATE.text, fontSize: 16, fontWeight: "700" }}
						>
							{threadTitle}
						</Text>
						{thread?.isGroup ? (
							<Text style={{ color: SLATE.muted, fontSize: 12 }}>
								{thread.members.length} members
							</Text>
						) : null}
					</View>
					<Pressable onPress={() => router.push(orgHref("chat"))}>
						<Text style={{ color: SLATE.muted, fontSize: 12 }}>All chats</Text>
					</Pressable>
				</View>

				<MessageStream
					messages={messages}
					repliesByParent={repliesByParent}
					userNames={userNames}
					isLoading={isLoading}
					emptyText="No messages yet. Say hello!"
					deletingId={deletingId}
					onDeleteMessage={deleteDmMessage}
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

				<View className="px-4 pb-4 pt-2" style={{ backgroundColor: SLATE.canvas }}>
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
							placeholder={`Message ${threadTitle}`}
							placeholderTextColor={SLATE.muted}
							value={draft}
							onChangeText={setDraft}
							onSubmitEditing={handleSend}
							style={{ color: SLATE.text, fontSize: 14 }}
							className="flex-1 px-2 py-1"
						/>
						<Pressable
							onPress={handleSend}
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
					deletingId={deletingId}
					onSendReply={(body, parentId) => sendDmMessage(body, parentId)}
					onDeleteMessage={deleteDmMessage}
					onClose={() => setActiveThreadId(null)}
				/>
			) : null}
		</View>
	);
}


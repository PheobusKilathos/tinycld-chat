import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { useStore } from "@tinycld/core/lib/pocketbase";
import { EmojiPicker } from "@tinycld/core/ui/emoji-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Send, Smile, Users } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import {
	formatDmThreadTitle,
	useDirectMessages,
	useDmThreadMessages,
	useUserNames,
} from "../../../../hooks/useChat";
import { ConfirmModal } from "../../components/ConfirmModal";
import { GifPicker } from "../../components/GifPicker";
import { MessageStream, getInitials } from "../../components/MessageStream";
import { ThreadDrawer } from "../../components/ThreadDrawer";

const TEAMS_SLATE = {
	canvas: "#1b1c20",
	surface: "#26282e",
	border: "#32353e",
	text: "#f5f6f8",
	muted: "#a0a6b2",
	danger: "#f87171",
	sendBg: "#343741",
	avatarBg: "#2c2f38",
};

async function awaitStoreOp(opResult: unknown): Promise<void> {
	if (
		opResult &&
		typeof (opResult as { persisted?: Promise<unknown> }).persisted !==
			"undefined"
	) {
		await (opResult as { persisted: Promise<unknown> }).persisted;
	} else if (
		opResult &&
		typeof (opResult as Promise<unknown>).then === "function"
	) {
		await (opResult as Promise<unknown>);
	}
}

export default function DmDetail() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const threadId = Array.isArray(id) ? id[0] : id;
	const router = useRouter();
	const orgHref = useOrgHref();

	const [threadsStore] = useStore("chat_dm_threads");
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
	const [confirmDeleteThread, setConfirmDeleteThread] = useState(false);
	const [isDeletingThread, setIsDeletingThread] = useState(false);
	const [deleteErr, setDeleteErr] = useState<string | null>(null);
	const inputRef = useRef<TextInput>(null);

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
		await sendDmMessage(gifUrl);
		focusInput();
	};

	const handleSend = async () => {
		const sent = await sendDmMessage(draft);
		if (sent) {
			setDraft("");
		}
		focusInput();
	};

	const handleDeleteThread = async () => {
		if (!threadId) return;
		setConfirmDeleteThread(false);
		setDeleteErr(null);
		setIsDeletingThread(true);
		try {
			const tx = threadsStore.delete(threadId);
			await awaitStoreOp(tx);
			router.push(orgHref("chat"));
		} catch (err) {
			const msg =
				err instanceof Error
					? err.message
					: "Failed to delete direct message thread.";
			console.error("[tinycld-chat] handleDeleteThread error:", err);
			setDeleteErr(msg);
		} finally {
			setIsDeletingThread(false);
		}
	};

	const displayError = deleteErr ?? error;

	return (
		<View
			className="flex-1 flex-row"
			style={{ backgroundColor: TEAMS_SLATE.canvas }}
		>
			<View className="flex-1 min-w-0">
				<View
					className="flex-row items-center justify-between gap-3 px-5 py-2.5"
					style={{
						backgroundColor: TEAMS_SLATE.canvas,
						borderBottomWidth: 1,
						borderBottomColor: TEAMS_SLATE.border,
					}}
				>
					<View className="flex-row items-center gap-2.5 min-w-0">
						<View
							style={{
								width: 30,
								height: 30,
								borderRadius: thread?.isGroup ? 7 : 999,
								backgroundColor: TEAMS_SLATE.avatarBg,
								borderWidth: 1,
								borderColor: TEAMS_SLATE.border,
								alignItems: "center",
								justifyContent: "center",
							}}
						>
							{thread?.isGroup ? (
								<Users size={13} color={TEAMS_SLATE.text} />
							) : (
								<Text
									style={{
										color: TEAMS_SLATE.text,
										fontSize: 11,
										fontWeight: "600",
									}}
								>
									{getInitials(threadTitle)}
								</Text>
							)}
						</View>
						<Text
							numberOfLines={1}
							style={{
								color: TEAMS_SLATE.text,
								fontSize: 15,
								fontWeight: "600",
							}}
						>
							{threadTitle}
						</Text>
						{thread?.isGroup ? (
							<Text
								style={{
									color: TEAMS_SLATE.muted,
									fontSize: 12,
								}}
							>
								{thread.members.length} members
							</Text>
						) : null}
					</View>
					<View className="flex-row items-center gap-3">
						{threadId ? (
							<Pressable
								onPress={() => setConfirmDeleteThread(true)}
								disabled={isDeletingThread}
								style={{
									borderWidth: 1,
									borderColor: TEAMS_SLATE.border,
									borderRadius: 6,
									paddingHorizontal: 10,
									paddingVertical: 5,
								}}
							>
								<Text
									style={{
										color: TEAMS_SLATE.danger,
										fontSize: 12,
										fontWeight: "600",
									}}
								>
									{isDeletingThread ? "Deleting..." : "Delete chat"}
								</Text>
							</Pressable>
						) : null}
						<Pressable onPress={() => router.push(orgHref("chat"))}>
							<Text style={{ color: TEAMS_SLATE.muted, fontSize: 12 }}>
								All chats
							</Text>
						</Pressable>
					</View>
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

				{displayError ? (
					<Text
						style={{
							color: TEAMS_SLATE.danger,
							fontSize: 12,
							paddingHorizontal: 20,
							paddingVertical: 4,
						}}
					>
						{displayError}
					</Text>
				) : null}

				<View
					className="px-5 pb-4 pt-2"
					style={{ backgroundColor: TEAMS_SLATE.canvas }}
				>
					<View
						className="flex-row items-center gap-2 px-3 py-1.5"
						style={{
							backgroundColor: TEAMS_SLATE.surface,
							borderWidth: 1,
							borderColor: TEAMS_SLATE.border,
							borderRadius: 8,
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
									<Smile size={17} color={TEAMS_SLATE.muted} />
								</Pressable>
							}
						/>
						<GifPicker onSelectGif={handleSendGif} disabled={isSending} />
						<TextInput
							ref={inputRef}
							placeholder={`Message ${threadTitle}`}
							placeholderTextColor={TEAMS_SLATE.muted}
							value={draft}
							onChangeText={setDraft}
							onSubmitEditing={() => {
								void handleSend();
							}}
							blurOnSubmit={false}
							style={{ color: TEAMS_SLATE.text, fontSize: 13.5 }}
							className="flex-1 px-2 py-1"
						/>
						<Pressable
							onPress={() => {
								void handleSend();
							}}
							disabled={isSending}
							accessibilityLabel="Send message"
							style={{
								backgroundColor: TEAMS_SLATE.sendBg,
								borderRadius: 6,
								paddingHorizontal: 10,
								paddingVertical: 6,
							}}
							className="flex-row items-center gap-1.5"
						>
							<Send size={13} color={TEAMS_SLATE.text} />
							<Text
								style={{
									color: TEAMS_SLATE.text,
									fontSize: 12.5,
									fontWeight: "600",
								}}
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

			<ConfirmModal
				visible={confirmDeleteThread}
				title={"Delete " + threadTitle + "?"}
				description="This permanently deletes this conversation and its messages."
				confirmLabel="Delete chat"
				isBusy={isDeletingThread}
				onConfirm={() => {
					void handleDeleteThread();
				}}
				onCancel={() => setConfirmDeleteThread(false)}
			/>
		</View>
	);
}


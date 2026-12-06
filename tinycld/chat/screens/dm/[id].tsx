import { useOrgHref } from "@tinycld/core/lib/org-routes";
import { EmojiPicker } from "@tinycld/core/ui/emoji-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Send, Smile } from "lucide-react-native";
import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import {
	useDirectMessages,
	useDmThreadMessages,
	useUserNames,
} from "../../../../hooks/useChat";
import { GifPicker } from "../../components/GifPicker";
import { MessageStream } from "../../components/MessageStream";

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

function getInitials(label: string): string {
	const clean = label.trim();
	if (!clean) return "?";
	const parts = clean.split(/\s+/);
	if (parts.length >= 2) {
		return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
	}
	return clean.slice(0, 2).toUpperCase();
}

export default function DmDetail() {
	const { id } = useLocalSearchParams<{ id: string }>();
	const threadId = Array.isArray(id) ? id[0] : id;
	const router = useRouter();
	const orgHref = useOrgHref();

	const { threads } = useDirectMessages();
	const thread = threads.find((t) => t.id === threadId);
	const {
		messages,
		isLoading,
		isSending,
		deletingId,
		error,
		sendDmMessage,
		deleteDmMessage,
	} = useDmThreadMessages(threadId);

	const idsToResolve = [
		...(thread?.otherUserId ? [thread.otherUserId] : []),
		...messages.map((m) => m.author),
	];
	const userNames = useUserNames(idsToResolve);
	const otherUserName = thread?.otherUserId
		? (userNames.get(thread.otherUserId) ?? thread.otherUserId)
		: "Direct Message";

	const [draft, setDraft] = useState("");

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
		<View className="flex-1" style={{ backgroundColor: SLATE.canvas }}>
			<View
				className="flex-row items-center justify-between gap-3 px-5 py-3"
				style={{
					backgroundColor: SLATE.canvas,
					borderBottomWidth: 1,
					borderBottomColor: SLATE.border,
				}}
			>
				<View className="flex-row items-center gap-2.5">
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
						<Text style={{ color: SLATE.text, fontSize: 11, fontWeight: "700" }}>
							{getInitials(otherUserName)}
						</Text>
					</View>
					<Text style={{ color: SLATE.text, fontSize: 16, fontWeight: "700" }}>
						{otherUserName}
					</Text>
				</View>
				<Pressable onPress={() => router.push(orgHref("chat"))}>
					<Text style={{ color: SLATE.muted, fontSize: 12 }}>All chats</Text>
				</Pressable>
			</View>

			<MessageStream
				messages={messages}
				userNames={userNames}
				isLoading={isLoading}
				emptyText="No messages yet. Say hello!"
				deletingId={deletingId}
				onDeleteMessage={deleteDmMessage}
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
						placeholder={`Message ${otherUserName}`}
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
	);
}


import { EmojiPicker } from "@tinycld/core/ui/emoji-picker";
import { Send, Smile, X } from "lucide-react-native";
import { useRef, useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { GifPicker } from "./GifPicker";
import { MessageBody } from "./MessageBody";
import {
	type ChatMessageItem,
	MessageStream,
	formatTime,
	getInitials,
} from "./MessageStream";

const SLATE = {
	panelBg: "#1b1c1f",
	surface: "#27292e",
	border: "#34373e",
	text: "#f2f3f5",
	muted: "#9ea3ae",
	subtle: "#787e8a",
	sendBg: "#3b3f48",
	avatarBg: "#2e3138",
	avatarBorder: "#454952",
};

export function ThreadDrawer({
	parentMessage,
	replies,
	userNames,
	isSending,
	deletingId,
	onSendReply,
	onDeleteMessage,
	onClose,
}: {
	parentMessage: ChatMessageItem;
	replies: ChatMessageItem[];
	userNames: Map<string, string>;
	isSending: boolean;
	deletingId: string | null;
	onSendReply: (body: string, parentId: string) => Promise<unknown>;
	onDeleteMessage: (id: string) => Promise<unknown> | void;
	onClose: () => void;
}) {
	const [replyDraft, setReplyDraft] = useState("");
	const inputRef = useRef<TextInput>(null);
	const parentAuthor = userNames.get(parentMessage.author) ?? parentMessage.author;
	const parentTime = formatTime(parentMessage.created);

	const focusInput = () => {
		requestAnimationFrame(() => {
			inputRef.current?.focus();
		});
	};

	const handleSend = async () => {
		const sent = await onSendReply(replyDraft, parentMessage.id);
		if (sent) {
			setReplyDraft("");
		}
		focusInput();
	};

	const handleSendGif = async (gifUrl: string) => {
		await onSendReply(gifUrl, parentMessage.id);
		focusInput();
	};

	return (
		<View
			className="flex-col"
			style={{
				width: 360,
				maxWidth: "45%",
				backgroundColor: SLATE.panelBg,
				borderLeftWidth: 1,
				borderLeftColor: SLATE.border,
			}}
		>
			<View
				className="flex-row items-center justify-between px-4 py-3"
				style={{ borderBottomWidth: 1, borderBottomColor: SLATE.border }}
			>
				<View className="flex-row items-baseline gap-2">
					<Text
						style={{ color: SLATE.text, fontSize: 15, fontWeight: "700" }}
					>
						Thread
					</Text>
					<Text style={{ color: SLATE.muted, fontSize: 12 }}>
						{replies.length} {replies.length === 1 ? "reply" : "replies"}
					</Text>
				</View>
				<Pressable
					onPress={onClose}
					accessibilityLabel="Close thread"
					style={{ padding: 4, borderRadius: 6 }}
				>
					<X size={16} color={SLATE.muted} />
				</Pressable>
			</View>

			<View
				className="px-4 py-3"
				style={{
					backgroundColor: "#212328",
					borderBottomWidth: 1,
					borderBottomColor: SLATE.border,
				}}
			>
				<View className="flex-row items-start gap-2.5">
					<View
						style={{
							width: 30,
							height: 30,
							borderRadius: 7,
							backgroundColor: SLATE.avatarBg,
							borderWidth: 1,
							borderColor: SLATE.avatarBorder,
							alignItems: "center",
							justifyContent: "center",
						}}
					>
						<Text
							style={{ color: SLATE.text, fontSize: 11, fontWeight: "700" }}
						>
							{getInitials(parentAuthor)}
						</Text>
					</View>
					<View className="flex-1 min-w-0 gap-1">
						<View className="flex-row items-baseline gap-2">
							<Text
								style={{ color: SLATE.text, fontSize: 13, fontWeight: "700" }}
							>
								{parentAuthor}
							</Text>
							{parentTime ? (
								<Text style={{ color: SLATE.subtle, fontSize: 11 }}>
									{parentTime}
								</Text>
							) : null}
						</View>
						<MessageBody body={parentMessage.body} />
					</View>
				</View>
			</View>

			<MessageStream
				messages={replies}
				userNames={userNames}
				isLoading={false}
				emptyText="No replies yet. Start this thread below."
				deletingId={deletingId}
				onDeleteMessage={onDeleteMessage}
				compact
			/>

			<View className="p-3" style={{ backgroundColor: SLATE.panelBg }}>
				<View
					className="flex-row items-center gap-1.5 px-2.5 py-1.5"
					style={{
						backgroundColor: SLATE.surface,
						borderWidth: 1,
						borderColor: SLATE.border,
						borderRadius: 8,
					}}
				>
					<EmojiPicker
						placement="top-start"
						onPick={(glyph) => {
							setReplyDraft((prev) => `${prev}${glyph}`);
							focusInput();
						}}
						trigger={
							<Pressable
								disabled={isSending}
								accessibilityLabel="Insert emoji in thread"
								className="p-1 justify-center items-center"
							>
								<Smile size={16} color={SLATE.muted} />
							</Pressable>
						}
					/>
					<GifPicker onSelectGif={handleSendGif} disabled={isSending} />
					<TextInput
						ref={inputRef}
						placeholder="Reply in thread..."
						placeholderTextColor={SLATE.muted}
						value={replyDraft}
						onChangeText={setReplyDraft}
						onSubmitEditing={() => {
							void handleSend();
						}}
						blurOnSubmit={false}
						style={{ color: SLATE.text, fontSize: 13 }}
						className="flex-1 px-1.5 py-1"
					/>
					<Pressable
						onPress={() => {
							void handleSend();
						}}
						disabled={isSending}
						accessibilityLabel="Send thread reply"
						style={{
							backgroundColor: SLATE.sendBg,
							borderRadius: 6,
							paddingHorizontal: 8,
							paddingVertical: 6,
						}}
					>
						<Send size={13} color={SLATE.text} />
					</Pressable>
				</View>
			</View>
		</View>
	);
}


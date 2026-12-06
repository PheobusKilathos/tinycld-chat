import { Modal, Pressable, Text, View } from "react-native";

const MODAL_THEME = {
	backdrop: "rgba(0, 0, 0, 0.65)",
	surface: "#26282e",
	elevated: "#31343d",
	border: "#3c404b",
	text: "#f5f6f8",
	muted: "#a5abb8",
	danger: "#f87171",
	dangerBg: "#4a2226",
	dangerBorder: "#7f2d35",
};

export function ConfirmModal({
	visible,
	title,
	description,
	confirmLabel = "Delete",
	cancelLabel = "Cancel",
	isBusy = false,
	onConfirm,
	onCancel,
}: {
	visible: boolean;
	title: string;
	description: string;
	confirmLabel?: string;
	cancelLabel?: string;
	isBusy?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
}) {
	return (
		<Modal
			visible={visible}
			transparent
			animationType="fade"
			onRequestClose={onCancel}
		>
			<View
				className="flex-1 items-center justify-center p-5"
				style={{ backgroundColor: MODAL_THEME.backdrop }}
			>
				<View
					className="w-full gap-4 p-5"
					style={{
						maxWidth: 400,
						backgroundColor: MODAL_THEME.surface,
						borderWidth: 1,
						borderColor: MODAL_THEME.border,
						borderRadius: 10,
					}}
				>
					<View className="gap-1.5">
						<Text
							style={{
								color: MODAL_THEME.text,
								fontSize: 16,
								fontWeight: "700",
							}}
						>
							{title}
						</Text>
						<Text
							style={{
								color: MODAL_THEME.muted,
								fontSize: 13,
								lineHeight: 19,
							}}
						>
							{description}
						</Text>
					</View>

					<View className="flex-row items-center justify-end gap-2.5 pt-1">
						<Pressable
							onPress={onCancel}
							disabled={isBusy}
							style={{
								backgroundColor: MODAL_THEME.elevated,
								borderWidth: 1,
								borderColor: MODAL_THEME.border,
								borderRadius: 7,
								paddingHorizontal: 14,
								paddingVertical: 8,
							}}
						>
							<Text
								style={{
									color: MODAL_THEME.text,
									fontSize: 13,
									fontWeight: "600",
								}}
							>
								{cancelLabel}
							</Text>
						</Pressable>

						<Pressable
							onPress={onConfirm}
							disabled={isBusy}
							style={{
								backgroundColor: MODAL_THEME.dangerBg,
								borderWidth: 1,
								borderColor: MODAL_THEME.dangerBorder,
								borderRadius: 7,
								paddingHorizontal: 14,
								paddingVertical: 8,
							}}
						>
							<Text
								style={{
									color: MODAL_THEME.danger,
									fontSize: 13,
									fontWeight: "700",
								}}
							>
								{isBusy ? "Deleting..." : confirmLabel}
							</Text>
						</Pressable>
					</View>
				</View>
			</View>
		</Modal>
	);
}


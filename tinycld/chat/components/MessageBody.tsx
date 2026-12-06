import { Image, Text } from "react-native";

function isGifUrl(body: string): boolean {
	const trimmed = body.trim();
	if (!/^https?:\/\//i.test(trimmed) || /\s/.test(trimmed)) return false;
	return (
		/\.gif(\?.*)?$/i.test(trimmed) ||
		/media\d*\.giphy\.com\//i.test(trimmed) ||
		/i\.giphy\.com\//i.test(trimmed)
	);
}

export function MessageBody({ body }: { body: string }) {
	if (isGifUrl(body)) {
		return (
			<Image
				source={{ uri: body.trim() }}
				style={{
					width: 300,
					maxWidth: "100%",
					height: 190,
					borderRadius: 8,
					borderWidth: 1,
					borderColor: "#34373e",
					backgroundColor: "#26282d",
				}}
				resizeMode="cover"
			/>
		);
	}

	return (
		<Text
			style={{
				color: "#f2f3f5",
				fontSize: 14,
				lineHeight: 20,
			}}
		>
			{body}
		</Text>
	);
}


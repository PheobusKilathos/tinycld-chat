import { Image, Text } from 'react-native'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'

function isGifUrl(body: string): boolean {
    const trimmed = body.trim()
    if (!/^https?:\/\//i.test(trimmed) || /\s/.test(trimmed)) return false
    return (
        /\.gif(\?.*)?$/i.test(trimmed) ||
        /media\d*\.giphy\.com\//i.test(trimmed) ||
        /i\.giphy\.com\//i.test(trimmed)
    )
}

export function MessageBody({ body }: { body: string }) {
    const fg = useThemeColor('foreground')

    if (isGifUrl(body)) {
        return (
            <Image
                source={{ uri: body.trim() }}
                style={{ width: 240, height: 160, borderRadius: 8 }}
                resizeMode="cover"
            />
        )
    }

    return (
        <Text style={{ color: fg, fontSize: 15, lineHeight: 21 }}>
            {body}
        </Text>
    )
}

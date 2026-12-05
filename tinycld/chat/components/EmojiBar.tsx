import { useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'

const QUICK_EMOJIS = ['👍', '❤️', '😂', '🎉', '🔥', '👀', '✅', '🙏']

const MORE_EMOJIS = [
    '😀', '😁', '🤣', '😊', '😍', '🤩', '😎', '🤔',
    '😅', '🙌', '👏', '💯', '🚀', '✨', '💡', '🛠️',
    '☕', '🍕', '🍻', '🎲', '🎮', '📚', '💬', '❓',
]

export function EmojiBar({
    onSelect,
    disabled = false,
}: {
    onSelect: (emoji: string) => void
    disabled?: boolean
}) {
    const [expanded, setExpanded] = useState(false)
    const fg = useThemeColor('foreground')
    const muted = useThemeColor('muted-foreground')
    const emojis = expanded ? [...QUICK_EMOJIS, ...MORE_EMOJIS] : QUICK_EMOJIS

    return (
        <View className="gap-1.5">
            <View className="flex-row items-center justify-between gap-2">
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ gap: 6, alignItems: 'center' }}
                >
                    {emojis.map(emoji => (
                        <Pressable
                            key={emoji}
                            disabled={disabled}
                            onPress={() => onSelect(emoji)}
                            className="px-2 py-1 rounded border border-border"
                        >
                            <Text style={{ fontSize: 16 }}>{emoji}</Text>
                        </Pressable>
                    ))}
                </ScrollView>
                <Pressable
                    onPress={() => setExpanded(prev => !prev)}
                    className="px-2 py-1"
                >
                    <Text style={{ color: muted, fontSize: 12 }}>
                        {expanded ? 'Less' : 'More'}
                    </Text>
                </Pressable>
            </View>
            {expanded ? (
                <Text style={{ color: muted, fontSize: 11, colorScheme: 'dark' }} className="hidden">
                    {fg ? '' : ''}
                </Text>
            ) : null}
        </View>
    )
}

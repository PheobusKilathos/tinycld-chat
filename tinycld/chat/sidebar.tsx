import { Pressable, Text, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useOrgHref } from '@tinycld/core/lib/org-routes'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'
import {
    useChatChannels,
    useDirectMessages,
    useUserNames,
} from '../../hooks/useChat'

export default function ChatSidebar() {
    const router = useRouter()
    const orgHref = useOrgHref()
    const fg = useThemeColor('foreground')
    const muted = useThemeColor('muted-foreground')
    const { channels, isLoading } = useChatChannels()
    const { threads } = useDirectMessages()
    const dmUserNames = useUserNames(threads.map(t => t.otherUserId))

    return (
        <View className="p-3 gap-4">
            <View className="gap-2">
                <Pressable onPress={() => router.push(orgHref('chat'))}>
                    <Text style={{ color: fg, fontSize: 14, fontWeight: '600' }}>Channels</Text>
                </Pressable>
                {isLoading ? (
                    <Text style={{ color: muted, fontSize: 12 }}>Loading...</Text>
                ) : channels.length === 0 ? (
                    <Text style={{ color: muted, fontSize: 12 }}>No channels yet.</Text>
                ) : (
                    channels.map(channel => (
                        <Pressable
                            key={channel.id}
                            onPress={() => router.push(orgHref('chat/[id]', { id: channel.id }))}
                            className="py-1"
                        >
                            <Text style={{ color: fg, fontSize: 13 }}>#{channel.name}</Text>
                        </Pressable>
                    ))
                )}
            </View>

            <View className="gap-2 pt-2 border-t border-border">
                <Text style={{ color: fg, fontSize: 14, fontWeight: '600' }}>Direct Messages</Text>
                {threads.length === 0 ? (
                    <Text style={{ color: muted, fontSize: 12 }}>No DMs yet.</Text>
                ) : (
                    threads.map(thread => (
                        <Pressable
                            key={thread.id}
                            onPress={() => router.push(orgHref('chat/dm/[id]', { id: thread.id }))}
                            className="py-1"
                        >
                            <Text style={{ color: fg, fontSize: 13 }}>
                                {dmUserNames.get(thread.otherUserId) ?? thread.otherUserId}
                            </Text>
                        </Pressable>
                    ))
                )}
            </View>
        </View>
    )
}

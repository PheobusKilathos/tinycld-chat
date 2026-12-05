import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useOrgHref } from '@tinycld/core/lib/org-routes'
import { useStore } from '@tinycld/core/lib/pocketbase'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'
import { useRecord } from '@tinycld/core/lib/use-record'
import { useChannelMessages, useUserNames } from '../../../hooks/useChat'

export default function ChatDetail() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const channelId = Array.isArray(id) ? id[0] : id
    const router = useRouter()
    const orgHref = useOrgHref()
    const fg = useThemeColor('foreground')
    const muted = useThemeColor('muted-foreground')

    const [channelsStore] = useStore('chat_channels')
    const { record: channel } = useRecord(channelsStore, channelId ?? '')
    const { messages, isLoading, isSending, error, sendMessage } = useChannelMessages(channelId)
    const userNames = useUserNames(messages.map(m => m.author))
    const [draft, setDraft] = useState('')

    const handleSend = async () => {
        const sent = await sendMessage(draft)
        if (sent) {
            setDraft('')
        }
    }

    return (
        <View className="flex-1 bg-background p-6 gap-4">
            <View className="flex-row items-center justify-between">
                <Text style={{ color: fg, fontSize: 20, fontWeight: '600' }}>
                    {channel?.name ? `#${channel.name}` : `Channel: ${channelId ?? 'Unknown'}`}
                </Text>
                <Pressable onPress={() => router.push(orgHref('chat'))}>
                    <Text style={{ color: muted }}>All channels</Text>
                </Pressable>
            </View>

            <ScrollView className="flex-1">
                {isLoading ? (
                    <Text style={{ color: muted }}>Loading messages...</Text>
                ) : messages.length === 0 ? (
                    <Text style={{ color: muted }}>No messages yet.</Text>
                ) : (
                    <View className="gap-3">
                        {messages.map(msg => (
                            <View key={msg.id} className="pb-2 border-b border-border gap-0.5">
                                <Text style={{ color: muted, fontSize: 12 }}>
                                    {userNames.get(msg.author) ?? msg.author}
                                </Text>
                                <Text style={{ color: fg }}>{msg.body}</Text>
                            </View>
                        ))}
                    </View>
                )}
            </ScrollView>

            {error ? <Text className="text-destructive text-sm">{error}</Text> : null}

            <View className="flex-row gap-2">
                <TextInput
                    placeholder="Write a message..."
                    placeholderTextColor={muted}
                    value={draft}
                    onChangeText={setDraft}
                    onSubmitEditing={handleSend}
                    style={{ color: fg }}
                    className="flex-1 border border-border rounded px-3 py-2"
                />
                <Pressable
                    onPress={handleSend}
                    disabled={isSending}
                    className="px-4 py-2 rounded bg-primary justify-center"
                >
                    <Text className="text-primary-foreground font-semibold">
                        {isSending ? 'Sending...' : 'Send'}
                    </Text>
                </Pressable>
            </View>
        </View>
    )
}

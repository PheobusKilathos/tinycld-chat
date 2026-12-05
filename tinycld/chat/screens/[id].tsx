import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useOrgHref } from '@tinycld/core/lib/org-routes'
import { useStore } from '@tinycld/core/lib/pocketbase'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'
import { useRecord } from '@tinycld/core/lib/use-record'
import { EmojiPicker } from '@tinycld/core/ui/emoji-picker'
import { Smile } from 'lucide-react-native'
import {
    useChannelMessages,
    useChatChannels,
    useUserNames,
} from '../../../hooks/useChat'

export default function ChatDetail() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const channelId = Array.isArray(id) ? id[0] : id
    const router = useRouter()
    const orgHref = useOrgHref()
    const fg = useThemeColor('foreground')
    const muted = useThemeColor('muted-foreground')

    const [channelsStore] = useStore('chat_channels')
    const { record: channel } = useRecord(channelsStore, channelId ?? '')
    const { deleteChannel, deletingId: deletingChannelId } = useChatChannels()
    const {
        messages,
        isLoading,
        isSending,
        deletingId: deletingMessageId,
        error,
        sendMessage,
        deleteMessage,
    } = useChannelMessages(channelId)
    const userNames = useUserNames(messages.map(m => m.author))
    const [draft, setDraft] = useState('')

    const isDeletingChannel = channelId ? deletingChannelId === channelId : false

    const handleInsertEmoji = (glyph: string) => {
        setDraft(prev => `${prev}${glyph}`)
    }

    const handleSend = async () => {
        const sent = await sendMessage(draft)
        if (sent) {
            setDraft('')
        }
    }

    const handleDeleteChannel = async () => {
        if (!channelId) return
        const ok = await deleteChannel(channelId)
        if (ok) {
            router.push(orgHref('chat'))
        }
    }

    return (
        <View className="flex-1 bg-background p-6 gap-4">
            <View className="flex-row items-center justify-between gap-3">
                <Text style={{ color: fg, fontSize: 20, fontWeight: '600' }}>
                    {channel?.name ? `#${channel.name}` : `Channel: ${channelId ?? 'Unknown'}`}
                </Text>
                <View className="flex-row items-center gap-3">
                    {channelId ? (
                        <Pressable
                            onPress={handleDeleteChannel}
                            disabled={isDeletingChannel}
                            className="px-3 py-1.5 border border-border rounded"
                        >
                            <Text className="text-destructive text-sm font-medium">
                                {isDeletingChannel ? 'Deleting...' : 'Delete channel'}
                            </Text>
                        </Pressable>
                    ) : null}
                    <Pressable onPress={() => router.push(orgHref('chat'))}>
                        <Text style={{ color: muted }}>All channels</Text>
                    </Pressable>
                </View>
            </View>

            <ScrollView className="flex-1">
                {isLoading ? (
                    <Text style={{ color: muted }}>Loading messages...</Text>
                ) : messages.length === 0 ? (
                    <Text style={{ color: muted }}>No messages yet.</Text>
                ) : (
                    <View className="gap-3">
                        {messages.map(msg => {
                            const isDeletingMsg = deletingMessageId === msg.id
                            return (
                                <View
                                    key={msg.id}
                                    className="pb-2 border-b border-border flex-row items-start justify-between gap-3"
                                >
                                    <View className="flex-1 gap-0.5">
                                        <Text style={{ color: muted, fontSize: 12 }}>
                                            {userNames.get(msg.author) ?? msg.author}
                                        </Text>
                                        <Text style={{ color: fg, fontSize: 15 }}>{msg.body}</Text>
                                    </View>
                                    <Pressable
                                        onPress={() => {
                                            void deleteMessage(msg.id)
                                        }}
                                        disabled={isDeletingMsg}
                                        className="px-2 py-1"
                                    >
                                        <Text className="text-destructive text-xs font-medium">
                                            {isDeletingMsg ? 'Deleting...' : 'Delete'}
                                        </Text>
                                    </Pressable>
                                </View>
                            )
                        })}
                    </View>
                )}
            </ScrollView>

            {error ? <Text className="text-destructive text-sm">{error}</Text> : null}

            <View className="flex-row items-center gap-2">
                <EmojiPicker
                    placement="top-start"
                    onPick={handleInsertEmoji}
                    trigger={
                        <Pressable
                            disabled={isSending}
                            accessibilityLabel="Insert emoji"
                            className="px-3 py-2 border border-border rounded justify-center items-center"
                        >
                            <Smile size={18} color={fg} />
                        </Pressable>
                    }
                />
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

import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useOrgHref } from '@tinycld/core/lib/org-routes'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'
import { EmojiPicker } from '@tinycld/core/ui/emoji-picker'
import { Smile } from 'lucide-react-native'
import {
    useDirectMessages,
    useDmThreadMessages,
    useUserNames,
} from '../../../../hooks/useChat'

export default function DmDetail() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const threadId = Array.isArray(id) ? id[0] : id
    const router = useRouter()
    const orgHref = useOrgHref()
    const fg = useThemeColor('foreground')
    const muted = useThemeColor('muted-foreground')

    const { threads } = useDirectMessages()
    const thread = threads.find(t => t.id === threadId)
    const { messages, isLoading, isSending, deletingId, error, sendDmMessage, deleteDmMessage } =
        useDmThreadMessages(threadId)

    const idsToResolve = [
        ...(thread?.otherUserId ? [thread.otherUserId] : []),
        ...messages.map(m => m.author),
    ]
    const userNames = useUserNames(idsToResolve)
    const otherUserName = thread?.otherUserId
        ? (userNames.get(thread.otherUserId) ?? thread.otherUserId)
        : 'Direct Message'

    const [draft, setDraft] = useState('')

    const handleInsertEmoji = (glyph: string) => {
        setDraft(prev => `${prev}${glyph}`)
    }

    const handleSend = async () => {
        const sent = await sendDmMessage(draft)
        if (sent) {
            setDraft('')
        }
    }

    return (
        <View className="flex-1 bg-background p-6 gap-4">
            <View className="flex-row items-center justify-between gap-3">
                <Text style={{ color: fg, fontSize: 20, fontWeight: '600' }}>
                    {otherUserName}
                </Text>
                <Pressable onPress={() => router.push(orgHref('chat'))}>
                    <Text style={{ color: muted }}>All chats</Text>
                </Pressable>
            </View>

            <ScrollView className="flex-1">
                {isLoading ? (
                    <Text style={{ color: muted }}>Loading messages...</Text>
                ) : messages.length === 0 ? (
                    <Text style={{ color: muted }}>No messages yet. Say hello!</Text>
                ) : (
                    <View className="gap-3">
                        {messages.map(msg => {
                            const isDeleting = deletingId === msg.id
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
                                            void deleteDmMessage(msg.id)
                                        }}
                                        disabled={isDeleting}
                                        className="px-2 py-1"
                                    >
                                        <Text className="text-destructive text-xs font-medium">
                                            {isDeleting ? 'Deleting...' : 'Delete'}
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
                    placeholder={`Message ${otherUserName}...`}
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

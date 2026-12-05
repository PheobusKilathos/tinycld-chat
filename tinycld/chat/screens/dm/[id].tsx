import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useLocalSearchParams, useRouter } from 'expo-router'
import { useAuth } from '@tinycld/core/lib/auth'
import { useOrgHref } from '@tinycld/core/lib/org-routes'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'
import { EmojiPicker } from '@tinycld/core/ui/emoji-picker'
import { Smile } from 'lucide-react-native'
import {
    useDirectMessages,
    useDmThreadMessages,
    useUserNames,
} from '../../../../hooks/useChat'
import { GifPicker } from '../../components/GifPicker'
import { MessageBody } from '../../components/MessageBody'

export default function DmDetail() {
    const { id } = useLocalSearchParams<{ id: string }>()
    const threadId = Array.isArray(id) ? id[0] : id
    const router = useRouter()
    const orgHref = useOrgHref()
    const { user } = useAuth({ throwIfAnon: false })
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

    const handleSendGif = async (gifUrl: string) => {
        await sendDmMessage(gifUrl)
    }

    const handleSend = async () => {
        const sent = await sendDmMessage(draft)
        if (sent) {
            setDraft('')
        }
    }

    return (
        <View className="flex-1 bg-background p-6 gap-4">
            <View className="flex-row items-center justify-between gap-3 pb-3 border-b border-border">
                <Text style={{ color: fg, fontSize: 20, fontWeight: '700' }}>
                    {otherUserName}
                </Text>
                <Pressable onPress={() => router.push(orgHref('chat'))}>
                    <Text style={{ color: muted, fontSize: 13 }}>All chats</Text>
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
                            const isOwn = Boolean(user?.id && msg.author === user.id)
                            const isDeleting = deletingId === msg.id
                            return (
                                <View
                                    key={msg.id}
                                    style={{ maxWidth: '78%' }}
                                    className={`p-3 rounded-lg border border-border gap-1 ${
                                        isOwn ? 'self-end bg-muted/40' : 'self-start'
                                    }`}
                                >
                                    <View className="flex-row items-center justify-between gap-3">
                                        <Text
                                            style={{ color: muted, fontSize: 12, fontWeight: '600' }}
                                        >
                                            {userNames.get(msg.author) ?? msg.author}
                                        </Text>
                                        <Pressable
                                            onPress={() => {
                                                void deleteDmMessage(msg.id)
                                            }}
                                            disabled={isDeleting}
                                        >
                                            <Text className="text-destructive text-xs font-medium">
                                                {isDeleting ? 'Deleting...' : 'Delete'}
                                            </Text>
                                        </Pressable>
                                    </View>
                                    <MessageBody body={msg.body} />
                                </View>
                            )
                        })}
                    </View>
                )}
            </ScrollView>

            {error ? <Text className="text-destructive text-sm">{error}</Text> : null}

            <View className="flex-row items-center gap-2 pt-2 border-t border-border">
                <EmojiPicker
                    placement="top-start"
                    onPick={handleInsertEmoji}
                    trigger={
                        <Pressable
                            disabled={isSending}
                            accessibilityLabel="Insert emoji"
                            className="px-2.5 py-2 border border-border rounded justify-center items-center"
                        >
                            <Smile size={18} color={fg} />
                        </Pressable>
                    }
                />
                <GifPicker onSelectGif={handleSendGif} disabled={isSending} />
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

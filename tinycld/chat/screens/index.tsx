import { useState } from 'react'
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native'
import { useRouter } from 'expo-router'
import { useOrgHref } from '@tinycld/core/lib/org-routes'
import { useThemeColor } from '@tinycld/core/lib/use-app-theme'
import { useChatChannels } from '../../../hooks/useChat'

export default function ChatIndex() {
    const router = useRouter()
    const orgHref = useOrgHref()
    const fg = useThemeColor('foreground')
    const muted = useThemeColor('muted-foreground')
    const { channels, isLoading, isCreating, deletingId, error, createChannel, deleteChannel } =
        useChatChannels()

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')

    const handleCreate = async () => {
        const created = await createChannel({ name, description })
        if (created) {
            setName('')
            setDescription('')
        }
    }

    return (
        <ScrollView className="flex-1 bg-background">
            <View className="p-6 gap-4">
                <Text style={{ color: fg, fontSize: 22, fontWeight: '600' }}>Chat Channels</Text>

                <View className="gap-2">
                    <TextInput
                        placeholder="Channel name (e.g. general)"
                        placeholderTextColor={muted}
                        value={name}
                        onChangeText={setName}
                        style={{ color: fg }}
                        className="border border-border rounded px-3 py-2"
                    />
                    <TextInput
                        placeholder="Description (optional)"
                        placeholderTextColor={muted}
                        value={description}
                        onChangeText={setDescription}
                        style={{ color: fg }}
                        className="border border-border rounded px-3 py-2"
                    />
                    <Pressable
                        onPress={handleCreate}
                        disabled={isCreating}
                        className="px-4 py-2 rounded bg-primary self-start"
                    >
                        <Text className="text-primary-foreground font-semibold">
                            {isCreating ? 'Creating...' : 'Create Channel'}
                        </Text>
                    </Pressable>
                    {error ? <Text className="text-destructive text-sm">{error}</Text> : null}
                </View>

                {isLoading ? (
                    <Text style={{ color: muted }}>Loading channels...</Text>
                ) : channels.length === 0 ? (
                    <Text style={{ color: muted }}>No channels yet.</Text>
                ) : (
                    <View className="gap-2">
                        {channels.map(channel => {
                            const isDeleting = deletingId === channel.id
                            return (
                                <View
                                    key={channel.id}
                                    className="p-3 border border-border rounded flex-row items-center justify-between gap-3"
                                >
                                    <Pressable
                                        onPress={() =>
                                            router.push(orgHref('chat/[id]', { id: channel.id }))
                                        }
                                        className="flex-1 gap-1"
                                    >
                                        <Text style={{ color: fg, fontWeight: '600' }}>
                                            #{channel.name}
                                        </Text>
                                        {channel.description ? (
                                            <Text style={{ color: muted, fontSize: 13 }}>
                                                {channel.description}
                                            </Text>
                                        ) : null}
                                    </Pressable>
                                    <Pressable
                                        onPress={() => {
                                            void deleteChannel(channel.id)
                                        }}
                                        disabled={isDeleting}
                                        className="px-3 py-1.5 border border-border rounded"
                                    >
                                        <Text className="text-destructive text-sm font-medium">
                                            {isDeleting ? 'Deleting...' : 'Delete'}
                                        </Text>
                                    </Pressable>
                                </View>
                            )
                        })}
                    </View>
                )}
            </View>
        </ScrollView>
    )
}

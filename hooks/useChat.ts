import { useCallback, useMemo, useState } from 'react'
import { eq, inArray } from '@tanstack/db'
import { useLiveQuery } from '@tanstack/react-db'
import { useAuth } from '@tinycld/core/lib/auth'
import { useStore } from '@tinycld/core/lib/pocketbase'
import type { ChatChannel, ChatMessage } from '../tinycld/chat/types'

function generateRecordId(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789'
    const bytes = new Uint8Array(15)
    crypto.getRandomValues(bytes)
    let id = ''
    for (let i = 0; i < 15; i++) {
        id += chars[bytes[i] % chars.length]
    }
    return id
}

async function awaitStoreOp(opResult: unknown): Promise<void> {
    if (opResult && typeof (opResult as { persisted?: Promise<unknown> }).persisted !== 'undefined') {
        await (opResult as { persisted: Promise<unknown> }).persisted
    } else if (opResult && typeof (opResult as Promise<unknown>).then === 'function') {
        await (opResult as Promise<unknown>)
    }
}

export function useUserNames(userIds: readonly string[]): Map<string, string> {
    const [usersStore] = useStore('users')
    const sortedIds = [...new Set(userIds.filter(Boolean))].sort().join(',')

    const { data: rows = [] } = useLiveQuery({
        queryKey: ['chat_user_names', sortedIds],
        query: q => {
            if (!sortedIds) return null
            return q
                .from({ u: usersStore })
                .where(({ u }) => inArray(u.id, sortedIds.split(',')))
                .select(({ u }) => ({
                    id: u.id,
                    name: u.name,
                    username: u.username,
                    email: u.email,
                }))
        },
    })

    return useMemo(
        () =>
            new Map(
                rows.map(row => [
                    row.id,
                    row.name || row.username || row.email || row.id,
                ])
            ),
        [rows]
    )
}

export function useChatChannels() {
    const [channelsStore] = useStore('chat_channels')
    const { user } = useAuth({ throwIfAnon: false })
    const [isCreating, setIsCreating] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const { data: channels = [], isLoading } = useLiveQuery({
        query: q =>
            q
                .from({ channel: channelsStore })
                .orderBy(({ channel }) => channel.created, 'asc')
                .select(({ channel }) => ({
                    id: channel.id,
                    name: channel.name,
                    description: channel.description,
                    owner: channel.owner,
                    created: channel.created,
                    updated: channel.updated,
                })),
    })

    const createChannel = useCallback(
        async (input: { name: string; description?: string }): Promise<ChatChannel | null> => {
            const trimmedName = input.name.trim()
            if (!trimmedName) {
                setError('Channel name is required.')
                return null
            }
            if (!user?.id) {
                setError('You must be signed in to create a channel.')
                return null
            }

            setIsCreating(true)
            setError(null)
            try {
                const draft = {
                    id: generateRecordId(),
                    name: trimmedName,
                    description: input.description?.trim() ?? '',
                    owner: user.id,
                }
                const tx = channelsStore.insert(draft)
                await awaitStoreOp(tx)
                return draft as ChatChannel
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to create channel.')
                return null
            } finally {
                setIsCreating(false)
            }
        },
        [channelsStore, user?.id]
    )

    const deleteChannel = useCallback(
        async (channelId: string): Promise<boolean> => {
            if (!channelId) return false
            setDeletingId(channelId)
            setError(null)
            try {
                const tx = channelsStore.delete(channelId)
                await awaitStoreOp(tx)
                return true
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to delete channel.')
                return false
            } finally {
                setDeletingId(null)
            }
        },
        [channelsStore]
    )

    return {
        channels,
        isLoading,
        isCreating,
        deletingId,
        error,
        createChannel,
        deleteChannel,
    }
}

export function useChannelMessages(channelId: string | undefined) {
    const [messagesStore] = useStore('chat_messages')
    const { user } = useAuth({ throwIfAnon: false })
    const [isSending, setIsSending] = useState(false)
    const [deletingId, setDeletingId] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    const { data: messages = [], isLoading } = useLiveQuery({
        queryKey: ['chat_messages', channelId ?? ''],
        query: q =>
            channelId
                ? q
                      .from({ msg: messagesStore })
                      .where(({ msg }) => eq(msg.channel, channelId))
                      .orderBy(({ msg }) => msg.created, 'asc')
                      .select(({ msg }) => ({
                          id: msg.id,
                          channel: msg.channel,
                          author: msg.author,
                          body: msg.body,
                          created: msg.created,
                          updated: msg.updated,
                      }))
                : null,
    })

    const sendMessage = useCallback(
        async (body: string): Promise<ChatMessage | null> => {
            const trimmedBody = body.trim()
            if (!trimmedBody) return null
            if (!channelId) {
                setError('Missing channel ID.')
                return null
            }
            if (!user?.id) {
                setError('You must be signed in to send a message.')
                return null
            }

            setIsSending(true)
            setError(null)
            try {
                const draft = {
                    id: generateRecordId(),
                    channel: channelId,
                    author: user.id,
                    body: trimmedBody,
                }
                const tx = messagesStore.insert(draft)
                await awaitStoreOp(tx)
                return draft as ChatMessage
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to send message.')
                return null
            } finally {
                setIsSending(false)
            }
        },
        [messagesStore, channelId, user?.id]
    )

    const deleteMessage = useCallback(
        async (messageId: string): Promise<boolean> => {
            if (!messageId) return false
            setDeletingId(messageId)
            setError(null)
            try {
                const tx = messagesStore.delete(messageId)
                await awaitStoreOp(tx)
                return true
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to delete message.')
                return false
            } finally {
                setDeletingId(null)
            }
        },
        [messagesStore]
    )

    return {
        messages,
        isLoading,
        isSending,
        deletingId,
        error,
        sendMessage,
        deleteMessage,
    }
}

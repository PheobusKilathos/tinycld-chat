import type { CoreStores } from '@tinycld/core/lib/pocketbase'
import type { Schema } from '@tinycld/core/types/pbSchema'
import type { createCollection } from 'pbtsdb/core'
import { BasicIndex } from 'pbtsdb/core'
import type { ChatSchema } from './types'

type MergedSchema = Omit<Schema, keyof ChatSchema> & ChatSchema

const onDemand = { syncMode: 'on-demand', realtime: 'query' } as const

export function registerCollections(
    newCollection: ReturnType<typeof createCollection<MergedSchema>>,
    _core: CoreStores
) {
    const indexing = {
        autoIndex: 'eager' as const,
        defaultIndexType: BasicIndex,
    }

    const chat_channels = newCollection('chat_channels', {
        omitOnInsert: ['created', 'updated'] as const,
        ...onDemand,
        collectionOptions: indexing,
    })

    const chat_messages = newCollection('chat_messages', {
        omitOnInsert: ['created', 'updated'] as const,
        ...onDemand,
        collectionOptions: indexing,
    })

    const chat_dm_threads = newCollection('chat_dm_threads', {
        omitOnInsert: ['created', 'updated'] as const,
        ...onDemand,
        collectionOptions: indexing,
    })

    const chat_dm_messages = newCollection('chat_dm_messages', {
        omitOnInsert: ['created', 'updated'] as const,
        ...onDemand,
        collectionOptions: indexing,
    })

    return {
        chat_channels,
        chat_messages,
        chat_dm_threads,
        chat_dm_messages,
    }
}

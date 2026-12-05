export interface ChatChannel {
    id: string
    name: string
    description?: string
    owner: string
    created: string
    updated: string
}

export interface ChatMessage {
    id: string
    channel: string
    author: string
    body: string
    created: string
    updated: string
}

export interface ChatDmThread {
    id: string
    user_a: string
    user_b: string
    created: string
    updated: string
}

export interface ChatDmMessage {
    id: string
    thread: string
    author: string
    body: string
    created: string
    updated: string
}

export type ChatSchema = {
    chat_channels: {
        type: ChatChannel
    }
    chat_messages: {
        type: ChatMessage
    }
    chat_dm_threads: {
        type: ChatDmThread
    }
    chat_dm_messages: {
        type: ChatDmMessage
    }
}

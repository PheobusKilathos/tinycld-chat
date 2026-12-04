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

export type ChatSchema = {
    chat_channels: {
        type: ChatChannel
    }
    chat_messages: {
        type: ChatMessage
    }
}

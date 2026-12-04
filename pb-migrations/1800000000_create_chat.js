/// <reference path="../pb_data/types.d.ts" />

migrate(
    app => {
        const usersCollection = app.findCollectionByNameOrId('_pb_users_auth_')

        const channels = new Collection({
            type: 'base',
            name: 'chat_channels',
            listRule: '@request.auth.id != ""',
            viewRule: '@request.auth.id != ""',
            createRule: '@request.auth.id != "" && owner = @request.auth.id',
            updateRule: 'owner = @request.auth.id',
            deleteRule: 'owner = @request.auth.id',
            fields: [
                {
                    name: 'name',
                    type: 'text',
                    required: true,
                    min: 1,
                    max: 120,
                },
                {
                    name: 'description',
                    type: 'text',
                    required: false,
                    max: 500,
                },
                {
                    name: 'owner',
                    type: 'relation',
                    required: true,
                    collectionId: usersCollection.id,
                    cascadeDelete: true,
                    maxSelect: 1,
                },
                {
                    name: 'created',
                    type: 'autodate',
                    onCreate: true,
                    onUpdate: false,
                },
                {
                    name: 'updated',
                    type: 'autodate',
                    onCreate: true,
                    onUpdate: true,
                },
            ],
            indexes: [
                'CREATE INDEX `idx_chat_channels_owner` ON `chat_channels` (`owner`)',
            ],
        })
        app.save(channels)

        const messages = new Collection({
            type: 'base',
            name: 'chat_messages',
            listRule: '@request.auth.id != ""',
            viewRule: '@request.auth.id != ""',
            createRule: '@request.auth.id != "" && author = @request.auth.id',
            updateRule: 'author = @request.auth.id',
            deleteRule: 'author = @request.auth.id',
            fields: [
                {
                    name: 'channel',
                    type: 'relation',
                    required: true,
                    collectionId: channels.id,
                    cascadeDelete: true,
                    maxSelect: 1,
                },
                {
                    name: 'author',
                    type: 'relation',
                    required: true,
                    collectionId: usersCollection.id,
                    cascadeDelete: true,
                    maxSelect: 1,
                },
                {
                    name: 'body',
                    type: 'text',
                    required: true,
                    min: 1,
                    max: 4000,
                },
                {
                    name: 'created',
                    type: 'autodate',
                    onCreate: true,
                    onUpdate: false,
                },
                {
                    name: 'updated',
                    type: 'autodate',
                    onCreate: true,
                    onUpdate: true,
                },
            ],
            indexes: [
                'CREATE INDEX `idx_chat_messages_channel` ON `chat_messages` (`channel`)',
                'CREATE INDEX `idx_chat_messages_author` ON `chat_messages` (`author`)',
            ],
        })
        app.save(messages)
    },
    app => {
        const messages = app.findCollectionByNameOrId('chat_messages')
        if (messages) app.delete(messages)

        const channels = app.findCollectionByNameOrId('chat_channels')
        if (channels) app.delete(channels)
    }
)

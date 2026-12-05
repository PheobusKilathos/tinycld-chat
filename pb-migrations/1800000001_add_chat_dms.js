/// <reference path="../pb_data/types.d.ts" />

migrate(
    app => {
        const usersCollection = app.findCollectionByNameOrId('_pb_users_auth_')

        const dmThreads = new Collection({
            type: 'base',
            name: 'chat_dm_threads',
            listRule: '@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id)',
            viewRule: '@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id)',
            createRule: '@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id)',
            updateRule: '@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id)',
            deleteRule: '@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id)',
            fields: [
                {
                    name: 'user_a',
                    type: 'relation',
                    required: true,
                    collectionId: usersCollection.id,
                    cascadeDelete: true,
                    maxSelect: 1,
                },
                {
                    name: 'user_b',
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
                'CREATE INDEX `idx_chat_dm_threads_user_a` ON `chat_dm_threads` (`user_a`)',
                'CREATE INDEX `idx_chat_dm_threads_user_b` ON `chat_dm_threads` (`user_b`)',
            ],
        })
        app.save(dmThreads)

        const dmMessages = new Collection({
            type: 'base',
            name: 'chat_dm_messages',
            listRule:
                '@request.auth.id != "" && (thread.user_a = @request.auth.id || thread.user_b = @request.auth.id)',
            viewRule:
                '@request.auth.id != "" && (thread.user_a = @request.auth.id || thread.user_b = @request.auth.id)',
            createRule:
                '@request.auth.id != "" && author = @request.auth.id && (thread.user_a = @request.auth.id || thread.user_b = @request.auth.id)',
            updateRule: 'author = @request.auth.id',
            deleteRule: 'author = @request.auth.id',
            fields: [
                {
                    name: 'thread',
                    type: 'relation',
                    required: true,
                    collectionId: dmThreads.id,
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
                'CREATE INDEX `idx_chat_dm_messages_thread` ON `chat_dm_messages` (`thread`)',
                'CREATE INDEX `idx_chat_dm_messages_author` ON `chat_dm_messages` (`author`)',
            ],
        })
        app.save(dmMessages)
    },
    app => {
        const dmMessages = app.findCollectionByNameOrId('chat_dm_messages')
        if (dmMessages) app.delete(dmMessages)

        const dmThreads = app.findCollectionByNameOrId('chat_dm_threads')
        if (dmThreads) app.delete(dmThreads)
    }
)

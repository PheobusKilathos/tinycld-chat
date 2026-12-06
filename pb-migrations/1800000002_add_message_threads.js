/// <reference path="../pb_data/types.d.ts" />

migrate(
	(app) => {
		const channelMessages = app.findCollectionByNameOrId("chat_messages");
		if (channelMessages && !channelMessages.fields.getByName("parent_id")) {
			channelMessages.fields.add(
				new Field({
					name: "parent_id",
					type: "text",
					required: false,
					max: 64,
				}),
			);
			channelMessages.indexes.push(
				"CREATE INDEX `idx_chat_messages_parent` ON `chat_messages` (`parent_id`)",
			);
			app.save(channelMessages);
		}

		const dmMessages = app.findCollectionByNameOrId("chat_dm_messages");
		if (dmMessages && !dmMessages.fields.getByName("parent_id")) {
			dmMessages.fields.add(
				new Field({
					name: "parent_id",
					type: "text",
					required: false,
					max: 64,
				}),
			);
			dmMessages.indexes.push(
				"CREATE INDEX `idx_chat_dm_messages_parent` ON `chat_dm_messages` (`parent_id`)",
			);
			app.save(dmMessages);
		}
	},
	(app) => {
		const channelMessages = app.findCollectionByNameOrId("chat_messages");
		if (channelMessages && channelMessages.fields.getByName("parent_id")) {
			channelMessages.fields.removeByName("parent_id");
			app.save(channelMessages);
		}

		const dmMessages = app.findCollectionByNameOrId("chat_dm_messages");
		if (dmMessages && dmMessages.fields.getByName("parent_id")) {
			dmMessages.fields.removeByName("parent_id");
			app.save(dmMessages);
		}
	},
);


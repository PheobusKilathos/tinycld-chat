/// <reference path="../pb_data/types.d.ts" />

migrate(
	(app) => {
		const channelMessages = app.findCollectionByNameOrId("chat_messages");
		if (channelMessages) {
			channelMessages.deleteRule =
				`@request.auth.id != "" && (author = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin")`;
			app.save(channelMessages);
		}

		const dmThreads = app.findCollectionByNameOrId("chat_dm_threads");
		if (dmThreads) {
			const threadRule =
				`@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin")`;
			dmThreads.listRule = threadRule;
			dmThreads.viewRule = threadRule;
			dmThreads.updateRule = threadRule;
			dmThreads.deleteRule = threadRule;
			app.save(dmThreads);
		}

		const dmMessages = app.findCollectionByNameOrId("chat_dm_messages");
		if (dmMessages) {
			dmMessages.deleteRule =
				`@request.auth.id != "" && (author = @request.auth.id || @request.auth.role = "owner" || @request.auth.role = "admin")`;
			app.save(dmMessages);
		}
	},
	(app) => {
		const channelMessages = app.findCollectionByNameOrId("chat_messages");
		if (channelMessages) {
			channelMessages.deleteRule = "author = @request.auth.id";
			app.save(channelMessages);
		}

		const dmMessages = app.findCollectionByNameOrId("chat_dm_messages");
		if (dmMessages) {
			dmMessages.deleteRule = "author = @request.auth.id";
			app.save(dmMessages);
		}
	},
);


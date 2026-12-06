/// <reference path="../pb_data/types.d.ts" />

migrate(
	(app) => {
		const dmThreads = app.findCollectionByNameOrId("chat_dm_threads");
		if (dmThreads) {
			if (!dmThreads.fields.getByName("members")) {
				dmThreads.fields.add(
					new Field({
						name: "members",
						type: "json",
						required: false,
					}),
				);
			}
			if (!dmThreads.fields.getByName("title")) {
				dmThreads.fields.add(
					new Field({
						name: "title",
						type: "text",
						required: false,
						max: 120,
					}),
				);
			}
			const memberRule =
				`@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id || members ~ @request.auth.id)`;
			dmThreads.listRule = memberRule;
			dmThreads.viewRule = memberRule;
			dmThreads.createRule = memberRule;
			dmThreads.updateRule = memberRule;
			dmThreads.deleteRule = memberRule;
			app.save(dmThreads);
		}

		const dmMessages = app.findCollectionByNameOrId("chat_dm_messages");
		if (dmMessages) {
			const msgMemberRule =
				`@request.auth.id != "" && (thread.user_a = @request.auth.id || thread.user_b = @request.auth.id || thread.members ~ @request.auth.id)`;
			dmMessages.listRule = msgMemberRule;
			dmMessages.viewRule = msgMemberRule;
			dmMessages.createRule = `@request.auth.id != "" && author = @request.auth.id && (thread.user_a = @request.auth.id || thread.user_b = @request.auth.id || thread.members ~ @request.auth.id)`;
			app.save(dmMessages);
		}
	},
	(app) => {
		const dmThreads = app.findCollectionByNameOrId("chat_dm_threads");
		if (dmThreads) {
			if (dmThreads.fields.getByName("members")) {
				dmThreads.fields.removeByName("members");
			}
			if (dmThreads.fields.getByName("title")) {
				dmThreads.fields.removeByName("title");
			}
			const legacyRule =
				`@request.auth.id != "" && (user_a = @request.auth.id || user_b = @request.auth.id)`;
			dmThreads.listRule = legacyRule;
			dmThreads.viewRule = legacyRule;
			dmThreads.createRule = legacyRule;
			dmThreads.updateRule = legacyRule;
			dmThreads.deleteRule = legacyRule;
			app.save(dmThreads);
		}
	},
);


import { expect, test } from "@playwright/test";

const USER_EMAIL = process.env.TEST_USER_LOGIN || "user@tinycld.org";
const USER_PASSWORD = process.env.TEST_USER_PW || "TestUser1234!";

test("chat screen renders channels and direct messages", async ({ page }) => {
	await page.goto("/");

	const emailInput = page
		.locator(
			'input[type="email"], input[name="email"], input[placeholder*="email" i]',
		)
		.first();
	if (await emailInput.isVisible({ timeout: 3000 }).catch(() => false)) {
		await emailInput.fill(USER_EMAIL);
		const passwordInput = page
			.locator(
				'input[type="password"], input[name="password"], input[placeholder*="password" i]',
			)
			.first();
		await passwordInput.fill(USER_PASSWORD);
		await page
			.locator(
				'button[type="submit"], [role="button"]:has-text("Sign in"), [role="button"]:has-text("Log in")',
			)
			.first()
			.click();
	}

	const chatNav = page
		.locator(
			'a:has-text("Chat"), [role="link"]:has-text("Chat"), [role="button"]:has-text("Chat")',
		)
		.first();
	if (await chatNav.isVisible({ timeout: 5000 }).catch(() => false)) {
		await chatNav.click();
	} else {
		await page.goto("/a/chat");
	}

	await expect(page).toHaveURL(/\/a\/chat/, { timeout: 15000 });
	await expect(page.getByText("Channels", { exact: true }).first()).toBeVisible(
		{
			timeout: 15000,
		},
	);
	await expect(
		page.getByText("Direct Messages & Group DMs").first(),
	).toBeVisible({
		timeout: 15000,
	});
});

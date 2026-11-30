import { test, expect, type Page } from '@playwright/test';
import { answer, STARTERS } from '../src/lib/assistant';

const launcher = (page: Page) => page.getByRole('button', { name: /open the chat assistant/ });
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Krudex assistant' });

async function ask(page: Page, question: string) {
  await page.getByLabel('Your question').fill(question);
  await page.getByRole('button', { name: 'Send', exact: true }).click();
}

test('chat answers, keeps context and starts over', async ({ page }) => {
  await page.goto('/about');
  await launcher(page).click();
  await ask(page, 'do you make android apps');
  await expect(dialog(page).getByText(/Cross-platform iOS and Android/)).toBeVisible();

  await dialog(page).getByRole('button', { name: 'What tech do you use?' }).click();
  await expect(dialog(page).getByText('Mobile Applications covers:')).toBeVisible();

  // The conversation survives closing the panel.
  await page.keyboard.press('Escape');
  await expect(dialog(page)).toBeHidden();
  await expect(launcher(page)).toBeFocused();
  await launcher(page).click();
  await expect(dialog(page).getByText('Mobile Applications covers:')).toBeVisible();

  await dialog(page).getByRole('button', { name: 'Start a new chat' }).click();
  await expect(dialog(page).getByText('How can we help?')).toBeVisible();
});

test('a project idea hands over to a prefilled contact form', async ({ page }) => {
  await page.goto('/about');
  await launcher(page).click();
  await ask(page, 'I want an app for my gym with a booking dashboard');
  await dialog(page).getByRole('link', { name: 'Start your inquiry' }).click();
  await expect(page).toHaveURL(/\/contact\?services=/);
  await expect(page.getByLabel('Mobile app', { exact: true })).toBeChecked();
  await expect(page.getByLabel('Web platform', { exact: true })).toBeChecked();
});

test('every suggested question leads to a real answer', () => {
  const queue: Array<{ q: string; topic?: string }> = Object.values(STARTERS).map((q) => ({ q }));
  const seen = new Set<string>();
  while (queue.length) {
    const { q, topic } = queue.pop()!;
    const key = `${q}|${topic}`;
    if (seen.has(key)) continue;
    seen.add(key);
    const reply = answer(q, topic);
    expect(reply.text, `${q} (${topic})`).not.toMatch(/I'm not sure|don't have an answer/);
    for (const chip of reply.chips ?? []) queue.push({ q: chip, topic: reply.topic });
  }
  expect(seen.size).toBeGreaterThan(10);
});

test('off-topic questions are not answered with a guess', () => {
  expect(answer('what is the weather today').text).toMatch(/don't have an answer/);
  expect(answer('how much for a website').text).toMatch(/fixed prices/);
  expect(answer('java course fees').text).toMatch(/Training fees/);
  expect(answer('websit pricng').text).toMatch(/fixed prices/);
  expect(answer('my email is a@b.com').text).toMatch(/doesn't save/);
});

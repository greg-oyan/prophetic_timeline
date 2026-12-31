// Marks one proposed record as approved in the served bundle, so the app runs its real gating code.
export async function approveInBundle(page, id) {
  const record = new RegExp(`(\\bid:\\s*(["'\`])${id}\\2[\\s\\S]*?\\bstatus:\\s*(["'\`]))proposed\\3`);
  await page.route('**/assets/*.js', async (route) => {
    const response = await route.fetch();
    await route.fulfill({ response, body: (await response.text()).replace(record, '$1approved$3') });
  });
}

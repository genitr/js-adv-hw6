import { TrelloApp } from "../app";

test("app test", () => {
  const app = new TrelloApp();
  expect(app).toBeInstanceOf(TrelloApp);
});

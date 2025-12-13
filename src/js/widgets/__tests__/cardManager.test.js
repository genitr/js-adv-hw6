import { CardManager } from "../cardManager";
import { StorageManager } from "../../storageManager";

test("app test", () => {
  const storage = new StorageManager();
  const card = new CardManager(storage);
  expect(card).toBeInstanceOf(CardManager);
});

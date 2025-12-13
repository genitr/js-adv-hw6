import { StorageManager } from "../storageManager";

test("app test", () => {
  const storage = new StorageManager();
  expect(storage).toBeInstanceOf(StorageManager);
});

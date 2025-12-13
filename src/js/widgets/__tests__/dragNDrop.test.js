import { CardManager } from "../cardManager";
import { DragNDrop } from "../dragNDrop";

test("app test", () => {
  const card = new CardManager();
  const dragNDrop = new DragNDrop(card);
  expect(dragNDrop).toBeInstanceOf(DragNDrop);
});

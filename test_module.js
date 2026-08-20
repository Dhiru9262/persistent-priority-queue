const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");

const PriorityQueue = require("./module");

const tempDir = fs.mkdtempSync(
  path.join(os.tmpdir(), "priority-queue-test-")
);
const storagePath = path.join(tempDir, "queue.json");

try {
  // insert / peek / extract
  {
    const pq = new PriorityQueue(storagePath);

    const five = pq.insert(5, "five");
    pq.insert(1, "one");
    pq.insert(3, "three");

    assert.strictEqual(pq.peek("min").value, "one");
    assert.strictEqual(pq.peek("max").value, "five");
    assert.strictEqual(pq.extract_min().value, "one");
    assert.strictEqual(pq.extract_max().value, "five");
    assert.strictEqual(pq.extract_min().value, "three");
    assert.strictEqual(pq.is_empty(), true);

    // Avoid unused-variable warning in some linters.
    assert.ok(five > 0);
  }

  // update
  {
    const pq = new PriorityQueue(storagePath);
    const id = pq.insert(10, "old");

    const updated = pq.update(id, 1, "new");

    assert.strictEqual(updated.priority, 1);
    assert.strictEqual(updated.value, "new");
    assert.strictEqual(pq.extract_min().id, id);
  }

  // delete
  {
    const pq = new PriorityQueue(storagePath);
    const id = pq.insert(10, "delete me");
    pq.insert(1, "keep me");

    const deleted = pq.delete(id);

    assert.strictEqual(deleted.id, id);
    assert.strictEqual(pq.extract_min().value, "keep me");
  }

  // persistence
  {
    const pq = new PriorityQueue(storagePath);
    pq.insert(7, "persistent");

    const restored = new PriorityQueue(storagePath);

    assert.strictEqual(restored.is_empty(), false);
    assert.strictEqual(restored.peek("min").value, "persistent");
  }

  // empty operations
  {
    const pq = new PriorityQueue(storagePath);
    while (!pq.is_empty()) {
      pq.extract_min();
    }

    assert.throws(() => pq.extract_min());
    assert.throws(() => pq.extract_max());
    assert.throws(() => pq.peek("min"));
  }

  console.log("All tests passed.");
} finally {
  fs.rmSync(tempDir, { recursive: true, force: true });
}

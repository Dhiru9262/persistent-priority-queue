/**
 * Persistent Priority Queue
 * -------------------------
 * Binary-heap based priority queue with JSON file persistence.
 *
 * Public API:
 *   insert(priority, value) -> id
 *   extract_min() -> item
 *   extract_max() -> item
 *   peek(mode) -> item
 *   update(id, priority, value) -> item
 *   delete(id) -> item
 *   is_empty() -> boolean
 *
 * Lower numeric priority values are returned first by extract_min().
 * Higher numeric priority values are returned first by extract_max().
 */

const fs = require("fs");
const path = require("path");

class PriorityQueue {
  constructor(storagePath = "priority_queue.json") {
    this.storagePath = path.resolve(storagePath);
    this.items = new Map();
    this.nextId = 1;
    this.minHeap = [];
    this.maxHeap = [];
    this.load();
  }

  validatePriority(priority) {
    if (typeof priority !== "number" || !Number.isFinite(priority)) {
      throw new TypeError("priority must be a finite number");
    }
  }

  load() {
    if (!fs.existsSync(this.storagePath)) return;

    try {
      const data = JSON.parse(fs.readFileSync(this.storagePath, "utf8"));
      this.nextId = Number(data.nextId || 1);

      for (const [id, item] of Object.entries(data.items || {})) {
        this.items.set(Number(id), item);
      }

      this.rebuildHeaps();
    } catch (error) {
      throw new Error(`Could not load priority queue: ${error.message}`);
    }
  }

  persist() {
    fs.mkdirSync(path.dirname(this.storagePath), { recursive: true });

    const data = {
      nextId: this.nextId,
      items: Object.fromEntries(this.items)
    };

    const tempPath = `${this.storagePath}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), "utf8");
    fs.renameSync(tempPath, this.storagePath);
  }

  compareMin(a, b) {
    if (a.priority !== b.priority) return a.priority - b.priority;
    return a.id - b.id;
  }

  compareMax(a, b) {
    if (a.priority !== b.priority) return b.priority - a.priority;
    return a.id - b.id;
  }

  heapPush(heap, item, compare) {
    heap.push(item);
    let index = heap.length - 1;

    while (index > 0) {
      const parent = Math.floor((index - 1) / 2);
      if (compare(heap[index], heap[parent]) >= 0) break;

      [heap[index], heap[parent]] = [heap[parent], heap[index]];
      index = parent;
    }
  }

  heapPop(heap, compare) {
    if (heap.length === 0) return null;

    const root = heap[0];
    const last = heap.pop();

    if (heap.length > 0) {
      heap[0] = last;
      let index = 0;

      while (true) {
        const left = index * 2 + 1;
        const right = index * 2 + 2;
        let best = index;

        if (
          left < heap.length &&
          compare(heap[left], heap[best]) < 0
        ) {
          best = left;
        }

        if (
          right < heap.length &&
          compare(heap[right], heap[best]) < 0
        ) {
          best = right;
        }

        if (best === index) break;

        [heap[index], heap[best]] = [heap[best], heap[index]];
        index = best;
      }
    }

    return root;
  }

  rebuildHeaps() {
    this.minHeap = [];
    this.maxHeap = [];

    for (const item of this.items.values()) {
      this.heapPush(this.minHeap, item, this.compareMin.bind(this));
      this.heapPush(this.maxHeap, item, this.compareMax.bind(this));
    }
  }

  cleanHeaps() {
    while (
      this.minHeap.length > 0 &&
      !this.items.has(this.minHeap[0].id)
    ) {
      this.heapPop(this.minHeap, this.compareMin.bind(this));
    }

    while (
      this.maxHeap.length > 0 &&
      !this.items.has(this.maxHeap[0].id)
    ) {
      this.heapPop(this.maxHeap, this.compareMax.bind(this));
    }
  }

  insert(priority, value = null) {
    this.validatePriority(priority);

    const item = {
      id: this.nextId++,
      priority,
      value
    };

    this.items.set(item.id, item);
    this.heapPush(this.minHeap, item, this.compareMin.bind(this));
    this.heapPush(this.maxHeap, item, this.compareMax.bind(this));

    this.persist();
    return item.id;
  }

  peek(mode = "min") {
    this.cleanHeaps();

    if (this.items.size === 0) {
      throw new Error("peek from empty priority queue");
    }

    if (mode === "min") {
      return { ...this.minHeap[0] };
    }

    if (mode === "max") {
      return { ...this.maxHeap[0] };
    }

    throw new Error("mode must be 'min' or 'max'");
  }

  extract_min() {
    this.cleanHeaps();

    if (this.minHeap.length === 0) {
      throw new Error("extract_min from empty priority queue");
    }

    const item = this.heapPop(
      this.minHeap,
      this.compareMin.bind(this)
    );

    this.items.delete(item.id);
    this.persist();

    return { ...item };
  }

  extract_max() {
    this.cleanHeaps();

    if (this.maxHeap.length === 0) {
      throw new Error("extract_max from empty priority queue");
    }

    const item = this.heapPop(
      this.maxHeap,
      this.compareMax.bind(this)
    );

    this.items.delete(item.id);
    this.persist();

    return { ...item };
  }

  update(id, priority = undefined, value = undefined) {
    id = Number(id);

    if (!this.items.has(id)) {
      throw new Error(`item ${id} does not exist`);
    }

    const item = this.items.get(id);

    if (priority !== undefined) {
      this.validatePriority(priority);
      item.priority = priority;
    }

    if (value !== undefined) {
      item.value = value;
    }

    this.rebuildHeaps();
    this.persist();

    return { ...item };
  }

  delete(id) {
    id = Number(id);

    if (!this.items.has(id)) {
      throw new Error(`item ${id} does not exist`);
    }

    const item = this.items.get(id);
    this.items.delete(id);

    this.cleanHeaps();
    this.persist();

    return { ...item };
  }

  is_empty() {
    return this.items.size === 0;
  }
}

module.exports = PriorityQueue;

// Small demonstration when executed directly.
if (require.main === module) {
  const queue = new PriorityQueue("./priority_queue_demo.json");

  if (queue.is_empty()) {
    const a = queue.insert(3, "Normal task");
    const b = queue.insert(1, "Urgent task");
    queue.insert(5, "Low urgency task");

    queue.update(a, 2);

    console.log("peek min:", queue.peek("min"));
    console.log("peek max:", queue.peek("max"));
    console.log("extract min:", queue.extract_min());
    console.log("extract max:", queue.extract_max());
    console.log("delete:", queue.delete(b));
    console.log("empty:", queue.is_empty());
  }
}

<<<<<<< HEAD
# Persistent Priority Queue — JavaScript

## Overview

This project is a Priority Queue implemented in JavaScript.

It uses binary heaps to manage the priority of each item. The queue also saves its data in a JSON file, so the data is not lost when the program is restarted.

The project uses two heaps:

- A min-heap to get the item with the smallest priority.
- A max-heap to get the item with the highest priority.

Each item gets a unique ID. This ID is used when we want to update or delete an item.

No external npm packages are needed.

## Project Structure

```text
priority_queue_js_submission/
├── module.js
├── test_module.js
├── README.md
└── .gitignore
```

## Supported Operations

The priority queue supports all the required operations:

```javascript
insert(priority, value);

extract_min();

extract_max();

peek("min");

peek("max");

update(id, priority, value);

delete id;

is_empty();
```

### Example

```javascript
const PriorityQueue = require("./module");

const pq = new PriorityQueue("./data/queue.json");

const id = pq.insert(10, "Task A");

pq.insert(1, "Urgent Task");

console.log(pq.peek("min"));
console.log(pq.peek("max"));

pq.update(id, 5, "Updated Task");

console.log(pq.extract_min());

pq.delete(id);

console.log(pq.is_empty());
```

## Data Persistence

The queue saves its current data in a JSON file.

For example:

```json
{
  "id": 1,
  "priority": 5,
  "value": "Task A"
}
```

If the program is closed and started again, the queue loads the data from the same JSON file.

The data is first written to a temporary file and then moved to the actual file. This helps reduce the chance of having a corrupted file if something goes wrong while saving.

## Time Complexity

For `n` items:

| Operation     |                   Time |
| ------------- | ---------------------: |
| `insert`      |               O(log n) |
| `extract_min` |               O(log n) |
| `extract_max` |               O(log n) |
| `peek`        |                   O(1) |
| `is_empty`    |                   O(1) |
| `update`      |                   O(n) |
| `delete`      | O(n) in the worst case |
| Saving data   |                   O(n) |

The `update` operation rebuilds the heaps after changing an item. This makes the implementation easier to understand and keeps the behavior reliable.

For a large production system, we could use a more advanced heap implementation to make `update` and `delete` faster.

## Real-World Uses

Priority queues are useful when some tasks need to be handled before others based on their priority.

Some common examples are:

1. Operating systems use priority queues to decide which process should run first.
2. Hospitals can use them to handle emergency patients before less serious cases.
3. Network systems can process important packets before normal packets.
4. Customer support systems can handle critical issues before normal requests.
5. Job schedulers can run high-priority jobs before low-priority jobs.
6. Dijkstra's algorithm uses a priority queue to find the shortest path.
7. Event-based systems can process the next event based on its scheduled time.

## How to Run

You need Node.js 16 or a newer version.

Run the main program:

```bash
node module.js
```

Run the tests:

```bash
node test_module.js
```

No `npm install` is required because the project does not use any external packages.
=======
# persistent-priority-queue
>>>>>>> 89f0466b56e04193d69732b38fec74406ebe0697

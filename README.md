# API → UI Mock Generator

Paste a JSON schema and instantly generate fully working React + TypeScript UI components.

## Features

- **JSON Schema Parsing** — supports type hints, actual data, JSON Schema format, and arrays of objects
- **Smart Type Inference** — detects `email`, `url`, `date`, `id`, `boolean`, `number` from keys and values
- **4 Preview Modes** — Table, Form, CRUD, and Filters — all generated from your schema
- **Field Editor** — reorder fields, change types, toggle visibility, set labels, required/sortable/filterable
- **Export Code** — generates 5 production-ready components: TS Interface, Table, Form, CRUD, Filters
- **Blueprint Aesthetic** — dark engineering schematic design

## Quick Start

```bash
npm install
npm run dev
```

## Workflow

1. Paste your JSON schema (or pick an example)
2. Click **Parse Schema** (or ⌘↵)
3. Edit fields in the left panel — change types, labels, visibility
4. Preview Table / Form / CRUD / Filters in real time
5. Click **Export Code** to generate React + TypeScript components

## Supported Schema Formats

```json
// Type hints
{ "name": "string", "email": "email", "age": "number" }

// Actual data
{ "name": "Alice", "email": "alice@example.com", "age": 30 }

// JSON Schema
{
  "title": "User",
  "properties": {
    "name": { "type": "string" },
    "age": { "type": "integer" }
  }
}

// Array of objects
[{ "name": "Alice", "age": 30 }]
```

## Tech Stack

- React 18 + TypeScript
- Vite
- Zero runtime dependencies beyond React

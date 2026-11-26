window.STATE =
{
  "version": 2,
  "slug": "catalog-redesign",
  "dir": "2026-11-26-catalog-redesign",
  "title": "Каталог «Полки» по макету",
  "mode": "manual",
  "depth": "strict",
  "tier": "T0",
  "briefFile": "2026-11-26-brief.md",
  "memoryFile": "AGENTS.md",
  "memoryOwner": "user",
  "skillDir": "/Users/maria/.agents/skills/autopilot",
  "baseCommit": "87d9342",
  "startedAt": "2026-11-26T16:22:54+03:00",
  "updatedAt": "2026-11-26T16:45:41+03:00",
  "finishedAt": "2026-11-26T16:45:41+03:00",
  "stages": [
    {
      "id": "preflight",
      "status": "done",
      "startedAt": "2026-11-26T16:22:54+03:00",
      "finishedAt": "2026-11-26T16:23:02+03:00"
    },
    {
      "id": "manifest",
      "status": "done",
      "startedAt": "2026-11-26T16:23:02+03:00",
      "finishedAt": "2026-11-26T16:23:55+03:00"
    },
    {
      "id": "briefing",
      "status": "done",
      "startedAt": "2026-11-26T16:23:55+03:00",
      "finishedAt": "2026-11-26T16:25:41+03:00"
    },
    {
      "id": "spec",
      "status": "done",
      "startedAt": "2026-11-26T16:25:41+03:00",
      "finishedAt": "2026-11-26T16:29:42+03:00"
    },
    {
      "id": "plan",
      "status": "done",
      "startedAt": "2026-11-26T16:29:42+03:00",
      "finishedAt": "2026-11-26T16:32:08+03:00"
    },
    {
      "id": "build",
      "status": "done",
      "startedAt": "2026-11-26T16:32:08+03:00",
      "finishedAt": "2026-11-26T16:40:23+03:00"
    },
    {
      "id": "review",
      "status": "done",
      "startedAt": "2026-11-26T16:40:23+03:00",
      "finishedAt": "2026-11-26T16:41:28+03:00"
    },
    {
      "id": "final",
      "status": "done",
      "startedAt": "2026-11-26T16:41:28+03:00",
      "finishedAt": "2026-11-26T16:45:41+03:00"
    }
  ],
  "requirements": {
    "total": 3,
    "done": 3,
    "inTicket": 0,
    "inSpec": 0,
    "placeholder": 0,
    "deferred": 0,
    "dropped": 0
  },
  "tickets": [
    {
      "id": "01",
      "title": "Каталог по макету и общая боковая панель",
      "requirements": [
        "R01",
        "R02",
        "R03"
      ],
      "blockedBy": [],
      "wave": 1,
      "zone": [
        "src/App.tsx",
        "src/App.css",
        "src/ui.tsx",
        "public/"
      ],
      "review": "нет",
      "model": "обычная",
      "status": "done",
      "retries": 0,
      "repairs": 0,
      "startedAt": "2026-11-26T16:32:08+03:00",
      "finishedAt": "2026-11-26T16:40:23+03:00",
      "tests": {
        "passed": 3,
        "failed": 0
      },
      "commit": "5d79114"
    }
  ],
  "tests": {
    "passed": 3,
    "failed": 0
  },
  "debt": {
    "placeholders": [],
    "assumptions": [],
    "emptyEnv": []
  },
  "additions": [],
  "coverage": {
    "found": 0,
    "fixed": 0,
    "deferred": 0,
    "items": []
  },
  "concerns": [],
  "blind": {
    "checked": 3,
    "matched": 3,
    "mismatches": []
  },
  "beats": [
    "2026-11-26T16:22:54+03:00",
    "2026-11-26T16:23:02+03:00",
    "2026-11-26T16:23:55+03:00",
    "2026-11-26T16:24:02+03:00",
    "2026-11-26T16:25:41+03:00",
    "2026-11-26T16:26:44+03:00",
    "2026-11-26T16:26:55+03:00",
    "2026-11-26T16:29:42+03:00",
    "2026-11-26T16:30:08+03:00",
    "2026-11-26T16:30:34+03:00",
    "2026-11-26T16:31:23+03:00",
    "2026-11-26T16:32:08+03:00",
    "2026-11-26T16:40:23+03:00",
    "2026-11-26T16:41:28+03:00",
    "2026-11-26T16:45:03+03:00",
    "2026-11-26T16:45:06+03:00",
    "2026-11-26T16:45:41+03:00"
  ],
  "rev": 27,
  "waiting": null,
  "waits": [
    {
      "kind": "briefing",
      "from": "2026-11-26T16:24:02+03:00",
      "to": "2026-11-26T16:25:41+03:00"
    },
    {
      "kind": "spec",
      "from": "2026-11-26T16:26:55+03:00",
      "to": "2026-11-26T16:29:42+03:00"
    },
    {
      "kind": "plan",
      "from": "2026-11-26T16:31:23+03:00",
      "to": "2026-11-26T16:32:08+03:00"
    }
  ],
  "log": [
    {
      "t": "2026-11-26T16:22:54+03:00",
      "k": "init"
    },
    {
      "t": "2026-11-26T16:23:02+03:00",
      "k": "stage",
      "id": "manifest",
      "act": "start"
    },
    {
      "t": "2026-11-26T16:23:55+03:00",
      "k": "stage",
      "id": "briefing",
      "act": "start"
    },
    {
      "t": "2026-11-26T16:24:02+03:00",
      "k": "ask",
      "kind": "briefing",
      "note": "Ждём решения по охвату экранов, второму виду и профилю."
    },
    {
      "t": "2026-11-26T16:25:41+03:00",
      "k": "answered",
      "kind": "briefing"
    },
    {
      "t": "2026-11-26T16:25:41+03:00",
      "k": "gate",
      "g": "G1",
      "ok": false,
      "open": 3,
      "total": 3
    },
    {
      "t": "2026-11-26T16:25:41+03:00",
      "k": "stage",
      "id": "spec",
      "act": "start"
    },
    {
      "t": "2026-11-26T16:26:44+03:00",
      "k": "gate",
      "g": "G2",
      "ok": true,
      "found": 0,
      "fixed": 0,
      "deferred": 0
    },
    {
      "t": "2026-11-26T16:26:55+03:00",
      "k": "ask",
      "kind": "spec",
      "note": "Спецификация каталога и общей боковой панели готова к согласованию."
    },
    {
      "t": "2026-11-26T16:29:42+03:00",
      "k": "answered",
      "kind": "spec"
    },
    {
      "t": "2026-11-26T16:29:42+03:00",
      "k": "stage",
      "id": "plan",
      "act": "start"
    },
    {
      "t": "2026-11-26T16:29:42+03:00",
      "k": "tier",
      "v": "T0"
    },
    {
      "t": "2026-11-26T16:30:08+03:00",
      "k": "tickets",
      "n": 1
    },
    {
      "t": "2026-11-26T16:30:08+03:00",
      "k": "gate",
      "g": "G3",
      "ok": false,
      "problems": 1
    },
    {
      "t": "2026-11-26T16:30:34+03:00",
      "k": "tickets",
      "n": 1
    },
    {
      "t": "2026-11-26T16:30:34+03:00",
      "k": "gate",
      "g": "G3",
      "ok": true,
      "problems": 0
    },
    {
      "t": "2026-11-26T16:31:23+03:00",
      "k": "ask",
      "kind": "plan",
      "note": "План готов. Ожидаем согласования перед разработкой."
    },
    {
      "t": "2026-11-26T16:32:08+03:00",
      "k": "answered",
      "kind": "plan"
    },
    {
      "t": "2026-11-26T16:32:08+03:00",
      "k": "stage",
      "id": "build",
      "act": "start"
    },
    {
      "t": "2026-11-26T16:32:08+03:00",
      "k": "ticket",
      "ids": [
        "01"
      ],
      "act": "start"
    },
    {
      "t": "2026-11-26T16:40:23+03:00",
      "k": "ticket",
      "ids": [
        "01"
      ],
      "act": "done",
      "tests": {
        "passed": 3,
        "failed": 0
      }
    },
    {
      "t": "2026-11-26T16:40:23+03:00",
      "k": "stage",
      "id": "review",
      "act": "start"
    },
    {
      "t": "2026-11-26T16:41:28+03:00",
      "k": "stage",
      "id": "final",
      "act": "start"
    },
    {
      "t": "2026-11-26T16:45:03+03:00",
      "k": "gate",
      "g": "G4",
      "ok": true,
      "checked": 3,
      "matched": 3
    },
    {
      "t": "2026-11-26T16:45:06+03:00",
      "k": "tests",
      "passed": 3,
      "failed": 0
    },
    {
      "t": "2026-11-26T16:45:41+03:00",
      "k": "finish",
      "result": "Каталог по фрейму 57:350 и общая панель проверены из чистого клона."
    }
  ],
  "reqList": [
    {
      "id": "R01",
      "text": "Переделать интерфейс «Полки» по моему макету",
      "status": "done"
    },
    {
      "id": "R02",
      "text": "сохранив утверждённые функции",
      "status": "done"
    },
    {
      "id": "R03",
      "text": "и бизнес-правила",
      "status": "done"
    }
  ],
  "gates": {
    "G1": {
      "ok": false,
      "at": "2026-11-26T16:25:41+03:00",
      "open": 3,
      "total": 3
    },
    "G2": {
      "ok": true,
      "at": "2026-11-26T16:26:44+03:00",
      "found": 0,
      "fixed": 0,
      "deferred": 0
    },
    "G3": {
      "ok": true,
      "at": "2026-11-26T16:30:34+03:00",
      "problems": 0
    },
    "G4": {
      "ok": true,
      "at": "2026-11-26T16:45:03+03:00",
      "checked": 3,
      "matched": 3
    }
  },
  "result": "Каталог по фрейму 57:350 и общая панель проверены из чистого клона."
}

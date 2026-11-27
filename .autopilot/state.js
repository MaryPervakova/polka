window.STATE =
{
  "version": 2,
  "slug": "project-detail",
  "dir": "2026-11-27-project-detail--wip",
  "title": "Страница проекта или продукта",
  "mode": "semi",
  "depth": "normal",
  "tier": "T0",
  "briefFile": "2026-11-27-brief.md",
  "memoryFile": "AGENTS.md",
  "memoryOwner": "user",
  "skillDir": "/Users/maria/.agents/skills/autopilot",
  "baseCommit": null,
  "startedAt": "2026-11-27T15:35:31+03:00",
  "updatedAt": "2026-11-27T15:39:10+03:00",
  "finishedAt": null,
  "stages": [
    {
      "id": "preflight",
      "status": "done",
      "startedAt": "2026-11-27T15:35:31+03:00",
      "finishedAt": "2026-11-27T15:35:57+03:00"
    },
    {
      "id": "manifest",
      "status": "done",
      "startedAt": "2026-11-27T15:35:57+03:00",
      "finishedAt": "2026-11-27T15:35:58+03:00"
    },
    {
      "id": "briefing",
      "status": "done",
      "startedAt": "2026-11-27T15:35:58+03:00",
      "finishedAt": "2026-11-27T15:38:03+03:00"
    },
    {
      "id": "spec",
      "status": "done",
      "startedAt": "2026-11-27T15:38:03+03:00",
      "finishedAt": "2026-11-27T15:39:10+03:00"
    },
    {
      "id": "plan",
      "status": "active",
      "startedAt": "2026-11-27T15:39:10+03:00"
    },
    {
      "id": "build",
      "status": "pending"
    },
    {
      "id": "review",
      "status": "pending"
    },
    {
      "id": "final",
      "status": "pending"
    }
  ],
  "requirements": {
    "total": 8,
    "done": 0,
    "inTicket": 8,
    "inSpec": 0,
    "placeholder": 0,
    "deferred": 0,
    "dropped": 0
  },
  "tickets": [
    {
      "id": "01",
      "title": "Страница проекта и продукта",
      "requirements": [
        "R01",
        "R02",
        "R03",
        "R04",
        "R05",
        "R06",
        "R07",
        "R08"
      ],
      "blockedBy": [],
      "wave": 1,
      "zone": [
        "src/",
        "public/project-detail/",
        "server/"
      ],
      "review": "нет",
      "model": "обычная",
      "status": "pending",
      "retries": 0,
      "repairs": 0
    }
  ],
  "tests": null,
  "debt": {
    "placeholders": [],
    "assumptions": [],
    "emptyEnv": []
  },
  "additions": [],
  "coverage": {
    "found": 1,
    "fixed": 1,
    "deferred": 0,
    "items": []
  },
  "concerns": [],
  "blind": null,
  "beats": [
    "2026-11-27T15:35:31+03:00",
    "2026-11-27T15:35:57+03:00",
    "2026-11-27T15:35:58+03:00",
    "2026-11-27T15:38:03+03:00",
    "2026-11-27T15:39:10+03:00"
  ],
  "rev": 12,
  "waiting": null,
  "waits": [
    {
      "kind": "briefing",
      "from": "2026-11-27T15:35:58+03:00",
      "to": "2026-11-27T15:38:03+03:00"
    }
  ],
  "log": [
    {
      "t": "2026-11-27T15:35:31+03:00",
      "k": "init"
    },
    {
      "t": "2026-11-27T15:35:57+03:00",
      "k": "stage",
      "id": "manifest",
      "act": "start"
    },
    {
      "t": "2026-11-27T15:35:58+03:00",
      "k": "stage",
      "id": "briefing",
      "act": "start"
    },
    {
      "t": "2026-11-27T15:35:58+03:00",
      "k": "ask",
      "kind": "briefing",
      "note": "Уточнить плитку, адреса механик и наполнение новых вкладок."
    },
    {
      "t": "2026-11-27T15:38:03+03:00",
      "k": "answered",
      "kind": "briefing"
    },
    {
      "t": "2026-11-27T15:38:03+03:00",
      "k": "gate",
      "g": "G1",
      "ok": false,
      "open": 8,
      "total": 8
    },
    {
      "t": "2026-11-27T15:38:03+03:00",
      "k": "stage",
      "id": "spec",
      "act": "start"
    },
    {
      "t": "2026-11-27T15:39:10+03:00",
      "k": "gate",
      "g": "G2",
      "ok": true,
      "found": 1,
      "fixed": 1,
      "deferred": 0
    },
    {
      "t": "2026-11-27T15:39:10+03:00",
      "k": "stage",
      "id": "plan",
      "act": "start"
    },
    {
      "t": "2026-11-27T15:39:10+03:00",
      "k": "tier",
      "v": "T0"
    },
    {
      "t": "2026-11-27T15:39:10+03:00",
      "k": "tickets",
      "n": 1
    },
    {
      "t": "2026-11-27T15:39:10+03:00",
      "k": "gate",
      "g": "G3",
      "ok": true,
      "problems": 0
    }
  ],
  "reqList": [
    {
      "id": "R01",
      "text": "«макет для страницы проекта или продукта»",
      "status": "in-ticket"
    },
    {
      "id": "R02",
      "text": "«все блоки размещены в рамках одного экрана»",
      "status": "in-ticket"
    },
    {
      "id": "R03",
      "text": "«Скролл в блоке появляется только если много информации»",
      "status": "in-ticket"
    },
    {
      "id": "R04",
      "text": "«Метрика на данный момент просто статичный блок для компоновки пространства»",
      "status": "in-ticket"
    },
    {
      "id": "R05",
      "text": "«Добавь на стра каталога эту страницу»",
      "status": "in-ticket"
    },
    {
      "id": "R06",
      "text": "«Тильда, фигрм, сайт, техническое задание, яндекс метрика - это ссылка - по ним можно перейти или скопировпть»",
      "status": "in-ticket"
    },
    {
      "id": "R07",
      "text": "«Чипы из блока технологии: не кликабедьные»",
      "status": "in-ticket"
    },
    {
      "id": "R08",
      "text": "«Чипы из блока библиотека: кликабельные, переход на страницу в блоком»",
      "status": "in-ticket"
    }
  ],
  "gates": {
    "G1": {
      "ok": false,
      "at": "2026-11-27T15:38:03+03:00",
      "open": 8,
      "total": 8
    },
    "G2": {
      "ok": true,
      "at": "2026-11-27T15:39:10+03:00",
      "found": 1,
      "fixed": 1,
      "deferred": 0
    },
    "G3": {
      "ok": true,
      "at": "2026-11-27T15:39:10+03:00",
      "problems": 0
    }
  },
  "result": null
}

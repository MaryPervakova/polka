window.STATE =
{
  "version": 2,
  "slug": "project-detail",
  "dir": "2026-11-27-project-detail",
  "title": "Страница проекта или продукта",
  "mode": "semi",
  "depth": "normal",
  "tier": "T0",
  "briefFile": "2026-11-27-brief.md",
  "memoryFile": "AGENTS.md",
  "memoryOwner": "user",
  "skillDir": "/Users/maria/.agents/skills/autopilot",
  "baseCommit": "98312dc",
  "startedAt": "2026-11-27T15:35:31+03:00",
  "updatedAt": "2026-11-27T16:01:19+03:00",
  "finishedAt": "2026-11-27T16:01:19+03:00",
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
      "status": "done",
      "startedAt": "2026-11-27T15:39:10+03:00",
      "finishedAt": "2026-11-27T15:39:25+03:00"
    },
    {
      "id": "build",
      "status": "done",
      "startedAt": "2026-11-27T15:39:25+03:00",
      "finishedAt": "2026-11-27T15:52:22+03:00"
    },
    {
      "id": "review",
      "status": "done",
      "startedAt": "2026-11-27T15:52:22+03:00",
      "finishedAt": "2026-11-27T16:01:19+03:00"
    },
    {
      "id": "final",
      "status": "done",
      "startedAt": "2026-11-27T16:01:19+03:00",
      "finishedAt": "2026-11-27T16:01:19+03:00"
    }
  ],
  "requirements": {
    "total": 8,
    "done": 8,
    "inTicket": 0,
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
      "status": "done",
      "startedAt": "2026-11-27T15:39:25+03:00",
      "finishedAt": "2026-11-27T15:52:22+03:00",
      "retries": 0,
      "repairs": 0,
      "tests": {
        "passed": 4,
        "failed": 0
      },
      "commit": "b01dd98"
    },
    {
      "id": "F1",
      "title": "Длинное название темы",
      "requirements": [
        "R02",
        "R03"
      ],
      "blockedBy": [],
      "wave": 2,
      "zone": [
        "src/ProjectDetail.css",
        "src/ProjectDetail.tsx"
      ],
      "review": "да — ремонт ветки",
      "model": "сильная",
      "status": "done",
      "retries": 0,
      "repairs": 0,
      "startedAt": "2026-11-27T15:55:51+03:00",
      "finishedAt": "2026-11-27T16:01:19+03:00",
      "tests": {
        "passed": 4,
        "failed": 0
      },
      "commit": "858d36b"
    }
  ],
  "tests": {
    "passed": 4,
    "failed": 0
  },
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
  "blind": {
    "checked": 8,
    "matched": 8,
    "mismatches": []
  },
  "beats": [
    "2026-11-27T15:35:31+03:00",
    "2026-11-27T15:35:57+03:00",
    "2026-11-27T15:35:58+03:00",
    "2026-11-27T15:38:03+03:00",
    "2026-11-27T15:39:10+03:00",
    "2026-11-27T15:39:25+03:00",
    "2026-11-27T15:52:22+03:00",
    "2026-11-27T15:55:51+03:00",
    "2026-11-27T15:56:05+03:00",
    "2026-11-27T16:00:09+03:00",
    "2026-11-27T16:01:19+03:00"
  ],
  "rev": 26,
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
    },
    {
      "t": "2026-11-27T15:39:25+03:00",
      "k": "stage",
      "id": "build",
      "act": "start"
    },
    {
      "t": "2026-11-27T15:39:25+03:00",
      "k": "ticket",
      "ids": [
        "01"
      ],
      "act": "start"
    },
    {
      "t": "2026-11-27T15:52:22+03:00",
      "k": "ticket",
      "ids": [
        "01"
      ],
      "act": "done",
      "tests": {
        "passed": 4,
        "failed": 0
      }
    },
    {
      "t": "2026-11-27T15:52:22+03:00",
      "k": "stage",
      "id": "review",
      "act": "start"
    },
    {
      "t": "2026-11-27T15:55:51+03:00",
      "k": "tickets",
      "n": 2
    },
    {
      "t": "2026-11-27T15:55:51+03:00",
      "k": "ticket",
      "ids": [
        "F1"
      ],
      "act": "start"
    },
    {
      "t": "2026-11-27T15:56:05+03:00",
      "k": "add",
      "key": "report",
      "n": 2
    },
    {
      "t": "2026-11-27T16:00:09+03:00",
      "k": "ticket",
      "ids": [
        "F1"
      ],
      "act": "review"
    },
    {
      "t": "2026-11-27T16:01:19+03:00",
      "k": "ticket",
      "ids": [
        "F1"
      ],
      "act": "done",
      "tests": {
        "passed": 4,
        "failed": 0
      }
    },
    {
      "t": "2026-11-27T16:01:19+03:00",
      "k": "stage",
      "id": "final",
      "act": "start"
    },
    {
      "t": "2026-11-27T16:01:19+03:00",
      "k": "gate",
      "g": "G4",
      "ok": true,
      "checked": 8,
      "matched": 8
    },
    {
      "t": "2026-11-27T16:01:19+03:00",
      "k": "tests",
      "passed": 4,
      "failed": 0
    },
    {
      "t": "2026-11-27T16:01:19+03:00",
      "k": "finish",
      "result": "Страница проекта и продукта доступна в каталоге. Проверены восемь требований, три десктопных размера и совместимость Excel."
    }
  ],
  "reqList": [
    {
      "id": "R01",
      "text": "«макет для страницы проекта или продукта»",
      "status": "done"
    },
    {
      "id": "R02",
      "text": "«все блоки размещены в рамках одного экрана»",
      "status": "done"
    },
    {
      "id": "R03",
      "text": "«Скролл в блоке появляется только если много информации»",
      "status": "done"
    },
    {
      "id": "R04",
      "text": "«Метрика на данный момент просто статичный блок для компоновки пространства»",
      "status": "done"
    },
    {
      "id": "R05",
      "text": "«Добавь на стра каталога эту страницу»",
      "status": "done"
    },
    {
      "id": "R06",
      "text": "«Тильда, фигрм, сайт, техническое задание, яндекс метрика - это ссылка - по ним можно перейти или скопировпть»",
      "status": "done"
    },
    {
      "id": "R07",
      "text": "«Чипы из блока технологии: не кликабедьные»",
      "status": "done"
    },
    {
      "id": "R08",
      "text": "«Чипы из блока библиотека: кликабельные, переход на страницу в блоком»",
      "status": "done"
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
    },
    "G4": {
      "ok": true,
      "at": "2026-11-27T16:01:19+03:00",
      "checked": 8,
      "matched": 8
    }
  },
  "result": "Страница проекта и продукта доступна в каталоге. Проверены восемь требований, три десктопных размера и совместимость Excel.",
  "report": [
    "В подробной карточке старый удалённый тег сохраняет имя, а пометка о недоступности для выбора видна при редактировании.",
    "Кнопка Figma в примере открывает макет страницы «Полки». Назначение уточняется подсказкой."
  ]
}

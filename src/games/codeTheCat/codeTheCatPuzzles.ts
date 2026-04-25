/** Ateliers Code the Cat — ordre des blocs + leurres (distracteurs) */

export type CatStep = { id: string; label: string }

export type CatPuzzle = {
  name: string
  goal: string
  order: string[]
  steps: CatStep[]
  bonus: number
}

/** 45 ateliers : 2–5 blocs, pièges explicites */
export const CODE_THE_CAT_PUZZLES: CatPuzzle[] = [
  { name: "A1", goal: "Manger, puis coder.", order: ["eat", "code"], steps: [ { id: "code", label: "coder();" }, { id: "eat", label: "manger();" } ], bonus: 18 },
  { name: "A2", goal: "Coder puis dormir (week-end).", order: ["code", "sleep"], steps: [ { id: "sleep", label: "dormir();" }, { id: "code", label: "coder();" } ], bonus: 18 },
  { name: "A3", goal: "Réveil, café, code.", order: ["wake", "eat", "code"], steps: [ { id: "eat", label: "café();" }, { id: "code", label: "coder();" }, { id: "wake", label: "réveil();" } ], bonus: 22 },
  { name: "A4", goal: "Tests avant livraison.", order: ["test", "ship"], steps: [ { id: "ship", label: "ship();" }, { id: "test", label: "tests();" } ], bonus: 20 },
  { name: "A5", goal: "Refactor, puis tests.", order: ["refactor", "test"], steps: [ { id: "test", label: "tests();" }, { id: "refactor", label: "refactor();" } ], bonus: 20 },
  { name: "A6", goal: "Feature flag avant merge.", order: ["flag", "merge"], steps: [ { id: "merge", label: "merge();" }, { id: "flag", label: "flagOn();" } ], bonus: 20 },
  { name: "A7", goal: "Lint, format, commit.", order: ["lint", "fmt", "commit"], steps: [ { id: "fmt", label: "format();" }, { id: "commit", label: "commit();" }, { id: "lint", label: "lint();" } ], bonus: 24 },
  { name: "A8", goal: "Branch, code, push.", order: ["branch", "code", "push"], steps: [ { id: "code", label: "coder();" }, { id: "push", label: "push();" }, { id: "branch", label: "checkout();" } ], bonus: 24 },
  { name: "A9", goal: "Si faim : manger sinon alerte, puis code.", order: ["ifhungry", "eat", "code"], steps: [ { id: "code", label: "coder();" }, { id: "ifhungry", label: "if (faim)" }, { id: "eat", label: "manger();" } ], bonus: 28 },
  { name: "A10", goal: "Bug : repro, fix, test.", order: ["repro", "fix", "test"], steps: [ { id: "fix", label: "fix();" }, { id: "repro", label: "repro();" }, { id: "test", label: "tests();" } ], bonus: 28 },
  { name: "B1", goal: "Doc puis release.", order: ["doc", "release"], steps: [ { id: "doc", label: "doc();" }, { id: "release", label: "release();" } ], bonus: 20 },
  { name: "B2", goal: "Pair : revue puis merge.", order: ["review", "merge"], steps: [ { id: "merge", label: "merge();" }, { id: "review", label: "revue();" } ], bonus: 20 },
  { name: "B3", goal: "Stash, rebase, push.", order: ["stash", "rebase", "push"], steps: [ { id: "push", label: "push();" }, { id: "stash", label: "stash();" }, { id: "rebase", label: "rebase();" } ], bonus: 26 },
  { name: "B4", goal: "CI : install, build, test.", order: ["install", "build", "test"], steps: [ { id: "test", label: "tests();" }, { id: "install", label: "npm i();" }, { id: "build", label: "build();" } ], bonus: 26 },
  { name: "B5", goal: "Hacker du dimanche : eat, play, code.", order: ["eat", "play", "code"], steps: [ { id: "play", label: "jeu();" }, { id: "code", label: "coder();" }, { id: "eat", label: "manger();" } ], bonus: 26 },
  { name: "B6", goal: "Prod : rollback, postmortem, fix.", order: ["rollback", "postmortem", "fix"], steps: [ { id: "postmortem", label: "blameless();" }, { id: "fix", label: "fix();" }, { id: "rollback", label: "rollback();" } ], bonus: 30 },
  { name: "B7", goal: "API : spec, implement, test.", order: ["spec", "impl", "test"], steps: [ { id: "impl", label: "impl();" }, { id: "test", label: "tests();" }, { id: "spec", label: "OpenAPI();" } ], bonus: 30 },
  { name: "B8", goal: "Ignore « spam » ici : wake, code, sleep.", order: ["wake", "code", "sleep"], steps: [ { id: "spam", label: "spam();" }, { id: "wake", label: "réveil();" }, { id: "sleep", label: "dormir();" }, { id: "code", label: "coder();" } ], bonus: 32 },
  { name: "B9", goal: "Quatre coups sûrs : types, impl, test, ship.", order: ["types", "impl", "test", "ship"], steps: [ { id: "test", label: "tests();" }, { id: "types", label: "strict();" }, { id: "ship", label: "ship();" }, { id: "impl", label: "impl();" } ], bonus: 34 },
  { name: "B10", goal: "Ne clique pas sur hack : lint, test, commit.", order: ["lint", "test", "commit"], steps: [ { id: "hack", label: "sudo rm();" }, { id: "commit", label: "commit();" }, { id: "lint", label: "lint();" }, { id: "test", label: "tests();" } ], bonus: 32 },
  { name: "C1", goal: "Onboarding : clone, run, first PR.", order: ["clone", "run", "pr"], steps: [ { id: "pr", label: "PR();" }, { id: "clone", label: "git clone();" }, { id: "run", label: "dev();" } ], bonus: 30 },
  { name: "C2", goal: "Sécurité : audit, fix, tag.", order: ["audit", "fix", "tag"], steps: [ { id: "tag", label: "tag();" }, { id: "audit", label: "npm audit();" }, { id: "fix", label: "fix();" } ], bonus: 30 },
  { name: "C3", goal: "Perf : profile, opt, measure.", order: ["profile", "opt", "measure"], steps: [ { id: "measure", label: "bench();" }, { id: "opt", label: "optimize();" }, { id: "profile", label: "profile();" } ], bonus: 30 },
  { name: "C4", goal: "Mobile : build, sign, store.", order: ["build", "sign", "store"], steps: [ { id: "store", label: "store();" }, { id: "sign", label: "sign();" }, { id: "build", label: "build();" } ], bonus: 32 },
  { name: "C5", goal: "Data : migrate, backfill, verify.", order: ["migrate", "backfill", "verify"], steps: [ { id: "verify", label: "assert();" }, { id: "backfill", label: "backfill();" }, { id: "migrate", label: "migrate();" } ], bonus: 32 },
  { name: "C6", goal: "Ignore break : d’abord café, code, review.", order: ["coffee", "code", "review"], steps: [ { id: "break", label: "pause();" }, { id: "code", label: "coder();" }, { id: "review", label: "revue();" }, { id: "coffee", label: "café();" } ], bonus: 34 },
  { name: "C7", goal: "Monorepo : build graph, test affected, deploy.", order: ["graph", "affected", "deploy"], steps: [ { id: "deploy", label: "deploy();" }, { id: "graph", label: "nx graph();" }, { id: "affected", label: "affected();" } ], bonus: 36 },
  { name: "C8", goal: "5 étapes proprement : spec, design, code, test, review.", order: ["spec", "design", "code", "test", "review"], steps: [ { id: "code", label: "coder();" }, { id: "review", label: "revue();" }, { id: "test", label: "tests();" }, { id: "design", label: "design();" }, { id: "spec", label: "spec();" } ], bonus: 40 },
  { name: "C9", goal: "Échapper au piège : ship seulement après tests.", order: ["test", "ship"], steps: [ { id: "ship", label: "ship();" }, { id: "yolo", label: "force();" }, { id: "test", label: "tests();" } ], bonus: 30 },
  { name: "C10", goal: "UX : wireframe, a11y, ship.", order: ["wire", "a11y", "ship"], steps: [ { id: "a11y", label: "a11y();" }, { id: "ship", label: "ship();" }, { id: "wire", label: "wire();" } ], bonus: 32 },
  { name: "D1", goal: "Deux seulement : eat, code.", order: ["eat", "code"], steps: [ { id: "eat", label: "manger();" }, { id: "code", label: "coder();" } ], bonus: 16 },
  { name: "D2", goal: "Deux seulement : test, commit.", order: ["test", "commit"], steps: [ { id: "commit", label: "commit();" }, { id: "test", label: "tests();" } ], bonus: 16 },
  { name: "D3", goal: "Trois : wake, food, work.", order: ["wake", "eat", "code"], steps: [ { id: "wake", label: "réveil();" }, { id: "eat", label: "manger();" }, { id: "code", label: "coder();" } ], bonus: 24 },
  { name: "D4", goal: "Trois : log, triage, fix.", order: ["log", "triage", "fix"], steps: [ { id: "triage", label: "triage();" }, { id: "fix", label: "fix();" }, { id: "log", label: "logs();" } ], bonus: 24 },
  { name: "D5", goal: "Quatre : open, read, change, close PR.", order: ["open", "read", "change", "close"], steps: [ { id: "read", label: "read();" }, { id: "open", label: "open();" }, { id: "close", label: "close();" }, { id: "change", label: "patch();" } ], bonus: 32 },
  { name: "D6", goal: "Quatre : import, use, test, remove dead.", order: ["import", "use", "test", "remove"], steps: [ { id: "use", label: "use();" }, { id: "remove", label: "remove();" }, { id: "import", label: "import();" }, { id: "test", label: "tests();" } ], bonus: 34 },
  { name: "D7", goal: "Cinq : ideate, prototype, test, learn, drop.", order: ["ideate", "proto", "test", "learn", "drop"], steps: [ { id: "proto", label: "proto();" }, { id: "ideate", label: "ideate();" }, { id: "test", label: "tests();" }, { id: "learn", label: "learn();" }, { id: "drop", label: "drop();" } ], bonus: 40 },
  { name: "D8", goal: "Cinq : on-call, page, triage, fix, sleep.", order: ["oncall", "page", "triage", "fix", "sleep"], steps: [ { id: "page", label: "page();" }, { id: "sleep", label: "dormir();" }, { id: "oncall", label: "onCall();" }, { id: "triage", label: "triage();" }, { id: "fix", label: "fix();" } ], bonus: 40 },
  { name: "D9", goal: "Piège : d’abord lire, puis écrire, pas l’inverse.", order: ["read", "write"], steps: [ { id: "write", label: "write();" }, { id: "yolo2", label: "chmod 777" }, { id: "read", label: "read();" } ], bonus: 28 },
  { name: "D10", goal: "Piège : sauver avant d’exécuter des scripts chelous.", order: ["save", "run"], steps: [ { id: "run", label: "run.sh" }, { id: "save", label: "save();" } ], bonus: 26 },
  { name: "E1", goal: "Async mental : plan, do, check, act.", order: ["plan", "do", "check", "act"], steps: [ { id: "act", label: "act();" }, { id: "plan", label: "plan();" }, { id: "check", label: "check();" }, { id: "do", label: "do();" } ], bonus: 36 },
  { name: "E2", goal: "Team : standup, focus, code, standdown.", order: ["standup", "focus", "code", "standdown"], steps: [ { id: "code", label: "coder();" }, { id: "standup", label: "standup();" }, { id: "standdown", label: "eod();" }, { id: "focus", label: "focus();" } ], bonus: 36 },
  { name: "E3", goal: "Cat pipeline : play, rest, miaou, code.", order: ["play", "rest", "miaou", "code"], steps: [ { id: "miaou", label: "miaou();" }, { id: "play", label: "laser();" }, { id: "rest", label: "nap();" }, { id: "code", label: "coder();" } ], bonus: 36 },
  { name: "E4", goal: "Sprint final : last fix, test, tag, party.", order: ["fix", "test", "tag", "party"], steps: [ { id: "test", label: "tests();" }, { id: "party", label: "party();" }, { id: "tag", label: "tag();" }, { id: "fix", label: "fix();" } ], bonus: 38 },
  { name: "E5", goal: "Anti-pattern jour : ne pas cliquer « dette ».", order: ["tech", "test", "ship"], steps: [ { id: "debt", label: "debt++;" }, { id: "test", label: "tests();" }, { id: "tech", label: "tech();" }, { id: "ship", label: "ship();" } ], bonus: 36 },
  { name: "E6", goal: "Cat boss : cacher, chasser, célébrer, commit.", order: ["hide", "hunt", "celebrate", "commit"], steps: [ { id: "commit", label: "commit();" }, { id: "hide", label: "cache();" }, { id: "celebrate", label: "🎉" }, { id: "hunt", label: "hunt();" } ], bonus: 40 },
  { name: "E7", goal: "Encore : manger, puis coder (révision).", order: ["eat", "code"], steps: [ { id: "eat", label: "manger();" }, { id: "code", label: "coder();" } ], bonus: 14 },
  { name: "E8", goal: "Encore : tests, puis ship (révision).", order: ["test", "ship"], steps: [ { id: "test", label: "tests();" }, { id: "ship", label: "ship();" } ], bonus: 14 },
  { name: "E9", goal: "Maître : 5 blocs sans piège inutile.", order: ["read", "think", "code", "test", "rest"], steps: [ { id: "read", label: "read();" }, { id: "think", label: "think();" }, { id: "code", label: "coder();" }, { id: "test", label: "tests();" }, { id: "rest", label: "rest();" } ], bonus: 38 },
  { name: "E10", goal: "Maître+ : 5 blocs avec 2 leurres listés plus bas.", order: ["sync", "branch", "code", "pr", "merge"], steps: [ { id: "ghost", label: "ghost();" }, { id: "sync", label: "pull();" }, { id: "merge", label: "merge();" }, { id: "pr", label: "PR();" }, { id: "branch", label: "branch();" }, { id: "code", label: "coder();" } ], bonus: 44 },
]

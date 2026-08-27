import {
  normalizePhone,
  normalizeEmail,
  normalizeDealStatus,
} from "../src/utils/normalize.js"

const cases = [
  ["9916483926", "9916483926"],
  ["9916483926.0", "9916483926"],
  ["+91 99164 83926", "9916483926"],
  ["09916483926", "9916483926"],
  ["91-9916-483926", "9916483926"],
  ["", null],
  [null, null],
  [9916483926.0, "9916483926"],
]

let failed = 0
for (const [input, expected] of cases) {
  const got = normalizePhone(input)
  const ok = got === expected
  console.log(`${ok ? "PASS" : "FAIL"} normalizePhone(${JSON.stringify(input)}) => ${JSON.stringify(got)}`)
  if (!ok) failed++
}

const emailCases = [
  ["  Foo@Bar.COM ", "foo@bar.com"],
  ["", null],
  [null, null],
]

for (const [input, expected] of emailCases) {
  const got = normalizeEmail(input)
  const ok = got === expected
  console.log(`${ok ? "PASS" : "FAIL"} normalizeEmail(${JSON.stringify(input)}) => ${JSON.stringify(got)}`)
  if (!ok) failed++
}

const statusCases = [
  ["Open", "New"],
  ["open", "New"],
  ["In Progress", "In Progress"],
  ["Closed Won", "Closed Won"],
  ["", "New"],
  [null, "New"],
  ["Weird Status", "New"],
]

for (const [input, expected] of statusCases) {
  const got = normalizeDealStatus(input)
  const ok = got === expected
  console.log(`${ok ? "PASS" : "FAIL"} normalizeDealStatus(${JSON.stringify(input)}) => ${JSON.stringify(got)}`)
  if (!ok) failed++
}

if (failed) {
  console.error(`\n${failed} test(s) failed`)
  process.exit(1)
}
console.log("\nAll normalize tests passed")

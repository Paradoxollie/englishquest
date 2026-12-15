// Exercises login navigation and Supabase cookie storage offline with fictitious accounts.
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { readFileSync } = require("node:fs");
const Module = require("node:module");
const path = require("node:path");
const ts = require("typescript");
const { NextRequest } = require("next/server");

const root = path.resolve(__dirname, "../..");
const before = process.argv.includes("--before");
const tick = () => new Promise(resolve => setImmediate(resolve));

function load(file, mocks = {}, revision = false) {
  const filename = path.join(root, file);
  const source = revision
    ? execFileSync("git", ["show", `HEAD:${file}`], { cwd: root, encoding: "utf8" })
    : readFileSync(filename, "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  const mod = new Module(filename, module);
  mod.require = name => mocks[name] ?? require(name);
  mod._compile(outputText, filename);
  return mod.exports;
}

function renderer(read) {
  const slots = [];
  let effects = [];
  let cursor = 0;
  const react = {
    createContext: () => ({ Provider: "provider" }),
    useState(initial) {
      const index = cursor++;
      if (!(index in slots)) slots[index] = initial;
      return [slots[index], value => { slots[index] = typeof value === "function" ? value(slots[index]) : value; }];
    },
    useRef(initial) {
      const index = cursor++;
      return slots[index] ??= { current: initial };
    },
    useEffect(effect, dependencies) {
      const index = cursor++;
      const previous = slots[index];
      if (previous && dependencies.every((value, position) => Object.is(value, previous.dependencies[position]))) return;
      effects.push(() => {
        previous?.cleanup?.();
        slots[index] = { dependencies, cleanup: effect() };
      });
    },
  };
  return {
    react,
    render() {
      cursor = 0;
      effects = [];
      const tree = read();
      effects.forEach(effect => effect());
      return tree;
    },
  };
}

function hasLink(node, href) {
  if (Array.isArray(node)) return node.some(child => hasLink(child, href));
  if (node?.props?.href === href) return true;
  return !!node?.props && hasLink(node.props.children, href);
}

async function navigation() {
  const teacher = { id: "teacher-fixture" };
  const student = { id: "student-fixture" };
  let sessionUser = null;
  let url = "/auth/login";
  let auth;
  let readSession;
  let subscribe;
  let headerFromServer;
  let refreshes = 0;
  const router = { refresh: () => { refreshes += 1; } };
  const nav = { useRouter: () => router, usePathname: () => url };
  const { guestHeaderState } = load("lib/navigation/header-state-types.ts");

  global.window = new EventTarget();
  Object.assign(window, { setTimeout, clearTimeout });
  global.document = new EventTarget();
  document.visibilityState = "visible";
  global.fetch = async () => Response.json(headerFromServer);

  const provider = renderer(() => AuthProvider({ children: null }).props.value);
  const { AuthProvider } = load("components/auth/auth-provider.tsx", {
    react: provider.react,
    "next/navigation": nav,
    "@/lib/supabase/client": { createSupabaseBrowserClient: () => ({ auth: {
      getSession: () => readSession ? readSession() : Promise.resolve({ data: { session: sessionUser ? { user: sessionUser } : null }, error: null }),
      onAuthStateChange: callback => {
        subscribe = callback;
        return { data: { subscription: { unsubscribe() { subscribe = null; } } } };
      },
    } }) },
  }, before);
  const header = renderer(() => AppHeader());
  const { AppHeader } = load("components/layout/app-header.tsx", {
    react: header.react,
    "next/navigation": nav,
    "next/link": { __esModule: true, default: "a" },
    "next/image": { __esModule: true, default: "img" },
    "@/components/auth/auth-provider": { useAuth: () => auth },
    "@/app/(protected)/actions": { logoutAction() {} },
    "@/components/layout/theme-toggle": { ThemeToggle: "theme-toggle" },
    "@/components/rewards/character-face": { CharacterFace: "character-face" },
    "@/components/rewards/ornament-art": { OrnamentArt: "ornament-art" },
    "@/lib/navigation/header-state-types": { guestHeaderState },
  }, before);

  async function renderPage() {
    provider.render();
    await tick();
    auth = provider.render();
    header.render();
    await tick();
    return header.render();
  }

  assert.ok(hasLink(await renderPage(), "/auth/login"), "guest sees the login link");

  // The server action writes the session and redirects without a browser auth event.
  sessionUser = teacher;
  headerFromServer = { ...guestHeaderState, isAuthenticated: true, role: "teacher", canAccessTeachers: true };
  url = "/home";
  let tree = await renderPage();
  assert.ok(hasLink(tree, "/teachers"), "a teacher sees their link immediately after the server redirects to /home");
  assert.ok(!hasLink(tree, "/auth/login"));

  // The server still recognizes the account when a header read briefly fails.
  headerFromServer = guestHeaderState;
  window.dispatchEvent(new Event("eq:reward"));
  await tick();
  assert.ok(hasLink(header.render(), "/teachers"), "a transient response must not erase the confirmed role");

  sessionUser = null;
  url = "/auth/login";
  assert.ok(hasLink(await renderPage(), "/auth/login"));
  assert.ok(!hasLink(header.render(), "/teachers"));

  sessionUser = student;
  headerFromServer = { ...guestHeaderState, isAuthenticated: true, role: "student" };
  url = "/home";
  tree = await renderPage();
  assert.ok(hasLink(tree, "/profile"));
  assert.ok(!hasLink(tree, "/teachers"));

  const { AuthRetryableFetchError } = require("@supabase/supabase-js");
  readSession = async () => ({ data: { session: null }, error: new AuthRetryableFetchError("Unavailable fixture", 503) });
  document.dispatchEvent(new Event("visibilitychange"));
  await tick();
  assert.equal(provider.render().user, student, "a temporary network failure must not sign out an existing account");

  let finishOldRead;
  readSession = () => new Promise(resolve => { finishOldRead = resolve; });
  document.dispatchEvent(new Event("visibilitychange"));
  subscribe("SIGNED_OUT", null);
  finishOldRead({ data: { session: { user: student } }, error: null });
  await tick();
  assert.equal(provider.render().user, null, "a late read must not undo a sign-out");
  assert.equal(refreshes, 1);
  console.log("PASS guest, server login and logout, teacher and student links, failed header read and a late session read");
}

async function renewal() {
  const { forwardWithSupabaseSession } = load("lib/supabase/refresh-session.ts");
  const authCookie = "sb-auth-fixture-auth-token";
  const now = Math.floor(Date.now() / 1000);
  const user = { id: "fictitious-user", user_metadata: { profile: "x".repeat(3500) } };
  const token = expires => ["eyJhbGciOiJIUzI1NiJ9", Buffer.from(JSON.stringify({ exp: expires, sub: user.id })).toString("base64url"), "fixture"].join(".");
  const cookie = (expires, refresh) => "base64-" + Buffer.from(JSON.stringify({
    access_token: token(expires), refresh_token: refresh, expires_at: expires, user: { id: user.id },
  })).toString("base64url");
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://auth-fixture.example.invalid";
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "fixture-key";
  let calls = 0;
  global.fetch = async (input, init) => {
    calls += 1;
    assert.equal(new URL(input).searchParams.get("grant_type"), "refresh_token");
    assert.equal(JSON.parse(init.body).refresh_token, "fixture-expired");
    return Response.json({ access_token: token(now + 3600), refresh_token: "fixture-renewed", expires_in: 3600, token_type: "bearer", user });
  };

  function forward(cookies) {
    const request = new NextRequest("https://englishquest.example.invalid/teachers", { headers: { cookie: cookies } });
    const headers = new Headers(request.headers);
    headers.set("x-eq-request-path", "/teachers");
    return forwardWithSupabaseSession(request, headers);
  }

  assert.equal((await forward("eq-class-guest=fixture")).cookies.getAll().length, 0);
  assert.equal((await forward(`${authCookie}=${cookie(now + 3600, "fixture-fresh")}`)).cookies.getAll().length, 0);
  assert.equal(calls, 0, "guest and current sessions need no authentication request in the proxy");

  const renewed = await forward(`${authCookie}=${cookie(now - 60, "fixture-expired")}; eq-class-guest=fixture`);
  const forwardedCookies = renewed.headers.get("x-middleware-request-cookie");
  const chunks = renewed.cookies.getAll().filter(item => item.name.startsWith(authCookie + "."));
  assert.equal(calls, 1);
  assert.ok(chunks.length > 1, "large sessions keep all their cookie chunks");
  for (const { name, value } of chunks) assert.ok(forwardedCookies.includes(`${name}=${value}`));
  assert.ok(forwardedCookies.includes("eq-class-guest=fixture"));
  assert.equal(renewed.cookies.get(authCookie).maxAge, 0);
  assert.equal(renewed.headers.get("x-middleware-request-x-eq-request-path"), "/teachers");
  assert.equal(renewed.headers.get("cache-control"), "private, no-store");
  await forward(chunks.map(({ name, value }) => `${name}=${value}`).join("; "));
  assert.equal(calls, 1, "the next request uses the renewed session without rotating again");
  console.log("PASS session renewal persists in the browser and the request, including split cookies");
}

(async () => {
  try {
    await navigation();
  } finally {
    delete global.window;
    delete global.document;
  }
  if (!before) await renewal();
})().catch(error => { console.error(error); process.exitCode = 1; });

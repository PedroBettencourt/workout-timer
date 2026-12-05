import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/timers.tsx"),
  route("done", "routes/done.tsx"),
  route("history", "routes/history.tsx"),
  route("register", "routes/register.tsx"),
  route("login", "routes/login.tsx")
] satisfies RouteConfig;
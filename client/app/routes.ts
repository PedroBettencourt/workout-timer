import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  index("routes/timers.tsx"),
  layout("routes/app-layout.tsx", [
    route("done", "routes/done.tsx"),
    route("history", "routes/history.tsx"),
    route("register", "routes/register.tsx"),
    route("login", "routes/login.tsx"),
  ]),
] satisfies RouteConfig;
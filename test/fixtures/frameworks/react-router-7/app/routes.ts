import { index, layout, prefix, route } from "@react-router/dev/routes";

export default [
  // route("commented", "./routes/commented.tsx"),
  index("./routes/home.tsx"),

  route("about", "./routes/about.tsx"),

  ...prefix("dashboard", [
    layout("./layouts/dashboard.tsx", [
      index("./routes/dashboard-home.tsx"),
      route("settings", "./routes/dashboard-settings.tsx"),
    ]),
  ]),
];

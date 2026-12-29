import { sqliteTable, text, integer, index } from "drizzle-orm/sqlite-core";
export const requests = sqliteTable(
  "viewing_requests",
  {
    id: text("id").primaryKey(),
    visitor: text("visitor").notNull(),
    property: text("property").notNull(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    date: text("date").notNull(),
    window: text("time_window").notNull(),
    message: text("message").notNull(),
    status: text("status").notNull().default("Requested"),
    created: integer("created").notNull(),
  },
  (t) => [index("requests_by_visitor").on(t.visitor)],
);

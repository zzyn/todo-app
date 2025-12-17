todo = db.getSiblingDB('todo')

// Create application user
todo.createUser({
  user: "todo",
  pwd: "ToDoMongoPass123!",
  roles: [
    { role: "readWrite", db: "todo" },
    { role: "dbAdmin", db: "todo" }
  ]
});

// Create log collections
todo.createCollection("todo_logs");
todo.createCollection("todo_events");

keycloak = db.getSiblingDB('keycloak');

// Create application user
keycloak.createUser({
  user: "keycloak",
  pwd: "KeycloakMongoPass123!",
  roles: [
    { role: "readWrite", db: "keycloak" },
    { role: "dbAdmin", db: "keycloak" }
  ]
});

// Create log collections
keycloak.createCollection("keycloak_logs");
keycloak.createCollection("keycloak_events");

// Create indexes
keycloak.keycloak_logs.createIndex({ timestamp: -1 });
keycloak.keycloak_logs.createIndex({ realmId: 1, timestamp: -1 });
keycloak.keycloak_logs.createIndex({ userId: 1, timestamp: -1 });

keycloak.keycloak_events.createIndex({ time: -1 });
keycloak.keycloak_events.createIndex({ realmId: 1, time: -1 });
keycloak.keycloak_events.createIndex({ userId: 1, time: -1 });

// Set TTL indexes (30-day log retention)
keycloak.keycloak_logs.createIndex(
  { timestamp: 1 },
  { expireAfterSeconds: 2592000 } // 30 days
);

keycloak.keycloak_events.createIndex(
  { time: 1 },
  { expireAfterSeconds: 2592000 } // 30 days
);

print("MongoDB initialization completed!");

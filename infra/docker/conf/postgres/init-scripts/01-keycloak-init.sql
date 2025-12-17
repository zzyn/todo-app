-- Create additional databases
CREATE DATABASE keycloak_logs;
CREATE DATABASE keycloak_events;

-- Create read-only user
CREATE USER keycloak_readonly WITH PASSWORD 'ReadonlyPass123!';
GRANT CONNECT ON DATABASE keycloak TO keycloak_readonly;
GRANT CONNECT ON DATABASE keycloak_logs TO keycloak_readonly;
GRANT CONNECT ON DATABASE keycloak_events TO keycloak_readonly;

-- Grant schema permissions
\c keycloak
GRANT USAGE ON SCHEMA public TO keycloak_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO keycloak_readonly;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT ON TABLES TO keycloak_readonly;

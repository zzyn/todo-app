- Author : Zack Zou
- Contact : Zack Zou(<zzyn125@qq.com>)
- Date : 2025-12-01
- Version : 1.0

## Archtech Diagram

![Archtech Diagram](./images/todo-list-local-env.drawio.png)

## Feature Description

PostgreSQL: 
- Stores Keycloak core data (users, clients, realms, etc.)


Redis:
- Distributed session storage
- Caching layer for improved performance

MongoDB:
- Core Functionality
- Stores access logs
- Stores event logs
- Supports log analysis and auditing

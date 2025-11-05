Выполненное тестовое задание https://docs.google.com/document/d/1qMzw95ey2UlRIYg_tqQ58cZSC4-HGNABqgwhidjDGi8/edit?tab=t.0

Затраченное время 6-7 часов 

Стек Bun, Elysia.js, PostgreSQL, Drizzle ORM, Redis, Docker.

src/domain (Domain Layer)
Ядро бизнес-логики, полностью изолированное от внешних технологий.
 - Entities: Сущности с жизненным циклом и идентичностью (Task).
 - Value Objects: Неизменяемые объекты-значения (TaskId, DueDate, TaskStatus).
 - Repository Interfaces: Абстрактные контракты для доступа к данным (ITaskRepository).
 - Domain Events: События, отражающие важные изменения в домене (TaskCreatedEvent).

src/application (Application Layer)
Оркестрирует бизнес-логику для выполнения конкретных сценариев (use cases).
 - Use Cases: Реализуют сценарии использования (CreateTaskUseCase,DeleteTaskUseCase,GetTaskByIdUseCase,GetTasksUseCase,UpdateTaskUseCase).
 - DTOs: Объекты для передачи данных между слоями.
 - Mappers: TaskMapper служит связующим между DTOs и бизнес сущностями 
 - Service Interfaces: Абстракции для инфраструктурных сервисов (IEventPublisher).

src/infrastructure (Infrastructure Layer)
Реализует "грязные" детали: работу с базами данных, веб-сервером и другими внешними сервисами.
 - Database: Реализация репозиториев (DrizzleTaskRepository), схемы и миграции.
 - HTTP: Веб-сервер на Elysia.js, контроллеры, роуты и валидаторы.
 - Events: Реализация издателя событий и воркера-обработчика на Redis.
 - DI Container: Управление зависимостями.

API:
 - POST /tasks: Создание новой задачи.
 - GET /tasks: Получение списка задач с возможностью фильтрации по статусу (?status=completed).
 - GET /tasks/:id: Получение задачи по ID.
 - PUT /tasks/:id: Обновление существующей задачи.
 - DELETE /tasks/:id: Удаление задачи.
 - Асинхронные уведомления: При создании/обновлении задачи с датой выполнения в ближайшие 24 часа, в очередь Redis отправляется событие, которое
   обрабатывается отдельным воркером и логируется.


Запуск через Docker Compose   docker-compose up -d --build

 - Веб-сервис будет доступен по адресу http://localhost:3000 (http://localhost:3000).
 - Swagger-документация будет доступна по адресу http://localhost:3000/swagger (http://localhost:3000/swagger).

Работа с базой данных (Drizzle ORM)

Применить миграции к базе данных:
 - bun run db:migrate

Открыть Drizzle Studio для просмотра данных в браузере:
 - bun run db:studio
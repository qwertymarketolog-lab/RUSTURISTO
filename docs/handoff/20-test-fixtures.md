# 20. Тестовые данные MVP

Только синтетические данные. Не использовать реальные телефоны, email, пользовательские сообщения или приватные координаты.

## Seed-набор
- 2 региона: `demo-north`, `demo-south`.
- 4 категории: museum, nature, heritage, viewpoint.
- 8 объектов: 4 published, 2 draft, 1 review, 1 archived.
- 2 маршрута: один опубликованный с 3 точками (place-linked, coordinate-only, mixed); один draft.
- 4 медиа-asset metadata rows: image ready, image missing placeholder, audio ready, audio unavailable.
- 4 обращения: new, in_review, resolved, rejected.
- 3 пользователя: admin, editor, moderator; роли и permissions согласно RBAC matrix.

## Обязательные edge cases
- Published объект без cover image.
- Published объект без координат.
- RoutePoint с place_id NULL и координатами.
- RoutePoint с place_id и координатами.
- Slug conflict.
- Координаты за пределами диапазона.
- Пустой маршрут и повторяющийся order_index.
- Asset с неподдерживаемым MIME и превышенным размером.
- Feedback без contact и с contact; message ниже/выше лимита.
- Пользователь без нужного permission.

## Правила
- Seed должен быть идемпотентным и запускаться только в local/test.
- Стабильные фиктивные UUID; seed не должен создавать production accounts.
- Тесты не зависят от внешних карт, email или object storage.
- В README разработки описать команду запуска seed и очистки тестовой БД.

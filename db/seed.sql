INSERT INTO users (email, display_name) VALUES
    ('alice@example.com',  'Alice'),
    ('bob@example.com',    'Bob'),
    ('carol@example.com',  'Carol');

INSERT INTO posts (author_id, title, body) VALUES
    (1, 'Первый пост Алисы',  'Привет, мир! Это мой первый пост.'),
    (1, 'Второй пост Алисы',  'О том, как я люблю PostgreSQL.'),
    (2, 'Пост Боба',          'Bob was here.'),
    (2, 'Ещё один пост Боба', 'Технический пост про Express.'),
    (3, 'Пост Каролин',       'Carol says hello!');

INSERT INTO comments (post_id, author_id, body) VALUES
    (2, 2, 'Отличный пост, Алиса!'),
    (2, 3, 'Согласна, PostgreSQL — топ.'),
    (3, 1, 'Привет, Боб! Рад тебя видеть.'),
    (4, 3, 'Полезно, спасибо!'),
    (5, 1, 'Привет, Каролин!');

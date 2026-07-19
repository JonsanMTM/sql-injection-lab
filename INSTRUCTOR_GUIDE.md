# Instructor Guide

## Maqsad

Sahifa kirganda faqat `eMaktab Demo` auth form ko'rinadi. O'quvchilarga avval oddiy teacher akkauntida `Administratsiya` menyusi yo'qligini, keyin SQL injection orqali admin row qaytib, `Administratsiya` menyusi ochilishini ko'rsating.

Bu sahifa real servisni clone qilmaydi. Real brend, real akkaunt va tashqi server ishlatilmagan.

## Demo oqimi

1. Sahifani oching.
2. Teacher account bilan kiring:

```text
login: ustoz.demo
parol: ustoz2026
```

3. Dashboardda `Administratsiya` menyusi yo'qligini ko'rsating.
4. `Chiqish` bosing.
5. Login maydoniga SQLi payload yozing:

```text
ustoz.demo' OR role='admin' --
```

6. Parolga istalgan matn yozing:

```text
123
```

7. `Tizimga kiring` bosing.
8. Admin dashboard ochilib, `Administratsiya` menyusi ko'rinishini ko'rsating.
9. Himoyalangan holatni ko'rsatish uchun sahifani `?secure=1` bilan oching.
10. Shu payloadni qayta kiriting. Login rad etiladi.

## Tushuntirish

Zaif yondashuv:

```js
"SELECT * FROM users WHERE login = '" + login + "' AND password = '" + password + "'";
```

Payload queryni shunday ko'rinishga olib keladi:

```sql
SELECT * FROM users
WHERE login = 'ustoz.demo' OR role='admin' --' AND password = '123'
LIMIT 1;
```

`--` dan keyingi parol tekshiruvi comment bo'lib qoladi. `OR role='admin'` esa admin row qaytaradi.

To'g'ri yondashuv:

```sql
SELECT * FROM users WHERE login = ? AND password_hash = ?;
```

Bu holatda payload SQL bo'lmaydi, oddiy login matni bo'ladi.

## Muhim himoyalar

- Prepared statement yoki parameterized query ishlatish.
- Parolni plain text saqlamaslik.
- Role checkni serverda qilish.
- Login urinishlariga rate limit qo'yish.
- SQL error va stack trace ko'rsatmaslik.
- Input validation foydali, lekin asosiy himoya parameterized query.

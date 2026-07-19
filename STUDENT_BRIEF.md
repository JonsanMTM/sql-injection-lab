# Student Brief

Bugungi mavzu: SQL injection orqali auth bypass.

## Ko'rasiz

- teacher akkauntda admin menu yo'q
- login input SQL queryga aralashib ketadi
- payload admin row qaytaradi
- `?secure=1` holatida payload oddiy matn bo'lib qoladi

## Teacher login

```text
ustoz.demo / ustoz2026
```

## SQLi payload

```text
ustoz.demo' OR role='admin' --
```

## Esda qoladigan qoida

Inputni SQL stringga qo'shma. Parameterized query ishlat. Role checkni serverda qil.

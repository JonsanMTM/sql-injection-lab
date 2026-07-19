# sql-injection-lab

Statik eMaktab Demo auth simulation. Sahifa ochilganda faqat login auth form ko'rinadi.

## Fake accountlar

Teacher:

```text
login: ustoz.demo
parol: ustoz2026
```

Admin:

```text
login: admin.demo
parol: admin2026
```

SQL injection demo payload:

```text
ustoz.demo' OR role='admin' --
```

Parol maydoniga istalgan matn yozing, masalan:

```text
123
```

Live mode default. Himoyalangan mode uchun:

```text
?secure=1
```

## Ishga tushirish

```bash
python3 -m http.server 8080
```

Keyin oching:

```text
http://127.0.0.1:8080
```

## Netlify

Build command kerak emas. Publish directory: `.`

## Chegara

Bu real login sahifasi emas. Real servis, real brend, real akkaunt, tashqi server va credential yig'ish yo'q. Barcha auth browser ichidagi fake simulator.

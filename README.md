# EduGate Auth Range

Netlifyga buildsiz yuklanadigan SQL injection auth-bypass training range.

## Nima ko'rsatadi

- Oddiy teacher loginida `Administratsiya` menyusi yo'q.
- Live target raw SQL string concatenation ishlatadi.
- SQLi payload vulnerable query shartini o'zgartirib, admin row qaytaradi.
- Patched target prepared statement mantiqi bilan payloadni oddiy login matni deb qabul qiladi va loginni bloklaydi.

## Ishga tushirish

```bash
python3 -m http.server 8080
```

Keyin oching:

```text
http://127.0.0.1:8080
```

## Netlifyga yuklash

1. Netlify Dashboard oching.
2. `Add new site` -> `Deploy manually`.
3. Shu papkani to'liq drag and drop qiling: `sql-injection-auth-lab`.
4. Build command kerak emas.
5. Publish directory: `.`

## Xavfsizlik chegarasi

Bu range real login sahifasi, real brend, real akkaunt yoki tashqi server bilan ishlamaydi. Barcha userlar fake va SQL engine browser ichidagi lokal simulator.

Real servisga ruxsatsiz SQL injection sinash noqonuniy.

# sql-injection-lab

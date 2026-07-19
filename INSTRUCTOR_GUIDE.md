# Instructor Guide

## Maqsad

O'quvchilarga SQL injection auth bypass nimaga xavfli ekanini ko'rsatish: login formadagi input raw SQL stringga qo'shilsa, oddiy ustoz credentiali o'rniga admin row qaytishi mumkin.

Bu sahifa real `emaktab` yoki boshqa servisni clone qilmaydi. Brend, userlar va query engine training uchun fake.

## 40 daqiqalik dars oqimi

1. Sahifani oching va `Live target` yoqilganini ko'rsating.
2. `Oddiy ustoz login`ni bosing.
3. Dashboardda teacher session ochilganini va `Administratsiya` menyusi yo'qligini ko'rsating.
4. `SQLi attack chain`ni bosing.
5. Backend trace panelida vulnerable queryni ko'rsating.
6. Dashboardda admin session qaytganini va `Administratsiya` menyusi ko'ringanini ko'rsating.
7. `Reset` bosing.
8. `Patched target`ni yoqing.
9. `SQLi payload` stage yoki attack chainni qayta sinang.
10. Query prepared statement ko'rinishiga o'tgani va payload oddiy login matni bo'lib qolganini tushuntiring.

## Tushuntirish uchun asosiy gaplar

Zaif yondashuv:

```js
const sql =
  "SELECT * FROM users WHERE email = '" + email + "' AND password = '" + password + "'";
```

Bu xato, chunki user input SQL sintaksisning bir qismiga aylanadi.

To'g'ri yondashuv:

```sql
SELECT * FROM users WHERE email = ? AND password_hash = ?;
```

Bu holatda input SQL emas, parametr bo'ladi.

## Muhim himoyalar

- Prepared statements yoki parameterized query ishlatish.
- Parolni plain text saqlamaslik, kuchli hash ishlatish.
- Role va permissionni faqat client menu bilan emas, serverda ham tekshirish.
- Login urinishlariga rate limit qo'yish.
- Xatolarda raw SQL yoki stack trace chiqarmaslik.
- Input validation foydali, lekin SQL injectionga qarshi asosiy himoya prepared statement.

## Sinf uchun savollar

- Nega oddiy teacher loginida admin menu yo'q edi?
- SQLi payload query shartini qanday o'zgartirdi?
- Nega patched targetda payload ishlamadi?
- Input validation yetarlimi yoki parameterized query shartmi?
- Admin panel menyusini yashirish permission himoyasi hisoblanadimi?

## Xavfsizlik chegarasi

Real servisga SQL injection sinash mumkin emas. Faqat ruxsat berilgan lab, CTF yoki yozma scope ichida test qilish kerak.

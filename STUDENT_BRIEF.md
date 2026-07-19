# Student Brief

Bugungi mavzu: SQL injection orqali auth bypass.

SQL injection degani user input SQL query ichiga kod sifatida kirib ketishi.

## Siz ko'rasiz

- oddiy ustoz loginida admin menu yo'qligi
- vulnerable login query inputni SQLga qo'shib yuborishi
- SQLi payload admin row qaytarishi
- patched target prepared statement bilan payloadni bloklashi

## Qoidalar

- Bu faqat fake training range.
- Real login sahifaga payload yubormang.
- Faqat o'qituvchi bergan local yoki Netlify sahifada ishlang.
- Xavfsizlik testi uchun yozma ruxsat kerak.

## Esda qoladigan qoida

Inputni SQL stringga qo'shma. Parameterized query ishlat. Role checkni serverda qil.

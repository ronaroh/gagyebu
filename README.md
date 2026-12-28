# 나만의 가계부

카드 결제 문자를 아이폰 단축어로 바로 받아 기록하는 부부 공동 가계부 웹앱이에요.

- 화면: 정적 HTML/JS (GitHub Pages)
- 데이터: Supabase (로그인 + RLS로 가계부 구성원만 읽고 써요)

## 처음 설정
1. Supabase SQL Editor에서 `supabase.sql`을 한 번 실행해요.
2. `config.js`에 Project URL과 publishable(anon) 키를 넣어요. 이 키는 공개돼도 되는 키예요.
3. GitHub Pages: Settings → Pages → Branch `main` / root.

## 단축어
앱의 설정·단축어 화면에 주소, 키, 토큰과 만드는 순서가 나와요.

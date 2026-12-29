---
# 이 파일을 _posts/<폴더>/YYYY-MM-DD-category-<글 이름>.md 로 복사한 뒤, [[ ]] 부분을 모두 바꿔 쓴다.
# 제목: 검색할 만한 말로 쓴다. 예) "UUID란? 버전별 차이와 파이썬 생성 방법"
title: "[[제목]]"
# 핵심어: 관련 글과 시리즈(_data/series.yml)에서 이 이름을 쓴다. 예) "UUID"
keyword: "[[핵심어]]"
# 설명: 목록과 검색 결과에 나온다. 40~80자 한 문장.
excerpt: "[[설명]]"

# 카테고리는 하나만 고른다:
# CS / Deep_Learning / Algorithm / 확률과 통계 / AI Security / LLM Security / 미적분 / 논문리뷰 / cs231n / 선형대수학
categories:
  - [[카테고리]]
tags:
  - [[[태그1]], [[태그2]]]

# 글 주소: 다른 글과 겹치면 안 되고, 올린 뒤에는 바꾸지 않는다. 예) /cs/UUID
permalink: /[[폴더]]/[[글 주소]]

# 파이썬 코드에 실행 버튼을 달려면 아래 줄의 # 을 지운다. 그대로 실행되는 코드일 때만 쓴다.
# python_run: true

toc: true
toc_sticky: true

date: [[YYYY-MM-DD]]
last_modified_at: [[YYYY-MM-DD]]
---

>## 개념

[[한두 문장으로 무엇인지 설명]]

---

>## 왜 필요한가

[[어떤 문제를 해결하는지]]

---

>## 예시

[[예시 설명. 코드가 없으면 아래 블록은 지운다]]

```python
print("hello")
```

실행 결과

```
hello
```

---

>## 정리

- [[핵심 1]]
- [[핵심 2]]

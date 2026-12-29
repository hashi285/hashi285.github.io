---
title: "Hi! I'm 문수혁"
description: "AI 개발자가 되고 싶은 학생 문수혁의 블로그 소개입니다. 다루는 주제와 처음 읽기 좋은 시리즈를 안내합니다."
permalink: /about/
layout: single
comments: false
image: /assets/images/posts_img/hashi285.png
---

안녕하세요, 문수혁입니다. AI 개발자가 되고 싶은 학생이고, 이 블로그에는 공부한 내용을 정리해 올립니다.

처음 배우는 사람도 따라올 수 있도록 용어의 뜻부터 풀고, 수식은 숫자를 넣어 직접 계산해 보려고 합니다. 지금까지 쓴 글은 {{ site.posts | size }}개입니다.

## 다루는 주제

- **[AI 보안](/categories/ai_security/)과 [LLM 보안](/categories/llm_security/)**: 탈옥, 프롬프트 인젝션, 회피 공격 같은 공격 방식과 방어 방법, 딥페이크와 위변조 탐지 연구
- **[딥러닝](/categories/deep_learning/)**: 신경망의 구조, 활성화 함수, 손실 함수, 과적합과 해결 방법
- **[미적분](/categories/미적분/)과 [확률과 통계](/categories/확률과%20통계/)**: 딥러닝을 이해하는 데 필요한 수학
- **[논문 리뷰](/categories/논문리뷰/)**: 오디오 언어 모델과 그 보안을 다룬 논문 정리
- **[컴퓨터 지식](/categories/cs/)과 [알고리즘](/categories/algorithm/)**: 네트워크, 하드웨어, 자료구조와 자바로 푼 백준 문제

## 처음 오셨다면

순서대로 읽을 수 있게 묶은 시리즈가 있습니다. 첫 글부터 시작해 보세요.

{% assign start_links = "/미적분/신경망에서의 함수 표현|/deep_learning/ANN|/ai_security/Jailbreaking" | split: "|" %}
<ul>
{% for series in site.data.series %}{% assign start_url = start_links[forloop.index0] %}{% assign start_post = site.posts | where: "permalink", start_url | first %}{% if start_post %}<li><strong>{{ series.name }}</strong> ({{ series.posts | size }}편): <a href="{{ start_post.url | relative_url }}">{{ start_post.title | escape }}</a></li>{% endif %}
{% endfor %}
</ul>

찾는 주제가 있다면 [홈](/)에서 검색하거나 [태그](/tags/)로 골라 볼 수 있습니다.

## 연락

틀린 내용이나 궁금한 점은 글 아래 댓글로 알려 주세요. 코드는 [GitHub](https://github.com/hashi285)에 있습니다.

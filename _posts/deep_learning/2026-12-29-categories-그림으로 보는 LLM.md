---
title: "그림으로 보는 LLM: 다음 단어를 고르기까지 눌러 보며 이해하기"
keyword: "그림으로 보는 LLM"
excerpt: "토큰, 임베딩, 어텐션, 피드포워드, 확률, 학습까지 LLM의 계산을 눌러 보는 그림으로 설명합니다."

categories:
  - Deep_Learning
tags:
  - [llm, 트랜스포머, 어텐션, 임베딩]

permalink: /deep_learning/LLM

toc: true
toc_sticky: true

# 이 글에만 쓰는 그림의 모양과 동작
post_style: /assets/css/posts/llm-visual.css
post_script: /assets/js/posts/llm-visual.js

date: 2026-12-29
last_modified_at: 2026-12-29
---

>## LLM은 다음 단어를 내려 주는 기계

LLM은 글을 넣으면 **다음에 올 단어 하나**를 내려 주는 기계예요. 나온 단어를 다시 넣고 또 내리면 문장이 돼요.

“커피가 진짜”를 넣고 “맛있다”가 나올 때까지, 기계 안에서 숫자가 어떻게 바뀌는지 처음부터 끝까지 따라가 볼게요. 그림 속 숫자는 모두 이 화면에서 실제로 계산한 값이에요.

<div class="post-figure llm hero"><div id="llm-hero"></div><div class="btns"><button type="button" class="go" id="llm-brew">한 잔 내리기</button></div><p id="llm-hcap" aria-live="polite"></p></div>

---

>## 단어는 번호표로 바뀌고, 번호로 벡터를 꺼내요

컴퓨터는 글자를 계산할 수 없어요. 그래서 문장을 조각(**토큰**)으로 자르고, 조각마다 정해진 **번호**를 붙여요.

번호는 사물함 번호일 뿐이에요. 계산에 쓰는 건 그 칸에 든 숫자 묶음, **벡터**예요. 이 사물함 표를 임베딩 표라고 불러요.

여기서는 어절 하나를 토큰 하나로 봤어요. 실제로는 “커피”와 “가”처럼 더 잘게 잘리기도 해요.

<div class="post-figure llm"><div class="tb" id="llm-et"></div><div class="calc" id="llm-ec"></div></div>

---

>## 몇 번째 단어인지도 숫자로 더해요

벡터만 꺼내면 순서를 알 수 없어요. “안 자고 먹었다”와 “자고 안 먹었다”가 똑같은 묶음이 되니까요.

그래서 자리마다 정해진 **위치 벡터**를 같은 칸끼리 더해요. 순서를 바꿔 보면 결과가 달라져요.

더하기는 GPT-2와 GPT-3의 방식이에요. 요즘 모델은 벡터를 회전시켜 위치를 넣는 방식(RoPE)도 많이 써요.

<div class="post-figure llm"><div id="llm-pf" class="sum"></div><div class="btns"><button type="button" id="llm-swap">순서 바꾸기</button></div></div>

<div class="post-figure llm hand"><p class="title">직접 계산: 단어 벡터 + 위치 벡터</p><div id="llm-h1"></div></div>

---

>## 행렬을 곱해 세 가지 역할의 벡터를 만들어요

이제 단어끼리 정보를 주고받을 차례예요(**어텐션**). 그 전에 단어마다 벡터를 세 개 만들어요.

- **질문 Q**: 나는 어떤 단어를 찾나
- **이름표 K**: 나는 이런 단어야
- **내용물 V**: 내가 뽑히면 건네줄 것

만드는 법은 모두 같아요. 가로줄과 세로줄을 짝지어 곱하고 더해요. 곱하는 가중치 행렬만 달라요.

<div class="post-figure llm"><div class="btns top" id="llm-mt"></div><div class="eq" id="llm-mm"></div><div class="calc" id="llm-mc" aria-live="polite"></div><div class="btns"><button type="button" id="llm-mp">이전 칸</button><button type="button" class="go" id="llm-mn">다음 칸</button><button type="button" id="llm-ma">모두 채우기</button></div></div>

---

>## 질문과 이름표를 비교해 누구를 볼지 정해요

질문 Q와 이름표 K를 같은 칸끼리 곱해서 더하면 점수가 나와요. 이렇게 두 벡터를 비교하는 계산을 **내적**이라고 해요. 점수가 클수록 그 단어를 많이 봐요.

점수를 √3으로 나누고(칸이 3개라서요), 합이 100%인 비율로 바꿔요. 이 변환이 [소프트맥스](/deep_learning/Softmax)예요.

LLM의 단어는 **자기와 앞 단어만** 볼 수 있어요. 뒷단어를 보면 정답을 훔쳐보는 셈이니까요.

<div class="post-figure llm"><span class="lab">누가 둘러볼까요?</span><div class="btns top" id="llm-lb"></div><div id="llm-lf"></div></div>

<div class="post-figure llm hand"><p class="title">직접 계산: “진짜”는 “커피가”를 왜 76% 볼까</p><div id="llm-h2"></div></div>

---

>## 본 비율만큼 내용물을 섞어요

“진짜”는 “커피가”를 76%, 자기 자신을 24% 봤어요. 그 비율대로 내용물 V를 **섞고**, 원래 벡터에 더해요.

이제 “진짜”의 벡터 안에 커피 정보가 들어왔어요. 그래서 다음 말을 맞힐 때 커피를 고려할 수 있어요.

원래 벡터를 버리지 않고 더하는 길을 [잔차 연결](/deep_learning/Residual%20Connection)이라고 해요. 층이 많아도 처음 정보가 덜 사라져요.

<div class="post-figure llm"><div id="llm-xf"></div></div>

<div class="post-figure llm hand"><p class="title">직접 계산: 내용물을 섞어 새 “진짜” 만들기</p><div id="llm-h3"></div></div>

---

>## 단어마다 혼자서 한 번 더 다듬어요

어텐션이 단어끼리의 대화라면, **피드포워드**는 각자 혼자 정리하는 시간이에요.

행렬을 곱하고, **0보다 작은 숫자는 0으로 끄고**, 다시 행렬을 곱해 원래 벡터에 더해요. 이렇게 끄는 단계가 있어야 단순한 곱셈과 덧셈만으로는 못 만드는 복잡한 규칙을 배울 수 있어요.

그림에서 실선이면 더하고(+1), 점선이면 빼요(−1). 실제 모델은 가운데 칸이 보통 몇 배 더 넓어요.

<div class="post-figure llm"><div class="btns top" id="llm-fb"></div><div id="llm-ff"></div></div>

<div class="post-figure llm hand"><p class="title">직접 계산: “진짜” 벡터 다듬기</p><div id="llm-h4"></div></div>

---

>## 이 과정을 층층이 반복해요

어텐션과 피드포워드를 합친 것이 **한 층**이에요. 한 층에서 나온 벡터가 다음 층의 입력이 돼요. 모양은 같지만 층마다 행렬 속 숫자는 달라요.

한 층 안에서도 어텐션을 여러 개 동시에 돌려요. 하나하나를 **머리**(head)라고 해요. 그림의 네모 한 칸이 머리 하나예요.

실제 크기는 [GPT-3 논문](https://arxiv.org/abs/2005.14165)의 표 2.1과 GPT-2의 가장 작은 공개 모델에서 가져왔어요.

<div class="post-figure llm"><div class="size" id="llm-sz"></div></div>

---

>## 마지막 벡터를 모든 단어와 비교해 확률을 내요

마지막 단어 “진짜”의 벡터에는 이제 앞 문맥이 담겨 있어요. 이것을 단어장의 모든 후보와 **비교**해 점수를 내고, 다시 소프트맥스로 확률을 만들어요.

**온도**는 확률을 얼마나 고르게 펼지 정해요. 낮추면 1등만 거의 뽑히고, 높이면 엉뚱한 단어도 자주 나와요.

<div class="post-figure llm"><div id="llm-ps"></div><div id="llm-pb"></div><label for="llm-temp" style="display:block;margin-top:18px">온도 <b id="llm-tv">1.0</b></label><input type="range" id="llm-temp" min="0.2" max="3" step="0.1" value="1"></div>

<div class="post-figure llm hand"><p class="title">직접 계산: 벡터에서 “맛있다 70%”까지</p><div id="llm-h5"></div></div>

---

>## 하나 뽑고, 붙이고, 처음부터 다시 해요

확률대로 단어 하나를 뽑아 문장 끝에 붙여요. 그리고 길어진 문장으로 지금까지의 계산을 다시 해요.

**“끝” 토큰**이 뽑히면 멈춰요. ChatGPT나 Claude의 긴 답도 이렇게 한 조각씩 나와요.

여러 번 해 보면 가끔 “비싸다”나 “시끄럽다”가 나와요. 같은 질문에 답이 매번 조금씩 다른 이유예요.

<div class="post-figure llm"><div class="sent" id="llm-gs" aria-live="polite"></div><div id="llm-gb"></div><div class="btns"><button type="button" class="go" id="llm-gn">다음 단어 뽑기</button><button type="button" id="llm-gr">다시 시작</button></div></div>

---

>## 행렬 속 숫자는 시험을 틀리면서 배워요

지금까지의 숫자는 미리 골라 둔 거예요. 진짜 LLM은 무작위 숫자에서 시작해 이 네 단계를 반복해요.

1. 문장의 다음 단어를 맞혀 봐요.
2. 정답에 준 확률이 낮을수록 큰 벌점을 받아요. 이 벌점이 [크로스 엔트로피](/deep_learning/Cross-Entropy)예요.
3. 숫자마다 어느 쪽으로 바꿔야 벌점이 주는지 구해요.
4. 모든 숫자를 그쪽으로 아주 조금 옮겨요.

이 그림은 녹화가 아니라 **이 화면에서 진짜로 학습하는** 작은 모델이에요. 문장 6개만 보고 배워요. 음악 옆에 있던 “커피가”가 “녹차가” 옆으로 걸어가는 것을 보세요.

지도에 그리려고 이 모델만 벡터를 2칸으로 했어요. 3번을 한 번에 빠르게 구하는 방법이 역전파예요. 여기서는 숫자가 적어서 하나씩 살짝 바꿔 보며 구해요.

<div class="post-figure llm"><div class="btns top"><button type="button" class="go" id="llm-t300">300번 학습하기</button><button type="button" id="llm-t1">1번</button><button type="button" id="llm-t0">처음으로</button></div><div class="duo"><div><span class="lab">단어들의 자리 (임베딩)</span><svg id="llm-tm" viewBox="0 0 300 300" role="img" aria-label="학습에 따라 움직이는 단어 벡터의 지도"></svg></div><div><span class="lab" id="llm-tl"></span><svg id="llm-tc" viewBox="0 0 300 150" role="img" aria-label="학습 횟수에 따른 벌점 그래프"></svg><span class="lab" style="margin-top:12px">“커피가 진짜 ___”의 예측</span><div id="llm-tp"></div></div></div><p class="note">배우는 문장: 커피가/녹차가 (진짜) 맛있다, 음악이 (진짜) 시끄럽다. “커피가” 뒤에는 “진짜”도 “맛있다”도 정답이라 벌점이 0까지는 안 내려가요.</p></div>

<div class="post-figure llm hand"><p class="title">직접 계산: 마지막 한 번의 학습에서 “커피가”가 움직인 거리</p><div id="llm-h6"></div></div>

---

>## 다음 단어 기계를 대화 상대로 길들여요

엄청난 양의 글로 다음 단어 맞히기만 배운 모델은 글을 **이어 쓸** 뿐, 질문에 답해야 한다는 건 잘 몰라요. 그래서 학습을 더 해요.

세 단계 모두 바꾸는 것은 똑같아요. 행렬 속 숫자예요. 대화할 때는 이 숫자가 고정돼 있어서, 대화한 내용이 바로 가중치에 새겨지지는 않아요.

<div class="post-figure llm"><span class="lab">“커피 추천해줘”를 넣으면 (답은 이해를 돕는 예시)</span><div class="stage"><div><b>사전학습</b><p>많은 글로 다음 단어를 맞혀요.</p><q>“커피 추천해줘”라는 글이 게시판에 올라왔다. 댓글은…</q></div><div><b>지시 따르기 학습</b><p>사람이 만든 질문과 좋은 답을 보고 배워요.</p><q>고소한 맛이 좋으면 브라질, 상큼한 맛이 좋으면 에티오피아 원두를 추천해요.</q></div><div><b>선호 학습</b><p>여러 답 중 사람이 더 좋다고 고른 쪽이 잘 나오도록 고쳐요.</p><q>고소한 맛과 상큼한 맛 중 어느 쪽이 좋으세요? 고소한 쪽이면 브라질 원두부터 드셔 보세요.</q></div></div></div>

---

>## 이 글에서 줄인 것

계산 순서는 GPT 계열과 같지만, 손으로 따라갈 수 있게 크기를 줄였어요. 아래는 뺀 것들이에요.

- 층마다 숫자 크기를 고르게 맞추는 층 정규화
- 여러 머리의 결과를 합치는 행렬
- 칸마다 사람이 읽을 수 있는 뜻이 있지는 않다는 점. 뜻은 여러 칸에 흩어져 있어요.



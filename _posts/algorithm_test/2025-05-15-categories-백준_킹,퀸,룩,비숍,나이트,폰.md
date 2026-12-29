---
title: "백준 3003번 킹, 퀸, 룩, 비숍, 나이트, 폰 자바(Java) 풀이"
keyword: "킹, 퀸, 룩, 비숍, 나이트, 폰(백준 3003번)"
excerpt: "체스 세트를 맞추려면 피스를 몇 개 더하거나 빼야 하는지 구하는 자바 풀이입니다."

categories:
  - Algorithm
tags:
  - [백준, java, 사칙연산]

permalink: /Algorithm/3003

toc: true
toc_sticky: true

date: 2025-05-15
last_modified_at: 2025-05-15
---

## 문제

동혁이는 오래된 창고를 뒤지다가 낡은 체스판과 피스를 발견했다.

체스판의 먼지를 털어내고 걸레로 닦으니 그럭저럭 쓸만한 체스판이 되었다. 하지만, 검정색 피스는 모두 있었으나, 흰색 피스는 개수가 올바르지 않았다.

체스는 총 16개의 피스를 사용하며, 킹 1개, 퀸 1개, 룩 2개, 비숍 2개, 나이트 2개, 폰 8개로 구성되어 있다.

동혁이가 발견한 흰색 피스의 개수가 주어졌을 때, 몇 개를 더하거나 빼야 올바른 세트가 되는지 구하는 프로그램을 작성하시오.

### 입력
첫째 줄에 동혁이가 찾은 흰색 킹, 퀸, 룩, 비숍, 나이트, 폰의 개수가 주어진다. 이 값은 0보다 크거나 같고 10보다 작거나 같은 정수이다.

### 출력
첫째 줄에 입력에서 주어진 순서대로 몇 개의 피스를 더하거나 빼야 되는지를 출력한다. 만약 수가 양수라면 동혁이는 그 개수 만큼 피스를 더해야 하는 것이고, 음수라면 제거해야 하는 것이다.

예제 입력 1 
0 1 2 2 2 7
예제 출력 1 
1 0 0 0 0 1
예제 입력 2 
2 1 2 1 2 1
예제 출력 2 
-1 0 0 1 0 7

---

```java
import java.io.*;
import java.util.StringTokenizer;

public class B3003 {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        BufferedWriter bw = new BufferedWriter(new OutputStreamWriter(System.out));

        StringTokenizer st = new StringTokenizer(br.readLine());
        int[] N = new int[6];
        int[] M = new int[] {1, 1, 2, 2, 2, 8};

        for (int i = 0; i < 6; i++) {
            N[i] = Integer.parseInt(st.nextToken());
            bw.write(M[i] - N[i] + " ");
        }
        bw.flush();
        bw.close();
    }
}
```
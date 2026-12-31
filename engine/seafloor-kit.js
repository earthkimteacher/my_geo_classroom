/* ═══ seafloor-kit.js — 바닷물을 빼면 바다 밑의 해령과 해구가 드러나는 지구(지구본 ↔ 펼친 지도)를 그래픽 카드(WebGL2)로 그리는 도구 ═══
   라이브러리 없음. 전역 SEAFLOOR 하나. earth-kit.js의 그림판(EARTH) 안에서 그리므로 그 뒤에 불러옴(그림판을 더 만들지 않음, 땅의 색도 같음).

   ■ 가장 짧은 예
     <div class="scene" id="s09-gl"><img src="img/…/s09_고정.jpg" alt=""></div>     ← 못 그릴 때(인쇄 · 미리보기 · ?nogl=1) 보일 고정 그림
     Deck.scene('s09',{steps:3,enter(c){const G=c.G=SEAFLOOR.attach(c.$('#s09-gl'));if(!G)return;            // null이면 고정 그림이 그대로 보임
       c.v={la:0,lo:-110,lon:-110,d:3.4,el:80,drain:0};                                                      // 카메라와 바다 밑의 값을 한 묶음으로
       c.loop(t=>{const v=c.v,C=SEAFLOOR.cam(v,v);G.draw(C,[{k:'stars'},SEAFLOOR.floor(v),SEAFLOOR.lines(v,{w:4})],t);});},
       go(c,k){const a=c.v,b=Object.assign({},a,{drain:1});c.tween(2400,u=>{c.v=SEAFLOOR.mixv(a,b,u);},{ease:'inOut'});}});
     미리 구워 두기: SEAFLOOR.warm() (약 0.3초, EARTH.warm()도 함께 됨)

   ■ 값(v) — 카메라
       la, lo  보는 곳의 위도 · 경도      d  거리(지구 반지름 = 1. 지구본 전체 4.4, 한 지역 0.6~1.2)      fov 30
       el  내려다보는 각(90 = 바로 위, 40 = 비스듬히)      az  바라보는 방위(0 = 북쪽을 보고 섬, 90 = 동쪽)      roll      cx, cy  보는 곳이 놓일 화면 자리(px)
   ■ 값(v) — 바다 밑
       drain  0 물이 가득 ~ 1 다 빠짐. 0.35면 해령의 봉우리가 드러나고, 0.6이면 넓은 바닥이 드러나고 해구에만 물이 남음      level  해수면을 km로 직접(-4 …)
       flat   0 지구본 ~ 1 펼친 지도(밀러 도법). lon = 지구본이면 아무 값(보통 lo와 같게), 지도이면 지도의 가운데 경도(교과서 지도는 약 200)
       ex     높낮이를 몇 배로(22가 보통, 가까이 34)     sun [오른쪽, 위, 앞]에서 오는 빛(기본 왼쪽 위)     light 밝기 1     air 대기의 빛 1     shade 그림자 0.75
       plain  0 실제 모습 ~ 1 시험지 지도처럼 옅은 두 색     spot {la, lo, r:반지름°, dim:.5}  그곳만 밝게     al 전체 진하기
   ■ 그리기  G.draw(C, [ … , SEAFLOOR.floor(v), SEAFLOOR.lines(v,{…}), … ], t) — EARTH의 {k:'stars'} · {k:'fn'} 등과 함께 쓸 수 있음
       lines: w 굵기 px, col, a, halo 테두리 색, hw, ty:{r 발산형, s 섭입, c 충돌, t 어긋남} 종류의 색, tm 종류의 색으로 바뀐 정도 0~1
   ■ 자리  SEAFLOOR.at(C, v, 위도, 경도, 띄울 높이) → [화면 x, y, 보임 0~1]      SEAFLOOR.height(위도, 경도) → km(바다 밑은 −)
       SEAFLOOR.lay(C, v, 위도, 경도, 방위°, 점들) → 바닥에 누운 도형의 화면 점들. 점들 = SEAFLOOR.arrowPts(길이°, 굵기°, 시작°)이면 화살표 → SVG polygon에 넣음
       SEAFLOOR.mixv(a, b, u, hop) → 두 값 묶음 사이(경도는 가까운 쪽으로, hop .3 = 날아가는 동안 물러났다가 다가감)
   ■ 확인  SEAFLOOR.stat = {bake 굽는 ms, err} · 그리는 시간은 EARTH.stat.gpu

   ■ 모식인 것(각주에 밝힐 것): '바다 밑의 높낮이는 판의 경계에서 계산한 모식 · 높낮이를 크게 그림'
     · 판의 경계는 실제 자료(Bird 2003, PB2002). 해령에서의 거리와 바닥의 나이는 두 판의 회전축(Bird 2003)으로 계산하고, 멀수록(오래될수록) 깊게 함. 해령의 산맥은 실제보다 좁고 가파르게
     · 해구는 섭입하는 경계를 따라 좁고 깊게(깊이는 알려진 값, 너비는 약 1.5배), 위에 있는 판 쪽에 좁은 호상열도(그 뒤는 다시 깊은 바다). 섬과 바다 밑의 산은 자리 · 개수가 모식
     · 호수(카스피해 · 빅토리아호 · 오대호 등)는 바닷물을 빼도 그대로 둠
     · 지구본의 가장자리에서는 과장한 높낮이를 눌러 그림(톱니처럼 튀지 않게). 동아프리카 열곡의 골짜기는 실제보다 넓게
     · 대륙붕, 동아프리카 열곡대, 산맥의 자리와 높이는 어림. 해안선과 땅의 색은 earth-kit.js
   ═══════════════════════════════════════════════════════════════════════════════════════════ */
const SEAFLOOR=(()=>{
'use strict';
const D2=Math.PI/180,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t,dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],crs=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nrm=v=>{const l=Math.hypot(v[0],v[1],v[2])||1;return [v[0]/l,v[1]/l,v[2]/l];};
const ll=(la,lo)=>[Math.cos(la*D2)*Math.sin(lo*D2),Math.sin(la*D2),Math.cos(la*D2)*Math.cos(lo*D2)];
const stat={bake:0,err:''};
/* ── 판의 경계(Bird 2003 PB2002, ODC-By): 꼬리표|경도,위도(×10) 다음 점과의 차이 … ; 다음 길 / 다음 꼬리표
   r:두 판:뻗는 거리° 발산형(해령의 계단은 두 판의 회전축으로 해령 구간과 어긋나는 구간을 저절로 나눔) · s:위에 있는 판 쪽(L 왼쪽 R 오른쪽):해구 깊이 km:1 호상열도 · c 충돌 · t 어긋남 · x 나누지 않음 ── */
const PB='r:AF-AN:60|-4,-549 8,4 6,-3 20,11 14,-7 4,2 7,-3 11,7 12,-6;78,-544 22,16 10,-5 19,13 9,-5 7,5 6,-3 7,5 27,-9 2,1 62,-7;321,-470 -14,-20 -10,-9 -16,-30 -14,5 -7,-12 -11,3;321,-470 11,-3 6,13 7,-2 7,13 23,0 6,3;381,-446 2,5 8,-1 4,9 21,-3 2,9 7,0 4,18 11,0 0,2 7,0 0,3 6,0 0,3 8,0 1,12 18,2 0,2 6,5 4,0 0,2 9,0 1,2 8,0 0,1 15,1 0,12 12,1 0,6 7,2 1,8 10,-1 0,3 4,1 0,5 14,1 1,18 13,1 0,6 7,1 0,4 16,1 0,16 14,1 -1,3 6,0 0,3 9,2 0,2 17,0 0,3 11,0 0,2 7,0 1,4 2,0 0,3 6,0 0,3 6,0 0,2 6,1 -1,2 9,1/t|582,127 -6,4 2,4 -8,4 -2,4 -5,3;-298,394 5,-1 4,1 6,-5 5,1 6,-2 4,-5 1,1 8,-6 10,-2 6,-8 7,-2 39,4 21,5 22,-3 3,-2 14,4 21,-15 16,8 39,-19 3,-8 4,0 13,2 4,14 8,4 3,1 11,-3 8,0 42,11 33,4;1598,-600 14,-15;1670,-450 18,10;1688,-440 27,13 40,6;-1763,-146 15,3 10,-2;-1738,-145 4,-1;-616,190 -18,7 -29,1 -26,-2 -34,7 -41,-5 -54,-9 2,-11 -26,-5 -35,-10 -12,-7 -19,-22 -1,-8;-639,105 57,-3;-1458,593 15,6 19,6 23,-1 7,-3 23,-17 12,-18 28,-31 23,-19;-1247,403 3,0 11,-18 9,-10 31,-25 26,-10 9,-6;-765,-521 2,-8 6,-10 27,-18 26,-9 58,-14;-646,-580 49,-15 28,-11;-569,-606 26,-4 0,-5;-543,-615 12,5 20,4 2,5 39,1 28,-2;364,360 -1,-15 -6,-8 -7,-37;964,151 1,23 -5,26 -1,30 4,21 10,21 2,5 -2,4;-1086,219 4,8;-1086,219 7,-2 10,1;1193,166 56,-19;921,137 13,17 8,4 9,0 8,-3 5,-4;1632,-501 -15,-11 -25,-24 -15,-34 -1,-8 3,-5 19,-17;1724,-232 12,4 4,3;1762,-166 -2,-12 3,0 0,-2 -5,-14 -2,-4 0,-4;1756,-202 5,-10 -21,-13;1762,-166 12,1 0,3 11,1 1,2;-1800,-156 3,1;1786,-159 14,3;-1797,-155 3,0;-1763,-146 -14,0 -10,6 -7,-15;-1108,-351 15,6;-295,-550 -42,5 6,-10 -15,-2 -15,1 -7,4 -48,10 -36,13 -40,2 -30,-2 -43,-7 -40,-1 -54,-6 -31,-1 -31,7 -44,16;-277,-606 16,2;-442,-602 21,-3 9,-5 14,4 7,-4 27,-4 40,10;-324,-604 47,-2;602,182 8,16 11,16 0,7 29,23;602,182 -3,-26 -5,-7 -4,2 -4,-5 -4,3 -2,-3 -17,0;-786,73 -16,-2;-802,71 -5,3 -10,-3;-817,71 -4,-1 -2,3 -6,1;-786,73 -1,-3 7,-10;-707,133 11,-9 16,-19;-680,105 11,2 30,-2/r:AF-AU:60|683,-68 -5,-5 3,-3 -5,-4 4,-5 -9,-8 3,-3 -9,-8 3,-4 -6,-4 2,-4 -7,-4 7,-8 -6,-5 4,-5 -3,-2 15,-19 -4,-2 4,-6 -24,-14 14,-20 4,2 2,-3 3,1 6,-4 3,2 4,-4 -3,-2 9,-12 -4,-3 10,-13 -4,-3 5,-7 -3,-3 5,-5 -1,-2/c|68,373 15,2 6,7 15,5;650,244 -24,-1 -6,-2 -42,3 -5,4 -4,25 -5,1 -17,-7 -8,0 -26,18 -3,6 1,5 -16,12 -10,14 -7,1 -12,6 -7,5 -9,12;725,347 18,-15 8,-3 6,-7 0,-6 13,-9 6,-1 16,-12 18,-6 4,-4 23,-8 26,-5 2,-4 3,0 4,3 11,-1 10,1 5,-2 38,3 19,11 18,-1;364,360 1,7 3,7 42,17;410,391 2,-5 16,-6 12,-9 4,-5 6,-20/x|104,387 4,3 6,1 10,-3 3,-2 18,2;145,388 7,-5 4,0 -2,-10;154,373 18,2 8,10 0,7;180,392 20,-13;650,244 21,11 2,5 0,38 5,3 5,-2 4,-7 4,-1 8,2 4,17 -4,9 26,28;1257,781 15,-9 18,-23 12,-9 38,-21 28,-19 17,-10 9,-11 18,-9 25,-7 12,-10;-616,190 17,5 24,-4 26,-18 44,-14 13,1 15,0 9,-5;200,379 3,-1;1449,653 21,-34 -48,-20 -7,-37 9,-22;1424,540 4,-6 -4,-25 5,-22 -35,-25 -8,-19 2,-15 0,-8 -3,-5 0,-4 3,-3 -1,-7 -9,-7 0,-4 1,-27 8,-13;1216,247 -3,3;1213,250 -8,-10 -1,-8 1,-16;1269,23 12,0 1,-3 10,-9;1269,23 -5,-6;1260,-3 4,20;1327,-67 10,4 3,7 -6,3 5,5;1277,-18 -17,15;1277,-18 7,-5;1284,-23 17,-2 10,-4 8,-5 8,-10;1327,-44 12,-4;1388,-12 -1,4 -13,2 -17,6 -8,4 -16,-5 -8,1;1325,0 -14,3 -19,8;1345,70 -11,-10 -6,-19 0,-12 -3,-29;1388,-12 20,-7 14,-8;1422,-27 13,-5 2,-3;1437,-35 7,-5 6,-12 5,-6 20,-13 11,-3;-1021,26 0,-7 -2,-1 1,-7;-1015,22 0,4 -6,0;-1021,26 -1,6;-1015,22 18,1;297,354 25,-9 15,-2 27,17;-786,73 15,9 4,5;-767,87 0,11 2,5 9,11 11,6 9,11 3,2 15,2 6,0 5,-2/r:AF-IN:60|582,127 -12,-28 3,-2 2,2 6,-4 2,-2 -2,-2 3,-2 -1,-3 19,-16 -2,-2 17,-13 -2,-2 15,-12 -1,-2 18,-6 5,-4 3,4 9,-5 -4,-7 7,-5 -2,-3 4,-2 -2,-4 5,-4 -4,-3 4,-3 -2,-3 7,-4 -3,-4 5,-5 -1,-2 4,-4 -3,-4 8,-9 -4,-3 5,-4 -6,-5 4,-5 -8,-8 5,-5/r:NA-AF:60|-468,155 4,29 6,22 2,0 7,30 -16,3 7,14 3,-1 4,9 2,0 4,12 18,28 6,-1 7,12 2,0 6,6 10,13 2,7 16,-3 8,11 4,1 2,6 17,-3 6,11 3,1 2,5 3,0 1,2 8,2 1,3 8,-1 1,4 3,0 13,17/r:SA-AF:60|-468,155 17,-2 1,-26 7,-1 0,-5 4,0 0,-12 28,-1 0,-8 2,0 2,-12 6,0 0,-6 19,-1 0,-4 13,0 0,-3 8,0 1,-4 6,-1 0,-3 18,0 1,-10 5,0 1,-16 19,1 3,-25 7,0 1,-8 34,4 2,-7 13,1 4,-17 81,14 2,-9 3,1 2,-6 2,0 2,-4 22,6 5,-12 5,2 4,-10 -2,-1 2,-10 -3,-1 0,-5 1,-4 4,1 1,-5 3,0 2,-5 -3,-1 1,-8 -24,-6 6,-18 -2,-1 0,-5 -1,0 3,-16 -20,-5 2,-8 2,1 1,-16 9,2 4,-17 -2,0 2,-5 -11,-2 2,-16 11,2 2,-10 3,1 2,-12 4,1 0,-5 -1,0 2,-9 -2,0 2,-10 -11,-2 0,-2 -9,-2 5,-20 -5,-1 1,-7 -3,-1 7,-26 6,1 2,-7;-125,-289 -15,-4 6,-19 -1,0 3,-9 -13,-3 1,-11 -3,-1 2,-4 -8,-2 2,-10 -26,-5 6,-8 -3,-1 2,-8 -3,-1 1,-5 3,-4 7,-2 4,-3 1,-8 -5,-1 -1,-5 -4,-1 2,-11 4,-3 1,-5 -2,-6;-164,-429 8,-26 7,1 2,-5 9,1 5,-18 28,5 8,-21 16,2 5,-11 2,1 2,-6 20,4 10,-18 2,0 16,-23 10,2 10,-8/r:AU-AN:60|700,-257 4,-4 3,2 10,-5 12,-12 2,2 3,-3 1,1 9,-7 -2,-2 14,-13 -2,-4 13,-13 -3,-2 17,-15 -7,-6 14,-14 -6,-5 10,-8 -12,-10 7,-5 -5,-4 3,-3 -4,-3 3,-3 -4,-2 4,-4 -6,-4 22,-16 9,8 25,-18 25,21 22,-12 4,3 65,-29 -1,-2 18,-7 -9,-10 32,-12 6,-3 6,7 64,-18 1,3 27,-7;1094,-495 17,-3 6,-3 23,-3 4,5 16,0 6,6 16,-6 21,-1 5,11 8,-1 -2,-6 8,-2 11,2 9,8 8,-4 3,-4 6,-1 5,11 9,-2 -2,-12 35,-5 7,-1 2,4 35,-2 2,2 44,-1 2,-15 5,0 4,-21 15,-3 16,0 5,-6 26,1;1469,-547 10,-29 9,2 12,-22 7,1 6,-9 23,5 29,-30 47,14/r:NZ-AN:60|-760,-457 -17,-1 -5,14 -37,-6 -6,21 -9,-1 -4,19 -35,-4 -1,2 -27,-1 0,3 -13,0 -3,22 -13,-1 -1,6 -9,-1 -1,15 -33,1 0,6 -114,12 -5,6/r:PA-AN:60|-1800,-657 12,-5 31,10 13,-6 31,14 13,-5 34,24 27,-10 18,11 17,-5 5,3 12,-4 3,2 17,-5 24,15 1,0 29,23 9,-2 27,21 5,0 23,18 46,-13 11,14 -4,1 17,20 13,-3 4,5 76,-19 14,-3 4,5 49,-9 12,16 21,-4 9,17 -13,2 26,35 25,-4 15,39 -3,1 5,14 9,22 3,0 6,32 -9,0 8,26 -2,0 1,6 -3,0 1,7;1612,-615 8,-3 12,-9 19,6 18,-11 23,8 44,-23 20,7 44,-17/r:SA-AN:12|-4,-549 -12,-2 0,-6 -31,-1 0,-8 -14,-1 0,-5 -9,-1 0,-6 -90,-5 -4,-7 -17,-1 0,-3 -3,0 -2,-7 -8,-1 -2,-5 -45,1 -20,3/s:R:6.4:0|-765,-521 -5,29 4,13 6,8 0,14/s:L:7.2:0|1046,-82 22,-15 23,-6 65,-9 53,-3/s:L:3.4:0|1209,-115 23,5 37,16 30,5 15,6;1314,-83 13,16/s:L:10:1|-1800,-372 14,22 8,18 2,10 14,27 8,26 0,12 4,20/s:L:3.9:0|1755,-421 21,6 4,3 8,11 12,29/s:L:10.8:1|-1750,-237 18,35 8,29 0,17 -2,4 -8,6/s:L:9:1|1486,-74 21,7 20,11 12,-7;1539,-63 10,-10;1549,-73 6,-2;1555,-75 8,-7/s:L:8.2:1|1563,-82 4,-4 24,-11 21,-15 9,-2 23,3 7,-2 5,-6 6,-19;-261,-604 10,4 11,11 2,7 -4,10 -22,18 -12,3 -19,1/s:L:7.8:1|1662,-138 1,-21 9,-14 5,-19 10,-18 6,-9 8,-7 12,-5 11,-1;-1800,505 29,0 55,7 92,22 63,11 39,16 21,5 18,7 25,20;1641,552 89,-35 47,-10 23,-2/s:L:6.8:0|-909,126 6,-1 20,-8 17,-15/s:L:7.4:1|-582,102 4,4 4,11 -5,32 -8,5 -4,15 -18,20 -7,1;1285,255 13,12 8,14 7,4 5,9 10,14;1216,247 2,-4 7,-7 5,-1 25,-1;1255,234 9,4 21,17/s:R:6.6:0|-909,126 -49,27 -14,1 -18,5 -42,17 -20,12/r:CO-PA:60|-1056,179 2,-1 1,-27 6,2 9,-34 2,-18 -7,-1 0,-15 13,-1 3,-12 5,-40/r:CO-NZ:11|-997,23 21,-2 0,-2 14,0 1,3 9,0 0,3 16,-1 15,-2 0,-2 6,0 -1,-2 9,-1 0,-6 53,-3 1,8 7,0 1,15 17,0 -1,43/r:NA-EU:9|-157,695 10,9 3,0 5,4 16,-2 9,5 -10,2 10,5 40,-7 17,4 10,-2 10,1 111,19 13,2 5,5 -1,4 -5,5 -10,8 -1,6 4,14 -1,5 -44,8 10,5 -67,9 6,2 -17,2 10,3 -22,3 7,2 -11,3 13,4 -35,6 112,17 153,11 99,1 183,8 140,2 83,-3 -16,-2 102,-5 210,-9 103,-8 31,-4 30,-7 20,-7 13,-2 43,-23 18,-8 5,-9/r:NA-EU:40|-298,394 2,11 3,1 0,4 1,9 0,4 -2,0 1,8 5,7 3,0 11,30 -4,18 -2,0 -10,16 -9,6 -1,12 -13,1 0,3 -6,1 -32,2 -1,8 -3,0 4,8 -4,0 3,10 3,5 3,0 4,9 6,2 1,4 3,0 7,7 9,4 6,6 2,-1 14,12/s:R:8.8:0|1445,408 -7,-31 -5,-11 -12,-14 -2,-10/r:JF-PA:5|-1247,403 -29,2 -1,1 1,10 4,1 6,13 -39,16 6,13 -2,0 0,3 3,2 2,0 7,13 -3,1 3,5 -2,2 2,4 -16,6 3,7 -9,10 3,4/s:R:3.3:0|-1247,403 -6,14 1,8 -3,9 1,17 -7,23 -6,9 -11,8 -2,7 -28,18/s:L:9.6:1|1445,408 22,16 68,35 46,37 11,6 14,13 3,7 7,5 9,3 8,13 8,9/r:PA-NA:1.6|-1158,334 2,-5 4,-4 -1,-1 12,-10 -3,-3 6,-8 -2,-2 2,-3 -2,-2 9,-9 17,-12 -2,-3 2,-1 -1,-2 17,-13 -2,-3 9,-6 -2,-3 9,-8 -3,-4 7,-2 -2,-3/r:NZ-PA:60|-1023,0 -2,-13 2,-3 -1,-3 -2,0 -2,-10 2,0 0,-5 -1,-7 -18,3 -2,-4 -7,1 -1,-5 -8,1 -7,-19 -4,0 -9,-27 -15,2 -1,-8 -2,0 -2,-11 -1,0 -1,-6 -4,-6 -1,-14 -3,-1 -11,1 -9,-41 1,0 -3,-13 1,0 -4,-15 -3,-3 -3,-15;-1144,-221 -2,-9 -10,-5 2,-5 -8,-5 1,-3 -4,-4 14,-14 21,-2;-1120,-315 -2,-8 -2,-2 -2,-18 4,-4 14,-4;-1130,-268 -1,-8 1,-2 0,-12 12,-3 -2,-22;-1022,11 -1,-11/s:R:7.9:0|-760,-457 8,48 1,13 4,15 3,14 7,18 8,11 3,43 6,17 5,27 2,31;-713,-220 -1,18 -3,9 -10,10 -32,26;-759,-157 -22,23 -15,21 -18,33 -6,20 0,7 1,16 3,5/s:R:4.6:0|-816,-32 0,14 4,15 9,18 16,19 8,21 -1,5;923,69 -4,8 -4,19 2,27 4,14/s:L:4.9:0|1328,308 12,11 30,12 11,6 3,4 3,9/s:L:6:0|1387,350 32,-8/s:L:8.4:1|1345,70 17,0 13,9 9,15/s:L:10.9:1|1384,94 4,17 7,-2 13,0 23,7;1431,116 4,-1 18,8 15,11 9,23 2,16 -1,13 -10,27 -7,9 -21,16 -5,6/s:L:9.8:1|1435,244 -4,5 1,26 -10,32 -3,35/s:L:7:0|923,69 4,-19 5,-13 6,-7 12,-9;950,21 12,-8;962,13 21,-33 30,-40 12,-12 21,-10/r:CO-PA:3|-1086,219 -3,-4 1,-2 -7,-13 13,-9 20,-6 -1,-6 7,0/s:L:5.6:0|-1069,218 5,-7 1,-12 11,-11/s:L:5.2:0|1205,216 -2,-10 2,-3 -1,-4 -11,-17 0,-16/s:R:10:0|1249,147 8,-19 4,-5 1,-12 10,-30 0,-17 3,-9 7,-7 10,-21 0,-16/r:NA-EU:14|-157,695 -8,-7 -7,1 -6,-5 -13,-13 16,-4 -2,-3 12,-2 -9,-15 -18,-8 -21,2 -20,-4 -26,-13 -35,-23/s:L:6.4:0|1670,-450 -20,-16 -8,-20 -10,-15/r:AF-AR:2.6|563,146 -18,3 0,-3 -4,2 -2,-4 -18,3 -8,-16 -6,3 -5,-3 -5,2 -4,-5 -4,1 -2,-2 -7,0 -5,-3 -3,1 -8,-4 -28,-1 -16,-4/r:AF-AR:1.8|393,190 -12,14 -6,21 -9,11 -7,19 -16,24 7,21;393,190 10,-17 -1,-10 -5,-5 1,-7 8,-14 -5,-5 11,-14 4,4 4,-6/s:L:5:0|203,378 16,-19 27,-16 19,-1 7,1 16,10 9,1/s:R:6.8:0|-829,74 -3,4 -27,16 -7,8';
/* 태평양판을 기준으로 한 회전축 [위도, 경도, °/백만 년] (Bird 2003) */
const EU={AF:[59.160,-73.174,.9270],AN:[64.315,-83.984,.8695],AR:[59.658,-33.193,1.1616],AU:[60.080,1.742,1.0744],CO:[36.823,-108.629,1.9975],EU:[61.066,-85.819,.8591],IN:[60.494,-30.403,1.1034],JF:[35,26,.5068],NA:[48.709,-78.167,.7486],NZ:[55.578,-90.096,1.3599],SA:[54.999,-85.752,.6365],PA:[0,0,0]};
/* 동아프리카 열곡대 [경도, 위도]와 골의 깊이(km) — 자리는 어림 */
/* 열곡 바닥의 긴 호수(앨버트호 · 에드워드호 · 키부호) — earth-kit에 없는 것 */
const RIFT=[[[42,11.6],[40.3,9.6],[38.7,7.6],[37.3,5.4],[36.2,3.6],[36,1.4],[36.2,-1],[35.8,-3.6]],[[31.6,3.6],[30.6,1.5],[29.7,-.5],[29,-2.5],[29.3,-4.6],[30.1,-7],[31.4,-8.8],[34,-10.4],[34.6,-13],[35,-16],[34.4,-19.6]]];
/* 넓은 대륙붕 [위도, 경도, 위도 폭, 경도 폭] */
const SHL=[[36.5,123,4.5,3],[29.5,123.5,4,2.6],[4,107,8,6.5],[-10,136,5,9],[27,51.5,3.5,3.5],[56,4,5,5],[24.5,-79,2.6,2],[74,140,4,34],[74,48,5,20],[-46,-64,9,4],[60,-172,6,9],[46,-52,4,5],[59,-85,5,8],[27,-83.7,3.4,1.8],[29,-92,1.4,5],[21.6,-89,2.2,2.8],[50,-8,4,4],[59,20,4,5],[-19,149,6,2.4],[53,148,5,5]];
const H0=`#version 300 es
precision highp float;precision highp int;precision highp sampler3D;precision highp sampler2D;
const float PI=3.14159265,TAU=6.2831853,D2=.017453293;
`,DIR=`vec3 dir(vec2 v){float lo=(v.x-.5)*TAU,la=(.5-v.y)*PI;return vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo));}
`,VQ=H0+`void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);gl_Position=vec4(p*2.-1.,0.,1.);}`;
/* ① 해령에서의 거리와 바닥의 나이: 해령 구간을 회전축 둘레로 돌려 만든 띠 */
const V_A=H0+`layout(location=0) in vec4 aP;layout(location=1) in float aT;out vec3 vA;void main(){vA=vec3(aP.z,aP.w,aT);gl_Position=vec4(aP.x*2.-1.,aP.y*2.-1.,clamp(abs(aP.w)/70.,0.,1.)*2.-1.,1.);}`;
const F_A=H0+`in vec3 vA;out vec4 o;void main(){o=vec4(vA.x,abs(vA.y),vA.z,1.);}`;
/* ② 해구 · 열곡 · 어긋나는 경계에서의 거리(위에 있는 판 쪽이 +) */
const V_T=H0+`layout(location=0) in vec4 aB;layout(location=1) in vec3 aa;layout(location=2) in vec3 ab;layout(location=3) in vec3 na;layout(location=4) in vec3 nb;layout(location=5) in vec4 aM;flat out vec3 A,B,Na,Nb;flat out vec4 M;void main(){vec2 p=vec2(gl_VertexID&1,(gl_VertexID>>1)&1);A=aa;B=ab;Na=na;Nb=nb;M=aM;gl_Position=vec4(mix(aB.xy,aB.zw,p)*2.-1.,0.,1.);}`;
const F_T=H0+DIR+`flat in vec3 A,B,Na,Nb;flat in vec4 M;uniform vec2 uS;out vec4 o;void main(){vec3 p=dir(gl_FragCoord.xy/uS),d=B-A;float L=max(dot(d,d),1e-9),t=dot(p-A,d)/L,u=clamp(t,0.,1.);vec3 q=normalize(A+d*u);float s=2.*asin(min(length(p-q)*.5,1.))/D2;if(s>M.w)discard;vec3 n=t<=0.?Na:t>=1.?Nb:cross(A,B);float sg=dot(p-q,n)<0.?-1.:1.;gl_FragDepth=s/20.;o=vec4(s*sg,M.x,M.y+u*sqrt(L)/D2,M.z);}`;
/* ③ 해령과 깊은 바다의 높이. a = 해령에서 이어진 바닥인가 */
const F_D=H0+DIR+`uniform sampler2D uA;uniform sampler3D uN;uniform vec2 uS;out vec4 o;void main(){vec2 v=gl_FragCoord.xy/uS;vec4 A=texelFetch(uA,ivec2(gl_FragCoord.xy),0);if(A.a<.5){o=vec4(0.);return;}vec3 p=dir(v);
/* 해령: 축을 따라 나란한 능선들이 솟은 산맥. 멀어질수록(오래될수록) 깊어짐. 느리게 갈라지는 곳은 더 거칠고 가운데가 패임 */
float ag=min(A.r,95.),d=A.g,hr=ag>.05?d*111./ag:30.,slow=smoothstep(34.,16.,hr),r2=texture(uN,p*10.3+.3).b,u0=mix(ag/20.,d/2.9,.74),b=-(1.95+3.65*(1.-exp(-pow(u0,.92))));
float fb=texture(uN,vec3(d*.62,A.b*.055,.37)).r-.5+.6*(texture(uN,vec3(d*1.5,A.b*.13,.71)).r-.5),wv=texture(uN,vec3(A.b*.11,.23,.61)).r-.5,w2=texture(uN,vec3(A.b*.37,d*.15,.17)).r-.5;
float rd=pow(max(0.,.5+.5*cos((d+wv*.5)*5.4+w2*5.)),1.5),cr=exp(-pow(d/mix(2.7,2.2,slow),1.6));b+=fb*(.34+.5*slow)*(1.-.6*smoothstep(8.,60.,ag));b+=cr*(1.05*(rd-.35)*(.85+w2*1.4)+(.75+.4*slow)*(r2-.35)*1.7);b-=slow*1.1*exp(-d*d/.022);
o=vec4(b,ag/95.,d,1.);}`;
const F_DB=H0+`uniform sampler2D uT;uniform vec2 uS;out vec4 o;void main(){vec2 v=gl_FragCoord.xy/uS,e=1./uS;vec4 s=vec4(0.),c=texture(uT,v);float w=0.,cx=min(3.,1./max(.2,cos((v.y-.5)*3.14159)));float ws=0.;for(int i=0;i<49;i++){vec2 j=vec2(i%7-3,i/7-3);vec4 q=texture(uT,v+j*e*vec2(1.3*cx,1.3));float k=exp(-dot(j,j)*.24);s+=q*k;w+=k*q.a;ws+=k;}o=w>ws*.16?vec4(s.rgb/w,1.):vec4(0.);}`;
/* ④ 높이(km): r 높이 · g 바닥의 나이 0~1 · b 새로 솟은 화산(섬) · a 땅 1, 대륙붕 ~.5 */
const F_H=H0+DIR+`uniform sampler2D uA,uT,uE;uniform sampler3D uN;uniform vec2 uS;uniform vec4 uSh[20];out vec4 o;
/* 호수(earth-kit과 같은 곳): 바닷물을 빼도 그대로 있음 */
const int NL=24,NR=21;const vec4 LK[NL]=vec4[NL](vec4(46.7,-91.5,47.6,-86.6),vec4(47.0,-86.5,46.6,-84.8),vec4(45.5,-86.2,42.0,-87.1),vec4(45.7,-83.0,43.4,-82.0),vec4(45.4,-81.0,44.9,-80.5),vec4(41.6,-83.0,42.7,-79.3),vec4(43.4,-79.3,43.7,-76.6),vec4(53.5,-98.5,50.8,-96.9),vec4(61.2,-116.0,62.3,-111.0),vec4(65.5,-122.5,66.4,-119.5),vec4(-0.2,32.8,-2.2,33.0),vec4(-3.6,29.3,-8.5,30.8),vec4(-9.8,34.2,-14.2,35.0),vec4(51.7,104.5,55.6,109.7),vec4(60.2,31.5,61.4,31.3),vec4(61.3,35.6,62.3,35.0),vec4(46.4,74.2,46.7,78.7),vec4(45.0,58.4,45.4,58.6),vec4(4.4,36.1,2.5,36.6),vec4(-15.5,-70.0,-16.2,-69.3),vec4(37.4,51.8,46.2,50.2),vec4(1.1,30.45,2.2,31.05),vec4(-.1,29.8,-0.7,29.6),vec4(-1.7,29.2,-2.5,29));const float LW[NL]=float[NL](0.95,0.83,0.95,0.95,0.77,0.69,0.71,0.75,0.75,0.95,1.35,0.65,0.63,0.69,0.95,0.69,0.59,0.67,0.57,0.65,2.15,0.17,0.14,0.16);
float lake(float la,float lo,int i0){float r=0.,c=cos(la*D2);for(int i=i0;i<NL;i++){vec2 a=LK[i].xy,b=LK[i].zw-a,q=vec2(la,lo)-a;b.y*=c;q.y*=c;float t=clamp(dot(q,b)/max(dot(b,b),1e-5),0.,1.);r=max(r,step(length(q-b*t),LW[i]));}return r;}
uvec3 pcg(uvec3 v){v=v*1664525u+1013904223u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;v^=v>>16u;v.x+=v.y*v.z;v.y+=v.z*v.x;v.z+=v.x*v.y;return v;}
float wr(float a){return abs(mod(a+540.,360.)-180.);}
float mounts(vec3 p,float f,float pr){vec3 q=p*f;ivec3 i=ivec3(floor(q));float r=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){ivec3 e=i+ivec3(x,y,z);vec3 h=vec3(pcg(uvec3(e+ivec3(711))))/4294967296.,g=vec3(pcg(uvec3(e+ivec3(277))))/4294967296.;if(g.x>pr)continue;vec3 c=normalize((vec3(e)+.15+.7*h)/f);float R=(.30+.26*g.y)/f,d=length(p-c)/R;r=max(r,(1.-smoothstep(0.,1.,d))*(.6+1.3*g.z*g.z)*(.5+g.y));}return r;}
void main(){vec2 v=gl_FragCoord.xy/uS,e=1./uS;vec3 p=dir(v);float la=(.5-v.y)*180.,lo=(v.x-.5)*360.,cx=1./max(.15,cos(la*D2));
vec4 E=vec4(0.),A=vec4(0.);float w=0.;for(int i=0;i<25;i++){vec2 j=vec2(i%5-2,i/5-2);float k=exp(-dot(j,j)*.30);E+=texture(uE,v+j*e*vec2(min(cx,3.),1.))*k;w+=k;}E/=w;
A=texelFetch(uA,ivec2(gl_FragCoord.xy),0);vec4 T=texelFetch(uT,ivec2(gl_FragCoord.xy),0);
float co=(E.a-.5)*6.,ld=smoothstep(-.03,.03,co),of=max(0.,-co);
float n1=texture(uN,p*1.7+.2).r-.5,n2=texture(uN,p*5.3+.7).r-.5,n3=texture(uN,p*7.1+.1).r-.5,n4=texture(uN,p*9.3).r-.5,rg=texture(uN,p*7.7+.4).b,r2=texture(uN,p*10.3+.3).b;
/* 깊은 바다: 해령에서 멀어질수록(오래될수록) 깊어짐 */
float ag=A.a>.5?A.g*95.:95.,d=A.a>.5?A.b:60.,b=A.a>.5?A.r:max(-5.55,-3.1-2.45*smoothstep(1.2,2.95,of));b+=n1*.42+n2*.30;
b+=n4*.10+n3*.12;
/* 바다 밑의 산 */
b+=mounts(p,15.,.15)*smoothstep(25.,60.,ag)*.75*smoothstep(.50,.62,texture(uN,p*1.25+.37).r);
/* 대륙붕과 대륙 사면 */
float k=T.a>.5?T.a:-1.,s=T.r;bool tr=T.a>.5&&T.a<2.5;float act=tr?exp(-s*s/14.):0.;
float isl=1.-smoothstep(3.,6.,length(vec2(lo+156.5,la-20.)));float wd=(.22+1.5*max(0.,n1+.28)*(1.+n2))*(1.-.8*act)*(1.-isl),sh=1.-smoothstep(wd,wd+.95*(1.-.4*isl),of+n2*.35);
for(int i=0;i<20;i++){vec4 a=uSh[i];float x=wr(lo-a.y)/a.w,y=(la-a.x)/a.z;sh=max(sh,(1.-smoothstep(.55,1.25,x*x+y*y+n2*1.1+n1*1.3))*(1.-act));}
float ri=(1.-smoothstep(wd+.4,2.9,of))*(1.-act);b=mix(b,max(b,-3.9),ri*.75);b=mix(b,-.10-.05*of-.05*n3,sh);
/* 해구와 호상열도 */
float vo=0.;
if(tr){float D=-T.g+n2*.7,x=abs(s);
 if(s<0.){b+=.28*exp(-pow((x-1.9)/.8,2.));b=mix(b,min(b,D),exp(-pow(x/.50,1.15)));}
 else{float tp=k>1.5?-4.5:-1.1,hf=D+(tp-D)*(1.-exp(-pow(x/.80,1.1)));hf+=(rg-.35)*.55*smoothstep(.3,1.,x);float bk=k>1.5?-5.2+n1*.8:max(b,-4.2);float f=mix(hf,bk,k>1.5?smoothstep(2.35,3.1,x):smoothstep(2.3,3.9,x));f=mix(f,b,smoothstep(5.,8.8,x));b=mix(f,max(f,-.12-.1*of),sh*smoothstep(.45,1.3,x));
  if(k>1.5){float x0=1.95+n4*.5+n3*.35,g=exp(-pow((x-x0)/.34,2.));b=mix(b,max(b,-3.5+2.2*n3+1.4*(r2-.35)),g);float cc=T.b/1.7,best=0.;for(int j=-1;j<2;j++){float ci=floor(cc)+float(j);vec3 h=vec3(pcg(uvec3(uint(ci+4096.),uint(T.g*10.),5u)))/4294967296.,h2=vec3(pcg(uvec3(uint(ci+4096.),uint(T.g*10.),9u)))/4294967296.;for(int m=0;m<2;m++){vec3 w=m==0?h:h2;if(w.x*(m==0?1.:.55)>(m==0?.86:.30)&&m==0||m==1&&w.y>.55)continue;vec2 q=vec2(T.b-(ci+.08+.84*fract(w.x*7.3))*1.7,x-x0-(w.y-.5)*.34);float R=.40+.42*w.z*w.z,dd=length(q*vec2(1.,1.15))/R+.30*(n4+n3)+.22*(r2-.4);best=max(best,pow(max(0.,1.-dd),1.15)*(2.6+2.7*w.z));}}best*=smoothstep(.2,.8,of);b+=best;vo=smoothstep(.5,1.9,best);}}}
b=min(b,mix(-.02,99.,max(ld,vo)));
/* 땅 */
float tb=smoothstep(8.,2.,length(vec2((lo-91.)*.42,la-33.5)));vec4 E2=texture(uE,v+vec2(n2*cx+n3*.6,n3+n4*.8)*.016*tb);float rf=0.,hl=mix(E.b,E2.b,tb)*7.*(1.-.62*smoothstep(93.,106.,lo+n2*9.)*step(lo,125.)*smoothstep(44.,38.,la)*smoothstep(20.,25.,la));hl+=(rg-.42)*1.5*smoothstep(.3,3.4,hl)+(r2-.4)*(.25+.55*smoothstep(1.,4.,hl))*smoothstep(.12,1.2,hl)+n3*.12;hl=max(hl,.05);
if(k>2.5&&k<3.5){float q1=texture(uN,p*21.+.3).r-.5,q2=texture(uN,p*47.+.6).r-.5,x=abs(s)+n4*.22+q1*.34+q2*.20,fl=1.-smoothstep(.36,.54,x),en=1.;en*=lo>34.5&&la>-6.?smoothstep(-3.7,-1.,la):la>0.?smoothstep(3.7,1.7,la):smoothstep(-19.4,-16.,la);fl*=smoothstep(.15,.75,en);hl+=1.75*exp(-pow(max(0.,x-.56)/.62,1.25))*(.5+rg)*en*smoothstep(.30,.56,x)*(1.-smoothstep(1.5,2.9,abs(s)));hl=mix(hl,.20+.12*n3,fl);rf=fl*(.72+.9*q2);}
if(k>3.5){float x=abs(s);hl+=.30*exp(-pow((x-.42)/.2,2.))*(.5+rg)-T.g*exp(-pow(x/.15,2.));}
if(A.a>.5)hl-=.55*exp(-d*d/.05);
float h=mix(b,hl,ld);if(ld<.6&&lake(la,lo,0)>.5||lake(la,lo,NR)>.5){o=vec4(k>2.5&&k<3.5&&abs(s)<1.?.16:max(.03,E.b*3.),k>2.5&&k<3.5&&abs(s)<1.?.8:0.,-1.,1.);return;}
o=vec4(h,mix(clamp(ag/95.,0.,1.),rf,ld),vo,mix(.5*max(sh,.6*ri),1.,ld));}`;
const F_B=H0+`uniform sampler2D uT;uniform vec2 uS;out vec4 o;void main(){vec2 v=gl_FragCoord.xy/uS,e=.62/uS;o=(texture(uT,v+e)+texture(uT,v-e)+texture(uT,v+vec2(e.x,-e.y))+texture(uT,v+vec2(-e.x,e.y)))*.25;}`;
/* CPU에서 읽을 높이(작은 판) */
const F_R=H0+`uniform sampler2D uHt;uniform vec2 uS;out vec4 o;void main(){float h=clamp((textureLod(uHt,gl_FragCoord.xy/uS,2.).r+12.)/20.,0.,.99999)*255.;o=vec4(floor(h)/255.,fract(h),0.,1.);}`;
/* 공통: 지구본(말림 1) ↔ 지도(말림 0) 사이의 자리 계산. 지도의 세로는 밀러 도법 */
const GEO=`uniform vec4 uV;/* 가운데 경도(rad), 펼침 0~1, 말림 k, 높이 배율(1 km = ?) */
float alt(vec3 p){float q=uV.z*dot(p,p)+2.*p.z;return q/(1.+sqrt(max(0.,1.+uV.z*q)));}
float Mi(float y){return 2.5*(atan(exp(.8*y))-PI*.25);}
vec3 upv(vec3 p){return normalize(vec3(uV.z*p.xy,1.+uV.z*p.z));}
`;
const F_F=H0+DIR+`uniform vec3 uP,uX,uY,uF;uniform vec4 uC;uniform vec2 uWH;uniform float uFar;
#define FPX (uC.z*uC.w)
vec3 ray(){vec2 s=vec2(gl_FragCoord.x,uWH.y-gl_FragCoord.y)/uC.w;return normalize(uF+uX*((s.x-uC.x)/uC.z)-uY*((s.y-uC.y)/uC.z));}
vec3 tone(vec3 c){c=max(c,0.);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));return mix(c,c*c*(3.-2.*c),.30);}
`+GEO+`uniform sampler2D uHt,uAl;uniform sampler3D uN;uniform vec4 uW,uK,uZ;uniform vec3 uL;out vec4 o;
/* uW: 해수면 km, 물의 진하기, 시험지 모양 0~1, 밝기 · uK: 대기 빛, 전체 진하기, 자세히, 그림자 · uZ: 따로 밝힐 곳(경도, 위도, 반지름°, 나머지의 밝기) */
vec2 uvp(vec3 p,out float in_){float k=uV.z,lo,y;vec3 q=vec3(k*p.x,k*p.y,1.+k*p.z);if(k>1e-3){lo=atan(q.x,q.z)/k;y=atan(q.y,length(q.xz))/k;}else{lo=p.x;y=p.y;}float a=mix(y,Mi(y),uV.y);in_=(abs(lo)<PI&&abs(a)<PI*.5)?1.:0.;return vec2((lo+uV.x)/TAU+.5,.5-a/PI);}
/* 지구 가장자리(스치듯 보이는 곳)에서는 과장한 높낮이를 눌러 톱니처럼 튀지 않게: m = 보는 각의 사인 */
float LK_(float m){return uV.z>.02?.74*smoothstep(.42,.10,m):0.;}
float LH(float h,float m){return mix(h,max(uW.x,-5.3),LK_(m));}
float hit(vec3 o,vec3 d,float h){float a=uV.z,b=a*dot(o,d)+d.z,c=a*dot(o,o)+2.*o.z-2.*h-a*h*h,q=b*b-a*c;if(q<0.||b>=0.)return -1.;return c/(-b+sqrt(q));}
float H(vec2 v,float l){return textureLod(uHt,v,l).r;}
/* 볼 만큼만 촘촘한 표본. 지구 가장자리(스치듯 보이는 곳)에서는 높낮이를 부드럽게 */
float LV(float t,float px,vec3 p,vec3 rd){return clamp(log2(max(t*px*652.,1.))+(uV.z>.02?3.*smoothstep(.46,.10,-dot(rd,upv(p))):0.),0.,6.);}
/* 부드러운(3차) 표본: 가까이에서 네모가 보이지 않게 */
vec4 bic(sampler2D t,vec2 v,float l){vec2 S=vec2(textureSize(t,int(l))),x=v*S-.5,f=fract(x);x-=f;vec2 f2=f*f,f3=f2*f,w0=(1.-f)*(1.-f)*(1.-f)/6.,w1=(4.-6.*f2+3.*f3)/6.,w2=(1.+3.*f+3.*f2-3.*f3)/6.,w3=f3/6.,g0=w0+w1,g1=w2+w3,a=(x-.5+w1/g0)/S,b=(x+1.5+w3/g1)/S;
return (textureLod(t,a,l)*g0.x+textureLod(t,vec2(b.x,a.y),l)*g1.x)*g0.y+(textureLod(t,vec2(a.x,b.y),l)*g0.x+textureLod(t,b,l)*g1.x)*g1.y;}
void main(){vec3 ro=uP-vec3(0.,0.,1.),rd=ray();float ex=uV.w,L=uW.x,hT=max(8.2,L+.1)*ex,hB=-11.6*ex,in_=1.;
float t=hit(ro,rd,hT);if(alt(ro)<hT)t=0.;
vec3 glow=vec3(0.);if(uK.x>0.&&uV.z>.02){float b=uV.z*dot(ro,rd)+rd.z,ts=max(-b/uV.z,0.);float mh=alt(ro+rd*ts);mh-=max(L,-5.4)*ex;if(mh>-.002){vec3 u=upv(ro+rd*ts);glow=vec3(.22,.50,1.)*exp(-max(mh,0.)/.020)*.62*uK.x*smoothstep(-.7,.8,dot(u,uL));}}
if(t<0.){if(max(glow.r,glow.b)<.003)discard;o=vec4(glow,0.)*uK.y;gl_FragDepth=.99999;return;}
float tw=hit(ro,rd,L*ex),px0=1./FPX,h=0.,a=0.,pt=t,pa=1.;bool ok=false;vec2 v;float tm=hit(ro,rd,hB);if(tm<0.)tm=t+3.;
for(int i=0;i<72;i++){vec3 p=ro+rd*t;v=uvp(p,in_);float lod=LV(t,px0,p,rd);h=LH(H(v,lod),-dot(rd,upv(p)));a=alt(p)-h*ex;if(a<t*px0*.35){ok=true;break;}float ds=max(0.,-dot(rd,upv(p)));pt=t;pa=a;t+=max(a/(ds+1.35*sqrt(max(0.,1.-ds*ds))),t*px0*(.7+.05*float(i)));if(t>tm+.002)break;}
if(ok&&a<0.){float A=pt,B=t,l=LV(t,px0,ro+rd*t,rd);for(int j=0;j<6;j++){float m=j==0?mix(A,B,clamp(pa/(pa-a+1e-9),.1,.9)):.5*(A+B);vec3 q=ro+rd*m;vec2 w=uvp(q,in_);if(alt(q)-LH(H(w,l),-dot(rd,upv(q)))*ex<0.)B=m;else A=m;}t=.5*(A+B);}
bool fl=hit(ro,rd,max(L,-5.9)*ex)>0.;if(!ok&&!fl&&tw<0.){if(max(glow.r,glow.b)<.003)discard;o=vec4(glow,0.)*uK.y;gl_FragDepth=.99999;return;}if(!ok)t=fl?min(t,tm):1e3;
vec3 p=ro+rd*t;v=uvp(p,in_);
bool wet=tw>0.&&tw<t+1e-5;vec3 pw=ro+rd*max(tw,0.);float inw=1.;vec2 vw=wet?uvp(pw,inw):v;if((wet?inw:in_)<.5){if(max(glow.r,glow.b)<.003)discard;o=vec4(glow,0.)*uK.y;gl_FragDepth=.99999;return;}
float lod=LV(t,px0,p,rd),lb=floor(lod);vec4 G=bic(uHt,v,lb);h=G.r;
vec3 up=upv(p),e=normalize(cross(vec3(0.,1.,0.),up)),n=cross(up,e);float a0=(.5-v.y)*PI,ce=max(.12,mix(cos(a0),1.,uV.y)),cn=mix(1.,1./max(.2,cos(.8*a0)),uV.y);
float ep=max(1.,exp2(lod))/4096.;vec2 dx=vec2(ep,0.),dy=vec2(0.,ep*2.);
float hx=bic(uHt,v+dx,lb).r-bic(uHt,v-dx,lb).r,hy=bic(uHt,v-dy,lb).r-bic(uHt,v+dy,lb).r;
float gx=hx*ex/(2.*ep*TAU*ce),gy=hy*ex/(2.*ep*TAU*cn);
/* 잔 무늬: 가까이 갈수록 드러나는 바위의 결 */
vec3 P=dir(v);float shf=smoothstep(.12,.42,G.a);float fk=clamp(1.35-lod*.7,0.,1.)*uK.z,m1=texture(uN,P*13.).b,rk=texture(uN,P*37.+.3).b,sl=length(vec2(gx,gy));
if(fk>.01){vec3 E1=vec3(cos((v.x-.5)*TAU),0.,-sin((v.x-.5)*TAU)),N1=cross(P,E1);float dd=.0016,q0=0.,bx=0.,by=0.;for(int i=0;i<3;i++){float f=i==0?13.:i==1?37.:91.,w=i==0?1.:i==1?.55:.30*clamp(1.6-lod,0.,1.);vec3 j=vec3(.3*float(i));q0+=w*texture(uN,P*f+j).b;bx+=w*texture(uN,(P+E1*dd)*f+j).b;by+=w*texture(uN,(P+N1*dd)*f+j).b;}
 float am=(h<0.?.018+.52*smoothstep(.06,.7,sl)+.20*smoothstep(-5.0,-3.4,h)*(1.-shf):.42*smoothstep(.2,1.8,h)+.05)*fk*ex/dd;gx+=(bx-q0)*am;gy+=(by-q0)*am;}
vec3 N=normalize(up-e*gx-n*gy);
float hb=H(v,lod+3.2),hb2=H(v,lod+5.),ao=clamp(1.-(hb-h)*.13-(hb2-h)*.09,.35,1.22);
float dl=dot(N,uL),df=max(0.,dl*.86+.14);
/* 그림자: 해 쪽으로 몇 걸음 */
if(uK.w>0.){float sh=1.,st=max(.010,t*px0*7.);int ns=lod>.7?5:9;for(int i=1;i<=ns;i++){float x=st*float(i)*(ns==5?1.0+.28*float(i):.6+.12*float(i));vec3 q=p+up*.0006+uL*x;float z;vec2 vq=uvp(q,z);float hq=H(vq,lod+1.)*ex-alt(q);sh=min(sh,1.-clamp(hq/(x*.42+.0008),0.,1.));}df*=mix(1.,.30+.70*sh,uK.w*(1.-LK_(-dot(rd,up))/.74));}
/* 바닥의 색: 깊을수록 어두운 바위, 얕을수록 밝은 퇴적물 */
float st=length(vec2(gx,gy)),mm=texture(uN,P*11.+.2).r-.5,z=h+mm*.7;
vec3 c=mix(vec3(.010,.014,.030),vec3(.046,.056,.078),smoothstep(-9.,-6.4,z));c=mix(c,vec3(.078,.092,.110),smoothstep(-6.4,-5.2,z));c=mix(c,vec3(.200,.196,.188),smoothstep(-5.3,-3.3,z));c=mix(c,vec3(.345,.330,.305),smoothstep(-3.4,-1.6,z));c=mix(c,mix(c,vec3(.112,.122,.120),smoothstep(-4.2,-1.2,z)),shf);
/* 퇴적물이 덮인 평평한 곳은 밝고 고르게, 가파른 곳은 드러난 바위 */
c*=1.+.42*mm+.30*(texture(uN,P*29.+.5).r-.5);c=mix(c,c*vec3(.62,.63,.68)*(.55+1.15*rk),smoothstep(.16,.75,sl)*.8);
vec2 vA=v+smoothstep(.4,1.8,h)*step(.6,G.a)*smoothstep(62.,54.,abs(v.y-.5)*180.)*(vec2(texture(uN,P*7.).r+.5*texture(uN,P*19.).r,texture(uN,P*7.+.5).r+.5*texture(uN,P*19.+.5).r)-.75)*.026;vec4 A=textureLod(uAl,vA,max(0.,lod-.6));vec3 lc=A.rgb*A.rgb;if(A.a<.9)lc=mix(vec3(.10,.13,.05),lc,smoothstep(.5,.9,A.a));lc=mix(lc,mix(vec3(.12,.11,.09),vec3(.10,.15,.05),smoothstep(.7,.2,G.b)),step(A.a,.5)*max(G.b,0.));float land=max(smoothstep(.70,.78,G.a),smoothstep(0.,.06,h)*step(.05,G.b));c=mix(c,vec3(.085,.075,.070)*(.6+1.1*rk),smoothstep(.10,.5,G.b)*(1.-land)*.75);lc=mix(lc,lc*(.62+.85*rk),smoothstep(.12,.5,st));lc=mix(lc,vec3(.40,.37,.19)*(.86+.6*mm+.5*(rk-.4)),.78*smoothstep(.20,.70,G.g)*smoothstep(.94,.99,G.a));c=mix(c,lc*1.08,land);c=mix(c,vec3(.020,.115,.235),smoothstep(-.35,-.65,G.b));
vec3 lit=c*(df*vec3(1.32,1.25,1.12)+vec3(.20,.25,.34)*(.55+.45*dot(N,up)))*ao*1.12;
/* 시험지 모양 */
lit=mix(lit,mix(vec3(.62,.74,.83),vec3(.66,.62,.52),land),uW.z);
vec3 col=lit;
/* 물 */
if(wet){float dp=max(0.,L-H(vw,lod));vec3 wc=mix(vec3(.055,.300,.330),vec3(.012,.105,.190),smoothstep(0.,.35,dp));wc=mix(wc,vec3(.0065,.036,.098),smoothstep(.2,1.9,dp));wc*=.9+.35*(texture(uN,dir(vw)*1.3+.8).r-.3);vec4 S0=texture(uAl,vw,-.3);wc=mix(wc,S0.rgb*S0.rgb,smoothstep(-.35,-.02,L)*step(S0.a,.6)*.85);
 vec3 uw=upv(pw);float nl=max(0.,dot(uw,uL)*.8+.2);vec3 wl=wc*(nl*1.25+.35)*1.7,hv=normalize(uL-rd);wl+=vec3(.9,.92,.85)*pow(max(dot(uw,hv),0.),90.)*.10;
 wl=mix(wl,vec3(.60,.73,.83),uW.z);wl=mix(wl,mix(wl,lit*vec3(.55,.80,.92),.55),exp(-dp/mix(1.6,.18,uW.y)));col=wl;t=tw;p=pw;up=uw;}
/* 공기 */
float mu=max(0.,-dot(up,rd)),rim=pow(1.-mu,4.5)*uV.z*uK.x*(1.-uW.z);col=mix(col,vec3(.20,.42,.85)*(.25+.9*smoothstep(-.4,.7,dot(up,uL))),clamp(rim*.75,0.,.8));
if(uZ.w<1.){float lo=(v.x-.5)*360.,zz=length(vec2((mod(lo-uZ.x+540.,360.)-180.)*cos(a0),a0/D2-uZ.y));col*=mix(1.,uZ.w,smoothstep(uZ.z*.75,uZ.z*1.35,zz));}
col=mix(tone(col*uW.w),pow(clamp(col,0.,1.),vec3(1./2.2)),uW.z);
float ds=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))-.5;
gl_FragDepth=clamp(dot(ro+rd*t+vec3(0.,0.,1.)-uP,uF)/uFar,0.,1.);o=vec4(col+ds/255.,1.)*uK.y;}`;
/* 경계선: 바닥 위에 붙은 굵기가 일정한 띠 */
const V_L=H0+GEO+`layout(location=0) in vec3 aA;layout(location=1) in vec3 aB;layout(location=2) in vec3 aC;layout(location=3) in vec3 aD;uniform vec3 uP,uX,uY,uF;uniform vec4 uC,uW;uniform vec2 uWH;uniform float uFar,uLw,uUp;uniform sampler2D uHt;out vec2 vV;out float vZ;flat out float vT;
vec3 pos(vec2 q,out float x){float lo=mod(q.x-uV.x+PI*3.,TAU)-PI,a=q.y,y=mix(a,1.25*log(tan(PI*.25+.4*a)),uV.y);for(int i=0;i<3;i++){float f=mix(y,Mi(y),uV.y)-a,g=mix(1.,cos(.8*Mi(y)),uV.y);y-=f/g;}float h=max(textureLod(uHt,vec2(q.x/TAU+.5,.5-a/PI),2.).r,uW.x)*uV.w,k=uV.z;x=lo;if(k<1e-3)return vec3(lo,y,h+uUp+1.);float c=cos(k*y);vec3 u=vec3(c*sin(k*lo),sin(k*y),c*cos(k*lo)),P0=vec3(u.xy*(1./k+h),(u.z-1.)/k+u.z*h+1.);if(k>.02)h=mix(h,max(uW.x,-5.3)*uV.w,.74*smoothstep(.42,.10,-dot(normalize(P0-uP),u)));h+=uUp;return vec3(u.xy*(1./k+h),(u.z-1.)/k+u.z*h+1.);}
vec3 pj(vec2 q,out float x){vec3 v=pos(q,x)-uP;float z=dot(v,uF);return vec3(uC.x+uC.z*dot(v,uX)/max(z,.001),uC.y-uC.z*dot(v,uY)/max(z,.001),z);}
void main(){bool e=gl_VertexID>1;float s=(gl_VertexID&1)==0?-1.:1.,xa,xb,xc,xd;vT=aB.z;gl_Position=vec4(9.,9.,0.,1.);vec3 b=pj(aB.xy,xb),c=pj(aC.xy,xc);if(aB.z<0.||b.z<.02||c.z<.02||abs(xb-xc)>1.5)return;vec3 a=pj(aA.xy,xa),d=pj(aD.xy,xd);
vec2 t=c.xy-b.xy;float l=length(t);t=l>1e-4?t/l:vec2(1.,0.);vec2 o=e?d.xy-c.xy:b.xy-a.xy;float lo=length(o);o=lo>1e-3?o/lo:t;vec2 h=normalize(t+o+1e-5),n=vec2(-h.y,h.x);float m=min(1./max(dot(n,vec2(-t.y,t.x)),.4),1.8);vec3 q=e?c:b;float w=uLw*.5+1.2;vec2 p=q.xy+n*s*w*m;vV=vec2(s*w,uLw*.5);vZ=q.z;gl_Position=vec4(p.x*uC.w/uWH.x*2.-1.,1.-p.y*uC.w/uWH.y*2.,0.,1.);}`;
const F_L=H0+`in vec2 vV;in float vZ;flat in float vT;uniform vec4 uCo,uC,uTy[5];uniform float uFar,uBi;out vec4 o;void main(){float aa=.75/uC.w,k=smoothstep(vV.y+aa,vV.y-aa,abs(vV.x));vec4 q=uTy[int(vT+.5)];vec3 c=mix(uCo.rgb,q.rgb,q.a);float a=uCo.a*k;if(a<.004)discard;gl_FragDepth=clamp(vZ/uFar-uBi,0.,1.);o=vec4(c*a,a);}`;
/* ═══ 경계 자료 풀기 ═══ */
const TY={r:0,s:1,c:2,t:3,x:4};let LN=null;
function parse(){if(LN)return LN;LN=[];PB.split('/').forEach(g=>{const [tag,b]=g.split('|'),q=tag.split(':');b.split(';').forEach(s=>{let x=0,y=0;const P=s.split(' ').map(r=>{const d=r.split(',');x+=+d[0];y+=+d[1];return [x/10,y/10];});LN.push({k:q[0],q,P});});});return LN;}
function pole(pr){const w=k=>ll(EU[k][0],EU[k][1]).map(v=>v*EU[k][2]),[a,b]=pr.split('-'),B=w(b),v=w(a).map((x,i)=>x-B[i]),r=Math.hypot(...v);return {u:v.map(x=>x/r),w:r};}
const rot=(p,k,a)=>{const c=Math.cos(a),s=Math.sin(a),x=crs(k,p),d=dot(k,p);return p.map((v,i)=>v*c+x[i]*s+k[i]*d*(1-c));};
/* 해령 구간인가(1) 어긋나는 구간인가(0): 구간의 방향과 두 판이 멀어지는 방향을 견줌 */
function isRidge(a,b,K){const m=nrm(a.map((v,i)=>v+b[i])),v=crs(K.u,m),d=b.map((x,i)=>x-a[i]);return Math.abs(dot(v,d))/((Math.hypot(...v)*Math.hypot(...d))||1)<.72;}
function core(G){if(G.C.__sf)return G.C.__sf;const {gl,C}=G,t0=performance.now(),L=parse(),big=gl.getParameter(gl.MAX_TEXTURE_SIZE)>=4096&&EARTH.stat.lv<2,W=big?4096:2048,Hh=W/2;
  /* ① 띠 */
  const va=[],seg=(a,b,K,ds)=>{const half=K.w/2*D2,th=v=>Math.acos(cl(dot(v,K.u),-1,1)),sa=Math.max(Math.sin(th(a)),Math.sin(th(b)),.05),mx=Math.min(ds*D2/sa,95*half),N=ds<4?8:26;if(Math.abs(th(a)-th(b))<.32*D2)return;[1,-1].forEach(sg=>{let pr=null;for(let i=0;i<=N;i++){const u=i/N,f=mx*u*u,A=rot(a,K.u,sg*f),B=rot(b,K.u,sg*f),g=[A,B].map((p,j)=>[Math.atan2(p[0],p[2]),Math.asin(cl(p[1],-1,1)),f/half,f*Math.sin(th(j?b:a))/D2,th(j?b:a)/D2]);
      if(pr){const q=[pr[0],pr[1],g[0],g[1]].map(r=>r.slice()),l0=q[0][0];q.forEach(r=>{while(r[0]-l0>Math.PI)r[0]-=TAU;while(r[0]-l0<-Math.PI)r[0]+=TAU;});for(const o of [-1,0,1]){const xs=q.map(r=>r[0]/TAU+.5+o);if(Math.max(...xs)<0||Math.min(...xs)>1)continue;for(const j of [0,1,2,1,3,2]){const r=q[j];va.push(r[0]/TAU+.5+o,.5-r[1]/Math.PI,r[2],r[3],r[4]);}}}pr=g;}});};
  /* ② 해구 등. 셰이더는 cross(A,B) 쪽을 +로 보므로, 오른쪽이 위에 있는 판이면 A와 B를 바꿈 */
  const vt=[],near=(P,k,D,R,sd)=>{const V=P.map(p=>ll(p[1],p[0])),ns=V.slice(1).map((b,i)=>nrm(crs(V[i],b)).map(v=>v*sd));let al=0;for(let i=0;i<V.length-1;i++){const a=P[i],b=P[i+1];let A=V[i],B=V[i+1],n0=i?nrm(ns[i].map((v,j)=>v+ns[i-1][j])):ns[i],n1=i<ns.length-1?nrm(ns[i].map((v,j)=>v+ns[i+1][j])):ns[i];
      const y0=Math.min(a[1],b[1])-R,y1=Math.max(a[1],b[1])+R,c=Math.max(.12,Math.cos(Math.min(85,Math.max(Math.abs(y0),Math.abs(y1)))*D2)),x0=Math.min(a[0],b[0])-R/c,x1=Math.max(a[0],b[0])+R/c;if(sd<0){[A,B]=[B,A];[n0,n1]=[n1,n0];}
      const len=Math.acos(cl(dot(A,B),-1,1))/D2;for(const o of [-1,0,1]){const u0=x0/360+.5+o,u1=x1/360+.5+o;if(u1<0||u0>1)continue;vt.push(Math.max(0,u0),Math.max(0,.5-y1/180),Math.min(1,u1),Math.min(1,.5-y0/180),...A,...B,...n0,...n1,D,sd<0?-(al+len):al,k,R);}al+=len;}};
  L.forEach(l=>{if(l.k==='r'){const K=pole(l.q[1]),ds=+l.q[2];for(let i=0;i<l.P.length-1;i++){const a=ll(l.P[i][1],l.P[i][0]),b=ll(l.P[i+1][1],l.P[i+1][0]);if(isRidge(a,b,K))seg(a,b,K,ds);}}
    else if(l.k==='s')near(l.P,l.q[3]==='1'?2:1,+l.q[2],9,l.q[1]==='L'?1:-1);else if(l.k==='t')near(l.P,4,.45,1.2,1);});RIFT.forEach(P=>near(P,3,1.15,3,1));
  const fb=gl.createFramebuffer(),db=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,db);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,W,Hh);
  const pass=fn=>{const T=C.tex(W,Hh,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,{near:1});gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,T,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,db);gl.viewport(0,0,W,Hh);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.disable(gl.SCISSOR_TEST);gl.colorMask(true,true,true,true);gl.depthMask(true);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);gl.clearColor(0,0,0,0);gl.clearDepth(1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);fn();return T;};
  const vao=(arr,st,at,inst)=>{const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,arr,gl.STATIC_DRAW);let o=0;at.forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,st*4,o*4);if(inst)gl.vertexAttribDivisor(i,1);o+=n;});return {v,b};};
  gl.activeTexture(gl.TEXTURE0);
  const TA=pass(()=>{const m=vao(new Float32Array(va),5,[4,1]);C.use(C.prog('sfA',V_A,F_A),{},{});gl.bindVertexArray(m.v);gl.drawArrays(gl.TRIANGLES,0,va.length/5);gl.deleteBuffer(m.b);gl.deleteVertexArray(m.v);}),
    TT=pass(()=>{const m=vao(new Float32Array(vt),20,[4,3,3,3,3,4],1);C.use(C.prog('sfT',V_T,F_T),{uS:[W,Hh]},{});gl.bindVertexArray(m.v);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,vt.length/20);gl.deleteBuffer(m.b);gl.deleteVertexArray(m.v);});
  gl.deleteRenderbuffer(db);
  const S={W},D1=C.bake(C.prog('sfD',VQ,F_D),W,Hh,'h',{},{uA:TA,uN:C.N},{}),D2t=C.bake(C.prog('sfDB',VQ,F_DB),W,Hh,'h',{},{uT:D1},{near:1});const H1=C.bake(C.prog('sfH',VQ,F_H),W,Hh,'h',{uSh:SHL.flat()},{uA:D2t,uT:TT,uE:C.H,uN:C.N},{});S.H=C.bake(C.prog('sfB',VQ,F_B),W,Hh,'h',{},{uT:H1},{mip:1});gl.deleteTexture(H1);
  /* 작은 높이판을 읽어 옴 */
  const rw=1024,rh=512,R=C.bake(C.prog('sfR',VQ,F_R),rw,rh,'b',{},{uHt:S.H},{}),fr=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fr);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,R,0);const px=new Uint8Array(rw*rh*4);gl.readPixels(0,0,rw,rh,gl.RGBA,gl.UNSIGNED_BYTE,px);S.cpu=new Float32Array(rw*rh);for(let i=0;i<rw*rh;i++)S.cpu[i]=(px[i*4]+px[i*4+1]/255)/255*20-12;S.rw=rw;S.rh=rh;
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.deleteFramebuffer(fb);gl.deleteFramebuffer(fr);[TA,TT,R,D1,D2t].forEach(t=>gl.deleteTexture(t));
  /* 경계선 띠 */
  const pt=[];L.forEach(l=>{const Q=[];l.P.forEach((p,i)=>{if(!i){Q.push([p[0],p[1]]);return;}const o=l.P[i-1],n=Math.max(1,Math.ceil(Math.hypot((p[0]-o[0])*Math.cos(p[1]*D2),p[1]-o[1])/.5));for(let j=1;j<=n;j++)Q.push([mix(o[0],p[0],j/n),mix(o[1],p[1],j/n)]);});const ty=TY[l.k],z=Q.length-1;pt.push([Q[0][0]*D2,Q[0][1]*D2,-1]);Q.forEach((q,i)=>pt.push([q[0]*D2,q[1]*D2,i<z?ty:-1]));pt.push([Q[z][0]*D2,Q[z][1]*D2,-1]);});
  {const n=pt.length,a=new Float32Array(n*3);pt.forEach((p,i)=>a.set(p,i*3));const v=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,a,gl.STATIC_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,12,i*12);gl.vertexAttribDivisor(i,1);}S.lv=v;S.ln=n-3;}
  gl.bindVertexArray(null);gl.viewport(0,0,G.cv.width,G.cv.height);gl.enable(gl.DEPTH_TEST);const er=gl.getError();if(er)throw Error('바다 밑을 굽는 중 오류 '+er);stat.bake=Math.round(performance.now()-t0);return C.__sf=S;}
/* ═══ 자리 ═══ */
const EX=1/6371;
const F=v=>({lon:v.lon||0,f:cl(v.flat||0,0,1),k:cl(1-(v.flat||0),0,1),ex:(v.ex??22)*EX});
const Mi=y=>2.5*(Math.atan(Math.exp(.8*y))-Math.PI/4),Mf=a=>1.25*Math.log(Math.tan(Math.PI/4+.4*a));
function psi(a,f){if(f<=0)return a;let y=mix(a,Mf(a),f);for(let i=0;i<5;i++){const e=mix(y,Mi(y),f)-a,g=mix(1,Math.cos(.8*Mi(y)),f);y-=e/g;}return y;}
/* 땅과 바다 밑의 높이(km) */
function height(la,lo){const g0=EARTH.get(),S=g0&&g0.C.__sf;if(!S)return 0;const x=((lo+540)%360)/360*S.rw-.5,y=(90-la)/180*S.rh-.5,i=Math.floor(x),j=Math.floor(y),u=x-i,w=y-j,g=(a,b)=>S.cpu[cl(b,0,S.rh-1)*S.rw+((a%S.rw)+S.rw)%S.rw];return mix(mix(g(i,j),g(i+1,j),u),mix(g(i,j+1),g(i+1,j+1),u),w);}
const sea=v=>v.level??mix(0,-11.4,cl(v.drain||0,0,1));
/* 지점 → 세계 자리. up = 바닥(또는 물 위)에서 더 띄울 높이(지구 반지름 = 1), abs = 높이(km)를 직접 */
function pos(v,la,lo,up=0,abs){const q=F(v),l=(((lo-q.lon+540)%360+360)%360-180)*D2,y=psi(la*D2,q.f),h=(abs??Math.max(height(la,lo),sea(v)))*q.ex+up,k=q.k;if(k<1e-3)return {p:[l,y,1+h],u:[0,0,1],l};const c=Math.cos(k*y),u=[c*Math.sin(k*l),Math.sin(k*y),c*Math.cos(k*l)];return {p:[u[0]*(1/k+h),u[1]*(1/k+h),(u[2]-1)/k+u[2]*h+1],u,l};}
/* 카메라: 보는 곳(la, lo), d 거리(지구 반지름 = 1), el 내려다보는 각(90 = 바로 위), az 바라보는 방위(0 = 북쪽을 봄), roll, [cx,cy] 보는 곳이 놓일 화면 자리 */
function cam(o,v){const P0=pos(v,o.la,o.lo,0,o.h0??0),up=P0.u,e=nrm(crs([0,1,0],up)),n=crs(up,e),a=(o.az||0)*D2,el=(o.el??90)*D2,hd=[0,1,2].map(i=>n[i]*Math.cos(a)+e[i]*Math.sin(a)),Fw=nrm([0,1,2].map(i=>hd[i]*Math.cos(el)-up[i]*Math.sin(el)));let Y=nrm([0,1,2].map(i=>hd[i]*Math.sin(el)+up[i]*Math.cos(el))),X=nrm(crs(Fw,Y));if(o.roll){const c=Math.cos(o.roll*D2),s=Math.sin(o.roll*D2),A=X,B=Y;X=A.map((q,i)=>q*c+B[i]*s);Y=B.map((q,i)=>q*c-A[i]*s);}
  const d=o.d||3,P=P0.p.map((q,i)=>q-Fw[i]*d),fov=o.fov||30,f=540/Math.tan(fov*D2/2),cx=o.cx??960,cy=o.cy??540,C={P,X,Y,F:Fw,f,cx,cy,far:o.far||40,d,fov};C.pj=p=>{const w=[p[0]-P[0],p[1]-P[1],p[2]-P[2]],z=dot(w,Fw);return [cx+f*dot(w,X)/z,cy-f*dot(w,Y)/z,z,f/z];};return C;}
const DEF={sun:[-.52,.58,.62],la:0,lo:0,lon:0,d:3,el:90,az:0,roll:0,fov:30,cx:960,cy:540,flat:0,drain:0,ex:22,plain:0,al:1,h0:0};
/* 두 상태(카메라 값과 바다 밑 값을 한 묶음으로) 사이 u 0~1: 경도 · 방위는 가까운 쪽으로, 거리는 비율로. hop = 가운데에서 더 물러나는 정도 */
function mixv(a,b,u,hop=0){const o={};for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const p=a[k]??DEF[k],q=b[k]??DEF[k];if(Array.isArray(p)&&Array.isArray(q)&&p.length===q.length){o[k]=p.map((e,i)=>mix(e,q[i],u));continue;}if(typeof p!=='number'||typeof q!=='number'){o[k]=u<.5?(a[k]??b[k]):(b[k]??a[k]);continue;}if(k==='lo'||k==='lon'||k==='az')o[k]=p+((((q-p)%360)+540)%360-180)*u;else if(k==='d')o[k]=Math.exp(mix(Math.log(p),Math.log(q),u))*(1+hop*Math.sin(Math.PI*u));else o[k]=mix(p,q,u);}return o;}
/* 화면 자리 [x, y, 보임 0~1] */
function at(C,v,la,lo,up=0){const q=pos(v,la,lo,up),s=C.pj(q.p),w=[C.P[0]-q.p[0],C.P[1]-q.p[1],C.P[2]-q.p[2]],k=dot(q.u,w)/Math.hypot(...w);return [s[0],s[1],s[2]<=0?0:cl((k-.04)/.12,0,1)];}
/* 바닥에 누운 도형: [[앞으로°, 오른쪽으로°] …]를 (la, lo)에 방위 hd(0 = 북, 90 = 동)로 놓은 화면 점들 */
function lay(C,v,la,lo,hd,pts,up=.004){const o=pos(v,la,lo,up),e=nrm(crs([0,1,0],o.u)),n=crs(o.u,e),a=hd*D2,fw=[0,1,2].map(i=>n[i]*Math.cos(a)+e[i]*Math.sin(a)),rt=[0,1,2].map(i=>e[i]*Math.cos(a)-n[i]*Math.sin(a));return pts.map(p=>{const s=C.pj([0,1,2].map(i=>o.p[i]+(fw[i]*p[0]+rt[i]*p[1])*D2));return [s[0],s[1]];});}
/* 화살표 모양: 길이 L°, 굵기 w°, 시작 o° */
const arrowPts=(L,w,o=0)=>{const h=Math.min(w*2.1,L*.55),hw=w*1.25;return [[o,-w/2],[o+L-h,-w/2],[o+L-h,-hw],[o+L,0],[o+L-h,hw],[o+L-h,w/2],[o,w/2]];};
/* ═══ 그리기 ═══ */
const hex=c=>Array.isArray(c)?c:[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)/255);
function uni(v){const q=F(v);return {uV:[q.lon*D2,q.f,q.k,q.ex],uW:[sea(v),v.water??1,v.plain||0,v.light??1]};}
const ready=G=>{try{return core(G);}catch(e){if(!stat.err)console.warn('SEAFLOOR: '+(stat.err=String(e.message||e)));return null;}};
/* EARTH의 G.draw에 넣을 것: 바다 밑이 드러나는 지구(또는 지도) */
function floor(v){return {k:'fn',a:v.al??1,draw(G,U,t,c){const S=ready(G);if(!S)return;const {gl,C}=G,z=v.spot,s=v.sun||[-.52,.58,.62],b=v.sunW?nrm(v.sunW):nrm([0,1,2].map(i=>c.X[i]*s[0]+c.Y[i]*s[1]-c.F[i]*s[2]));
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(true);C.use(C.prog('sfF',VQ,F_F),Object.assign({},U,uni(v),{uL:b,uK:[v.air??1,v.al??1,v.detail??1,EARTH.stat.lv>0?0:(v.shade??.75)],uZ:z?[z.lo,z.la,z.r,z.dim??.5]:[0,0,0,1]}),{uHt:S.H,uAl:C.A,uN:C.N});C.quad();}};}
/* 판의 경계선 {w 굵기 px, col, a, halo 테두리 색, hw 테두리 굵기, ty:{r,s,c,t,x} 종류의 색, tm 종류의 색으로 바뀐 정도 0~1} */
function lines(v,o={}){return {k:'fn',a:(v.al??1)*(o.a??1),draw(G,U){const S=ready(G);if(!S)return;const {gl,C}=G,ty=o.ty||{},T=[];for(const k of 'rsctx')T.push(...(ty[k]?[...hex(ty[k]),o.tm??1]:[0,0,0,0]));
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);const P=C.prog('sfL',V_L,F_L),d=(w,c,a,h)=>{C.use(P,Object.assign({},U,uni(v),{uLw:w,uUp:o.up??.0016,uBi:o.bias??.0011,uCo:[...hex(c),a],uTy:h?new Array(20).fill(0):T}),{uHt:S.H});gl.bindVertexArray(S.lv);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,S.ln);};
  if(o.halo)d((o.w||4)+(o.hw??4),o.halo,(o.a??1)*(o.ha??1),1);d(o.w||4,o.col||'#1d1d1f',o.a??1);gl.depthMask(true);}};}
const OFF=typeof EARTH==='undefined'||EARTH.OFF;
return {floor,lines,cam,mixv,at,pos,lay,arrowPts,height,sea,stat,OFF,attach:box=>{if(OFF)return null;const G=EARTH.attach(box);return G&&ready(G)?G:null;},
  warm(){const f=()=>{const G=EARTH.get();if(G)ready(G);};if(!OFF)(window.requestIdleCallback||(q=>setTimeout(q,900)))(f,{timeout:6000});}};
})();

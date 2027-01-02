// ===== The real stars =====
// The bright stars, the Milky Way and the two Magellanic Clouds, where they really are over Halls Gap for a date and time.
// The Night light shows 10pm Melbourne time today. Live Weather and Watch a day show their own moment.
// For other parts: realSky.at(date) shows another moment, realSky.at() goes back to the usual one, realSky.dir(ra, dec) is where a J2000 place (degrees) is right now in the model,
// realSky.star('Alp Cru') gives {ra, dec, mag, tone}, and realSky.toHill turns the sky's own directions into the model's.
const realSky = (() => { const T = THREE, D2R = Math.PI / 180;
  // Bayer letter, right ascension hhmm.m, declination ddmm, brightness, colour (B-V in hundredths). J2000
  const CAT = `And:Alp 0008.4 +2905 2.06 -11,Bet 0109.7 +3537 2.06 158,Gam 0203.9 +4220 2.17 137,Del 0039.3 +3052 3.27 128,51 0138.0 +4838 3.57 128,Mu 0056.8 +3830 3.87 13
Aqr:Bet 2131.6 -0534 2.91 83,Alp 2205.8 -0019 2.96 98,Del 2254.6 -1549 3.27 5,Eps 2047.7 -0930 3.77 0,Lam 2252.6 -0735 3.74 164,Zet 2228.8 -0001 3.65 38,Gam 2221.7 -0123 3.84 -5,88 2309.4 -2110 3.66 122
Aql:Alp 1950.8 +0852 .77 22,Gam 1946.3 +1037 2.72 152,Zet 1905.4 +1352 2.99 1,The 2011.3 -0049 3.23 -7,Del 1925.5 +0307 3.36 32,Lam 1906.2 -0453 3.44 -9,Bet 1955.3 +0624 3.71 86,Eta 1952.5 +0100 3.9 89,Eps 1859.6 +1504 4.02 108
Ara:Bet 1725.3 -5532 2.85 146,Alp 1731.8 -4953 2.95 -17,Zet 1658.6 -5559 3.13 160,Gam 1725.4 -5623 3.34 -13,Del 1731.1 -6041 3.62 -10,The 1806.6 -5006 3.66 -8,Eta 1649.8 -5902 3.76 157
Ari:Alp 0207.2 +2328 2 115,Bet 0154.6 +2048 2.64 13,41 0250.0 +2716 3.63 -10,Gam 0153.5 +1918 3.88 -4
Aur:Alp 0516.7 +4600 .08 80,Bet 0559.5 +4457 1.9 3,The 0559.7 +3713 2.62 -8,Iot 0457.0 +3310 2.69 153,Eps 0502.0 +4349 2.99 54,Eta 0506.5 +4114 3.17 -18,Zet 0502.5 +4105 3.75 122
Boo:Alp 1415.7 +1911 -.05 123,Eps 1445.0 +2704 2.37 97,Eta 1354.7 +1824 2.68 58,Gam 1432.1 +3818 3.03 19,Del 1515.5 +3319 3.47 95,Bet 1501.9 +4023 3.5 97,Rho 1431.8 +3022 3.58 130,Zet 1441.1 +1344 3.78 5
Cnc:Bet 0816.5 +0911 3.52 148,Del 0844.7 +1809 3.94 108,Alp 0858.5 +1151 4.25 14,Gam 0843.3 +2128 4.66 2,Iot 0846.7 +2846 4.02 101
CVn:Alp 1256.0 +3819 2.9 -12,Bet 1233.7 +4121 4.26 59
CMa:Alp 0645.1 -1643 -1.46 0,Eps 0658.6 -2858 1.5 -21,Del 0708.4 -2624 1.84 68,Bet 0622.7 -1757 1.98 -23,Eta 0724.1 -2918 2.45 -8,Zet 0620.3 -3004 3.02 -19,Omi2 0703.0 -2350 3.02 -8,Omi1 0654.1 -2411 3.87 173,Kap 0649.8 -3231 3.96 -23,Tau 0718.7 -2457 4.4 -15,Gam 0703.8 -1538 4.12 -12,Iot 0656.1 -1703 4.37 -7,Sig 0701.7 -2756 3.47 173,Ome 0714.8 -2646 3.85 -17,Nu2 0636.7 -1915 3.95 106
CMi:Alp 0739.3 +0514 .34 42,Bet 0727.2 +0817 2.9 -9
Cap:Del 2147.0 -1608 2.87 29,Bet 2021.0 -1447 3.08 79,Alp 2018.1 -1233 3.57 94,Gam 2140.1 -1640 3.68 32,Zet 2126.7 -2225 3.74 100,The 2105.9 -1714 4.07 -1,Iot 2122.2 -1650 4.28 90,Psi 2046.1 -2516 4.14 43,Ome 2051.8 -2655 4.11 164
Car:Alp 0624.0 -5242 -.74 15,Bet 0913.2 -6943 1.68 0,Eps 0822.5 -5931 1.86 128,Iot 0917.1 -5917 2.25 18,The 1043.0 -6424 2.76 -22,Ups 0947.1 -6504 2.97 27,Ome 1013.7 -7002 3.32 -8,p 1032.0 -6141 3.32 -9,q 1017.1 -6120 3.4 154,a 0911.0 -5858 3.44 -19,Chi 0756.8 -5259 3.47 -18,u 1053.5 -5851 3.78 95,l 0945.2 -6230 3.69 120,c 0855.0 -6039 3.84 -10,x 1108.6 -5858 3.91 123,s 1027.9 -5844 3.81 31
Cen:Alp 1439.6 -6050 -.27 71,Bet 1403.8 -6022 .61 -23,The 1406.7 -3622 2.06 101,Gam 1241.5 -4858 2.17 -1,Eps 1339.9 -5328 2.3 -22,Eta 1435.5 -4209 2.31 -19,Zet 1355.5 -4717 2.55 -22,Del 1208.4 -5043 2.6 -12,Iot 1320.6 -3643 2.75 4,Mu 1349.6 -4228 3.04 -17,Kap 1459.2 -4206 3.13 -20,Lam 1135.8 -6301 3.13 -4,Nu 1349.5 -4141 3.41 -22,Phi 1358.3 -4206 3.83 -21,Tau 1237.7 -4832 3.86 5,Ups 1358.7 -4448 3.87 -20,Pi 1121.0 -5429 3.89 -15,Sig 1228.0 -5014 3.91 -19,Rho 1211.7 -5222 3.96 -15,d 1331.0 -3924 3.88 117
Cet:Bet 0043.6 -1759 2.02 102,Alp 0302.3 +0405 2.53 164,Eta 0108.6 -1011 3.45 116,Gam 0243.3 +0314 3.47 9,Tau 0144.1 -1556 3.5 72,Iot 0019.4 -0849 3.56 122,The 0124.0 -0811 3.6 106,Zet 0151.5 -1020 3.73 114,Ups 0200.0 -2105 4 157,Del 0239.5 +0020 4.07 -22
Cir:Alp 1442.5 -6459 3.19 24,Bet 1517.5 -5848 4.07 9
Col:Alp 0539.6 -3404 2.64 -12,Bet 0551.0 -3546 3.12 116,Del 0622.1 -3326 3.85 88,Eps 0531.2 -3528 3.87 114,Eta 0559.1 -4249 3.96 114
CrA:Alp 1909.5 -3754 4.11 4,Bet 1910.0 -3920 4.11 120,Gam 1906.4 -3704 4.2 52,Del 1908.3 -4030 4.59 109,The 1833.5 -4219 4.64 101
CrB:Alp 1534.7 +2643 2.23 -2,Bet 1527.8 +2906 3.68 28,Gam 1542.7 +2618 3.84 0,The 1532.9 +3122 4.14 -13,Eps 1557.6 +2653 4.15 123,Del 1549.6 +2604 4.63 80
Crv:Gam 1215.8 -1733 2.59 -11,Bet 1234.4 -2324 2.65 89,Del 1229.9 -1631 2.95 -5,Eps 1210.1 -2237 3 133,Alp 1208.4 -2444 4.02 32
Crt:Del 1119.3 -1447 3.56 112,Alp 1059.8 -1818 4.07 109,Gam 1124.9 -1741 4.08 21,Bet 1111.7 -2250 4.46 3
Cru:Alp 1226.6 -6306 .76 -24,Bet 1247.7 -5941 1.25 -23,Gam 1231.2 -5707 1.63 159,Del 1215.1 -5845 2.8 -23,Eps 1221.4 -6024 3.59 142
Cyg:Alp 2041.4 +4517 1.25 9,Gam 2022.2 +4015 2.2 68,Eps 2046.2 +3358 2.46 103,Del 1945.0 +4508 2.87 -3,Bet 1930.7 +2758 3.08 113,Zet 2112.9 +3014 3.2 99,Xi 2104.9 +4356 3.72 165,Tau 2114.8 +3803 3.72 39,Eta 1956.3 +3505 3.89 102,Iot 1929.7 +5144 3.79 14
Del:Bet 2037.5 +1436 3.63 44,Alp 2039.6 +1555 3.77 -6,Gam 2046.7 +1607 3.87 90,Del 2043.5 +1504 4.43 32,Eps 2033.2 +1118 4.03 -13
Dor:Alp 0434.0 -5503 3.27 -10,Bet 0533.6 -6229 3.76 82,Gam 0416.0 -5129 4.25 30,Del 0544.8 -6544 4.35 21
Dra:Gam 1756.6 +5129 2.23 152,Bet 1730.4 +5218 2.79 98
Equ:Alp 2115.8 +0515 3.92 53
Eri:Alp 0137.7 -5714 .46 -16,Bet 0507.8 -0505 2.79 13,The 0258.3 -4018 2.88 14,Gam 0358.0 -1331 2.95 159,Del 0343.2 -0946 3.54 92,Ups4 0417.9 -3348 3.56 -12,Phi 0216.5 -5131 3.56 -12,Chi 0156.0 -5137 3.7 85,Tau4 0319.5 -2145 3.69 162,Eps 0332.9 -0927 3.73 88,Ups2 0435.6 -3034 3.82 98,53 0438.2 -1418 3.87 109,Eta 0256.4 -0854 3.89 111,Nu 0436.3 -0321 3.93 -21,Mu 0445.5 -0315 4.02 -15,Kap 0227.0 -4742 4.25 -14,Omi 0411.9 -0650 4.04 33,Iot 0240.7 -3951 4.11 102,g 0349.4 -3612 4.17 95,Tau3 0302.4 -2337 4.09 16,Tau5 0333.8 -2138 4.27 -11,Tau6 0346.8 -2315 4.23 42,Ups1 0433.5 -2946 4.51 98
For:Alp 0312.1 -2859 3.87 52,Bet 0249.1 -3224 4.46 99
Gem:Bet 0745.3 +2802 1.14 100,Alp 0734.6 +3153 1.58 3,Gam 0637.7 +1624 1.92 0,Mu 0623.0 +2231 2.88 164,Eps 0643.9 +2508 2.98 140,Eta 0614.9 +2230 3.28 160,Xi 0645.3 +1254 3.36 43,Del 0720.1 +2159 3.53 34,Kap 0744.4 +2424 3.57 93,Lam 0718.1 +1632 3.58 11,The 0652.8 +3358 3.6 10,Iot 0725.7 +2748 3.79 103,Zet 0704.1 +2034 3.79 79,Tau 0711.1 +3015 4.41 126,Ups 0735.9 +2654 4.06 154,Nu 0629.0 +2013 4.15 -13
Gru:Alp 2208.2 -4658 1.74 -13,Bet 2242.7 -4653 2.1 160,Gam 2153.9 -3722 3.01 -12,Eps 2248.6 -5119 3.49 8,Iot 2310.4 -4515 3.9 102,Del 2229.3 -4330 3.97 103,The 2306.9 -4331 4.28 42,Zet 2300.9 -5245 4.12 98
Her:Bet 1630.2 +2129 2.77 94,Zet 1641.3 +3136 2.81 65,Alp 1714.6 +1423 3.08 144,Del 1715.0 +2450 3.14 8,Pi 1715.0 +3649 3.16 144,Mu 1746.5 +2743 3.42 75,Eta 1642.9 +3855 3.48 92,Xi 1757.8 +2915 3.7 94,Gam 1621.9 +1909 3.75 27,Iot 1739.5 +4600 3.8 -18,Omi 1807.5 +2846 3.83 -3,Eps 1700.3 +3056 3.92 -1,109 1823.7 +2146 3.84 118,The 1756.3 +3715 3.86 135,Tau 1619.7 +4619 3.9 -15
Hor:Alp 0414.0 -4218 3.86 110
Hya:Alp 0927.6 -0840 1.98 144,Gam 1318.9 -2310 3 92,Zet 0855.4 +0557 3.11 100,Nu 1049.6 -1612 3.11 125,Pi 1406.4 -2641 3.27 112,Eps 0846.8 +0625 3.38 68,Xi 1133.0 -3151 3.54 94,Lam 1010.6 -1221 3.61 101,Mu 1026.1 -1650 3.81 148,The 0914.4 +0219 3.88 -6,Iot 0939.9 -0109 3.91 132,Ups 0951.5 -1451 4.12 92,Bet 1152.9 -3354 4.28 -10,Del 0837.7 +0542 4.16 0,Eta 0843.2 +0324 4.3 -20,Sig 0838.8 +0320 4.44 121
Hyi:Bet 0025.8 -7715 2.8 62,Alp 0158.8 -6134 2.86 28,Gam 0347.2 -7414 3.24 162,Del 0221.7 -6840 4.09 3,Eps 0239.6 -6816 4.11 -6
Ind:Alp 2037.6 -4717 3.11 100,Bet 2054.8 -5827 3.65 125,The 2119.9 -5327 4.39 19
Lac:Alp 2231.3 +5017 3.77 1
Leo:Alp 1008.4 +1158 1.35 -11,Gam 1020.0 +1951 2.01 115,Bet 1149.1 +1434 2.14 9,Del 1114.1 +2031 2.56 12,Eps 0945.9 +2346 2.98 80,The 1114.2 +1526 3.34 -1,Zet 1016.7 +2325 3.44 31,Eta 1007.3 +1646 3.52 -3,Omi 0941.2 +0954 3.52 49,Rho 1032.8 +0918 3.85 -14,Mu 0952.8 +2600 3.88 122,Iot 1123.9 +1032 3.94 41,Sig 1121.1 +0602 4.05 -6
LMi:46 1053.3 +3413 3.83 104
Lep:Alp 0532.7 -1749 2.58 21,Bet 0528.2 -2046 2.84 82,Eps 0505.5 -2222 3.19 146,Mu 0512.9 -1612 3.31 -11,Zet 0547.0 -1449 3.55 10,Gam 0544.5 -2227 3.6 47,Eta 0556.4 -1410 3.71 33,Del 0551.3 -2053 3.81 99,Lam 0519.6 -1311 4.29 -26
Lib:Bet 1517.0 -0923 2.61 -11,Alp 1450.9 -1603 2.75 15,Sig 1504.1 -2517 3.29 170,Ups 1537.0 -2808 3.58 138,Tau 1538.7 -2947 3.66 -17,Gam 1535.5 -1447 3.91 101
Lup:Alp 1441.9 -4723 2.3 -20,Bet 1458.5 -4308 2.68 -22,Gam 1535.1 -4110 2.78 -20,Del 1521.4 -4039 3.22 -22,Eps 1522.7 -4441 3.37 -18,Zet 1512.3 -5206 3.41 92,Eta 1600.1 -3824 3.41 -22,Phi 1521.8 -3616 3.56 154,Kap 1511.9 -4844 3.87 -5,Pi 1505.1 -4703 3.89 -14,Chi 1551.0 -3338 3.95 -4,Rho 1437.9 -4926 4.05 -15,Iot 1419.4 -4603 3.55 -18
Lyn:Alp 0921.1 +3424 3.13 155,38 0918.8 +3648 3.82 6
Lyr:Alp 1836.9 +3847 .03 0,Gam 1858.9 +3241 3.24 -5,Bet 1850.1 +3322 3.45 0,Del 1854.5 +3654 4.3 168,Zet 1844.8 +3736 4.36 19
Mon:Bet 0628.8 -0702 3.74 -10,Alp 0741.2 -0933 3.93 102,Gam 0614.9 -0616 3.98 132,Del 0711.9 -0030 4.15 0
Mus:Alp 1237.2 -6908 2.69 -20,Bet 1246.3 -6806 3.05 -18,Del 1302.3 -7133 3.62 118,Lam 1145.6 -6644 3.64 16,Gam 1232.5 -7208 3.87 -15,Eps 1217.6 -6758 4.11 158
Nor:Gam 1619.8 -5009 4.02 108
Oct:Nu 2141.5 -7723 3.76 100,Bet 2246.1 -8123 4.15 20,Del 1426.9 -8340 4.32 131
Oph:Alp 1734.9 +1234 2.07 15,Eta 1710.4 -1543 2.43 6,Zet 1637.2 -1034 2.56 2,Del 1614.3 -0342 2.74 158,Bet 1743.5 +0434 2.77 116,Kap 1657.7 +0923 3.2 115,Eps 1618.3 -0442 3.24 96,The 1722.0 -2500 3.27 -22,Nu 1759.0 -0946 3.34 99,72 1807.4 +0934 3.73 12,Gam 1747.9 +0242 3.75 4,Lam 1630.9 +0159 3.82 1,67 1800.6 +0256 3.97 2,70 1805.5 +0230 4.03 86
Ori:Bet 0514.5 -0812 .13 -3,Alp 0555.2 +0724 .5 185,Gam 0525.1 +0621 1.64 -22,Eps 0536.2 -0112 1.69 -18,Zet 0540.8 -0157 1.74 -21,Kap 0547.8 -0940 2.06 -17,Del 0532.0 -0018 2.23 -22,Iot 0535.4 -0555 2.77 -24,Pi3 0449.8 +0658 3.19 45,Eta 0524.5 -0224 3.36 -17,Lam 0535.1 +0956 3.39 -18,Tau 0517.6 -0651 3.6 -11,Pi4 0451.2 +0536 3.69 -17,Pi5 0454.3 +0226 3.72 -18,Sig 0538.7 -0236 3.66 -24,Omi2 0456.4 +1331 4.07 115,Pi2 0450.6 +0854 4.36 1,Pi1 0454.9 +1009 4.65 8,Pi6 0458.5 +0143 4.47 140,Phi2 0536.9 +0917 4.09 95,Mu 0602.4 +0939 4.12 16,Nu 0607.6 +1446 4.42 -17,Xi 0611.9 +1413 4.48 -18,Chi1 0554.4 +2017 4.41 59,Chi2 0603.9 +2008 4.63 28,The 0535.3 -0523 4 -5,42 0535.4 -0450 4.59 -19
Pav:Alp 2025.6 -5644 1.94 -20,Bet 2045.0 -6612 3.42 16,Del 2008.7 -6611 3.56 76,Eta 1745.7 -6443 3.62 119,Eps 2000.6 -7255 3.96 -3,Zet 1843.0 -7126 4.01 114,Gam 2126.4 -6522 4.22 49,Xi 1823.2 -6130 4.36 148,Lam 1852.2 -6211 4.22 -14
Peg:Eps 2144.2 +0953 2.39 153,Bet 2303.8 +2805 2.42 167,Alp 2304.8 +1512 2.49 -4,Gam 0013.2 +1511 2.83 -23,Eta 2243.0 +3013 2.94 86,Zet 2241.5 +1050 3.4 -9,Mu 2250.0 +2436 3.48 93,The 2210.2 +0612 3.53 8,Iot 2207.0 +2521 3.76 44,Lam 2246.5 +2334 3.95 107
Per:Alp 0324.3 +4952 1.79 48,Bet 0308.2 +4057 2.12 -5,Zet 0354.1 +3153 2.85 12,Eps 0357.9 +4001 2.89 -18,Del 0342.9 +4747 3.01 -13,Rho 0305.2 +3850 3.39 165,Nu 0345.2 +4235 3.77 42,Kap 0309.5 +4451 3.8 98,Omi 0344.3 +3217 3.83 5,Xi 0359.0 +3547 4.04 1
Phe:Alp 0026.3 -4218 2.39 109,Bet 0106.1 -4643 3.31 89,Gam 0128.4 -4319 3.41 157,Eps 0009.4 -4545 3.88 103,Kap 0026.2 -4341 3.94 17,Del 0131.3 -4904 3.95 99,Zet 0108.4 -5515 3.92 -8
Pic:Alp 0648.2 -6156 3.27 21,Bet 0547.3 -5104 3.85 17,Gam 0549.8 -5610 4.5 110
Psc:Eta 0131.5 +1521 3.62 97,Gam 2317.2 +0317 3.69 92,Alp 0202.0 +0246 3.82 3,Ome 2359.3 +0652 4.01 42,Iot 2339.9 +0538 4.13 51,Eps 0102.9 +0753 4.28 96,Del 0048.7 +0735 4.43 150,Omi 0145.4 +0909 4.26 96
PsA:Alp 2257.7 -2937 1.16 9,Eps 2240.7 -2703 4.17 -11,Del 2255.9 -3232 4.21 97,Bet 2231.5 -3221 4.29 1
Pup:Zet 0803.6 -4000 2.25 -26,Pi 0717.1 -3706 2.7 162,Rho 0807.5 -2418 2.81 43,Tau 0649.9 -5037 2.93 120,Nu 0637.8 -4312 3.17 -11,Sig 0729.2 -4318 3.25 151,Xi 0749.3 -2452 3.34 124,a 0752.2 -4035 3.73 105,c 0745.3 -3758 3.61 173,3 0743.8 -2857 3.96 18
Pyx:Alp 0843.6 -3311 3.68 -18,Bet 0840.1 -3518 3.97 94,Gam 0850.5 -2743 4.01 127
Ret:Alp 0414.4 -6228 3.35 91,Bet 0344.2 -6448 3.85 113,Eps 0416.5 -5918 4.44 108
Sge:Gam 1958.8 +1930 3.47 157,Del 1947.4 +1832 3.82 141,Alp 1940.1 +1801 4.37 78,Bet 1941.0 +1729 4.37 105
Sgr:Eps 1824.2 -3423 1.85 -3,Sig 1855.3 -2618 2.05 -22,Zet 1902.6 -2953 2.6 8,Del 1821.0 -2950 2.7 138,Lam 1828.0 -2525 2.81 104,Pi 1909.8 -2101 2.89 35,Gam 1805.8 -3025 2.99 100,Eta 1817.6 -3646 3.11 156,Phi 1845.7 -2659 3.17 -11,Tau 1906.9 -2740 3.32 119,Xi2 1857.7 -2106 3.51 118,Omi 1904.7 -2144 3.77 101,Mu 1813.8 -2104 3.86 23,Rho 1921.7 -1751 3.93 22,Alp 1923.9 -4037 3.97 -10,Bet 1922.6 -4428 4.01 -10,Iot 1955.3 -4152 4.13 108,The 1959.7 -3517 4.37 -15
Sco:Alp 1629.4 -2626 .96 183,Lam 1733.6 -3706 1.63 -22,The 1737.3 -4300 1.87 40,Eps 1650.2 -3418 2.29 115,Del 1600.3 -2237 2.32 -12,Kap 1742.5 -3902 2.41 -22,Bet 1605.4 -1948 2.5 -7,Ups 1730.8 -3718 2.69 -22,Tau 1635.9 -2813 2.82 -25,Sig 1621.2 -2536 2.89 13,Pi 1558.9 -2607 2.89 -19,Iot 1747.6 -4008 3.03 51,Mu 1651.9 -3803 3.04 -21,G 1749.9 -3703 3.21 117,Eta 1712.2 -4314 3.33 41,Mu2 1652.3 -3801 3.57 -21,Zet 1654.6 -4222 3.62 137,Rho 1556.9 -2913 3.88 -20,Ome 1606.8 -2040 3.96 -4,Nu 1612.0 -1928 4 4
Scl:Alp 0058.6 -2921 4.31 -16,Bet 2333.0 -3749 4.37 -9
Sct:Alp 1835.2 -0815 3.85 133,Bet 1847.2 -0445 4.22 110
Ser:Alp 1544.3 +0626 2.65 117,Eta 1821.3 -0254 3.26 94,Xi 1737.6 -1524 3.54 26,Mu 1549.6 -0326 3.53 -4,Bet 1546.2 +1525 3.67 6,Eps 1550.8 +0429 3.71 15,Del 1534.8 +1032 3.8 26,Gam 1556.5 +1540 3.85 48,Kap 1548.7 +1809 4.09 162,The 1856.2 +0412 4.03 17
Tau:Alp 0435.9 +1631 .85 154,Bet 0526.3 +2836 1.65 -13,Eta 0347.5 +2406 2.87 -9,Zet 0537.6 +2109 3 -19,The2 0428.7 +1552 3.4 18,Lam 0400.7 +1229 3.47 -12,Eps 0428.6 +1911 3.53 101,Omi 0324.8 +0902 3.6 89,27 0349.2 +2403 3.63 -9,Gam 0419.8 +1538 3.65 99,17 0344.9 +2407 3.7 -11,Xi 0327.2 +0944 3.74 -9,Del 0422.9 +1733 3.76 98,The1 0428.6 +1558 3.84 95,20 0345.8 +2422 3.87 -7,Nu 0403.2 +0559 3.91 3,23 0346.3 +2357 4.18 -6,19 0345.2 +2428 4.3 -11
Tel:Alp 1827.0 -4558 3.51 -17,Zet 1828.8 -4904 4.13 102
Tri:Bet 0209.5 +3459 3 14,Alp 0153.1 +2935 3.41 49,Gam 0217.3 +3351 4 2
TrA:Alp 1648.7 -6902 1.92 144,Bet 1555.1 -6326 2.85 29,Gam 1518.9 -6841 2.89 0,Del 1615.4 -6341 3.85 111,Eps 1536.7 -6619 4.1 117
Tuc:Alp 2218.5 -6016 2.86 139,Gam 2317.4 -5814 3.99 40,Bet 0031.5 -6258 3.7 0,Zet 0020.1 -6453 4.23 58
UMa:Eta 1347.5 +4919 1.86 -19,Psi 1109.7 +4430 3.01 114,Mu 1022.3 +4130 3.05 159,Iot 0859.2 +4803 3.14 19,The 0932.9 +5141 3.17 46,Lam 1017.1 +4255 3.45 3,Nu 1118.5 +3306 3.48 140,Kap 0903.6 +4709 3.6 0,Chi 1146.1 +4747 3.71 118,Xi 1118.2 +3132 3.79 59
Vel:Gam 0809.5 -4720 1.75 -22,Del 0844.7 -5443 1.96 4,Lam 0908.0 -4326 2.21 166,Kap 0922.1 -5501 2.5 -18,Mu 1046.8 -4925 2.69 90,N 0931.2 -5702 3.13 155,Phi 0956.9 -5434 3.54 -8,Psi 0930.7 -4028 3.6 36,Omi 0840.3 -5255 3.62 -18,c 0904.2 -4706 3.75 120,p 1037.3 -4814 3.84 30,q 1014.7 -4207 3.85 5,b 0840.6 -4639 3.84 70
Vir:Alp 1325.2 -1110 1.04 -23,Eps 1302.2 +1058 2.83 94,Gam 1241.7 -0127 2.74 36,Zet 1334.7 -0036 3.37 11,Del 1255.6 +0324 3.38 158,Bet 1150.7 +0146 3.61 55,109 1446.2 +0154 3.72 -1,Mu 1443.1 -0539 3.88 38,Eta 1219.9 -0040 3.89 2,Nu 1145.9 +0632 4.03 151,Iot 1416.0 -0600 4.08 52,Kap 1412.9 -1016 4.19 133,Tau 1401.6 +0133 4.26 10,The 1310.0 -0532 4.38 -1
Vol:Gam 0708.7 -7030 3.6 90,Bet 0825.7 -6608 3.77 113,Zet 0741.8 -7236 3.95 104,Del 0716.8 -6757 3.98 79,Alp 0902.4 -6624 4 14
Aps:Alp 1447.9 -7903 3.83 143,Gam 1633.5 -7854 3.89 91
Cha:Alp 0818.5 -7655 4.07 39,Gam 1035.5 -7836 4.11 158
Vul:Alp 1928.7 +2440 4.44 150`;
  const list = [], by = {}; CAT.split('\n').forEach(l => { const [con, rest] = l.split(':'); rest.split(',').forEach(s => { const [n, a, d, m, c] = s.split(' '), o = {id: n + ' ' + con, ra: (+a.slice(0, 2) + +a.slice(2) / 60) * 15, dec: (d[0] === '-' ? -1 : 1) * (+d.slice(1, 3) + +d.slice(3) / 60), mag: +m, tone: +c / 100}; list.push(o); by[o.id] = o; }); });

  // ---- where things are. The sky's own directions: x to the March equinox, y to six hours of right ascension, z to the north pole of the sky
  const point = (ra, dec) => V3(cosD(dec) * cosD(ra), cosD(dec) * sinD(ra), sinD(dec)), toHill = new T.Matrix4(), step1 = new T.Matrix4(), wheel = new T.Matrix4();
  // Our own slow wobble (precession) since the year 2000, so the stars line up with the sun and moon in nook-now.js
  const wobble = d => { const t = d / 36525, A = 0.6406161 * t + 0.0000839 * t * t, Z = 0.6406161 * t + 0.0003041 * t * t, H = 0.5567530 * t - 0.0001185 * t * t; return step1.makeRotationZ(Z * D2R).multiply(new T.Matrix4().makeRotationY(-H * D2R)).multiply(new T.Matrix4().makeRotationZ(A * D2R)); };
  // The turning of the sky comes from the same sum the sun and moon use, so they always agree
  const dirOf = (ra, dec, d) => towards(skySpot(ra, dec, d));
  function turnTo(ms) { const d = days2000(ms); wheel.makeBasis(dirOf(0, 0, d), dirOf(90, 0, d), dirOf(0, 90, d)); toHill.copy(wheel).multiply(wobble(d)); }
  const dir = (ra, dec) => point(ra, dec).transformDirection(toHill);
  // 10pm by the clock in Melbourne, today, summer time or not
  function usual(now) { const day = new Date(now).toLocaleDateString('en-CA', {timeZone: 'Australia/Melbourne'}); let ms = Date.parse(day + 'T11:00:00Z'); const h = +new Date(ms).toLocaleString('en-GB', {timeZone: 'Australia/Melbourne', hour: '2-digit', hour12: false}); return ms + (22 - h) * 36e5; }

  // ---- the stars you can see, brightest first in size, then a thin scatter of faint ones for depth. All of them turn together
  const heart = point(266.405, -28.936), pole = point(192.8595, 27.1283), along = pole.clone().cross(heart), cloudL = point(80.9, -69.75), cloudS = point(13.2, -72.8), R = 290;
  const tint = c => c < -.12 ? [.70, .86, 1] : c < .08 ? [.86, .95, 1] : c < .45 ? [1, 1, .98] : c < .9 ? [1, .95, .84] : c < 1.35 ? [1, .86, .68] : [1, .74, .52];
  { let q = 91; const rr = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }, ps = [], si = [], co = [], put1 = (d, s, c) => { ps.push(d.x * R, d.y * R, d.z * R); si.push(s); co.push(c[0], c[1], c[2]); }, soft = [[1, 1, 1], [.74, .92, 1], [.62, .86, 1], [1, .88, .74], [.86, .98, 1]];
    for (let n = 0; n < 24000;) { const y = rr() * 2 - 1, a = rr() * 6.2832, k = Math.sqrt(1 - y * y), d = V3(Math.cos(a) * k, Math.sin(a) * k, y), b = d.dot(pole), mid = .5 + .5 * d.dot(heart); if (rr() > .34 + (.42 + .24 * mid) * Math.exp(-b * b / .035)) continue; const m = rr(); put1(d, .75 + .75 * m + (m > .95 ? .55 : 0), soft[Math.floor(rr() * 5)]); n++; }
    list.forEach(s => put1(point(s.ra, s.dec), 2.05 + 1.02 * Math.pow(Math.max(4.7 - s.mag, 0), .86), tint(s.tone)));
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(si, 1)); g.setAttribute('aC', new T.Float32BufferAttribute(co, 3));
    // big stars get a small bright heart and a soft glow round it. uW lets the stars come up slowly, faint ones last
    night.stars = new T.Points(g, new T.ShaderMaterial({transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: {uT: skyM.uniforms.uT, uP: {value: 1}, uV: skyM.uniforms.uV, uW: {value: 1}},
      vertexShader: 'attribute float aS; attribute vec3 aC; uniform float uT, uP, uV, uW; varying vec4 vC; varying float vB; void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); gl_Position = vec4(p.xy, p.w * .99999, p.w); float up = (mat3(modelMatrix) * position).y / 290., k = .82 + .18 * sin(uT * (1. + fract(position.x) * 2.) + position.z); vB = smoothstep(2.4, 5., aS); gl_PointSize = aS * uP * (1.25 + .75 * vB); vC = vec4(aC, uV * min(1., .42 + aS * .34) * k * smoothstep(-.01, .16, up) * smoothstep(0., 1., uW * 3.2 - 2.2 + min(aS, 4.4) * .5)); }',
      fragmentShader: 'varying vec4 vC; varying float vB; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(mix(vC.rgb, vec3(1.), vB * .55 * smoothstep(.45, .1, r)), vC.a * mix(smoothstep(1., .15, r), smoothstep(.62, .22, r) + .34 * pow(max(1. - r, 0.), 1.6), vB)); }'}));
    night.stars.renderOrder = -5; night.stars.frustumCulled = false; night.stars.matrixAutoUpdate = false; night.add(night.stars); }

  // ---- which moment is up
  let when = 0;
  function show(ms) { when = ms; turnTo(ms); night.stars.matrix.copy(toHill); night.stars.matrixWorldNeedsUpdate = true; const u = skyM.uniforms, put = (v, p) => v.value.copy(p).transformDirection(toHill); put(u.uN, pole); put(u.uG, heart); put(u.uL, cloudL); put(u.uM, cloudS); }
  const at = date => { const mine = date === undefined || date === null; show(mine ? usual(nowMs()) : +date); if (mine) dot(); };
  // With no southern lights, their dot sits on the brightest part of the Milky Way in the usual outside view instead
  const lit = AURORA ? null : spots.find(s => s.id === 'Southern lights');
  function dot() { if (!lit) return; const uN = skyM.uniforms.uN.value; let best = 9, az = 0, up = .32; for (let alt = .3; alt < .5; alt += .06) for (let a = -.62; a < .5; a += .01) { const v = Math.abs(skyDir(a, alt).dot(uN)) + .45 * Math.abs(a + .13) + .1 * alt; if (v < best) { best = v; az = a; up = alt; } } lit.v.set(-22, 5, 20).addScaledVector(skyDir(az, up), 130); }
  { const was = paintSky; paintSky = (ms, swap) => { show(ms); return was(ms, swap); }; const back = putBack; putBack = () => { back(); at(); }; const set = setMode; setMode = m => { set(m); if (m === 'night' && !mineNow) at(); }; }
  at();
  return {at, dir, usual, toHill, list, star: id => by[id], get when() { return when; }, glow: night.stars.material.uniforms.uW}; })();

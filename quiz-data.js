/* =====================================================================
   NGÂN HÀNG CÂU HỎI – chỉ cần sửa file này khi có chủ đề thật.
   Dùng chung cho Sans (EASY + HARD), Gaster + Flowey (EASY), Papyrus (WORDS).

   EASY  : 4 đáp án / câu.  o[0] LUÔN là đáp án đúng, các đáp án còn lại là sai.
           Mỗi đáp án = [chữ hiển thị, lý do vì sao SAI]  (đáp án đúng không cần lý do)
   HARD  : y hệt EASY nhưng đúng 8 đáp án / câu (câu "extreme hard" của Sans).
   WORDS : câu điền từ cho Papyrus: q có "___", w = từ đúng, x = 3 từ sai.
   t     : mã chủ đề, KHÔNG được trùng nhau trong cùng một mảng. Giữ cùng mã giữa
           EASY/HARD/WORDS nếu cùng một chủ đề để các nhân vật không hỏi trùng.
   Hiện tại: CHỈ có phép + - x / trên số nguyên dương (không phân số, không số thập phân, không số âm).
   Hiện tại: CHỈ có phép + - x / trên số nguyên dương (không phân số, không số thập phân, không số âm).
   Chữ nổi bật trong WORDS không cần – đã tự xử lý.
   ===================================================================== */
window.QUIZ_DATA = {
  EASY: [
    {"t": "add1", "q": "What is 7 + 5?", "o": [["12"], ["2", "That is 7 - 5. Here we need to ADD."], ["35", "That is 7 x 5. Here we need to ADD."], ["13", "Not quite. 7 + 5 = 12, not 13."]]},
    {"t": "add2", "q": "What is 24 + 13?", "o": [["37"], ["11", "That is 24 - 13. Here we need to ADD."], ["312", "That is 24 x 13. Here we need to ADD."], ["38", "Not quite. 24 + 13 = 37, not 38."]]},
    {"t": "sub1", "q": "What is 15 - 8?", "o": [["7"], ["23", "That is 15 + 8. Here we need to SUBTRACT."], ["120", "That is 15 x 8. Here we need to SUBTRACT."], ["8", "Not quite. 15 - 8 = 7, not 8."]]},
    {"t": "sub2", "q": "What is 46 - 21?", "o": [["25"], ["67", "That is 46 + 21. Here we need to SUBTRACT."], ["966", "That is 46 x 21. Here we need to SUBTRACT."], ["26", "Not quite. 46 - 21 = 25, not 26."]]},
    {"t": "mul1", "q": "What is 6 x 4?", "o": [["24"], ["10", "That is 6 + 4. Here we need to MULTIPLY."], ["2", "That is 6 - 4. Here we need to MULTIPLY."], ["25", "Not quite. 6 x 4 = 24, not 25."]]},
    {"t": "mul2", "q": "What is 9 x 3?", "o": [["27"], ["12", "That is 9 + 3. Here we need to MULTIPLY."], ["6", "That is 9 - 3. Here we need to MULTIPLY."], ["3", "That is 9 / 3. Here we need to MULTIPLY."]]},
    {"t": "div1", "q": "What is 36 / 6?", "o": [["6"], ["42", "That is 36 + 6. Here we need to DIVIDE."], ["30", "That is 36 - 6. Here we need to DIVIDE."], ["216", "That is 36 x 6. Here we need to DIVIDE."]]},
    {"t": "div2", "q": "What is 45 / 5?", "o": [["9"], ["50", "That is 45 + 5. Here we need to DIVIDE."], ["40", "That is 45 - 5. Here we need to DIVIDE."], ["225", "That is 45 x 5. Here we need to DIVIDE."]]},
    {"t": "wadd", "q": "Tom has 12 marbles. His friend gives him 9 more. How many marbles does Tom have now?", "o": [["21"], ["3", "That is 12 - 9. Here we need to ADD."], ["108", "That is 12 x 9. Here we need to ADD."], ["22", "Not quite. 12 + 9 = 21, not 22."]]},
    {"t": "wsub", "q": "There are 30 birds on a tree. 14 fly away. How many birds are left?", "o": [["16"], ["44", "That is 30 + 14. Here we need to SUBTRACT."], ["420", "That is 30 x 14. Here we need to SUBTRACT."], ["17", "Not quite. 30 - 14 = 16, not 17."]]},
    {"t": "wmul", "q": "A pen costs 3 dollars. How much do 4 pens cost?", "o": [["12"], ["7", "That is 3 + 4. Here we need to MULTIPLY."], ["13", "Not quite. 3 x 4 = 12, not 13."], ["11", "Not quite. 3 x 4 = 12, not 11."]]},
    {"t": "wdiv", "q": "20 sweets are shared equally among 4 children. How many sweets does each child get?", "o": [["5"], ["24", "That is 20 + 4. Here we need to DIVIDE."], ["16", "That is 20 - 4. Here we need to DIVIDE."], ["80", "That is 20 x 4. Here we need to DIVIDE."]]},
    {"t": "mis1", "q": "What number goes in the box?  ___ + 6 = 13", "o": [["7"], ["19", "That is 13 + 6. To find the missing number we SUBTRACT: 13 - 6 = 7."], ["8", "Check it: 8 + 6 = 14, not 13."], ["6", "Check it: 6 + 6 = 12, not 13."]]},
    {"t": "mis2", "q": "What number goes in the box?  ___ x 5 = 30", "o": [["6"], ["35", "That is 30 + 5. Divide instead: 30 / 5 = 6."], ["7", "Check it: 7 x 5 = 35, not 30."], ["5", "Check it: 5 x 5 = 25, not 30."]]}
  ],
  HARD: [
    {"t": "hadd", "q": "What is 47 + 38?", "o": [["85"], ["9", "That is 47 - 38. Here we need to ADD."], ["1786", "That is 47 x 38. Here we need to ADD."], ["86", "Not quite. 47 + 38 = 85, not 86."], ["84", "Not quite. 47 + 38 = 85, not 84."], ["95", "Not quite. 47 + 38 = 85, not 95."], ["75", "Not quite. 47 + 38 = 85, not 75."], ["87", "Not quite. 47 + 38 = 85, not 87."]]},
    {"t": "hsub", "q": "What is 91 - 27?", "o": [["64"], ["118", "That is 91 + 27. Here we need to SUBTRACT."], ["2457", "That is 91 x 27. Here we need to SUBTRACT."], ["65", "Not quite. 91 - 27 = 64, not 65."], ["63", "Not quite. 91 - 27 = 64, not 63."], ["74", "Not quite. 91 - 27 = 64, not 74."], ["54", "Not quite. 91 - 27 = 64, not 54."], ["66", "Not quite. 91 - 27 = 64, not 66."]]},
    {"t": "hmul", "q": "What is 12 x 7?", "o": [["84"], ["19", "That is 12 + 7. Here we need to MULTIPLY."], ["5", "That is 12 - 7. Here we need to MULTIPLY."], ["85", "Not quite. 12 x 7 = 84, not 85."], ["83", "Not quite. 12 x 7 = 84, not 83."], ["94", "Not quite. 12 x 7 = 84, not 94."], ["74", "Not quite. 12 x 7 = 84, not 74."], ["86", "Not quite. 12 x 7 = 84, not 86."]]},
    {"t": "hdiv", "q": "What is 96 / 8?", "o": [["12"], ["104", "That is 96 + 8. Here we need to DIVIDE."], ["88", "That is 96 - 8. Here we need to DIVIDE."], ["768", "That is 96 x 8. Here we need to DIVIDE."], ["13", "Not quite. 96 / 8 = 12, not 13."], ["11", "Not quite. 96 / 8 = 12, not 11."], ["22", "Not quite. 96 / 8 = 12, not 22."], ["2", "Not quite. 96 / 8 = 12, not 2."]]},
    {"t": "hmix1", "q": "What is 5 + 4 x 3 ?", "o": [["17"], ["27", "That is (5 + 4) x 3. Do the multiplication FIRST: 4 x 3 = 12, then 5 + 12 = 17."], ["12", "That is only 4 x 3. Don't forget to add the 5."], ["60", "That is 5 x 4 x 3. The first sign is +, not x."], ["9", "That is 5 + 4. You must also use the 3: 4 x 3 = 12, then 5 + 12 = 17."], ["18", "Not quite. Multiply first: 4 x 3 = 12, then 5 + 12 = 17, not 18."], ["16", "Not quite. Multiply first: 4 x 3 = 12, then 5 + 12 = 17, not 16."], ["7", "Not quite. Multiply first: 4 x 3 = 12, then 5 + 12 = 17, not 7."]]},
    {"t": "hmix2", "q": "What is 20 - 6 / 2 ?", "o": [["17"], ["7", "That is (20 - 6) / 2. Do the division FIRST: 6 / 2 = 3, then 20 - 3 = 17."], ["14", "That is 20 - 6. You must also use the 2: 6 / 2 = 3, then 20 - 3 = 17."], ["23", "That is 20 + 3. The sign is - (minus)."], ["18", "Not quite. Divide first: 6 / 2 = 3, then 20 - 3 = 17, not 18."], ["16", "Not quite. Divide first: 6 / 2 = 3, then 20 - 3 = 17, not 16."], ["27", "Not quite. Divide first: 6 / 2 = 3, then 20 - 3 = 17, not 27."], ["19", "Not quite. Divide first: 6 / 2 = 3, then 20 - 3 = 17, not 19."]]},
    {"t": "hword1", "q": "A hall has 8 rows with 9 chairs in each row. Then 15 more chairs are added. How many chairs are there now?", "o": [["87"], ["72", "That is only 8 x 9. You must add the 15 extra chairs too."], ["32", "That is 8 + 9 + 15. Each row has 9 chairs, so multiply: 8 x 9 = 72, then 72 + 15 = 87."], ["57", "That is 72 - 15. The chairs are ADDED, so 72 + 15 = 87."], ["24", "That is 9 + 15. First find the chairs in the rows: 8 x 9 = 72."], ["88", "Not quite. 8 x 9 = 72, then 72 + 15 = 87, not 88."], ["86", "Not quite. 8 x 9 = 72, then 72 + 15 = 87, not 86."], ["97", "Not quite. 8 x 9 = 72, then 72 + 15 = 87, not 97."]]},
    {"t": "hword2", "q": "72 sweets are shared equally among 9 children. Then each child eats 3 sweets. How many sweets does each child have left?", "o": [["5"], ["8", "That is only 72 / 9. Each child also eats 3, so 8 - 3 = 5."], ["69", "That is 72 - 3. First share the sweets: 72 / 9 = 8 each."], ["11", "That is 8 + 3. The sweets are eaten, so SUBTRACT: 8 - 3 = 5."], ["24", "That is 72 / 3. First share among 9 children: 72 / 9 = 8, then 8 - 3 = 5."], ["6", "Not quite. 72 / 9 = 8, then 8 - 3 = 5, not 6."], ["4", "Not quite. 72 / 9 = 8, then 8 - 3 = 5, not 4."], ["15", "Not quite. 72 / 9 = 8, then 8 - 3 = 5, not 15."]]},
    {"t": "hmis", "q": "What number goes in the box?  ___ x 7 = 56", "o": [["8"], ["63", "That is 56 + 7. Divide instead: 56 / 7 = 8."], ["9", "Check it: 9 x 7 = 63, not 56."], ["7", "Check it: 7 x 7 = 49, not 56."], ["18", "Check it: 18 x 7 = 126, not 56."], ["10", "Check it: 10 x 7 = 70, not 56."], ["6", "Check it: 6 x 7 = 42, not 56."], ["13", "Check it: 13 x 7 = 91, not 56."]]},
    {"t": "hword3", "q": "A shop has 120 apples. It sells 45 apples in the morning and 38 in the afternoon. How many apples are left?", "o": [["37"], ["75", "That is 120 - 45. You must also take away the 38 sold in the afternoon."], ["82", "That is 120 - 38. You must also take away the 45 sold in the morning."], ["83", "That is the number of apples SOLD (45 + 38). We want the apples LEFT: 120 - 83 = 37."], ["203", "That is 120 + 83. The apples are sold, so SUBTRACT."], ["38", "Not quite. 45 + 38 = 83, then 120 - 83 = 37, not 38."], ["36", "Not quite. 45 + 38 = 83, then 120 - 83 = 37, not 36."], ["47", "Not quite. 45 + 38 = 83, then 120 - 83 = 37, not 47."]]}
  ],
  WORDS: [
    {"t": "w1", "q": "8 + 7 = ___", "w": "15", "x": ["1", "56", "16"]},
    {"t": "w2", "q": "14 + 26 = ___", "w": "40", "x": ["364", "41", "39"]},
    {"t": "w3", "q": "19 - 6 = ___", "w": "13", "x": ["25", "114", "14"]},
    {"t": "w4", "q": "52 - 18 = ___", "w": "34", "x": ["70", "936", "35"]},
    {"t": "w5", "q": "7 x 6 = ___", "w": "42", "x": ["13", "1", "43"]},
    {"t": "w6", "q": "8 x 9 = ___", "w": "72", "x": ["17", "73", "71"]},
    {"t": "w7", "q": "5 x 12 = ___", "w": "60", "x": ["17", "61", "59"]},
    {"t": "w8", "q": "42 / 7 = ___", "w": "6", "x": ["49", "35", "294"]},
    {"t": "w9", "q": "63 / 9 = ___", "w": "7", "x": ["72", "54", "567"]},
    {"t": "w10", "q": "81 / 9 = ___", "w": "9", "x": ["90", "72", "729"]},
    {"t": "w11", "q": "25 + 48 = ___", "w": "73", "x": ["1200", "74", "72"]},
    {"t": "w12", "q": "70 - 35 = ___", "w": "35", "x": ["105", "2450", "2"]},
    {"t": "w13", "q": "11 x 4 = ___", "w": "44", "x": ["15", "7", "45"]}
  ],
  /* BOSS: câu hỏi của Omega Flowey (và câu 3 của Flowey, 8 đáp án).  a = đáp án đúng, x = 9 đáp án sai (đã chọn cách xa đáp án đúng để dễ phân biệt).
     Số đáp án hiển thị tăng dần theo thanh máu boss (4 -> 10), lấy a + n-1 đáp án sai đầu tiên của mỗi câu. */
  BOSS: [
    {"t": "b1", "q": "What is 23 + 19?", "a": "42", "x": ["102", "2", "54", "192", "82", "17", "242", "542", "27"]},
    {"t": "b2", "q": "What is 45 + 38?", "a": "83", "x": ["158", "74", "68", "43", "183", "583", "92", "116", "123"]},
    {"t": "b3", "q": "What is 67 + 24?", "a": "91", "x": ["151", "51", "291", "391", "116", "58", "191", "106", "82"]},
    {"t": "b4", "q": "What is 56 + 29?", "a": "85", "x": ["125", "94", "118", "235", "110", "145", "67", "103", "185"]},
    {"t": "b5", "q": "What is 38 + 47?", "a": "85", "x": ["97", "235", "385", "145", "76", "160", "25", "118", "110"]},
    {"t": "b6", "q": "What is 90 - 34?", "a": "56", "x": ["89", "47", "71", "356", "41", "556", "131", "116", "16"]},
    {"t": "b7", "q": "What is 75 - 48?", "a": "27", "x": ["39", "102", "60", "15", "327", "45", "52", "177", "527"]},
    {"t": "b8", "q": "What is 62 - 27?", "a": "35", "x": ["23", "185", "2", "10", "44", "17", "110", "335", "50"]},
    {"t": "b9", "q": "What is 100 - 63?", "a": "37", "x": ["537", "77", "52", "237", "62", "22", "28", "337", "97"]},
    {"t": "b10", "q": "What is 7 x 8?", "a": "56", "x": ["356", "31", "556", "38", "156", "74", "116", "44", "81"]},
    {"t": "b11", "q": "What is 6 x 9?", "a": "54", "x": ["129", "114", "21", "87", "154", "45", "72", "14", "36"]},
    {"t": "b12", "q": "What is 12 x 5?", "a": "60", "x": ["20", "27", "85", "78", "48", "69", "260", "135", "42"]},
    {"t": "b13", "q": "What is 9 x 9?", "a": "81", "x": ["156", "281", "231", "6", "141", "41", "56", "121", "106"]},
    {"t": "b14", "q": "What is 8 x 7?", "a": "56", "x": ["16", "41", "65", "89", "81", "131", "556", "116", "356"]},
    {"t": "b15", "q": "What is 72 / 9?", "a": "8", "x": ["68", "108", "26", "83", "508", "158", "33", "308", "20"]},
    {"t": "b16", "q": "What is 63 / 7?", "a": "9", "x": ["509", "84", "27", "21", "209", "109", "69", "42", "49"]},
    {"t": "b17", "q": "What is 56 / 8?", "a": "7", "x": ["16", "40", "47", "107", "82", "307", "207", "22", "157"]},
    {"t": "b18", "q": "What is 96 / 8?", "a": "12", "x": ["162", "21", "30", "112", "72", "3", "212", "37", "312"]},
    {"t": "b19", "q": "What is 81 / 9?", "a": "9", "x": ["27", "309", "109", "84", "42", "209", "69", "159", "34"]}
  ]
};

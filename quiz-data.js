/* =====================================================================
   NGÂN HÀNG CÂU HỎI – chỉ cần sửa file này khi có chủ đề thật.
   Dùng chung cho Sans (EASY + HARD), Gaster + Flowey (EASY), Papyrus (WORDS).

   EASY  : 4 đáp án / câu.  o[0] LUÔN là đáp án đúng, các đáp án còn lại là sai.
           Mỗi đáp án = [chữ hiển thị, lý do vì sao SAI]  (đáp án đúng không cần lý do)
   HARD  : y hệt EASY nhưng đúng 8 đáp án / câu (câu "extreme hard" của Sans).
   WORDS : câu điền từ cho Papyrus: q có "___", w = từ đúng, x = 3 từ sai.
   t     : mã chủ đề, KHÔNG được trùng nhau trong cùng một mảng. Giữ cùng mã giữa
           EASY/HARD/WORDS nếu cùng một chủ đề để các nhân vật không hỏi trùng.
   Chữ nổi bật trong WORDS không cần – đã tự xử lý.
   ===================================================================== */
window.QUIZ_DATA = {
  EASY: [
    { t: 'add', q: 'What is 7 + 5?', o: [['12'], ['11', '7 + 5 = 12. Start at 7 and count up 5: 8, 9, 10, 11, 12.'], ['13', 'Too big. 7 + 5 = 12, not 13.'], ['2', 'That is 7 - 5. We are ADDING here.']] },
    { t: 'sub', q: 'What is 15 - 8?', o: [['7'], ['8', '15 - 8 = 7. Take 8 away from 15 and 7 is left.'], ['23', 'That is 15 + 8. We are SUBTRACTING here.'], ['6', 'Close! But 8 + 7 = 15, so 15 - 8 = 7.']] },
    { t: 'mul', q: 'What is 6 x 4?', o: [['24'], ['10', 'That is 6 + 4. The sign is x (times).'], ['20', '6 x 4 = 24. Count by sixes: 6, 12, 18, 24.'], ['28', 'Too big. 6 x 4 = 24.']] },
    { t: 'div', q: 'What is 36 / 6?', o: [['6'], ['5', '5 x 6 = 30, not 36. The answer is 6 because 6 x 6 = 36.'], ['7', '7 x 6 = 42, not 36. The answer is 6.'], ['30', 'That is 36 - 6. The sign is / (divided by).']] },
    { t: 'even', q: 'Which number is EVEN?', o: [['18'], ['15', '15 ends in 5, so it is ODD.'], ['21', '21 ends in 1, so it is ODD.'], ['9', '9 is ODD. Even numbers end in 0, 2, 4, 6 or 8.']] },
    { t: 'half', q: 'What is half of 50?', o: [['25'], ['20', 'Half means divide by 2. 50 / 2 = 25, not 20.'], ['100', 'That is DOUBLE 50, not half.'], ['30', '30 + 30 = 60, not 50. Half of 50 is 25.']] },
    { t: 'shape', q: 'How many sides does a triangle have?', o: [['3'], ['4', 'A shape with 4 sides is a square or rectangle.'], ['5', 'A shape with 5 sides is a pentagon.'], ['6', 'A shape with 6 sides is a hexagon.']] },
    { t: 'perim', q: 'A square has sides of 5 cm. What is its perimeter?', o: [['20 cm'], ['10 cm', 'A square has 4 sides. 5 + 5 + 5 + 5 = 20, not 10.'], ['25 cm', '25 is the AREA (5 x 5). Perimeter means adding all the sides.'], ['15 cm', 'That is only 3 sides. A square has 4 sides: 4 x 5 = 20.']] },
    { t: 'area', q: 'A rectangle is 4 cm long and 3 cm wide. What is its area?', o: [['12 square cm'], ['7 square cm', 'That is 4 + 3. Area means length x width: 4 x 3 = 12.'], ['14 square cm', 'That is the PERIMETER (4 + 3 + 4 + 3). Area is 4 x 3 = 12.'], ['10 square cm', '4 x 3 = 12, not 10.']] },
    { t: 'order', q: 'Which number is the BIGGEST?', o: [['407'], ['398', '398 has 3 hundreds. 407 has 4 hundreds, so 407 is bigger.'], ['74', '74 has only 2 digits. It is much smaller.'], ['40', '40 is the smallest number here.']] },
    { t: 'time', q: 'How many minutes are there in 2 hours?', o: [['120'], ['60', '60 is only ONE hour. 2 x 60 = 120.'], ['100', 'An hour has 60 minutes, not 50. 2 x 60 = 120.'], ['200', '2 x 60 = 120, not 200.']] },
    { t: 'money', q: 'A pen costs 3 dollars. How much do 4 pens cost?', o: [['12 dollars'], ['7 dollars', 'That is 3 + 4. We need 4 groups of 3: 3 x 4 = 12.'], ['9 dollars', '3 x 3 = 9 is only 3 pens. We need 4 pens: 3 x 4 = 12.'], ['1 dollar', 'That is not right. Four pens cost more than one pen.']] },
    { t: 'frac', q: 'Which fraction is the same as one half?', o: [['2/4'], ['1/4', '1/4 is a quarter, which is smaller than a half.'], ['3/4', '3/4 is bigger than a half.'], ['1/3', '1/3 is a third, smaller than a half.']] },
    { t: 'round', q: 'What is 38 rounded to the nearest ten?', o: [['40'], ['30', '8 is more than 5, so we round UP to 40.'], ['38', 'Rounding changes the number to a multiple of ten.'], ['50', 'Too far. 38 is between 30 and 40, and it is closer to 40.']] }
  ],
  HARD: [
    { t: 'add', q: 'Which statement about 8 + 6 is correct?', o: [
      ['8 + 6 = 14, and 6 + 8 gives the same answer.'],
      ['8 + 6 = 13, and 6 + 8 gives the same answer.', '8 + 6 = 14, not 13.'],
      ['8 + 6 = 14, but 6 + 8 gives a different answer.', 'Addition can be done in any order: 6 + 8 is also 14.'],
      ['8 + 6 = 2, and 6 + 8 gives the same answer.', '2 is 8 - 6. The sign here is +.'],
      ['8 + 6 = 48, and 6 + 8 gives the same answer.', '48 comes from writing the digits side by side. Adding gives 14.'],
      ['8 + 6 = 14, and 6 + 8 = 15.', '6 + 8 is 14 too, not 15.'],
      ['8 + 6 = 15, and 6 + 8 = 15.', 'Both equal 14, not 15.'],
      ['8 + 6 = 14, and 6 - 8 gives the same answer.', '6 - 8 is a negative number (-2). It is not 14.']] },
    { t: 'sub', q: 'Which statement about 20 - 7 is correct?', o: [
      ['20 - 7 = 13, and 13 + 7 = 20.'],
      ['20 - 7 = 14, and 14 + 7 = 20.', '14 + 7 = 21, not 20. So 20 - 7 is 13.'],
      ['20 - 7 = 13, and 13 + 7 = 19.', '13 + 7 = 20, not 19.'],
      ['20 - 7 = 27, and 27 - 7 = 20.', '27 is 20 + 7. We are subtracting.'],
      ['20 - 7 = 13, and 7 - 20 = 13.', '7 - 20 is negative. Subtraction cannot be done in any order.'],
      ['20 - 7 = 12, and 12 + 7 = 19.', '20 - 7 = 13, not 12.'],
      ['20 - 7 = 13, and 13 x 7 = 20.', 'We check a subtraction by ADDING back, not by multiplying.'],
      ['20 - 7 = 17, and 17 + 7 = 20.', '17 + 7 = 24, not 20.']] },
    { t: 'mul', q: 'Which statement about 9 x 3 is correct?', o: [
      ['9 x 3 = 27, and 3 x 9 gives the same answer.'],
      ['9 x 3 = 27, and 3 x 9 = 26.', '3 x 9 is also 27. Multiplication can be done in either order.'],
      ['9 x 3 = 26, and 3 x 9 gives the same answer.', '9 x 3 = 27, not 26.'],
      ['9 x 3 = 12, and 3 x 9 gives the same answer.', '12 is 9 + 3. The sign here is x.'],
      ['9 x 3 = 6, and 3 x 9 gives the same answer.', '6 is 9 - 3. The sign here is x.'],
      ['9 x 3 = 93, and 3 x 9 gives the same answer.', 'We do not write the digits side by side. 9 groups of 3 is 27.'],
      ['9 x 3 = 27, and 3 / 9 gives the same answer.', '3 / 9 is a small fraction, not 27.'],
      ['9 x 3 = 30, and 3 x 9 gives the same answer.', '9 x 3 = 27, not 30.']] },
    { t: 'div', q: 'Which statement about 48 / 8 is correct?', o: [
      ['48 / 8 = 6, because 6 x 8 = 48.'],
      ['48 / 8 = 7, because 7 x 8 = 48.', '7 x 8 = 56, not 48. So 48 / 8 = 6.'],
      ['48 / 8 = 6, because 6 + 8 = 48.', 'The check is MULTIPLYING back: 6 x 8 = 48. Not adding.'],
      ['48 / 8 = 40, because 40 + 8 = 48.', '40 is 48 - 8. We are dividing.'],
      ['48 / 8 = 56, because 56 - 8 = 48.', '56 is 48 + 8. We are dividing.'],
      ['48 / 8 = 5, because 5 x 8 = 48.', '5 x 8 = 40, not 48.'],
      ['48 / 8 = 6, because 6 x 6 = 48.', '6 x 6 = 36. The check is 6 x 8 = 48.'],
      ['48 / 8 = 384, because 48 x 8 = 384.', 'That is 48 x 8. Dividing makes a number smaller.']] },
    { t: 'even', q: 'Which statement about odd and even numbers is correct?', o: [
      ['An even number can be split into two equal groups, like 14.'],
      ['An odd number can be split into two equal groups, like 15.', '15 cannot be split into two equal groups. It is odd.'],
      ['An even number ends in 1, 3, 5, 7 or 9, like 14.', 'Those are the endings of ODD numbers. 14 ends in 4.'],
      ['An odd number ends in 0, 2, 4, 6 or 8, like 15.', 'Those are the endings of EVEN numbers. 15 ends in 5.'],
      ['The number 0 is odd.', 'Zero is even. It can be split into two equal groups (of 0).'],
      ['All numbers over 10 are even.', '11, 13 and 15 are over 10 but they are ODD.'],
      ['An even number plus 1 is always even.', 'Even + 1 is always ODD (for example 14 + 1 = 15).'],
      ['The number 100 is odd.', '100 ends in 0 and can be split into two 50s. It is even.']] },
    { t: 'half', q: 'Which statement about half and double is correct?', o: [
      ['Half of 18 is 9, and double 9 is 18.'],
      ['Half of 18 is 8, and double 8 is 18.', 'Double 8 is 16, not 18. Half of 18 is 9.'],
      ['Half of 18 is 9, and double 9 is 27.', 'Double 9 is 18, not 27.'],
      ['Half of 18 is 36, and double 36 is 18.', '36 is DOUBLE 18, not half.'],
      ['Half of 18 is 6, and double 6 is 18.', 'Double 6 is 12. Half of 18 is 9.'],
      ['Half of 18 is 9, and half of 9 is 18.', 'Half of 9 is 4.5. DOUBLE 9 is 18.'],
      ['Half of 18 is 10, and double 10 is 20.', 'Half of 18 is 9, not 10.'],
      ['Half of 18 is 2, and double 2 is 4.', '18 / 2 = 9. Dividing by 18 would give 1, not 2.']] },
    { t: 'shape', q: 'Which statement about shapes is correct?', o: [
      ['A square has 4 equal sides and 4 right angles.'],
      ['A square has 3 equal sides and 4 right angles.', 'A square has 4 sides, not 3.'],
      ['A triangle has 4 equal sides and 3 corners.', 'A triangle has 3 sides and 3 corners.'],
      ['A rectangle has 5 sides and 4 right angles.', 'A rectangle has 4 sides.'],
      ['A circle has 4 corners and 1 side.', 'A circle has no corners.'],
      ['A square has 4 equal sides and no right angles.', 'A square has 4 right angles (square corners).'],
      ['A pentagon has 6 sides and 6 corners.', 'A pentagon has 5 sides. A hexagon has 6.'],
      ['A triangle has 2 sides and 3 corners.', 'A triangle has 3 sides.']] },
    { t: 'perim', q: 'A rectangle is 6 cm long and 2 cm wide. Which statement is correct?', o: [
      ['Its perimeter is 16 cm, because 6 + 2 + 6 + 2 = 16.'],
      ['Its perimeter is 12 cm, because 6 x 2 = 12.', '6 x 2 = 12 is the AREA. Perimeter adds all four sides: 16.'],
      ['Its perimeter is 8 cm, because 6 + 2 = 8.', 'That counts only two sides. A rectangle has four.'],
      ['Its perimeter is 16 cm, because 6 x 2 x 2 = 16.', '6 x 2 x 2 = 24. The correct way is 6 + 2 + 6 + 2 = 16.'],
      ['Its perimeter is 18 cm, because 6 + 2 + 6 + 2 = 18.', '6 + 2 + 6 + 2 = 16, not 18.'],
      ['Its perimeter is 14 cm, because 6 + 2 + 6 = 14.', 'You forgot one side. There are four sides: 6 + 2 + 6 + 2 = 16.'],
      ['Its perimeter is 16 square cm.', 'Perimeter is a LENGTH, in cm. Square cm is for area.'],
      ['Its perimeter is 4 cm, because 6 - 2 = 4.', 'We add the sides, not subtract.']] },
    { t: 'area', q: 'A rectangle is 5 cm long and 4 cm wide. Which statement is correct?', o: [
      ['Its area is 20 square cm, because 5 x 4 = 20.'],
      ['Its area is 18 square cm, because 5 + 4 + 5 + 4 = 18.', 'That is the PERIMETER. Area = length x width = 20.'],
      ['Its area is 9 square cm, because 5 + 4 = 9.', 'Area is found by multiplying, not adding.'],
      ['Its area is 20 cm, because 5 x 4 = 20.', 'Area is measured in SQUARE cm, not cm.'],
      ['Its area is 1 square cm, because 5 - 4 = 1.', 'Area is found by multiplying length x width.'],
      ['Its area is 25 square cm, because 5 x 5 = 25.', 'That is a square with sides of 5. This rectangle is 5 by 4.'],
      ['Its area is 16 square cm, because 4 x 4 = 16.', 'That is a square with sides of 4. This rectangle is 5 by 4.'],
      ['Its area is 54 square cm.', 'We multiply 5 x 4. We do not write the digits side by side.']] },
    { t: 'order', q: 'Which list is in order from smallest to biggest?', o: [
      ['9, 19, 90, 109'],
      ['19, 9, 90, 109', '9 is smaller than 19, so 9 must come first.'],
      ['9, 19, 109, 90', '90 is smaller than 109. They are in the wrong order.'],
      ['109, 90, 19, 9', 'This list goes from biggest to smallest.'],
      ['90, 9, 19, 109', '9 is the smallest. It must come first.'],
      ['9, 90, 19, 109', '19 is smaller than 90.'],
      ['19, 90, 9, 109', '9 is the smallest. It must come first.'],
      ['9, 109, 19, 90', '109 is the biggest. It must come last.']] }
  ],
  WORDS: [
    { t: 'add', q: 'The answer to an addition is called the ___.', w: 'sum', x: ['product', 'quotient', 'factor'] },
    { t: 'sub', q: 'The answer to a subtraction is called the ___.', w: 'difference', x: ['sum', 'product', 'total'] },
    { t: 'mul', q: 'The answer to a multiplication is called the ___.', w: 'product', x: ['sum', 'difference', 'divisor'] },
    { t: 'div', q: 'The answer to a division is called the ___.', w: 'quotient', x: ['product', 'sum', 'minus'] },
    { t: 'even', q: 'A number that can be split into two equal groups is ___.', w: 'even', x: ['odd', 'prime', 'negative'] },
    { t: 'half', q: 'To find half of a number, you ___ it by 2.', w: 'divide', x: ['multiply', 'add', 'subtract'] },
    { t: 'shape', q: 'A shape with three sides is called a ___.', w: 'triangle', x: ['square', 'circle', 'hexagon'] },
    { t: 'perim', q: 'The distance all the way around a shape is its ___.', w: 'perimeter', x: ['area', 'angle', 'volume'] },
    { t: 'area', q: 'The space inside a shape is called its ___.', w: 'area', x: ['perimeter', 'corner', 'sum'] },
    { t: 'order', q: 'The symbol > means "is ___ than".', w: 'greater', x: ['smaller', 'equal', 'odd'] },
    { t: 'time', q: 'There are sixty ___ in one hour.', w: 'minutes', x: ['seconds', 'days', 'weeks'] },
    { t: 'frac', q: 'In the fraction 3/4, the number 4 is the ___.', w: 'denominator', x: ['numerator', 'sum', 'decimal'] },
    { t: 'round', q: 'To make a number simpler, we ___ it to the nearest ten.', w: 'round', x: ['double', 'square', 'divide'] }
  ]
};

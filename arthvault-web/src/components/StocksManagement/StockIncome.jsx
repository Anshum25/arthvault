// [52 lines missing]
function convertNumber(text) {
    const num = parseFloat(text.replace(/,/g, ""));
    if (isNaN(num)) {
      return text;
    }
    return num;
  }
// [9 lines missing]
function FindGrowth(array) {
      if (!array && !Array.isArray(array) && array.length == 0) return;
      return ((array[array.length - 1] - array[0]) / Math.abs(array[0])) * 100;
    }

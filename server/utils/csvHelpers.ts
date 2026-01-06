/**
 * UTILITIES: Xử lý file CSV và Format ngày tháng Tiếng Việt
 */

// Bảng map tháng tiếng Việt sang số
const VIETNAMESE_MONTHS: Record<string, number> = {
  "Một": 1, "Hai": 2, "Ba": 3, "Tư": 4, "Bốn": 4, 
  "Năm": 5, "Sáu": 6, "Bảy": 7, "Tám": 8, 
  "Chín": 9, "Mười": 10, "Mười Một": 11, "Mười Hai": 12
};

/**
 * Hàm parse chuỗi ngày: "5 tháng Mười Một" -> Date Object
 * Giả định năm hiện tại hoặc năm ngoái tùy vào tháng.
 */
export function parseVietnameseDate(dateStr: string): Date {
  try {
    // Input: "5 tháng Mười Một"
    const parts = dateStr.split(' tháng ');
    if (parts.length !== 2) return new Date();

    const day = parseInt(parts[0].trim());
    const monthStr = parts[1].trim();
    const month = VIETNAMESE_MONTHS[monthStr] || 0;

    const currentYear = new Date().getFullYear();
    // Tạo date (Lưu ý: Month trong JS bắt đầu từ 0)
    const date = new Date(currentYear, month - 1, day);
    
    // Nếu ngày parse ra > ngày hiện tại, có thể là dữ liệu năm ngoái
    if (date > new Date()) {
      date.setFullYear(currentYear - 1);
    }
    
    return date;
  } catch (e) {
    console.error("Lỗi parse ngày:", dateStr, e);
    return new Date();
  }
}

/**
 * Hàm làm sạch số liệu (VD: "1,200" -> 1200)
 */
export function cleanNumber(numStr: string | number): number {
  if (typeof numStr === 'number') return numStr;
  if (!numStr) return 0;
  return parseInt(numStr.replace(/,/g, '').trim()) || 0;
}
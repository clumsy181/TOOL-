import React from 'react';

export const GENRES = [
    "Kinh dị", "Huyền huyễn", "Tu tiên", "Kiếm hiệp", "Khoa học viễn tưởng",
    "Lãng mạn", "Hài hước", "Trinh thám - Phá án", "Phiêu lưu - Mạo hiểm", "Lịch sử",
    "Cung đấu", "Đô thị - Hiện đại", "Xuyên không", "Trọng sinh", "Mạt thế - Tận thế",
    "Dị giới", "Quân sự", "Võng du (Game online)", "Thanh xuân vườn trường", "Ngôn tình",
    "Bách hợp", "Điền văn", "Nữ cường", "Hệ thống",
    "Linh dị - Siêu nhiên", "Giả tưởng - Fantasy", "Đồng nhân (Fanfiction)", "Cổ tích - Thần thoại", "Triết lý - Suy ngẫm",
    "Hành động", "Chính kịch", "Tâm lý - Xã hội", "Hậu tận thế", "Steampunk"
];

export const WRITING_STYLES = [
    "Ngôi thứ nhất (xưng 'tôi')",
    "Kể chuyện từ góc nhìn một nhân vật (Ngôi thứ ba)",
    "Kể chuyện biết tuốt mọi thứ (Ngôi thứ ba)",
    "Giọng văn hài hước, châm biếm",
    "Giọng văn trang trọng, cổ điển",
    "Giọng văn bí ẩn, ly kỳ, hồi hộp",
    "Giọng văn giàu chất thơ, trữ tình",
    "Kể chuyện không theo thứ tự thời gian",
    "Lối kể tối giản, súc tích",
    "Phong cách kể chuyện nhanh, dồn dập",
    "Kể chuyện qua thư từ, nhật ký",
    "Kể chuyện theo dòng suy nghĩ của nhân vật",
    "Phong cách Gothic: Lãng mạn, rùng rợn và bí ẩn, thường có yếu tố siêu nhiên.",
    "Tường thuật chi tiết, mô tả sâu",
    "Kể chuyện đa góc nhìn",
    "Lối kể chuyện ngụ ngôn, triết lý",
    "Thế giới thực pha trộn yếu tố kỳ ảo",
    "Phong cách viết như kịch bản phim",
    "Giọng văn kể chuyện khách quan, không cảm xúc",
    "Giọng văn kể chuyện dân gian"
];

export const ZaloIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 48 48" width="48px" height="48px">
        <path fill="currentColor" d="M15,36V12c0-1.657,1.343-3,3-3h12c1.657,0,3,1.343,3,3v24c0,1.657-1.343,3-3,3H18C16.343,39,15,37.657,15,36z"/>
        <path fill="#111827" d="M21,31.5c-0.828,0-1.5-0.672-1.5-1.5s0.672-1.5,1.5-1.5s1.5,0.672,1.5,1.5S21.828,31.5,21,31.5z M27,31.5c-0.828,0-1.5-0.672-1.5-1.5s0.672-1.5,1.5-1.5s1.5,0.672,1.5,1.5S27.828,31.5,27,31.5z"/>
        <path fill="#111827" d="M24,24H20v-4l4,4z"/>
        <path fill="#111827" d="M30,21c-0.552,0-1-0.448-1-1v-2c0-1.654-1.346-3-3-3h-4c-1.654,0-3,1.346-3,3v2c0,0.552-0.448,1-1,1s-1-0.448-1-1v-2c0-2.757,2.243-5,5-5h4c2.757,0,5,2.243,5,5v2C31,20.552,30.552,21,30,21z"/>
    </svg>
);